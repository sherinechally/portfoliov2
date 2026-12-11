"use client";

import { useEffect, useRef } from "react";

type Props = {
  src: string;
  alt: string;
  color?: string;
  mode?: "mono" | "photo";
  density?: number;
  force?: number;
  focus?: [number, number];
  className?: string;
};

export function GrainDissolve({
  src, alt, color = "#f3efe8", mode = "mono", density = 1, force = 1,
  focus: [fx, fy] = [0.5, 0.5], className = "",
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const strength = useRef(force);
  useEffect(() => { strength.current = force; }, [force]);

  useEffect(() => {
    const box = host.current;
    const surface = canvas.current;
    if (!box || !surface || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = surface.getContext("webgl2", { premultipliedAlpha: false, antialias: false });
    if (!context) return;
    const gl = context;
    const vertex = gl.createShader(gl.VERTEX_SHADER);
    const fragment = gl.createShader(gl.FRAGMENT_SHADER);
    const program = gl.createProgram();
    const points = gl.createBuffer();
    if (!vertex || !fragment || !program || !points) {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteProgram(program);
      gl.deleteBuffer(points);
      return;
    }
    const release = () => {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteProgram(program);
      gl.deleteBuffer(points);
    };
    gl.shaderSource(vertex, `#version 300 es
      layout(location=0) in vec2 position;
      layout(location=1) in vec4 grain;
      layout(location=2) in vec2 sizeDelay;
      uniform vec2 resolution;
      uniform float dpr, time;
      out vec4 ink;
      void main() {
        vec2 p = position / resolution * 2.0 - 1.0;
        gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
        gl_PointSize = sizeDelay.x * dpr;
        ink = vec4(grain.rgb, grain.a * smoothstep(sizeDelay.y, sizeDelay.y + 0.6, time));
      }`);
    gl.shaderSource(fragment, `#version 300 es
      precision mediump float;
      in vec4 ink;
      out vec4 pixel;
      void main() {
        float edge = smoothstep(0.15, 0.5, length(gl_PointCoord - 0.5));
        pixel = vec4(ink.rgb, ink.a * (1.0 - edge));
      }`);
    gl.compileShader(vertex);
    gl.compileShader(fragment);
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      release();
      return;
    }
    const resolution = gl.getUniformLocation(program, "resolution");
    const pixelRatio = gl.getUniformLocation(program, "dpr");
    const elapsed = gl.getUniformLocation(program, "time");
    const image = new Image();
    image.crossOrigin = "anonymous";
    let width = 0, height = 0, dpr = 1, raf = 0, last = 0, start = 0;
    let visible = false;
    let data = new Float32Array(0), rest = new Float32Array(0), velocity = new Float32Array(0);
    let pointer: { x: number; y: number; at: number; speed: number } | null = null;
    const stride = 8;
    const draw = (time: number) => {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, points);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      for (const [location, count, offset] of [[0, 2, 0], [1, 4, 2], [2, 2, 6]]) {
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, count, gl.FLOAT, false, stride * 4, offset * 4);
      }
      gl.uniform2f(resolution, width, height);
      gl.uniform1f(pixelRatio, dpr);
      gl.uniform1f(elapsed, time);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, data.length / stride);
    };
    const wake = () => {
      if (raf || !visible || !data.length || gl.isContextLost()) return;
      last = performance.now();
      if (!start) start = last;
      raf = requestAnimationFrame(step);
    };
    function step(now: number) {
      raf = 0;
      const dt = Math.min(0.033, (now - last) / 1000);
      const time = (now - start) / 1000;
      last = now;
      const moving = pointer && now - pointer.at < 150 ? pointer : null;
      const radius = Math.min(width, height) * 0.14 * (1 + Math.min(1, (moving?.speed ?? 0) / 2500));
      let energy = 0;
      for (let i = 0, j = 0; i < data.length; i += stride, j += 2) {
        if (time < data[i + 7]) continue;
        const dx = rest[j] - data[i], dy = rest[j + 1] - data[i + 1];
        let ax = 16 * dx - 6.2 * velocity[j], ay = 16 * dy - 6.2 * velocity[j + 1];
        if (moving) {
          const x = data[i] - moving.x, y = data[i + 1] - moving.y;
          const distance = Math.hypot(x, y);
          if (distance > 0.1 && distance < radius) {
            const push = 5200 * strength.current * (0.4 + Math.min(1.6, moving.speed / 1200)) * (1 - distance / radius) ** 2;
            ax += push * (x - y * 0.55) / distance;
            ay += push * (y + x * 0.55) / distance;
          }
        }
        velocity[j] += ax * dt;
        velocity[j + 1] += ay * dt;
        data[i] += velocity[j] * dt;
        data[i + 1] += velocity[j + 1] * dt;
        energy = Math.max(energy, Math.abs(velocity[j]) + Math.abs(velocity[j + 1]), 4 * (Math.abs(dx) + Math.abs(dy)));
      }
      draw(time);
      surface?.removeAttribute("hidden");
      if (visible && (time < 2.2 || energy > 1.2 || moving)) raf = requestAnimationFrame(step);
    }

    const build = () => {
      if (!image.naturalWidth || gl.isContextLost()) return;
      const { clientWidth: w, clientHeight: h } = box;
      if (!w || !h || (w === width && h === height && data.length)) return;
      const sample = document.createElement("canvas");
      sample.width = w;
      sample.height = h;
      const ctx = sample.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
      const imageWidth = image.naturalWidth * scale, imageHeight = image.naturalHeight * scale;
      ctx.drawImage(image, w / 2 - imageWidth * fx, h / 2 - imageHeight * fy, imageWidth, imageHeight);
      let pixels: Uint8ClampedArray;
      try {
        pixels = ctx.getImageData(0, 0, w, h).data;
      } catch {
        return;
      }

      const value = color.replace(/^#/, "");
      const rgb = parseInt(value.length === 3 ? value.replace(/./g, "$&$&") : value, 16);
      const mono = [(rgb >> 16 & 255) / 255, (rgb >> 8 & 255) / 255, (rgb & 255) / 255];
      const gap = 2.1 / Math.sqrt(Math.min(2, Math.max(0.5, density)));
      const attributes: number[] = [], targets: number[] = [];
      for (let y = gap / 2; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) {
          const px = Math.min(w - 1, Math.max(0, x + (Math.random() - 0.5) * gap));
          const py = Math.min(h - 1, Math.max(0, y + (Math.random() - 0.5) * gap));
          const index = (Math.floor(py) * w + Math.floor(px)) * 4;
          const alpha = pixels[index + 3] / 255;
          if (!alpha) continue;
          const r = pixels[index] / 255, g = pixels[index + 1] / 255, b = pixels[index + 2] / 255;
          const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          if (Math.random() > (mode === "photo" ? 0.64 + light * 0.34 : 0.015 + 0.97 * light ** 1.15)) continue;
          targets.push(px, py);
          attributes.push(
            start ? px : px - w * (0.12 + Math.random() * 0.4),
            start ? py : py + (Math.random() - 0.5) * h * 0.22,
            ...(mode === "mono" ? mono : [r, g, b]),
            alpha * (mode === "mono" ? 0.4 + 0.6 * light : 0.9),
            1.2 + light * 1.3 + Math.random() * 0.7,
            start ? 0 : px / w * 0.9 + Math.random() * 0.45,
          );
        }
      }
      if (!attributes.length) return;
      width = w;
      height = h;
      dpr = Math.min(2, devicePixelRatio || 1);
      surface.width = Math.round(w * dpr);
      surface.height = Math.round(h * dpr);
      gl.viewport(0, 0, surface.width, surface.height);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, mode === "mono" ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      data = new Float32Array(attributes);
      rest = new Float32Array(targets);
      velocity = new Float32Array(rest.length);
      if (start) draw(99);
      wake();
    };

    const move = (event: PointerEvent) => {
      const rect = box.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top, at = performance.now();
      const speed = pointer ? Math.hypot(x - pointer.x, y - pointer.y) * 1000 / Math.max(8, at - pointer.at) : 0;
      pointer = { x, y, at, speed };
      wake();
    };
    const leave = () => { pointer = null; };
    const press = (event: PointerEvent) => {
      const rect = box.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      const reach = Math.min(width, height) * 0.45;
      for (let i = 0, j = 0; i < data.length; i += stride, j += 2) {
        const dx = data[i] - x, dy = data[i + 1] - y, distance = Math.hypot(dx, dy);
        if (distance < 0.1 || distance >= reach) continue;
        const impulse = 900 * strength.current * (1 - distance / reach);
        velocity[j] += dx / distance * impulse;
        velocity[j + 1] += dy / distance * impulse;
      }
      wake();
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const showFallback = () => { stop(); surface.setAttribute("hidden", ""); };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else stop();
    });
    const resize = new ResizeObserver(build);
    intersection.observe(box);
    resize.observe(box);
    box.addEventListener("pointermove", move, { passive: true });
    box.addEventListener("pointerleave", leave);
    box.addEventListener("pointerdown", press, { passive: true });
    surface.addEventListener("webglcontextlost", showFallback);
    image.onload = build;
    image.src = src;
    return () => {
      showFallback();
      image.onload = null;
      intersection.disconnect();
      resize.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointerdown", press);
      surface.removeEventListener("webglcontextlost", showFallback);
      release();
    };
  }, [src, color, mode, density, fx, fy]);

  return (
    <div ref={host} role="img" aria-label={alt} className={`relative size-full overflow-hidden [&:has(canvas:not([hidden]))>img]:invisible ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: `${fx * 100}% ${fy * 100}%` }} />
      <canvas ref={canvas} hidden className="absolute inset-0 size-full" />
    </div>
  );
}

export default GrainDissolve;

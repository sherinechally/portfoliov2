import { guideSystemPrompt } from '@/lib/guide-knowledge'
import { GUIDE_LIMITS, type GuideMessage } from '@/lib/guide-chat'

export const runtime = 'nodejs'
export const maxDuration = 30

const UPSTREAM_TIMEOUT_MS = 20_000

/* Best-effort limits. Each server instance keeps its own counts, so the hard cap on cost is the spend limit
 * set with the provider (Gemini's free tier simply stops). */
const PER_MINUTE = 8
const PER_DAY = 60
const DAY_MS = 86_400_000
const visits = new Map<string, number[]>()

function limited(ip: string) {
  const now = Date.now()
  const recent = (visits.get(ip) ?? []).filter((time) => now - time < DAY_MS)
  const blocked = recent.length >= PER_DAY || recent.filter((time) => now - time < 60_000).length >= PER_MINUTE
  if (!blocked) recent.push(now)
  visits.delete(ip)
  visits.set(ip, recent)
  if (visits.size > 5000) visits.delete(visits.keys().next().value as string)
  return blocked
}

const fail = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })

/** The last few turns, trimmed and checked. Returns null for anything the page itself would not send. */
function readMessages(body: unknown): GuideMessage[] | null {
  const input = (body as { messages?: unknown } | null)?.messages
  if (!Array.isArray(input) || input.length % 2 === 0 || input.length > GUIDE_LIMITS.turns) return null
  const messages: GuideMessage[] = []
  for (const [index, item] of input.entries()) {
    const role = index % 2 ? 'assistant' : 'user'
    if (item?.role !== role || typeof item.content !== 'string') return null
    const content = item.content.trim()
    if (!content || content.length > (role === 'user' ? GUIDE_LIMITS.question : GUIDE_LIMITS.answer)) return null
    messages.push({ role, content })
  }
  return messages
}

function sameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    return new URL(origin).host === (request.headers.get('x-forwarded-host') ?? request.headers.get('host'))
  } catch {
    return false
  }
}

type Provider = {
  url: string
  headers: Record<string, string>
  body: unknown
  /** The visible text in one streamed event, or an error. */
  read: (event: any) => { text?: string; error?: string }
}

/** Gemini when GEMINI_API_KEY is set, otherwise Claude when ANTHROPIC_API_KEY is. GUIDE_MODEL overrides the model. */
function provider(messages: GuideMessage[]): Provider | null {
  const { GEMINI_API_KEY, ANTHROPIC_API_KEY, GUIDE_MODEL } = process.env
  if (GEMINI_API_KEY) {
    const model = GUIDE_MODEL || 'gemini-3.5-flash-lite'
    return {
      url: `${process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com'}/v1beta/models/${model}:streamGenerateContent?alt=sse`,
      headers: { 'x-goog-api-key': GEMINI_API_KEY },
      body: {
        system_instruction: { parts: [{ text: guideSystemPrompt }] },
        contents: messages.map(({ role, content }) => ({ role: role === 'user' ? 'user' : 'model', parts: [{ text: content }] })),
        // Flash-Lite barely thinks by default. The extra room covers the times it does, since thinking counts here.
        generationConfig: { maxOutputTokens: 1200 },
      },
      read: (event) => event.error
        ? { error: event.error.status }
        : { text: (event.candidates?.[0]?.content?.parts ?? []).filter((part: any) => part.text && !part.thought).map((part: any) => part.text).join('') },
    }
  }
  if (ANTHROPIC_API_KEY) {
    const model = GUIDE_MODEL || 'claude-haiku-5-5'
    return {
      url: `${process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com'}/v1/messages`,
      headers: { 'x-api-key': ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: {
        model,
        // Haiku answers directly. Models that always think need room for it inside max_tokens.
        ...(model === 'claude-haiku-5-5' ? { max_tokens: 500, thinking: { type: 'disabled' } } : { max_tokens: 2500 }),
        stream: true,
        // The notes are identical on every request, so they are cached and repeat questions cost far less.
        system: [{ type: 'text', text: guideSystemPrompt, cache_control: { type: 'ephemeral' } }],
        messages,
      },
      read: (event) => event.type === 'error'
        ? { error: event.error?.type }
        : { text: event.type === 'content_block_delta' && event.delta?.type === 'text_delta' ? event.delta.text : '' },
    }
  }
  return null
}

/** Turns the provider's server-sent events into plain text chunks. */
function textStream(upstream: ReadableStream<Uint8Array>, read: Provider['read']) {
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  let buffer = ''
  let started = false
  const send = (line: string, controller: TransformStreamDefaultController<Uint8Array>) => {
    if (!line.startsWith('data:')) return true
    const { text, error } = read(JSON.parse(line.slice(5)))
    if (text) {
      started = true
      controller.enqueue(encoder.encode(text))
    }
    if (!error) return true
    console.error('[guide] stream error', error)
    // Part of an answer is still useful, so it is kept and closed off. With nothing sent, the page falls back.
    if (started) {
      controller.enqueue(encoder.encode("\n\nThe connection dropped there. Ask again and I'll pick it up."))
      controller.terminate()
    } else controller.error(new Error('The model stream failed'))
    return false
  }
  return upstream.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true })
      const lines = buffer.split(/\r?\n/)
      buffer = lines.pop() ?? ''
      for (const line of lines) if (!send(line, controller)) return
    },
    flush(controller) {
      send(buffer, controller)
    },
  }))
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, 'forbidden')

  const raw = await request.text()
  if (raw.length > 20_000) return fail(413, 'too_long')
  let messages: GuideMessage[] | null = null
  try {
    messages = readMessages(JSON.parse(raw))
  } catch {}
  if (!messages) return fail(400, 'bad_request')

  const model = provider(messages)
  if (!model) {
    console.error('[guide] Set GEMINI_API_KEY (or ANTHROPIC_API_KEY)')
    return fail(503, 'not_configured')
  }

  const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
  if (limited(ip)) return fail(429, 'rate_limited')

  const timeout = new AbortController()
  const timer = setTimeout(() => timeout.abort(), UPSTREAM_TIMEOUT_MS)
  try {
    const upstream = await fetch(model.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...model.headers },
      body: JSON.stringify(model.body),
      signal: AbortSignal.any([request.signal, timeout.signal]),
    })
    if (!upstream.ok || !upstream.body) {
      const detail = await upstream.json().catch(() => null)
      console.error('[guide] API error', upstream.status, detail?.error?.status ?? detail?.error?.type, detail?.error?.message)
      return upstream.status === 429 ? fail(503, 'quota') : fail(502, 'upstream')
    }
    return new Response(textStream(upstream.body, model.read), {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' },
    })
  } catch (error) {
    if (!request.signal.aborted) console.error('[guide] request failed', error instanceof Error ? error.name : error)
    return fail(502, 'upstream')
  } finally {
    clearTimeout(timer)
  }
}

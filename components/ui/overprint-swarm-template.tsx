'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import DottedTrailCursor from '@/components/ui/dotted-trail-cursor'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Code2, Network, Mail, MapPin, Play } from 'lucide-react'
import { PortfolioHero } from '@/components/ui/portfolio-hero'
import { GrainDissolve } from '@/components/ui/grain-dissolve'
import { WorksWheel, type WorksWheelItem } from '@/components/ui/works-wheel'
import { portfolio, resumeText } from '@/lib/portfolio-data'

gsap.registerPlugin(ScrollTrigger)

const nav = [
  ['About', '#about'], ['Projects', '#projects'], ['Experience', '#experience'],
  ['Skills', '#skills'], ['Education', '#education'], ['Contact', '#contact'],
] as const
const collaborators = [
  { name: 'Backend', color: '#2189e8', task: 'laying the architecture' },
  { name: 'AI / ML', color: '#f238a5', task: 'tuning retrieval + models' },
  { name: 'Security', color: '#00a39b', task: 'checking every handoff' },
  { name: 'Research', color: '#8660df', task: 'annotating the evidence' },
  { name: 'Systems', color: '#f07532', task: 'connecting the services' },
  { name: 'Design', color: '#d5a900', task: 'setting the type' },
]
const inkColor: Record<string, string> = { blue: '#1687e8', pink: '#ed3c9d', teal: '#00a39b', purple: '#8861e4', orange: '#ef7133' }

function Mark({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`crop-marks ${className}`}><i /><i /><i /><i /></span>
}

const wheelTitle: Record<string, string> = {
  'reflective-hybrid-rag': 'Hybrid RAG',
  'quant-aware-action-chunking': 'Action Chunking',
  'agentic-ai-governance': 'AI Governance',
  'ai-incident-tracker': 'Incident Tracker',
  'pruning-data-poisoning': 'Pruned Networks',
  'contextual-content-moderation': 'Content Moderation',
}

/** Skill labels whose project or role tag is worded differently. */
const skillTag: Record<string, string> = {
  'INT8 Quantization': 'INT8',
  'Model Pruning': 'Pruning',
  'OWASP Agentic AI Controls': 'OWASP',
  'REST APIs': 'APIs',
}
const tagged = (items: readonly { tags: readonly string[] }[], tag: string) => items.some((item) => item.tags.includes(tag))

/** A skill opens the projects that use it, or the role where it was used. With neither, it is just a label. */
function skillTarget(skill: string) {
  const tag = skillTag[skill] ?? skill
  if (tagged(portfolio.projects, tag)) return { tag, section: 'projects' } as const
  if (tagged(portfolio.experience, tag)) return { tag, section: 'experience' } as const
  return null
}

function wheelItemsFor(projects: typeof portfolio.projects): WorksWheelItem[] {
  return projects.flatMap((project) => {
    const image = project.previews?.[0]?.src ?? project.shots?.[0]?.src
    if (!image) return []
    return [{ title: wheelTitle[project.slug] ?? project.title, image, href: `/projects/${project.slug}` }]
  })
}

function SectionHeading({ index, label, title, id }: { index: string; label: string; title: string; id: string }) {
  return <div className="section-heading"><p className="eyebrow"><span>{index} —</span> {label}</p><h2 id={id}>{title}</h2></div>
}

export default function OverprintSwarmTemplate() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [filter, setFilter] = useState<string | null>(null)
  const [quickView] = useState(false)
  const [tourStep, setTourStep] = useState<number | null>(null)
  const sections = useMemo(() => nav.map(([name, href]) => ({ name, href })), [])
  const visibleProjects = useMemo(() => filter ? portfolio.projects.filter((project) => project.tags.includes(filter)) : portfolio.projects, [filter])
  const resumeHref = `data:text/plain;charset=utf-8,${encodeURIComponent(resumeText())}`
  const [activeSection, setActiveSection] = useState<string | null>(null)

  useEffect(() => {
    const ids = nav.map(([, href]) => href.slice(1))
    let frame = 0
    const update = () => {
      frame = 0
      const marker = window.innerHeight * 0.35
      let current: string | null = null
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= marker) current = id
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom) current = ids[ids.length - 1]
      setActiveSection(current)
      const target = current ? `/#${current}` : '/'
      if (window.location.pathname + window.location.hash !== target) {
        window.history.replaceState(window.history.state, '', target)
      }
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root || quickView || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      const hero = root.querySelector<HTMLElement>('.hero-run')
      const title = root.querySelector<HTMLElement>('.hero-title')
      const bluePlate = root.querySelector<HTMLElement>('.title-blue')
      const pinkPlate = root.querySelector<HTMLElement>('.title-pink')
      const glyphs = [...root.querySelectorAll<HTMLElement>('.title-blue .hero-glyph')]
      if (hero && title && bluePlate && pinkPlate) {
      gsap.fromTo(glyphs, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.18, stagger: 0.025, ease: 'power2.out', delay: 0.2 })
      const loadingMessage = root.querySelector<HTMLElement>('.loading-message')
      const loadingCount = root.querySelector<HTMLElement>('.loading-count')
      const loadingBar = root.querySelector<HTMLElement>('.loading-line i')
      const loadingMessages = ['Initializing workspace…', 'Connecting systems…', 'Loading intelligence…', 'Ready to build.', 'Scroll to explore ↓']
      gsap.timeline({ scrollTrigger: {
        trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.8,
        onUpdate: (trigger) => {
          const step = Math.min(loadingMessages.length - 1, Math.floor(trigger.progress * loadingMessages.length))
          if (loadingMessage) loadingMessage.textContent = loadingMessages[step]
          if (loadingCount) loadingCount.textContent = `${String(step + 1).padStart(2, '0')} / 0${loadingMessages.length}`
          if (loadingBar) loadingBar.style.width = `${Math.max(18, trigger.progress * 100)}%`
        },
      } })
        .fromTo(title, { scale: 0.88, y: 34 }, { scale: 1, y: 0, ease: 'none' }, 0)
        .fromTo(pinkPlate, { x: 0, y: 0 }, { x: 7, y: 5, ease: 'none' }, 0.15)
        .fromTo(bluePlate, { x: 0, y: 0 }, { x: -2, y: -2, ease: 'none' }, 0.15)

      }
      root.querySelectorAll<HTMLElement>('[data-assemble]').forEach((element) => {
        gsap.fromTo(element, { y: 36, opacity: 0, scale: 0.96, rotate: Number(element.dataset.tilt ?? 0) }, {
          y: 0, opacity: 1, scale: 1, rotate: 0, ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 88%', end: 'top 54%', scrub: 0.6 },
        })
      })
      root.querySelectorAll<HTMLElement>('.selection-frame').forEach((frame) => gsap.fromTo(frame, { opacity: 0, scale: 0.96 }, {
        opacity: 1, scale: 1, ease: 'none',
        scrollTrigger: { trigger: frame.parentElement, start: 'top 84%', end: 'top 58%', scrub: 0.6 },
      }))
      root.querySelectorAll<HTMLElement>('.project-stamp').forEach((stamp) => gsap.fromTo(stamp, { scale: 1.6, rotate: -10, opacity: 0 }, {
        scale: 1, rotate: -4, opacity: 1, ease: 'back.out(2)',
        scrollTrigger: { trigger: stamp.parentElement, start: 'top 84%', end: 'top 63%', scrub: 0.6 },
      }))
      root.querySelectorAll<HTMLElement>('.section-rule').forEach((rule) => gsap.fromTo(rule, { scaleX: 0 }, {
        scaleX: 1, transformOrigin: 'left center', ease: 'none',
        scrollTrigger: { trigger: rule.parentElement, start: 'top 82%', end: 'top 55%', scrub: 0.7 },
      }))
      root.querySelectorAll<HTMLElement>('.stat-stamp').forEach((stamp) => gsap.fromTo(stamp, { scale: 1.3, rotate: -12, opacity: 0 }, {
        scale: 1, rotate: 0, opacity: 1, ease: 'back.out(2)',
        scrollTrigger: { trigger: stamp, start: 'top 88%', end: 'top 70%', scrub: 0.7 },
      }))
    }, root)
    return () => ctx.revert()
  }, [quickView])

  const startTour = () => {
    setTourStep(0)
    document.querySelector('#about')?.scrollIntoView({ behavior: quickView ? 'instant' : 'smooth' })
  }
  const advanceTour = () => {
    if (tourStep === null) return
    const next = tourStep + 1
    if (next >= sections.length) { setTourStep(null); return }
    setTourStep(next)
    document.querySelector(sections[next].href)?.scrollIntoView({ behavior: quickView ? 'instant' : 'smooth' })
  }

  return (
    <main ref={rootRef} className={`overprint-portfolio${quickView ? ' recruiter-view' : ''}`}>
      <DottedTrailCursor
        className="site-trail-cursor"
        colorA="#ff5cbc"
        colorB="#3b96ff"
        backgroundColor="#000000"
        dotColor="#38343d"
        activeDotColor="#111014"
        dotSpacing={34}
        dotRadius={0.9}
        headRadius={46}
        glowRadius={180}
      />
      <div className="paper-grain" aria-hidden="true" />
      <div className="hero-run" id="top">
        <section className="hero-stage agent-hero" aria-label="Portfolio guide">
          <header className="masthead">
            <a href="/" className="brand" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>SHERINE CHALLY<span>®</span></a>
            <nav aria-label="Main navigation">{nav.map(([label, href]) => <a href={`/${href}`} key={href} aria-current={activeSection === href.slice(1) ? 'location' : undefined}>{label}</a>)}</nav>
            <a className="top-contact" href="#projects">THE PROJECTS <ArrowDown size={14} /></a>
          </header>
          <PortfolioHero />
        </section>
      </div>

      <section className="identity-strip" aria-label="Collaborator disciplines"><span className="eyebrow">A COLLABORATIVE CANVAS</span>{collaborators.map((person) => <span key={person.name} className="identity-item"><i style={{ background: person.color }} />{person.name}<small>{person.task}</small></span>)}<button className="quiet-button" onClick={startTour}><Play size={13} /> Guided tour</button></section>

      <section className="portfolio-section about-section" id="about" aria-labelledby="about-title">
        <i className="section-rule" aria-hidden="true" />
        <div className="about-layout">
          <div className="about-text">
            <SectionHeading index="01" label="THE ENGINEER" title="I build systems that are scalable, intelligent, and trustworthy." id="about-title" />
            <div className="about-copy">
              <p>{portfolio.about}</p>
              <p>{portfolio.interests}</p>
            </div>
          </div>
          <div className="about-portrait">
            <GrainDissolve src="/sherine-portrait-bw.webp" alt="Black-and-white portrait of Sherine Chally" mode="photo" density={1.4} />
          </div>
        </div>
      </section>

      <section className="portfolio-section projects-section works-section" id="projects" aria-label="Selected work">
        {filter && <div className="project-controls works-filter"><p>Showing projects tagged {filter}.</p><button className="filter-reset" onClick={() => setFilter(null)}>Clear filter · {filter}</button></div>}
        {visibleProjects.length > 0 ? <WorksWheel key={filter ?? 'all'} className="dark works-wheel" items={wheelItemsFor(visibleProjects)} label="Projects" action="Read" /> : <p className="empty-filter">No projects use that technology. <button onClick={() => setFilter(null)}>Show all projects</button></p>}
      </section>

      <section className="portfolio-section experience-section" id="experience" aria-labelledby="experience-title">
        <i className="section-rule" aria-hidden="true" /><SectionHeading index="03" label="THE JOURNEY" title="Experience, Engineered." id="experience-title" />
        <div className="experience-list">{portfolio.experience.filter((item) => item.organization !== 'Morgan Stanley').map((item, index) => <article className="experience-item" key={`${item.role}-${item.dates}`} data-assemble><div className="experience-year">{item.year}<span> / 0{index + 1}</span></div><div className="experience-main"><p className="experience-date">{item.dates}</p><h3>{item.role}</h3><p className="experience-org">{item.organization}</p><ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul><div className="tag-list">{item.tags.map((tag) => <span className="tech-tag static-tag" key={tag}>{tag}</span>)}</div></div><span className="timeline-node" aria-hidden="true" /></article>)}
          <article className="experience-item morgan-progression" data-assemble><div className="experience-year">2022–2025<span> / 03</span></div><div className="experience-main"><details className="company-accordion" open><summary><span>Morgan Stanley</span><small>THREE CONNECTED MILESTONES</small></summary><div className="role-milestones">{portfolio.experience.filter((item) => item.organization === 'Morgan Stanley').map((item) => <section className="role-milestone" key={item.role}><p className="experience-date">{item.dates}</p><h3>{item.role}</h3><ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul><div className="tag-list">{item.tags.map((tag) => <span className="tech-tag static-tag" key={tag}>{tag}</span>)}</div></section>)}</div></details></div><span className="timeline-node" aria-hidden="true" /></article>
        </div>
      </section>

      <section className="portfolio-section skills-section" id="skills" aria-labelledby="skills-title">
        <i className="section-rule" aria-hidden="true" /><SectionHeading index="04" label="THE TOOLKIT" title="Tools of the Trade." id="skills-title" />
        <div className="toolkit-grid">{portfolio.skills.map((group, index) => <article className={`toolkit-card ink-${group.ink}`} key={group.category} data-assemble data-tilt={index % 2 ? 3 : -3}><span className="toolkit-index">INK PLATE 0{index + 1}</span><h3>{group.category}</h3><div className="toolkit-labels">{group.items.map((item) => {
          const target = skillTarget(item)
          if (!target) return <span key={item} className="tool-label is-static">{item}</span>
          return <button key={item} className="tool-label" onClick={() => { if (target.section === 'projects') setFilter(target.tag); document.getElementById(target.section)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }) }} aria-label={target.section === 'projects' ? `Show projects that use ${item}` : `Show the role where I used ${item}`}>{item}</button>
        })}</div></article>)}</div>
        <p className="toolkit-note">A working toolkit, not a scorecard. Select an underlined label to see where I used it.</p>
      </section>

      <section className="portfolio-section education-section" id="education" aria-labelledby="education-title">
        <i className="section-rule" aria-hidden="true" /><SectionHeading index="05" label="ALWAYS LEARNING" title="Learning is part of the system." id="education-title" />
        <div className="academic-grid">{portfolio.education.map((record, index) => <article className="academic-card" key={record.institution} data-assemble data-tilt={index ? 3 : -3}><div className="academic-header"><span>ACADEMIC RECORD / 0{index + 1}</span><span className="academic-seal">{index ? 'SRM' : 'UCLA'}</span></div><p className="academic-date">{record.date}</p><h3>{record.degree}</h3><p className="academic-school">{record.institution}</p><span className="academic-stamp">{record.stamp}</span><div className="academic-rule" /><p className="eyebrow">SELECTED COURSEWORK</p><ul>{record.coursework.map((course) => <li key={course}>{course}</li>)}</ul></article>)}</div>
        <div className="record-list" data-assemble>
          <p className="eyebrow">PUBLICATION</p>
          {portfolio.publications.map((paper) => <a className="record-row" key={paper.href} href={paper.href} target="_blank" rel="noreferrer"><span><strong>{paper.title}</strong><small>{paper.authors}. {paper.summary}</small></span><em>{paper.venue} · {paper.date} <ArrowUpRight size={14} aria-hidden="true" /></em></a>)}
          <p className="eyebrow">CERTIFICATIONS</p>
          {portfolio.certifications.map((item) => <div className="record-row" key={item.title}><span><strong>{item.title}</strong></span><em>{item.date}</em></div>)}
        </div>
      </section>

      <footer className="closing-section" id="contact" aria-labelledby="contact-title">
        <i className="section-rule" aria-hidden="true" /><p className="eyebrow">06 — WHAT&apos;S NEXT</p><h2 id="contact-title"><span>Let&apos;s build</span><span className="closing-accent">something</span><span>meaningful.</span></h2><p className="closing-copy">Interested in software engineering, AI/ML, and building secure, responsible intelligent systems.</p>
        <div className="contact-grid"><a href={`mailto:${portfolio.email}`}><Mail size={17} /><span>{portfolio.email}</span><ArrowUpRight size={15} /></a><a href={portfolio.github} target="_blank" rel="noreferrer"><Code2 size={17} /><span>GitHub / @sherinechally</span><ArrowUpRight size={15} /></a><a href={portfolio.linkedin} target="_blank" rel="noreferrer"><Network size={17} /><span>LinkedIn / sherinechally</span><ArrowUpRight size={15} /></a><a href={resumeHref} download="Sherine-Chally-Resume.txt"><ArrowDown size={17} /><span>Download résumé · TXT</span><ArrowDownRight size={15} /></a><span className="location-line"><MapPin size={17} />{portfolio.location}</span></div>
        <div className="footer-bottom"><span>DESIGNED WITH INTENTION. BUILT WITH CURIOSITY.</span><a href="#top">BACK TO THE TOP ↑</a></div><Mark className="footer-crops" />
      </footer>

      {tourStep !== null && <aside className="tour-card" role="group" aria-label="Guided portfolio tour" aria-live="polite"><span className="tour-count">GUIDED TOUR · {String(tourStep + 1).padStart(2, '0')} / {String(sections.length).padStart(2, '0')}</span><strong>{sections[tourStep].name}</strong><p>{tourStep === 0 ? 'Start with the engineering principles behind the work.' : `Explore ${sections[tourStep].name.toLowerCase()} through the portfolio.`}</p><div><button onClick={advanceTour}>{tourStep === sections.length - 1 ? 'Finish tour' : 'Next section'} <ArrowRight size={14} /></button><button onClick={() => setTourStep(null)}>Exit</button></div></aside>}
    </main>
  )
}

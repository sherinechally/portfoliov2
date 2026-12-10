import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { portfolio } from '@/lib/portfolio-data'

type Props = { params: Promise<{ slug: string }> }

function findProject(slug: string) {
  return portfolio.projects.find((project) => project.slug === slug)
}

export function generateStaticParams() {
  return portfolio.projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = findProject(slug)
  if (!project) return { title: 'Project — Sherine Chally' }
  return {
    title: `${project.title} — Sherine Chally`,
    description: project.tagline,
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = findProject(slug)
  if (!project) notFound()

  const sections = [
    ['idea', project.study.idea],
    ['implementation', project.study.implementation],
    ['thoughts', project.study.thoughts],
  ] as const

  return (
    <main className="overprint-portfolio study-page">
      <div className="paper-grain" aria-hidden="true" />
      <header className="study-bar">
        <Link href="/#projects" className="brand">Sherine Chally</Link>
        <span>Project {project.number}</span>
        <span>{project.category}</span>
      </header>
      <article className="study">
        <h1>{project.title}</h1>
        <p className="study-links">
          <Link href="/#projects">projects</Link>
          {project.href && <a href={project.href} target="_blank" rel="noreferrer">github</a>}
        </p>
        <p className="study-tagline">{project.tagline}</p>
        <div className="study-lead">
          {project.lead.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        {project.clips && (
          <div className="study-clips">
            {project.clips.map((clip) => (
              <figure key={clip.src}>
                <video src={clip.src} controls loop muted playsInline preload="metadata" aria-label={clip.label} />
                <figcaption>{clip.label}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {project.shots && (
          <div className="study-shots">
            {project.shots.map((shot) => (
              <figure key={shot.src}>
                <div className="shot-frame">
                  <img src={shot.src} alt={shot.alt} />
                </div>
                <figcaption>{shot.label}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {project.organization && <p className="study-with">{project.organization}</p>}
        {sections.map(([heading, paragraphs]) => (
          <section className="study-section" key={heading} aria-labelledby={`${project.slug}-${heading}`}>
            <h2 id={`${project.slug}-${heading}`}>{heading}</h2>
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {heading === 'implementation' && [...(project.metrics ? [project.metrics] : []), ...(project.tables ?? [])].map((table) => (
              <div key={table.caption}>
                <div className="study-table-wrap">
                  <table className="study-table">
                    <caption>{table.caption}</caption>
                    <thead>
                      <tr>{table.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
                    </thead>
                    <tbody>
                      {table.rows.map((row) => (
                        <tr key={row.join('|')}>{row.map((cell, index) => <td key={`${row[0]}-${index}`}>{cell}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="study-note">{table.note}</p>
              </div>
            ))}
          </section>
        ))}
      </article>
    </main>
  )
}

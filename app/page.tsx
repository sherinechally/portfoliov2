import type { Metadata } from 'next'
import ResumePortfolio from '@/components/resume-portfolio'
import { portfolio } from '@/lib/portfolio-data'
import { siteUrl } from '@/lib/site'

export const metadata: Metadata = { alternates: { canonical: '/' } }

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: portfolio.name,
  url: siteUrl,
  jobTitle: 'Software Engineer',
  email: `mailto:${portfolio.email}`,
  sameAs: [portfolio.github, portfolio.linkedin],
  alumniOf: portfolio.education.map((school) => ({ '@type': 'CollegeOrUniversity', name: school.institution })),
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <ResumePortfolio />
    </>
  )
}

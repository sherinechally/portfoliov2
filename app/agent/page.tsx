import type { Metadata } from 'next'
import Link from 'next/link'
import { PortfolioHero } from '@/components/ui/portfolio-hero'

export const metadata: Metadata = {
  alternates: { canonical: '/agent' },
  title: 'Guide — Sherine Chally',
  description: 'A guide to the portfolio. Ask for a short tour of the projects, the safety work, or the experience.',
}

export default function AgentPage() {
  return (
    <div className="agent-page">
      <PortfolioHero />
      <Link href="/#projects" className="agent-back">The projects ↓</Link>
    </div>
  )
}

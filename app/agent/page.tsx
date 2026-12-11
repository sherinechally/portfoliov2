import type { Metadata } from 'next'
import Link from 'next/link'
import { PortfolioHero } from '@/components/ui/portfolio-hero'

export const metadata: Metadata = {
  title: 'Guide — Sherine Chally',
  description: 'A guide to the portfolio. Ask for a short tour of the studies, the safety work, or the experience.',
}

export default function AgentPage() {
  return (
    <div className="agent-page">
      <PortfolioHero />
      <Link href="/#projects" className="agent-back">The studies ↓</Link>
    </div>
  )
}

'use client'

import { PromptBondScene } from '@/components/ui/prompt-bond'
import { openGuide, portfolioGuide } from '@/lib/portfolio-guide'

export function PortfolioHero({ className = '' }: { className?: string }) {
  return (
    <div className={`portfolio-hero dark ${className}`.trim()} data-mode="dark">
      <PromptBondScene guide={portfolioGuide} onGuide={openGuide} />
    </div>
  )
}

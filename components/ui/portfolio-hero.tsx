'use client'

import { useState } from 'react'
import { PromptBondScene } from '@/components/ui/prompt-bond'
import { openGuide, portfolioGuide } from '@/lib/portfolio-guide'

export function PortfolioHero({ className = '' }: { className?: string }) {
  const [mode, setMode] = useState<'light' | 'dark'>('light')
  return (
    <div className={`portfolio-hero${mode === 'dark' ? ' dark' : ''} ${className}`.trim()} data-mode={mode}>
      <PromptBondScene guide={portfolioGuide} onGuide={openGuide} onModeChange={setMode} />
    </div>
  )
}

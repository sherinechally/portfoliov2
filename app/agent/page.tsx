import type { Metadata } from 'next'
import Link from 'next/link'
import { PromptBondScene } from '@/components/ui/prompt-bond'

export const metadata: Metadata = {
  title: 'Prompt Bond — Sherine Chally',
  description: 'An illustrative prompt lifecycle. A thought bonds with memory, teammates, and the work that stays.',
}

export default function AgentPage() {
  return (
    <div className="agent-page">
      <Link href="/" className="agent-back">← Portfolio</Link>
      <PromptBondScene />
    </div>
  )
}

export type GuideMessage = { role: 'user' | 'assistant'; content: string }

/** Shared by the page and the API route. `question` leaves room for a pasted role summary. */
export const GUIDE_LIMITS = { question: 600, answer: 4000, turns: 9 } as const

/** Sends the conversation and reports the answer as it grows. Rejects with the HTTP status when the guide can't answer. */
export async function askGuide(messages: GuideMessage[], signal: AbortSignal, onText: (text: string) => void) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
    signal,
  })
  if (!response.ok || !response.body) throw new GuideError(response.status)
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    text += decoder.decode(value, { stream: true })
    onText(text)
  }
  if (!text.trim()) throw new GuideError(502)
  return text
}

export class GuideError extends Error {
  constructor(readonly status: number) {
    super(`The guide answered with ${status}`)
  }
}

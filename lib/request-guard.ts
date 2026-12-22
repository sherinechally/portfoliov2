const DAY_MS = 86_400_000

/**
 * A per-visitor limit. Each server instance keeps its own counts, so treat it as a brake on casual abuse, not a hard cap.
 * Returns true when the visitor is over the limit, and counts the visit otherwise.
 */
export function createLimit(windowMs: number, perWindow: number, perDay: number) {
  const visits = new Map<string, number[]>()
  return (request: Request) => {
    const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
    const now = Date.now()
    const recent = (visits.get(ip) ?? []).filter((time) => now - time < DAY_MS)
    const blocked = recent.length >= perDay || recent.filter((time) => now - time < windowMs).length >= perWindow
    if (!blocked) recent.push(now)
    visits.delete(ip)
    visits.set(ip, recent)
    if (visits.size > 5000) visits.delete(visits.keys().next().value as string)
    return blocked
  }
}

/** True when the request comes from a page on this site. */
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    return new URL(origin).host === (request.headers.get('x-forwarded-host') ?? request.headers.get('host'))
  } catch {
    return false
  }
}

export const fail = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })

import { createHash } from 'node:crypto'
import { checkBotId } from 'botid/server'
import { portfolio } from '@/lib/portfolio-data'
import { createLimit, fail, sameOrigin } from '@/lib/request-guard'
import { readResume } from '@/lib/resume-file'
import { siteUrl } from '@/lib/site'

export const runtime = 'nodejs'
export const maxDuration = 30

const limited = createLimit(3_600_000, 3, 10)

/** One plain address. Nothing here can carry a second recipient, a display name or a header. */
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i

function readForm(raw: string) {
  try {
    const { email, website } = JSON.parse(raw) as { email?: unknown; website?: unknown }
    const address = typeof email === 'string' ? email.trim().toLowerCase() : ''
    return { address: address.length <= 254 && EMAIL.test(address) ? address : null, trapped: Boolean(website) }
  } catch {
    return { address: null, trapped: false }
  }
}

async function isBot() {
  // BotID only runs on Vercel.
  if (!process.env.VERCEL) return false
  try {
    return (await checkBotId({ advancedOptions: { checkLevel: 'basic' } })).isBot
  } catch (error) {
    // If the check itself is down, the other limits still apply.
    console.error('[resume] BotID check failed', error instanceof Error ? error.message : error)
    return false
  }
}

/** Resend sends one email per key every 24 hours, whichever server handles the request. */
function send(key: string, email: Record<string, unknown>) {
  return fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': key,
    },
    body: JSON.stringify({ from: process.env.RESUME_FROM || `${portfolio.name} <resume@sherinechally.dev>`, ...email }),
    signal: AbortSignal.timeout(15_000),
  })
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, 'forbidden')
  const raw = await request.text()
  if (raw.length > 2000) return fail(413, 'too_long')
  const { address, trapped } = readForm(raw)
  // A filled hidden field means a script. It gets the normal answer and no email.
  if (trapped) return Response.json({ ok: true })
  if (!address) return fail(400, 'invalid_email')
  if (await isBot()) return fail(403, 'forbidden')
  if (!process.env.RESEND_API_KEY) {
    console.error('[resume] RESEND_API_KEY is not set')
    return fail(503, 'not_configured')
  }
  if (limited(request)) return fail(429, 'rate_limited')

  const day = new Date().toISOString().slice(0, 10)
  const id = createHash('sha256').update(`${address}|${day}`).digest('hex')
  try {
    const sent = await send(`resume-${id}`, {
      to: [address],
      reply_to: portfolio.email,
      subject: `${portfolio.name}'s résumé`,
      text: `Hi,

Thanks for your interest. The résumé you asked for on my portfolio is attached as a PDF.

You can reply to this email to reach me directly.

${portfolio.name}
${siteUrl}
${portfolio.linkedin}

You're getting this because someone entered this address at ${new URL(siteUrl).host}. If that wasn't you, you can ignore it. Your address isn't used for anything else.`,
      attachments: [{ filename: 'Sherine-Chally-Resume.pdf', content: await readResume() }],
    })
    // 409 means this address already had today's email, just from an earlier version of the PDF.
    if (!sent.ok && sent.status !== 409) {
      const detail = await sent.json().catch(() => null)
      console.error('[resume] Resend error', sent.status, detail?.name, detail?.message)
      return fail(503, 'not_sent')
    }
  } catch (error) {
    console.error('[resume] failed', error instanceof Error ? error.message : error)
    return fail(503, 'not_sent')
  }

  // The visitor already has their copy, so a failed note to Sherine is only logged.
  try {
    const note = await send(`resume-note-${id}`, {
      to: [portfolio.email],
      reply_to: address,
      subject: 'Someone asked for your résumé',
      text: `${address} asked for your résumé on ${new URL(siteUrl).host}, and it was sent to them.\n\nReply to this email to write to them.`,
    })
    if (!note.ok) console.error('[resume] note not sent', note.status)
  } catch (error) {
    console.error('[resume] note not sent', error instanceof Error ? error.message : error)
  }
  return Response.json({ ok: true })
}

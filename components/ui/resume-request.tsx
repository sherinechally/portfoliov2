'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, FileText } from 'lucide-react'
import { portfolio } from '@/lib/portfolio-data'

type State = 'idle' | 'sending' | 'sent' | 'invalid' | 'limited' | 'failed'

/** The résumé button and its popup. Any link to /#resume, including the ones the guide gives, opens it too. */
export function ResumeRequest() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [state, setState] = useState<State>('idle')
  const [sentTo, setSentTo] = useState('')

  const open = () => {
    setState((current) => current === 'sending' ? current : 'idle')
    if (!dialog.current?.open) dialog.current?.showModal()
  }

  useEffect(() => {
    const check = () => {
      if (window.location.hash !== '#resume') return
      window.history.replaceState(window.history.state, '', window.location.pathname)
      open()
    }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state === 'sending') return
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    setState('sending')
    try {
      const response = await fetch('/api/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website: form.get('website') }),
      })
      setSentTo(email)
      setState(response.ok ? 'sent' : response.status === 400 ? 'invalid' : response.status === 429 ? 'limited' : 'failed')
    } catch {
      setState('failed')
    }
  }

  const contact = <a href={`mailto:${portfolio.email}?subject=${encodeURIComponent('Résumé request')}`}>{portfolio.email}</a>

  return (
    <>
      <button type="button" className="resume-open" onClick={open} aria-haspopup="dialog">
        <FileText size={17} /><span>Get my résumé</span><ArrowUpRight size={15} />
      </button>
      <dialog ref={dialog} className="resume-dialog" aria-labelledby="resume-title" onClick={(event) => { if (event.target === dialog.current) dialog.current?.close() }}>
        <div className="resume-dialog-body">
          <h2 id="resume-title">{state === 'sent' ? 'Sent. Check your inbox.' : 'Get my résumé'}</h2>
          {state === 'sent' ? (
            <div role="status">
              <p>The PDF is on its way to <strong>{sentTo}</strong>. If it isn&apos;t there in a few minutes, check spam or write to {contact}.</p>
              <button type="button" className="resume-action" onClick={() => dialog.current?.close()}>Done</button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <p id="resume-note">I&apos;ll email you the PDF. Your address is only used to send it and to let me know who asked.</p>
              <label htmlFor="resume-email">Your email</label>
              <input id="resume-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={254} required autoFocus placeholder="you@company.com" aria-describedby="resume-note resume-error" aria-invalid={state === 'invalid'} onChange={() => { if (state !== 'sending') setState('idle') }} />
              <input className="resume-trap" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <p id="resume-error" className="resume-error" role="alert">
                {state === 'invalid' && "That address doesn't look right. Please check it."}
                {state === 'limited' && <>That&apos;s a few requests in a short time. Try again in an hour, or write to {contact}.</>}
                {state === 'failed' && <>It couldn&apos;t be sent just now. Write to {contact} and I&apos;ll send it myself.</>}
              </p>
              <div className="resume-actions">
                <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
                <button type="submit" className="resume-action" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send it'}</button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  )
}

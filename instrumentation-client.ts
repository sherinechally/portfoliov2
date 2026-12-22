import { initBotId } from 'botid/client/core'

// The invisible bot check only works on Vercel, so it stays off on a local machine.
if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname)) {
  initBotId({ protect: [{ path: '/api/resume', method: 'POST', advancedOptions: { checkLevel: 'basic' } }] })
}

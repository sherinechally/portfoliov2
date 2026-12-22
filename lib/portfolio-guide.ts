import { portfolio } from '@/lib/portfolio-data'
import { bot, file, mem, rep, skill, type GuideThing, type PortfolioGuide, type Story } from '@/components/ui/prompt-bond'

const projects = portfolio.projects

const rag = mem('hybrid RAG', '3× Hit Rate@1')
const robotics = mem('action chunking', '5.58× INT8')
const governance = rep('governance layer', '20/20 cases')
const incidents = file('incident tracker', 'for teachers')
const pruning = mem('pruned networks', '97.61% → 85.56%')
const moderation = skill('moderation', 'F1 0.717')
const morgan = mem('Morgan Stanley', '3.5 years')
const ucla = mem('UCLA MEng', 'data science')
const resume = file('résumé', 'one page')
const retrieval = skill('retrieval', 'dense and sparse')
const hands = skill('robotics', 'point-cloud policy')
const reader = bot('project reader', 'opens a project')
const checker = bot('safety reader', 'checks the claims')
const safety = skill('safety', 'approve, then act')
const studies = file('projects', 'six writeups')
const taste = mem('taste profile', 'sidecar memory')
const brief = mem('project brief', 'six projects')

const base: (GuideThing | null)[] = [
  rag, robotics, governance, incidents, pruning, moderation, morgan, ucla,
  resume, retrieval, hands, reader, checker, safety, studies, taste, null, null,
]

const overview = projects.map((project) => ({
  title: project.title,
  line: project.outcome,
  href: `/projects/${project.slug}`,
}))

const stories: Story[] = [
  {
    prompt: 'Summarize the projects.',
    keywords: ['summarize', 'summary', 'overview', 'projects', 'studies', 'rag', 'robot', 'chunk', 'prune', 'moderat', 'incident', 'govern'],
    memories: [rag, robotics],
    woven: [studies, retrieval],
    agents: [reader, checker],
    reach: 'Asked {0} for the writeups; {1} is checking the claims.',
    kept: brief,
    report: rep('Project overview', 'six projects'),
    reply: [
      'Six projects. Each one is a system, and each one has a number you can check.',
      'Retrieval, a robot policy, a governance layer, a classroom tracker, a pruning poison, and a moderator.',
      'The cards under this note are the short version. The projects have the rest.',
    ],
    noticed: 'A visitor asks for the short version first.',
    automation: 'Show the projects',
    href: '/#projects',
    overview,
  },
  {
    prompt: 'Where should I start?',
    keywords: ['start', 'first', 'begin', 'recommend'],
    memories: [governance, rag],
    woven: [studies, safety],
    agents: [reader, checker],
    reach: 'Pointed {0} at a first project; {1} is checking why it is first.',
    kept: brief,
    report: rep('Where to start', 'three doors'),
    reply: [
      'If you want the agent work, start with the governance layer. The agents propose. A person approves.',
      'If you want retrieval, the reflective RAG project is the one. A taste profile sits beside the raw history.',
      'The robotics project is the one about keeping the hand moving, then making the policy cheap enough to run.',
    ],
    noticed: 'Three doors, not six at once.',
    automation: 'Open the governance project',
    href: '/projects/agentic-ai-governance',
    overview: overview.filter((item) => /Governance|RAG|Chunking/.test(item.title)),
  },
  {
    prompt: "What's the safety work?",
    keywords: ['safety', 'responsible', 'approval', 'poison'],
    memories: [governance, moderation],
    woven: [studies, safety],
    agents: [checker, reader],
    reach: 'Asked {0} to check the claims; {1} is opening the projects.',
    kept: mem('safety brief', 'four projects'),
    report: rep('Safety map', 'four projects'),
    reply: [
      'The safety work is four projects, not one slogan.',
      'Agents can propose a refund, and a person still approves it. A supervisor reads the thread before the chatbot answers.',
      'A tracker for teachers of teenagers, and a poison that stays quiet until the network is pruned.',
    ],
    noticed: 'Safety here is a control you can point at.',
    automation: 'Show those projects',
    href: '/#projects',
    overview: overview.filter((item) => /Governance|Incident|Prun|Moderation/.test(item.title)),
  },
  {
    prompt: 'Walk through the experience.',
    keywords: ['experience', 'morgan', 'ucla', 'résumé', 'resume', 'background', 'job'],
    memories: [morgan, ucla],
    woven: [resume, studies],
    agents: [reader, checker],
    reach: 'Asked {0} for the page; {1} is checking the dates.',
    kept: mem('career note', 'kept just now'),
    report: rep('Experience note', '3.5 years, then UCLA'),
    reply: [
      'Three and a half years at Morgan Stanley, from analyst to Software Engineer II.',
      'Then the UCLA MEng in data science. That is where these projects come from.',
      'The résumé is the one-page version. The projects are the part I would walk you through.',
    ],
    noticed: 'The work history and the projects are the same person.',
    automation: 'See the experience',
    href: '/#experience',
    overview: [
      { title: 'Morgan Stanley', line: '3.5 years, analyst to Software Engineer II.', href: '/#experience' },
      { title: 'UCLA', line: 'MEng in Data Science, completed December 2026.', href: '/#education' },
      { title: 'Toolkit', line: 'The languages and systems the projects sit on.', href: '/#skills' },
      { title: 'Contact', line: portfolio.email, href: '/#contact' },
      { title: 'Résumé', line: 'Sent to your inbox as a PDF.', href: '/#resume' },
    ],
  },
]

export const portfolioGuide: PortfolioGuide = {
  headline: ['Start here.', "I'll show you around."],
  placeholder: 'Ask about the work…',
  stories,
  base,
  offline: offlineAnswer,
  followups: ['What did she do at Morgan Stanley?', 'What has she published?', "What's her tech stack?", 'Can I get her résumé?', 'How do I reach her?'],
}

/** Used when the live guide can't answer: no key, a rate limit, or a network failure. It only says what the page already says. */
function offlineAnswer(question: string, status?: number) {
  const q = question.toLowerCase()
  let match: Story | undefined, score = 0
  for (const story of stories) {
    if (story.prompt === question) { match = story; break }
    for (const word of story.keywords ?? []) if (word.length > score && q.includes(word)) { match = story; score = word.length }
  }
  const contact = `[email Sherine](mailto:${portfolio.email})`
  const lead = status === 429 ? "That's a lot of questions in a short time, so the live guide needs a break." : "The live guide can't answer right now."
  if (!match) return `${lead} You can browse [the projects](/#projects) or [her experience](/#experience), or ${contact}.`
  const links = (match.overview ?? []).slice(0, 5).map((item) => `- [${item.title}](${item.href}): ${item.line}`).join('\n')
  return `${lead} Here is the short version from the page.\n${match.reply.join(' ')}\n${links}`
}

export function openGuide(story: Story) {
  const href = story.href
  if (!href) return
  if (href.startsWith('/#')) {
    const id = href.slice(2)
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      history.pushState(null, '', href)
      return
    }
  }
  window.location.href = href
}

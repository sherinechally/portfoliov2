import type { ReactNode } from 'react'

/** Links the guide may show: pages on this site, email, and the three places the portfolio already points to. */
const SAFE_LINK = /^(\/(?!\/)|mailto:|https:\/\/(www\.)?(github\.com|linkedin\.com|arxiv\.org)\/)/

function inline(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/).map((part, index) => {
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part)
    if (link) {
      if (!SAFE_LINK.test(link[2])) return link[1]
      const external = link[2].startsWith('https:')
      return <a key={index} href={link[2]} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{link[1]}</a>
    }
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={index}>{part.slice(2, -2)}</strong>
    return part
  })
}

/** Renders the small part of markdown the guide uses: paragraphs, bullets, bold and links. */
export function GuideReply({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = []
  // A link still being streamed is held back until its closing bracket arrives.
  for (const line of text.replace(/\[[^\]]*(\]\([^)]*)?$/, '').split('\n')) {
    const item = /^\s*[-*•]\s+(.*)/.exec(line)
    const last = blocks[blocks.length - 1]
    if (item) {
      if (last?.list) last.lines.push(item[1])
      else blocks.push({ list: true, lines: [item[1]] })
    } else if (line.trim()) blocks.push({ list: false, lines: [line] })
  }
  return blocks.map((block, index) => block.list
    ? <ul key={index}>{block.lines.map((line, item) => <li key={item}>{inline(line)}</li>)}</ul>
    : <p key={index}>{inline(block.lines[0])}</p>)
}

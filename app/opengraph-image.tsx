import { ImageResponse } from 'next/og'

export const alt = 'Sherine Chally, Software Engineer, AI and ML'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, color: '#f3f4f4', background: 'linear-gradient(35deg, #2b2836 35%, #7a6da5)' }}>
      <div style={{ display: 'flex', fontSize: 30 }}>sherinechally.dev</div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize: 112, letterSpacing: -5 }}>Sherine Chally</div>
        <div style={{ display: 'flex', fontSize: 42, color: '#F0A4CC', marginTop: 12 }}>Software Engineer · AI &amp; ML</div>
      </div>
      <div style={{ display: 'flex', fontSize: 28 }}>3.5 years at Morgan Stanley. UCLA MEng in Data Science.</div>
    </div>,
    size,
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import type { ProjectShot } from '@/lib/portfolio-data'

export function StudyShots({ shots }: { shots: ProjectShot[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  return <ShotGallery shots={shots} openIndex={openIndex} onOpen={setOpenIndex} />
}

function ShotGallery({ shots, openIndex, onOpen }: { shots: ProjectShot[]; openIndex: number | null; onOpen: (index: number | null) => void }) {
  return (
    <>
      <div className={`study-shots${shots.length > 4 ? ' is-wrap' : ''}`}>
        {shots.map((shot, index) => (
          <figure key={shot.src}>
            <button type="button" className={`shot-frame${shot.fit === 'contain' ? ' fit-contain' : ''}`} onClick={() => onOpen(index)}>
              <img src={shot.src} alt={shot.alt} />
            </button>
            <figcaption>{shot.label}<span className="shot-hint">Click to enlarge</span></figcaption>
          </figure>
        ))}
      </div>
      <ShotDialog shots={shots} index={openIndex} onIndex={onOpen} onClose={() => onOpen(null)} />
    </>
  )
}

export function ShotDialog({ shots, index, onIndex, onClose }: { shots: ProjectShot[]; index: number | null; onIndex: (index: number) => void; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (index === null) {
      if (dialog.open) dialog.close()
      return
    }
    if (!dialog.open) dialog.showModal()
    dialog.scrollTo(0, 0)
  }, [index])

  const shot = shots[index ?? 0]
  if (!shot) return null
  const step = (delta: number) => onIndex((index ?? 0) + delta < 0 ? shots.length - 1 : ((index ?? 0) + delta) % shots.length)

  return (
    <dialog
      ref={dialogRef}
      className="shot-dialog"
      aria-label={shot.label}
      onClose={onClose}
      onClick={(event) => { if (event.target === dialogRef.current) dialogRef.current?.close() }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1)
        if (event.key === 'ArrowLeft') step(-1)
      }}
    >
      <div className="shot-dialog-bar">
        <p>{shot.label}</p>
        <div className="shot-dialog-actions">
          {shots.length > 1 && <button type="button" onClick={() => step(-1)}>Previous</button>}
          {shots.length > 1 && <button type="button" onClick={() => step(1)}>Next</button>}
          <button type="button" onClick={() => dialogRef.current?.close()}>Close</button>
        </div>
      </div>
      <img src={shot.src} alt={shot.alt} />
    </dialog>
  )
}

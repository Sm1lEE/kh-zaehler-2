// PROTOTYPE — the switcher. Never ships: it lives only on this throwaway branch.
import { useEffect, useState } from 'react'
import type { DiskMode } from './store'

export type VariantMeta = { key: string; name: string }

type Props = {
  variants: VariantMeta[]
  current: string
  onChange: (key: string) => void
  diskMode: DiskMode
  setDiskMode: (m: DiskMode) => void
}

const DISK_LABEL: Record<DiskMode, string> = {
  fast: 'Speicher schnell',
  slow: 'Speicher träge',
  broken: 'Speicher kaputt',
}

export function PrototypeSwitcher({ variants, current, onChange, diskMode, setDiskMode }: Props) {
  const [open, setOpen] = useState(true)
  const [idle, setIdle] = useState(false)
  const index = Math.max(0, variants.findIndex((v) => v.key === current))

  const step = (delta: number) => {
    const next = variants[(index + delta + variants.length) % variants.length]
    onChange(next.key)
    setIdle(false)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return
      if (el instanceof HTMLElement && el.isContentEditable) return
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    setIdle(false)
    const t = setTimeout(() => setIdle(true), 4000)
    return () => clearTimeout(t)
  }, [current, open, diskMode])

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-3 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral-900/70 px-3 py-1 text-[11px] font-medium text-white backdrop-blur"
      >
        {current}
      </button>
    )
  }

  return (
    <div
      onPointerDown={() => setIdle(false)}
      className={`fixed bottom-3 left-1/2 z-50 -translate-x-1/2 transition-opacity duration-700 ${
        idle ? 'opacity-25' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-1 rounded-full bg-neutral-900/95 py-1 pr-1 pl-1 text-white shadow-2xl ring-1 ring-white/15 backdrop-blur">
          <button onClick={() => step(-1)} className="h-8 w-8 rounded-full text-lg active:bg-white/15" aria-label="Variante zurück">
            ‹
          </button>
          <span className="px-1 text-xs whitespace-nowrap">
            <b>{variants[index].key}</b> — {variants[index].name}
          </span>
          <button onClick={() => step(1)} className="h-8 w-8 rounded-full text-lg active:bg-white/15" aria-label="Variante vor">
            ›
          </button>
          <button
            onClick={() => setOpen(false)}
            className="ml-0.5 h-8 w-7 rounded-full text-xs text-white/60 active:bg-white/15"
            aria-label="Leiste einklappen"
          >
            ▾
          </button>
        </div>
        <div className="flex gap-1 rounded-full bg-neutral-900/85 p-0.5 text-[10px] text-white shadow-lg ring-1 ring-white/10 backdrop-blur">
          {(['fast', 'slow', 'broken'] as DiskMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setDiskMode(m)}
              className={`rounded-full px-2 py-1 ${
                diskMode === m ? 'bg-white text-neutral-900' : 'text-white/60'
              }`}
            >
              {DISK_LABEL[m]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

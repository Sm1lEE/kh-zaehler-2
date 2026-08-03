// PROTOTYPE — the switcher. Never ships: it lives only on this throwaway branch.
import { useEffect, useState } from 'react'
import type { DisplayUnit } from './domain'
import type { DayFixture } from './data'
import type { DiskMode } from './store'
import type { VariantMeta } from './variant'

type Props = {
  variants: VariantMeta[]
  current: string
  onChange: (key: string) => void
  diskMode: DiskMode
  setDiskMode: (m: DiskMode) => void
  fixture: DayFixture
  setFixture: (f: DayFixture) => void
  displayUnit: DisplayUnit
  setDisplayUnit: (u: DisplayUnit) => void
  hasTarget: boolean
  toggleTarget: () => void
}

const DISK_LABEL: Record<DiskMode, string> = {
  fast: 'schnell',
  slow: 'träge',
  broken: 'kaputt',
}

const FIXTURES: [DayFixture, string][] = [
  ['leer', 'leer'],
  ['normal', '4 Einträge'],
  ['voll', '11 Einträge'],
]

export function PrototypeSwitcher({
  variants,
  current,
  onChange,
  diskMode,
  setDiskMode,
  fixture,
  setFixture,
  displayUnit,
  setDisplayUnit,
  hasTarget,
  toggleTarget,
}: Props) {
  const [open, setOpen] = useState(true)
  const [idle, setIdle] = useState(false)
  const index = Math.max(0, variants.findIndex((v) => v.key === current))

  const step = (delta: number) => {
    onChange(variants[(index + delta + variants.length) % variants.length].key)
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
  }, [current, open, diskMode, fixture, displayUnit, hasTarget])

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
      className={`fixed bottom-2 left-1/2 z-50 -translate-x-1/2 transition-opacity duration-700 ${
        idle ? 'opacity-20' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1 rounded-full bg-neutral-900/95 p-1 text-white shadow-2xl ring-1 ring-white/15 backdrop-blur">
          <button onClick={() => step(-1)} className="h-8 w-8 rounded-full text-lg active:bg-white/15">
            ‹
          </button>
          <span className="px-1 text-xs whitespace-nowrap">
            <b>{variants[index].key}</b> — {variants[index].name}
          </span>
          <button onClick={() => step(1)} className="h-8 w-8 rounded-full text-lg active:bg-white/15">
            ›
          </button>
          <button
            onClick={() => setOpen(false)}
            className="ml-0.5 h-8 w-7 rounded-full text-xs text-white/60 active:bg-white/15"
          >
            ▾
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-1">
          <Group label="Tag">
            {FIXTURES.map(([f, label]) => (
              <Pill key={f} active={fixture === f} onClick={() => setFixture(f)}>
                {label}
              </Pill>
            ))}
          </Group>
          <Group label="Ziel">
            <Pill active={hasTarget} onClick={toggleTarget}>
              {hasTarget ? '180 g' : 'keins'}
            </Pill>
          </Group>
          <Group label="Einheit">
            {([null, 'BE', 'KE'] as DisplayUnit[]).map((u) => (
              <Pill key={String(u)} active={displayUnit === u} onClick={() => setDisplayUnit(u)}>
                {u ?? 'g'}
              </Pill>
            ))}
          </Group>
          <Group label="Speicher">
            {(['fast', 'slow', 'broken'] as DiskMode[]).map((m) => (
              <Pill key={m} active={diskMode === m} onClick={() => setDiskMode(m)}>
                {DISK_LABEL[m]}
              </Pill>
            ))}
          </Group>
        </div>
      </div>
    </div>
  )
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-neutral-900/85 py-0.5 pr-0.5 pl-2 text-[10px] text-white shadow-lg ring-1 ring-white/10 backdrop-blur">
      <span className="text-white/40">{label}</span>
      {children}
    </div>
  )
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-2 py-1 ${active ? 'bg-white text-neutral-900' : 'text-white/60'}`}
    >
      {children}
    </button>
  )
}

// PROTOTYPE — der Verlauf aus ADR 0011, shared by all variants: it is #9's decision, not #13's.
// It is here for one inherited question: **reichen ~51 px Spaltenbreite für Datum + Balken?**
//
// Two knobs make the two open sub-questions judgeable on the device instead of on paper:
//  * Gitter ⇄ Liste — the Notausfahrt if 51 px turn out to be too narrow. The escape is not a
//    wider grid (seven weekday columns fix the width) but full-width rows, seven days per screen.
//  * Maximum ⇄ 95 % — ADR 0011 names the outlier remedy but does not adopt it; the fixture
//    contains a 600 g celebration so the difference can be seen.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { DayCell } from './domain'
import {
  WEEKDAYS_DE,
  buildHistory,
  historyScale,
  toDate,
  today,
  weekdayIndex,
} from './domain'
import type { Store } from './store'

type Mode = 'gitter' | 'liste'
type Scale = 'max' | 'p95'

function percentile95(cells: DayCell[]): number {
  const vals = cells.map((c) => c.total).filter((t): t is number => t !== null).sort((a, b) => a - b)
  if (vals.length === 0) return 1
  return Math.max(1, vals[Math.floor(vals.length * 0.95)] ?? vals[vals.length - 1])
}

export function Verlauf({ store, onPick, onClose }: { store: Store; onPick: (day: string) => void; onClose: () => void }) {
  const [mode, setMode] = useState<Mode>('gitter')
  const [scaleMode, setScaleMode] = useState<Scale>('max')
  const scrollRef = useRef<HTMLDivElement>(null)

  const cells = useMemo(() => buildHistory(store.entries, store.targets), [store.entries, store.targets])
  const scale = scaleMode === 'max' ? historyScale(cells) : percentile95(cells)

  // Opens at the bottom, on today (ADR 0011).
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [mode])

  const weeks: DayCell[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

  return (
    <div className="flex h-full flex-col bg-white">
      <header className="shrink-0 border-b border-neutral-100 px-3 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <button onClick={onClose} className="-ml-1 h-9 rounded-lg px-2 text-sm text-neutral-500 active:bg-neutral-100">
            ‹ Heute
          </button>
          <h1 className="text-base font-semibold text-neutral-900">Verlauf</h1>
          <div className="ml-auto flex gap-1 text-[10px]">
            <Toggle value={mode} set={setMode} options={[['gitter', 'Gitter'], ['liste', 'Liste']]} />
            <Toggle value={scaleMode} set={setScaleMode} options={[['max', 'Max'], ['p95', '95 %']]} />
          </div>
        </div>
        <p className="mt-1 text-[11px] text-neutral-400">
          Skala {Math.round(scale)} g · Balken vor der Ziellinie · Lücke = kein Balken
        </p>
      </header>

      {mode === 'gitter' && (
        <div className="min-h-0 flex-1 overflow-y-auto" ref={scrollRef}>
          <div className="sticky top-0 z-10 grid grid-cols-7 gap-px bg-white/95 px-2 pt-1 pb-1 backdrop-blur">
            {WEEKDAYS_DE.map((w) => (
              <div key={w} className="text-center text-[10px] font-medium text-neutral-400">
                {w}
              </div>
            ))}
          </div>
          <div className="px-2 pb-6">
            {weeks.map((week, i) => (
              <div key={i}>
                {monthHeading(week) && (
                  <h2 className="mt-3 mb-1 text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
                    {monthHeading(week)}
                  </h2>
                )}
                <div className="grid grid-cols-7 gap-1">
                  {week.map((c) => (
                    <GridCell key={c.day} cell={c} scale={scale} onPick={onPick} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {mode === 'liste' && (
        <div className="min-h-0 flex-1 overflow-y-auto" ref={scrollRef}>
          <div className="pb-6">
            {weeks.map((week, i) => (
              <div key={i}>
                {monthHeading(week) && (
                  <h2 className="sticky top-0 z-10 bg-neutral-50 px-4 py-1 text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
                    {monthHeading(week)}
                  </h2>
                )}
                {week.map((c) => (
                  <ListRow key={c.day} cell={c} scale={scale} onPick={onPick} />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Toggle<T extends string>({
  value,
  set,
  options,
}: {
  value: T
  set: (v: T) => void
  options: [T, string][]
}) {
  return (
    <div className="flex rounded-full bg-neutral-100 p-0.5">
      {options.map(([v, label]) => (
        <button
          key={v}
          onClick={() => set(v)}
          className={`rounded-full px-2 py-1 ${value === v ? 'bg-neutral-900 text-white' : 'text-neutral-500'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function monthHeading(week: DayCell[]): string | null {
  const first = week.find((c) => toDate(c.day).getDate() <= 7)
  if (!first) return null
  return toDate(first.day).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })
}

/** ~51 px wide on a 390 px phone. Datum oben, Balken darunter, Ziellinie als Strich. */
function GridCell({ cell, scale, onPick }: { cell: DayCell; scale: number; onPick: (d: string) => void }) {
  const isToday = cell.day === today()
  const dim = cell.isFuture || cell.beforeFirstEntry
  const BAR_H = 34
  const h = cell.total === null ? 0 : Math.max(2, Math.min(1, cell.total / scale) * BAR_H)
  const targetY = cell.target ? Math.min(1, cell.target / scale) * BAR_H : null
  const over = cell.target !== null && cell.total !== null && cell.total > cell.target

  return (
    <button
      disabled={cell.isFuture}
      onClick={() => onPick(cell.day)}
      className={`flex flex-col items-stretch rounded-md px-1 pt-1 pb-1 text-left ${
        dim ? 'opacity-25' : ''
      } ${isToday ? 'ring-2 ring-neutral-900' : ''} active:bg-neutral-100`}
    >
      <span className="text-center text-[10px] leading-none tabular-nums text-neutral-500">
        {toDate(cell.day).getDate()}
      </span>
      <span className="relative mt-1 block" style={{ height: BAR_H }}>
        <span
          className={`absolute bottom-0 left-0 w-full rounded-sm ${over ? 'bg-neutral-900' : 'bg-neutral-400'}`}
          style={{ height: h }}
        />
        {targetY !== null && (
          <span
            className="absolute left-0 w-full border-t border-dashed border-neutral-500/70"
            style={{ bottom: targetY }}
          />
        )}
      </span>
    </button>
  )
}

/** Die Notausfahrt: volle Breite, sieben Tage je Bildschirm, Grammzahl lesbar. */
function ListRow({ cell, scale, onPick }: { cell: DayCell; scale: number; onPick: (d: string) => void }) {
  const isToday = cell.day === today()
  const dim = cell.isFuture || cell.beforeFirstEntry
  const w = cell.total === null ? 0 : Math.max(1, Math.min(1, cell.total / scale) * 100)
  const targetX = cell.target ? Math.min(100, (cell.target / scale) * 100) : null

  return (
    <button
      disabled={cell.isFuture}
      onClick={() => onPick(cell.day)}
      className={`flex w-full items-center gap-2 border-b border-neutral-100 px-4 py-2 text-left ${
        dim ? 'opacity-30' : ''
      } ${isToday ? 'bg-neutral-50' : ''} active:bg-neutral-100`}
    >
      <span className="w-6 shrink-0 text-[11px] text-neutral-400">{WEEKDAYS_DE[weekdayIndex(cell.day)]}</span>
      <span className="w-6 shrink-0 text-right text-xs tabular-nums text-neutral-500">
        {toDate(cell.day).getDate()}
      </span>
      <span className="relative h-4 min-w-0 flex-1 rounded bg-neutral-100">
        <span className="absolute inset-y-0 left-0 rounded bg-neutral-400" style={{ width: `${w}%` }} />
        {targetX !== null && (
          <span className="absolute inset-y-0 border-l border-dashed border-neutral-600" style={{ left: `${targetX}%` }} />
        )}
      </span>
      <span className="w-12 shrink-0 text-right text-xs tabular-nums text-neutral-600">
        {cell.total === null ? '—' : `${cell.total} g`}
      </span>
    </button>
  )
}

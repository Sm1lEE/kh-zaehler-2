// PROTOTYPE — deliberately plain. The day view is ticket #13 and must NOT be decided here;
// it exists only so the flow has the entry point and the consequence it really has.
import type { ReactNode } from 'react'
import type { Entry } from './domain'
import { dailyTotal, dayOf, formatCount, timeOf, today } from './domain'

type Props = {
  entries: Entry[]
  targetGrams: number | null
  onOpenCapture: () => void
  highlightEntryId?: string | null
  dimmed?: boolean
  children?: ReactNode
}

export function DayViewStub({
  entries,
  targetGrams,
  onOpenCapture,
  highlightEntryId,
  dimmed,
  children,
}: Props) {
  const day = today()
  const total = dailyTotal(entries, day)
  const list = entries
    .filter((e) => dayOf(e) === day)
    .sort((a, b) => a.eatenAt.localeCompare(b.eatenAt))
  const pct = targetGrams ? Math.min(100, (total / targetGrams) * 100) : 0

  return (
    <div className="relative h-full bg-white">
      <div className={dimmed ? 'h-full overflow-hidden opacity-40 transition' : 'h-full overflow-hidden'}>
        <div className="flex h-full flex-col">
          <header className="px-5 pt-6 pb-3">
            <div className="text-[11px] font-medium uppercase tracking-wide text-neutral-400">
              Platzhalter · Tagesansicht ist #13
            </div>
            <h1 className="mt-1 text-lg font-semibold text-neutral-900">
              Heute,{' '}
              {new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}
            </h1>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-semibold tabular-nums text-neutral-900">{total}</span>
              <span className="text-lg text-neutral-500">
                g KH{targetGrams ? ` von ${targetGrams} g` : ''}
              </span>
            </div>
            {targetGrams && (
              <div className="mt-2 h-1.5 w-full rounded-full bg-neutral-200">
                <div
                  className={`h-full rounded-full transition-all ${total > targetGrams ? 'bg-amber-500' : 'bg-neutral-800'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}
          </header>

          <div className="flex-1 overflow-y-auto border-t border-neutral-100">
            {list.length === 0 && (
              <p className="px-5 py-10 text-center text-sm text-neutral-400">
                Heute noch nichts erfasst.
              </p>
            )}
            {list.map((e) => (
              <div
                key={e.id}
                className={`flex items-center gap-3 border-b border-neutral-100 px-5 py-3 ${
                  highlightEntryId === e.id ? 'proto-flash' : ''
                }`}
              >
                <span className="w-11 shrink-0 text-xs tabular-nums text-neutral-400">{timeOf(e)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-neutral-900">{e.foodName}</span>
                  <span className="block text-xs text-neutral-400">
                    {e.portion
                      ? `${formatCount(e.portion.count)} × ${e.portion.name} · ${e.grams} g`
                      : `${e.grams} g`}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-medium tabular-nums text-neutral-900">
                  {e.carbs} g
                </span>
              </div>
            ))}
            <div className="h-24" />
          </div>
        </div>
      </div>

      {children}

      {!children && (
        <button
          onClick={onOpenCapture}
          className="absolute right-5 bottom-24 flex h-14 w-14 items-center justify-center rounded-full bg-neutral-900 text-3xl font-light text-white shadow-lg active:scale-95"
          aria-label="Erfassen"
        >
          +
        </button>
      )}
    </div>
  )
}

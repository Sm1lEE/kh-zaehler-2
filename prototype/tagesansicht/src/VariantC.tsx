// PROTOTYPE — Variante C: Ring, Mahlzeit-Gruppen, Verlauf gleich mit auf der Seite.
//
//  * Der Tagesverbrauch als **Ring**. Damit wird der Zielwert zum Maßstab — genau das, was
//    ADR 0011 für den Verlauf abgelehnt hat. Ohne Zielwert bleibt nur die nackte Zahl übrig;
//    das ist hier absichtlich zu sehen (Schalter „Zielwert" in der Leiste).
//    Überschreitung läuft als zweite, dünnere Runde weiter.
//  * Die Liste ist **nach Mahlzeit-Etikett gruppiert**, mit Zwischensumme je Gruppe; alles ohne
//    Etikett landet in einer letzten Gruppe. Die Chronologie ist damit aufgegeben.
//  * **Korrigieren ohne Blatt:** ein Tipp klappt die Zeile auf, ± 10 g direkt darin.
//    Der Gegenentwurf zu A/B/D, die dasselbe Blatt wie das Erfassen wiederverwenden.
//  * Ein **14-Tage-Streifen** direkt unter dem Ring — der Versuch, den Verlauf nicht auf einen
//    eigenen Bildschirm zu verbannen. Er kostet Höhe, die dem Tag und dem Band fehlt.
//  * Das Band ist **eine waagrecht scrollende Reihe** statt eines Gitters.
import { useMemo, useState } from 'react'
import type { Entry, MealLabel } from './domain'
import {
  MEAL_LABEL_DE,
  MEAL_ORDER,
  addDays,
  amountLine,
  carbsFor,
  dailyTotal,
  dayHeading,
  entriesOfDay,
  formatDecimal,
  inDisplayUnit,
  targetFor,
  timeOf,
  today,
} from './domain'
import { NewFoodSheet, AmountSheet, useTotalPulse } from './capture'
import type { SheetTarget } from './capture'
import type { Store } from './store'
import { useFoodBand } from './band'
import type { VariantProps } from './variant'

export const meta = { key: 'C', name: 'Ring, Mahlzeit-Gruppen, Verlauf-Streifen' }

const STRIP_DAYS = 14

export function VariantC({ store, day, setDay, openHistory }: VariantProps) {
  const band = useFoodBand(store)
  const [sheet, setSheet] = useState<SheetTarget | null>(null)
  const [creating, setCreating] = useState(false)
  const [openRow, setOpenRow] = useState<string | null>(null)

  const total = dailyTotal(store.entries, day)
  const target = targetFor(day, store.targets)
  const list = entriesOfDay(store.entries, day)
  const pulse = useTotalPulse(total)

  const groups = useMemo(() => {
    const out: { label: MealLabel | null; entries: Entry[] }[] = []
    for (const m of MEAL_ORDER) {
      const es = list.filter((e) => e.mealLabel === m)
      if (es.length) out.push({ label: m, entries: es })
    }
    const rest = list.filter((e) => !e.mealLabel)
    if (rest.length) out.push({ label: null, entries: rest })
    return out
  }, [list])

  const strip = useMemo(() => {
    const days: { day: string; total: number | null }[] = []
    for (let i = STRIP_DAYS - 1; i >= 0; i--) {
      const d = addDays(day, -i)
      const t = dailyTotal(store.entries, d)
      days.push({ day: d, total: entriesOfDay(store.entries, d).length ? t : null })
    }
    return days
  }, [store.entries, day])
  const stripMax = Math.max(...strip.map((s) => s.total ?? 0), target ?? 0, 1)

  return (
    <div className="relative flex h-full flex-col bg-white">
      <header className="shrink-0 px-4 pt-4">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setDay(addDays(day, -1))}
            className="-ml-2 h-8 w-8 rounded-full text-lg text-neutral-400 active:bg-neutral-100"
          >
            ‹
          </button>
          <h1 className="text-[13px] font-medium text-neutral-500">{dayHeading(day)}</h1>
          <button
            onClick={() => setDay(addDays(day, 1))}
            disabled={day >= today()}
            className="h-8 w-8 rounded-full text-lg text-neutral-400 disabled:opacity-25 active:bg-neutral-100"
          >
            ›
          </button>
        </div>

        <div className="mt-1 flex items-center gap-4">
          <Ring total={total} target={target} pulse={pulse} unit={inDisplayUnit(total, store.displayUnit)} />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-neutral-400">
              {target === null
                ? 'Kein Zielwert — der Ring hat keinen Maßstab.'
                : total > target
                  ? `${total - target} g über dem Ziel`
                  : `${target - total} g bis zum Ziel`}
            </p>
            {/* Der Verlauf, klein und gleich mit da. Kostet Höhe. */}
            <button onClick={openHistory} className="mt-2 block w-full text-left">
              <span className="flex h-10 items-end gap-[3px]">
                {strip.map((s) => (
                  <span key={s.day} className="relative flex-1">
                    <span
                      className={`block w-full rounded-sm ${s.day === day ? 'bg-neutral-900' : 'bg-neutral-300'}`}
                      style={{ height: s.total === null ? 2 : Math.max(2, (s.total / stripMax) * 40) }}
                    />
                  </span>
                ))}
              </span>
              <span className="mt-0.5 block text-[10px] text-neutral-400">
                {STRIP_DAYS} Tage · antippen für den ganzen Verlauf
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="mt-2 min-h-0 flex-1 overflow-y-auto border-t border-neutral-100">
        {list.length === 0 && (
          <div className="px-8 py-10 text-center text-sm text-neutral-400">
            {day === today() ? 'Heute noch nichts erfasst.' : 'An diesem Tag ist nichts erfasst.'}
          </div>
        )}
        {groups.map((g) => {
          const sub = g.entries.reduce((s, e) => s + e.carbs, 0)
          return (
            <div key={g.label ?? 'none'}>
              <div className="flex items-baseline gap-2 bg-neutral-50 px-4 py-1">
                <span className="text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
                  {g.label ? MEAL_LABEL_DE[g.label] : 'Ohne Etikett'}
                </span>
                <span className="ml-auto text-[11px] tabular-nums text-neutral-400">{sub} g</span>
              </div>
              {g.entries.map((e) => (
                <InlineRow
                  key={e.id}
                  entry={e}
                  open={openRow === e.id}
                  onToggle={() => setOpenRow(openRow === e.id ? null : e.id)}
                  store={store}
                />
              ))}
            </div>
          )
        })}
        <div className="h-4" />
      </div>

      {/* Das Band als waagrechte Reihe: kostet nur eine Kachelhöhe, zeigt aber nur ~3,5 auf einmal. */}
      <div className="shrink-0 border-t border-neutral-200 bg-neutral-50 py-2">
        {band.searching ? (
          <div className="flex max-h-[62vh] flex-col">
            <div className="flex items-center gap-2 px-3 pb-2">
              <input
                autoFocus
                value={band.query}
                onChange={(e) => band.setQuery(e.target.value)}
                placeholder="Lebensmittel suchen"
                className="min-w-0 flex-1 rounded-xl bg-white px-3 py-2 outline-none ring-1 ring-neutral-200"
              />
              <button onClick={band.close} className="shrink-0 px-1 text-sm text-neutral-500">
                Abbrechen
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {band.results.map((food) => (
                <button
                  key={food.id}
                  onClick={() => setSheet({ kind: 'new', food, day })}
                  className="flex w-full items-center gap-2 border-t border-neutral-200 bg-white px-4 py-3 text-left active:bg-neutral-100"
                >
                  <span className="min-w-0 flex-1 truncate text-[15px]">{food.name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-neutral-400">
                    {formatDecimal(food.carbsPer100g)} g/100 g
                  </span>
                </button>
              ))}
              {band.query.trim() && band.results.length === 0 && (
                <button
                  onClick={() => setCreating(true)}
                  className="w-full border-t border-neutral-200 bg-white px-4 py-4 text-left text-[15px]"
                >
                  <span className="text-neutral-400">+ </span>„{band.query.trim()}"{' '}
                  <span className="text-neutral-500">neu anlegen</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 overflow-x-auto px-3 pb-1">
            <button
              onClick={band.open}
              className="flex h-14 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-neutral-400 ring-1 ring-neutral-200"
              aria-label="Suchen"
            >
              ⌕
            </button>
            {band.ordered.slice(0, 14).map((food) => {
              const prefill = band.prefill(food)
              return (
                <button
                  key={food.id}
                  onClick={() => setSheet({ kind: 'new', food, day })}
                  className="flex h-14 w-24 shrink-0 flex-col justify-between rounded-xl bg-white p-1.5 text-left ring-1 ring-neutral-200 active:bg-neutral-100"
                >
                  <span className="line-clamp-2 text-[11px] leading-tight font-medium text-neutral-900">
                    {food.isFavorite && <span className="text-[9px] text-neutral-400">★ </span>}
                    {food.name}
                  </span>
                  <span className="text-[10px] tabular-nums text-neutral-400">
                    {prefill ? `${prefill.grams} g` : `${formatDecimal(food.carbsPer100g)}/100`}
                  </span>
                </button>
              )
            })}
            <button
              onClick={() => setCreating(true)}
              className="flex h-14 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 text-[11px] text-neutral-500"
            >
              <span className="text-base leading-none">+</span>
              <span>Neu</span>
            </button>
          </div>
        )}
      </div>

      {sheet && (
        <AmountSheet
          key={sheet.kind === 'new' ? `new-${sheet.food.id}` : `fix-${sheet.entry.id}`}
          target={sheet}
          store={store}
          onDone={() => {
            setSheet(null)
            band.close()
          }}
          onDeleted={() => setSheet(null)}
          onCancel={() => setSheet(null)}
        />
      )}
      {creating && (
        <NewFoodSheet
          initialName={band.query.trim()}
          store={store}
          onCancel={() => setCreating(false)}
          onCreated={(food) => {
            setCreating(false)
            setSheet({ kind: 'new', food, day })
          }}
        />
      )}
    </div>
  )
}

function Ring({
  total,
  target,
  pulse,
  unit,
}: {
  total: number
  target: number | null
  pulse: boolean
  unit: string | null
}) {
  const R = 40
  const C = 2 * Math.PI * R
  const frac = target ? Math.min(1, total / target) : 0
  const overFrac = target && total > target ? Math.min(1, (total - target) / target) : 0

  return (
    <div className="relative h-[104px] w-[104px] shrink-0">
      <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90">
        <circle cx="52" cy="52" r={R} fill="none" stroke="#e5e5e5" strokeWidth="9" />
        {target !== null && (
          <circle
            cx="52"
            cy="52"
            r={R}
            fill="none"
            stroke="#262626"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${frac * C} ${C}`}
          />
        )}
        {overFrac > 0 && (
          <circle
            cx="52"
            cy="52"
            r={R - 7}
            fill="none"
            stroke="#a3a3a3"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${overFrac * 2 * Math.PI * (R - 7)} ${2 * Math.PI * (R - 7)}`}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`rounded px-1 text-2xl leading-none font-semibold tabular-nums transition-colors duration-300 ${
            pulse ? 'bg-neutral-900 text-white' : 'text-neutral-900'
          }`}
        >
          {total}
        </span>
        <span className="text-[10px] text-neutral-400">{target !== null ? `von ${target} g` : 'g KH'}</span>
        {unit && <span className="text-[10px] tabular-nums text-neutral-400">{unit}</span>}
      </div>
    </div>
  )
}

/** Korrigieren in der Zeile, ohne Blatt: ± 10 g. Die Portion löst sich dabei ab (ADR 0003). */
function InlineRow({
  entry,
  open,
  onToggle,
  store,
}: {
  entry: Entry
  open: boolean
  onToggle: () => void
  store: Store
}) {
  const [grams, setGrams] = useState(entry.grams)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const carbs = carbsFor(grams, entry.carbsPer100g)

  const apply = async () => {
    setBusy(true)
    setError(null)
    try {
      await store.updateEntryAmount(entry.id, grams, grams === entry.grams ? entry.portion : undefined)
      onToggle()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await store.deleteEntry(entry.id)
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <div className="border-b border-neutral-100">
      <button onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-2.5 text-left active:bg-neutral-50">
        <span className="w-10 shrink-0 text-xs tabular-nums text-neutral-400">{timeOf(entry)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-neutral-900">{entry.foodName}</span>
          <span className="block text-xs text-neutral-400">{amountLine(entry)}</span>
        </span>
        <span className="shrink-0 text-sm font-medium tabular-nums text-neutral-900">{entry.carbs} g</span>
      </button>
      {open && (
        <div className="bg-neutral-50 px-4 pt-2 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setGrams((g) => Math.max(0, g - 10))}
              className="h-11 w-11 shrink-0 rounded-full border border-neutral-300 bg-white text-xl"
            >
              −
            </button>
            <div className="min-w-0 flex-1 text-center">
              <span className="text-xl font-semibold tabular-nums">{grams} g</span>
              <span className="ml-2 text-sm text-neutral-500 tabular-nums">= {carbs} g KH</span>
            </div>
            <button
              onClick={() => setGrams((g) => g + 10)}
              className="h-11 w-11 shrink-0 rounded-full border border-neutral-300 bg-white text-xl"
            >
              +
            </button>
          </div>
          {error && <p className="mt-2 rounded bg-red-50 px-2 py-1 text-xs text-red-700">{error}</p>}
          <div className="mt-2 flex items-center gap-2">
            <button onClick={remove} disabled={busy} className="rounded-xl px-3 py-2 text-sm text-red-600">
              Löschen
            </button>
            <button
              onClick={apply}
              disabled={busy || grams === entry.grams}
              className="ml-auto rounded-xl bg-neutral-900 px-5 py-2 text-sm font-medium text-white disabled:opacity-30"
            >
              {busy ? '…' : 'Übernehmen'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

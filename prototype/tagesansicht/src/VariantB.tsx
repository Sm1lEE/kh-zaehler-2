// PROTOTYPE — Variante B: die Summe wandert nach unten, das Band wird eine Schublade.
//
//  * Die Leitzahl sitzt **direkt über dem Band**, wo der Daumen ist: nach dem Sichern zählt sie
//    dort hoch, wo der Blick beim Erfassen schon liegt. Der Kopf ist nur noch eine dünne Datumszeile.
//  * Das Band ist eine **Schublade**: eingefahren eine Reihe (4 Kacheln), ausgefahren drei. Damit
//    gehört die Bildschirmhöhe im Ruhezustand dem Tag — der Preis ist eine Handlung, wenn das
//    gesuchte Lebensmittel nicht in der ersten Reihe steht.
//  * **Löschen durch Wischen mit Rückgängig** — bewusst gegen die Zuarbeit aus #12 gestellt, die
//    sagt: die häufigste Änderung ist das Ändern, nicht das Löschen. Hier ist beides getrennt:
//    wischen löscht, tippen korrigiert. Das Rückgängig schreibt denselben Datensatz zurück.
//  * **Gestern durch Wischen** über die Tagesliste, ohne Pfeile.
import { useRef, useState } from 'react'
import type { Entry } from './domain'
import {
  MEAL_LABEL_DE,
  addDays,
  amountLine,
  dailyTotal,
  dayHeading,
  entriesOfDay,
  formatDecimal,
  inDisplayUnit,
  targetFor,
  timeOf,
  today,
} from './domain'
import { AmountSheet, NewFoodSheet, useTotalPulse } from './capture'
import type { SheetTarget } from './capture'
import { useFoodBand } from './band'
import type { VariantProps } from './variant'

export const meta = { key: 'B', name: 'Summe unten, Band als Schublade' }

export function VariantB({ store, day, setDay, openHistory }: VariantProps) {
  const band = useFoodBand(store)
  const [sheet, setSheet] = useState<SheetTarget | null>(null)
  const [creating, setCreating] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [highlight, setHighlight] = useState<string | null>(null)
  const [undoable, setUndoable] = useState<Entry | null>(null)
  const undoTimer = useRef<number | null>(null)

  const total = dailyTotal(store.entries, day)
  const target = targetFor(day, store.targets)
  const list = entriesOfDay(store.entries, day)
  const pulse = useTotalPulse(total)
  const unit = inDisplayUnit(total, store.displayUnit)

  const landed = (entryId: string) => {
    setSheet(null)
    setHighlight(entryId)
    band.close()
  }

  const offerUndo = (entry: Entry) => {
    setUndoable(entry)
    if (undoTimer.current) window.clearTimeout(undoTimer.current)
    undoTimer.current = window.setTimeout(() => setUndoable(null), 6000)
  }

  // Tag wechseln durch Wischen. Zeilen halten ihre eigenen Gesten auf (stopPropagation).
  const daySwipe = useRef<{ x: number; y: number } | null>(null)

  return (
    <div className="relative flex h-full flex-col bg-white">
      <header className="flex shrink-0 items-center gap-2 px-4 pt-4 pb-2">
        <h1 className="text-sm font-semibold text-neutral-900">{dayHeading(day)}</h1>
        <span className="text-[11px] text-neutral-300">← wischen für Gestern</span>
        <button
          onClick={openHistory}
          className="ml-auto rounded-full px-3 py-1.5 text-xs text-neutral-500 ring-1 ring-neutral-200 active:bg-neutral-100"
        >
          Verlauf
        </button>
      </header>

      <div
        className="min-h-0 flex-1 overflow-y-auto border-t border-neutral-100"
        onTouchStart={(e) => {
          daySwipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
        }}
        onTouchEnd={(e) => {
          const start = daySwipe.current
          daySwipe.current = null
          if (!start) return
          const dx = e.changedTouches[0].clientX - start.x
          const dy = e.changedTouches[0].clientY - start.y
          if (Math.abs(dx) < 90 || Math.abs(dy) > 60) return
          if (dx > 0 && day < today()) setDay(addDays(day, 1))
          if (dx < 0) setDay(addDays(day, -1))
        }}
      >
        {list.length === 0 && (
          <div className="px-8 py-12 text-center">
            <p className="text-sm text-neutral-400">
              {day === today() ? 'Heute noch nichts erfasst.' : 'An diesem Tag ist nichts erfasst.'}
            </p>
          </div>
        )}
        {list.map((e) => (
          <SwipeRow
            key={e.id}
            entry={e}
            flash={highlight === e.id}
            onTap={() => setSheet({ kind: 'correct', entry: e })}
            onDelete={async () => {
              try {
                offerUndo(await store.deleteEntry(e.id))
              } catch (err) {
                window.alert((err as Error).message)
              }
            }}
          />
        ))}
        <div className="h-4" />
      </div>

      {/* Die Leitzahl, daumennah: hier zählt sie hoch, hier liegt der Blick beim Erfassen. */}
      <div className="shrink-0 border-t border-neutral-200 bg-white px-4 py-2">
        <div className="flex items-baseline gap-2">
          <span
            className={`rounded px-1 text-2xl leading-none font-semibold tabular-nums transition-colors duration-300 ${
              pulse ? 'bg-neutral-900 text-white' : 'text-neutral-900'
            }`}
          >
            {total}
          </span>
          <span className="text-sm text-neutral-500">g KH{target !== null ? ` / ${target} g` : ''}</span>
          {unit && <span className="ml-auto text-xs text-neutral-400 tabular-nums">{unit}</span>}
        </div>
        {target !== null && (
          <div className="relative mt-1.5 h-1 w-full rounded-full bg-neutral-200">
            <div
              className="h-full rounded-full bg-neutral-800"
              style={{ width: `${Math.min(100, (total / Math.max(total, target)) * 100)}%` }}
            />
            <div
              className="absolute top-[-3px] h-[7px] w-[2px] bg-neutral-900"
              style={{ left: `${(target / Math.max(total, target)) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Die Schublade. */}
      <div className="shrink-0 border-t border-neutral-200 bg-neutral-50">
        {band.searching ? (
          <div className="flex max-h-[62vh] flex-col">
            <div className="flex items-center gap-2 px-3 py-2">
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
          <div className="pb-2">
            <button
              onClick={() => setExpanded((v) => !v)}
              className="flex w-full items-center justify-center py-1.5"
              aria-label={expanded ? 'Band einfahren' : 'Band ausfahren'}
            >
              <span className="h-1 w-10 rounded-full bg-neutral-300" />
            </button>
            <div className="flex items-center gap-2 px-3 pb-2">
              <button
                onClick={band.open}
                className="flex min-w-0 flex-1 items-center rounded-xl bg-white px-3 py-1.5 text-left text-sm text-neutral-400 ring-1 ring-neutral-200"
              >
                Suchen
              </button>
              <button
                onClick={() => setCreating(true)}
                className="shrink-0 rounded-xl border border-dashed border-neutral-300 px-3 py-1.5 text-xs text-neutral-500"
              >
                + Neu
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5 px-3">
              {band.ordered.slice(0, expanded ? 12 : 4).map((food) => {
                const prefill = band.prefill(food)
                return (
                  <button
                    key={food.id}
                    onClick={() => setSheet({ kind: 'new', food, day })}
                    className="flex h-16 flex-col justify-between rounded-xl bg-white p-1.5 text-left ring-1 ring-neutral-200 active:bg-neutral-100"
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
            </div>
          </div>
        )}
      </div>

      {undoable && (
        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-full bg-neutral-900 px-4 py-2 text-sm text-white shadow-lg">
          <span className="truncate">{undoable.foodName} gelöscht</span>
          <button
            onClick={async () => {
              const e = undoable
              setUndoable(null)
              await store.restoreEntry(e)
            }}
            className="font-medium underline"
          >
            Rückgängig
          </button>
        </div>
      )}

      {sheet && (
        <AmountSheet
          key={sheet.kind === 'new' ? `new-${sheet.food.id}` : `fix-${sheet.entry.id}`}
          target={sheet}
          store={store}
          onDone={landed}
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

/** Wischen löscht, Tippen korrigiert. Zwei Gesten, zwei Handlungen. */
function SwipeRow({
  entry,
  flash,
  onTap,
  onDelete,
}: {
  entry: Entry
  flash: boolean
  onTap: () => void
  onDelete: () => void
}) {
  const [dx, setDx] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const THRESHOLD = 90

  return (
    <div className="relative overflow-hidden border-b border-neutral-100">
      <div className="absolute inset-y-0 right-0 flex w-28 items-center justify-center bg-red-600 text-sm font-medium text-white">
        Löschen
      </div>
      <button
        onClick={() => dx === 0 && onTap()}
        onTouchStart={(e) => {
          e.stopPropagation()
          start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
        }}
        onTouchMove={(e) => {
          if (!start.current) return
          const moveX = e.touches[0].clientX - start.current.x
          const moveY = e.touches[0].clientY - start.current.y
          if (Math.abs(moveX) > Math.abs(moveY)) {
            e.stopPropagation()
            setDx(Math.min(0, moveX))
          }
        }}
        onTouchEnd={(e) => {
          e.stopPropagation()
          start.current = null
          if (dx < -THRESHOLD) {
            setDx(0)
            onDelete()
          } else {
            setDx(0)
          }
        }}
        style={{ transform: `translateX(${dx}px)` }}
        className={`relative flex w-full items-center gap-3 bg-white px-4 py-2.5 text-left active:bg-neutral-50 ${
          flash ? 'proto-flash' : ''
        }`}
      >
        <span className="w-11 shrink-0 text-xs tabular-nums text-neutral-400">{timeOf(entry)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-neutral-900">
            {entry.foodName}
            {entry.mealLabel && (
              <span className="ml-1.5 text-[10px] text-neutral-400">{MEAL_LABEL_DE[entry.mealLabel]}</span>
            )}
          </span>
          <span className="block text-xs text-neutral-400">{amountLine(entry)}</span>
        </span>
        <span className="shrink-0 text-sm font-medium tabular-nums text-neutral-900">{entry.carbs} g</span>
      </button>
    </div>
  )
}

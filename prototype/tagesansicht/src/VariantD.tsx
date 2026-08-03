// PROTOTYPE — Variante D: der Tag als Kassenzettel.
//
//  * **Keine Grafik.** Kein Ring, kein Balken. Die Zahlen stehen als Spalten, und die **Summe steht
//    unter der Liste**, wo eine Summe hingehört: dort geht sie nach ADR 0004 sichtbar auf. Der
//    Zielwert ist eine Textzeile, kein Maßstab — die unmoralischste aller vier Fassungen.
//  * Damit die Rückmeldung nach dem Sichern nicht wegscrollt, steht die Zahl **zusätzlich klein im
//    Kopf** und zählt dort hoch. Das ist der Preis für die Summe am Fuß.
//  * Korrigieren und Löschen über ein **„⋯" je Zeile** — ein sichtbarer Griff statt einer Geste,
//    die man kennen muss.
//  * Am leeren Tag steht der **Vortag** da, nicht ein Hinweis: eine Zahl zum Vergleichen.
//  * Das Band zeigt **3 Kacheln je Reihe** — lesbare Namen, weniger Lebensmittel. Das andere Ende
//    der Abwägung, die ADR 0018 offen gelassen hat.
import { useState } from 'react'
import type { Entry, Food } from './domain'
import {
  MEAL_LABEL_DE,
  addDays,
  dailyTotal,
  dayHeading,
  entriesOfDay,
  formatCount,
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

export const meta = { key: 'D', name: 'Kassenzettel, Summe am Fuß' }

export function VariantD({ store, day, setDay, openHistory }: VariantProps) {
  const band = useFoodBand(store)
  const [sheet, setSheet] = useState<SheetTarget | null>(null)
  const [creating, setCreating] = useState(false)
  const [actions, setActions] = useState<Entry | null>(null)
  const [highlight, setHighlight] = useState<string | null>(null)

  const total = dailyTotal(store.entries, day)
  const target = targetFor(day, store.targets)
  const list = entriesOfDay(store.entries, day)
  const pulse = useTotalPulse(total)
  const unit = inDisplayUnit(total, store.displayUnit)
  const yesterdayTotal = dailyTotal(store.entries, addDays(day, -1))
  const yesterdayHasEntries = entriesOfDay(store.entries, addDays(day, -1)).length > 0

  return (
    <div className="relative flex h-full flex-col bg-white">
      <header className="flex shrink-0 items-center gap-2 border-b border-neutral-200 px-4 pt-4 pb-2">
        <button
          onClick={() => setDay(addDays(day, -1))}
          className="-ml-2 h-8 w-8 rounded-full text-lg text-neutral-400 active:bg-neutral-100"
        >
          ‹
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-neutral-900">{dayHeading(day)}</h1>
        </div>
        <button
          onClick={() => setDay(addDays(day, 1))}
          disabled={day >= today()}
          className="h-8 w-8 rounded-full text-lg text-neutral-400 disabled:opacity-25 active:bg-neutral-100"
        >
          ›
        </button>
        <span
          className={`ml-auto rounded px-1.5 py-0.5 text-sm font-semibold tabular-nums transition-colors duration-300 ${
            pulse ? 'bg-neutral-900 text-white' : 'text-neutral-900'
          }`}
        >
          {total} g
        </span>
        <button onClick={openHistory} className="text-xs text-neutral-500 underline">
          Verlauf
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {list.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm text-neutral-400">Noch nichts erfasst.</p>
            {yesterdayHasEntries && (
              <p className="mt-3 text-xs text-neutral-400 tabular-nums">
                Vortag: <b className="text-neutral-600">{yesterdayTotal} g</b>
                {target !== null ? ` · Ziel ${target} g` : ''}
              </p>
            )}
          </div>
        ) : (
          <>
            <table className="w-full border-collapse text-sm">
              <tbody>
                {list.map((e) => (
                  <tr
                    key={e.id}
                    className={`border-b border-neutral-100 align-top ${highlight === e.id ? 'proto-flash' : ''}`}
                  >
                    <td className="py-2 pl-4 text-xs tabular-nums text-neutral-400">{timeOf(e)}</td>
                    <td className="py-2 pl-2">
                      <span className="block text-neutral-900">{e.foodName}</span>
                      {e.mealLabel && (
                        <span className="mt-0.5 inline-block rounded bg-neutral-100 px-1 text-[10px] text-neutral-500">
                          {MEAL_LABEL_DE[e.mealLabel]}
                        </span>
                      )}
                    </td>
                    <td className="py-2 pl-2 text-right text-xs whitespace-nowrap tabular-nums text-neutral-500">
                      {e.portion ? `${formatCount(e.portion.count)}× ${e.portion.name}` : ''}
                      <span className="block">{e.grams} g</span>
                    </td>
                    <td className="py-2 pl-2 text-right font-medium tabular-nums text-neutral-900">{e.carbs}</td>
                    <td className="py-2 pr-2 pl-1">
                      <button
                        onClick={() => setActions(e)}
                        className="h-8 w-8 rounded-full text-neutral-400 active:bg-neutral-100"
                        aria-label="Eintrag ändern"
                      >
                        ⋯
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Die Summe am Fuß: hier geht der Tag nach ADR 0004 sichtbar auf. */}
            <div className="mt-1 border-t-2 border-neutral-900 px-4 pt-2 pb-4">
              <div className="flex items-baseline">
                <span className="text-sm text-neutral-500">Summe</span>
                <span className="ml-auto text-2xl font-semibold tabular-nums text-neutral-900">{total} g</span>
              </div>
              <div className="mt-0.5 flex items-baseline text-xs text-neutral-400 tabular-nums">
                <span>{target !== null ? `Ziel ${target} g` : 'Kein Zielwert'}</span>
                {unit && <span className="ml-auto">{unit}</span>}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Das Band: 3 Kacheln je Reihe, lesbare Namen. */}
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
                <SearchRow key={food.id} food={food} onTap={() => setSheet({ kind: 'new', food, day })} />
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
          <div className="px-3 pt-2 pb-3">
            <button
              onClick={band.open}
              className="mb-2 flex w-full items-center rounded-xl bg-white px-3 py-2 text-left text-sm text-neutral-400 ring-1 ring-neutral-200"
            >
              Lebensmittel suchen
            </button>
            <div className="grid grid-cols-3 gap-2">
              {band.ordered.slice(0, 5).map((food) => {
                const prefill = band.prefill(food)
                return (
                  <button
                    key={food.id}
                    onClick={() => setSheet({ kind: 'new', food, day })}
                    className="flex h-[62px] flex-col justify-between rounded-xl bg-white p-2 text-left ring-1 ring-neutral-200 active:bg-neutral-100"
                  >
                    <span className="line-clamp-2 text-[13px] leading-tight font-medium text-neutral-900">
                      {food.isFavorite && <span className="text-[10px] text-neutral-400">★ </span>}
                      {food.name}
                    </span>
                    <span className="text-[11px] tabular-nums text-neutral-400">
                      {prefill ? `${prefill.grams} g` : `${formatDecimal(food.carbsPer100g)}/100`}
                    </span>
                  </button>
                )
              })}
              <button
                onClick={() => setCreating(true)}
                className="flex h-[62px] flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 text-[12px] text-neutral-500 active:bg-white"
              >
                <span className="text-lg leading-none">+</span>
                <span>Neu</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {actions && (
        <div className="absolute inset-0 z-30 flex items-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setActions(null)} />
          <div className="relative w-full rounded-t-3xl bg-white p-4 pb-7 shadow-2xl">
            <p className="px-1 pb-2 text-sm font-semibold">{actions.foodName}</p>
            <button
              onClick={() => {
                setSheet({ kind: 'correct', entry: actions })
                setActions(null)
              }}
              className="w-full rounded-xl px-3 py-3.5 text-left text-[15px] active:bg-neutral-100"
            >
              Menge korrigieren
            </button>
            <button
              onClick={async () => {
                const e = actions
                setActions(null)
                try {
                  await store.deleteEntry(e.id)
                } catch (err) {
                  window.alert((err as Error).message)
                }
              }}
              className="w-full rounded-xl px-3 py-3.5 text-left text-[15px] text-red-600 active:bg-red-50"
            >
              Löschen
            </button>
            <button
              onClick={() => setActions(null)}
              className="mt-1 w-full rounded-xl bg-neutral-100 py-3 text-[15px] font-medium"
            >
              Abbrechen
            </button>
          </div>
        </div>
      )}

      {sheet && (
        <AmountSheet
          key={sheet.kind === 'new' ? `new-${sheet.food.id}` : `fix-${sheet.entry.id}`}
          target={sheet}
          store={store}
          onDone={(id) => {
            setSheet(null)
            setHighlight(id)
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

function SearchRow({ food, onTap }: { food: Food; onTap: () => void }) {
  return (
    <button
      onClick={onTap}
      className="flex w-full items-center gap-2 border-t border-neutral-200 bg-white px-4 py-3 text-left active:bg-neutral-100"
    >
      <span className="min-w-0 flex-1 truncate text-[15px]">{food.name}</span>
      <span className="shrink-0 text-xs tabular-nums text-neutral-400">
        {formatDecimal(food.carbsPer100g)} g/100 g
      </span>
    </button>
  )
}

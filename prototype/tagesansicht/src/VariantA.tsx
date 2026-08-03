// PROTOTYPE — Variante A: Kopf · Liste · Band. Drei feste Zonen, die Summe oben groß.
//
//  * Die Leitzahl steht im Kopf, groß, mit einem dünnen Balken und einer Ziellinie darin.
//    Überschreitung: der Balken läuft voll, die Ziellinie bleibt sichtbar, dazu eine graue
//    Zeile „34 g über dem Ziel". Keine Farbe, kein Ausrufezeichen — die App bewertet nicht.
//  * Die Liste ist strikt chronologisch und flach. Das Mahlzeit-Etikett ist ein kleines
//    Beiwort in der Zeile, keine Schublade.
//  * Korrigieren und Löschen: ein Tipp auf die Zeile öffnet **dasselbe Blatt** wie das Erfassen,
//    nur im Korrektur-Modus, mit „Eintrag löschen" darin. Für jede Sache genau ein Weg.
//  * Gestern: ‹ › neben dem Datum.
//  * Das Band steht fest unten: Suchfeld, 4 × 2 Kacheln, „Neu".
import { useState } from 'react'
import type { Entry, Food } from './domain'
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

export const meta = { key: 'A', name: 'Kopf · Liste · Band' }

const TILES = 7

export function VariantA({ store, day, setDay, openHistory }: VariantProps) {
  const band = useFoodBand(store)
  const [sheet, setSheet] = useState<SheetTarget | null>(null)
  const [creating, setCreating] = useState(false)
  const [highlight, setHighlight] = useState<string | null>(null)

  const total = dailyTotal(store.entries, day)
  const target = targetFor(day, store.targets)
  const list = entriesOfDay(store.entries, day)
  const pulse = useTotalPulse(total)
  const unit = inDisplayUnit(total, store.displayUnit)
  const over = target !== null && total > target

  const landed = (entryId: string) => {
    setSheet(null)
    setHighlight(entryId)
    band.close()
  }

  return (
    <div className="relative flex h-full flex-col bg-white">
      <header className="shrink-0 px-5 pt-5 pb-3">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setDay(addDays(day, -1))}
            className="-ml-2 h-8 w-8 rounded-full text-lg text-neutral-400 active:bg-neutral-100"
            aria-label="Tag zurück"
          >
            ‹
          </button>
          <h1 className="text-[15px] font-semibold text-neutral-900">{dayHeading(day)}</h1>
          <button
            onClick={() => setDay(addDays(day, 1))}
            disabled={day >= today()}
            className="h-8 w-8 rounded-full text-lg text-neutral-400 disabled:opacity-25 active:bg-neutral-100"
            aria-label="Tag vor"
          >
            ›
          </button>
          <button
            onClick={openHistory}
            className="ml-auto rounded-full px-3 py-1.5 text-xs text-neutral-500 ring-1 ring-neutral-200 active:bg-neutral-100"
          >
            Verlauf
          </button>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span
            className={`rounded px-1 text-[40px] leading-none font-semibold tabular-nums transition-colors duration-300 ${
              pulse ? 'bg-neutral-900 text-white' : 'text-neutral-900'
            }`}
          >
            {total}
          </span>
          <span className="text-base text-neutral-500">g KH{target !== null ? ` von ${target} g` : ''}</span>
          {unit && <span className="ml-auto text-sm text-neutral-400 tabular-nums">{unit}</span>}
        </div>

        {target !== null ? (
          <>
            <div className="relative mt-2.5 h-2 w-full rounded-full bg-neutral-200">
              <div
                className="h-full rounded-full bg-neutral-800 transition-all"
                style={{ width: `${Math.min(100, (total / Math.max(total, target)) * 100)}%` }}
              />
              <div
                className="absolute top-[-3px] h-[14px] w-[2px] bg-neutral-900"
                style={{ left: `${(target / Math.max(total, target)) * 100}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-neutral-400 tabular-nums">
              {over ? `${total - target} g über dem Ziel` : `${target - total} g bis zum Ziel`}
            </p>
          </>
        ) : (
          <p className="mt-2 text-xs text-neutral-400">Kein Zielwert gesetzt</p>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto border-t border-neutral-100">
        {list.length === 0 && (
          <div className="px-8 py-10 text-center">
            <p className="text-sm text-neutral-400">
              {day === today() ? 'Heute noch nichts erfasst.' : 'An diesem Tag ist nichts erfasst.'}
            </p>
            <p className="mt-1 text-xs text-neutral-300">Unten antippen, was du isst.</p>
          </div>
        )}
        {list.map((e) => (
          <EntryRow key={e.id} entry={e} flash={highlight === e.id} onTap={() => setSheet({ kind: 'correct', entry: e })} />
        ))}
      </div>

      {/* Das Band. Kein „+" — die Erfassung ist schon offen (ADR 0018). */}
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
            <div className="grid grid-cols-4 gap-1.5">
              {band.ordered.slice(0, TILES).map((food) => {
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
              <button
                onClick={() => setCreating(true)}
                className="flex h-16 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 text-[11px] text-neutral-500 active:bg-white"
              >
                <span className="text-base leading-none">+</span>
                <span>Neu</span>
              </button>
            </div>
          </div>
        )}
      </div>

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

function EntryRow({ entry, flash, onTap }: { entry: Entry; flash: boolean; onTap: () => void }) {
  return (
    <button
      onClick={onTap}
      className={`flex w-full items-center gap-3 border-b border-neutral-100 px-5 py-2.5 text-left active:bg-neutral-50 ${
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

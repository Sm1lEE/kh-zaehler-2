// PROTOTYPE — Variante E: kein eigener Erfassungs-Bildschirm mehr.
//
//  * Die Lebensmittelliste liegt als Kachelband **unten in der Tagesansicht**, daumennah und immer
//    da — der „+"-Klick entfällt, die Erfassung hat keinen Einstieg mehr, sie ist schon offen.
//  * Antippen einer Kachel öffnet ein **Overlay**, auf dem nur die eine Menge steht (C's fokussiertes
//    Blatt), mit D's Bedienelement: Gramm zuerst, Portion als Abkürzung.
//  * Nach dem Sichern schließt das Overlay, der Tagesverbrauch zählt hoch, das Band steht noch —
//    der nächste Eintrag kostet einen Tipp.
//  * Der Tag bleibt darüber sichtbar. Wie viel Platz sich beide teilen, ist #13.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Entry, Food } from './domain'
import {
  carbsFor,
  dailyTotal,
  dayOf,
  filterFoods,
  formatCount,
  orderFoods,
  prefillFor,
  timeOf,
  today,
} from './domain'
import type { Store } from './store'

export const meta = { key: 'E', name: 'Kachelband im Tag, Eingabe im Overlay' }

const TILE_ROWS_VISIBLE = 8

export function VariantE({ store }: { store: Store }) {
  const [editingFood, setEditingFood] = useState<Food | null>(null)
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [highlight, setHighlight] = useState<string | null>(null)

  const day = today()
  const total = dailyTotal(store.entries, day)
  const target = store.targetGrams
  const list = store.entries.filter((e) => dayOf(e) === day).sort((a, b) => a.eatenAt.localeCompare(b.eatenAt))

  const ordered = useMemo(() => orderFoods(store.foods, store.entries), [store.foods, store.entries])
  const results = useMemo(() => filterFoods(ordered, query), [ordered, query])
  const tiles = ordered.slice(0, TILE_ROWS_VISIBLE)

  const landed = (entry: Entry) => {
    setEditingFood(null)
    setHighlight(entry.id)
    setQuery('')
    setSearching(false)
  }

  return (
    <div className="relative flex h-full flex-col bg-white">
      {/* Der Tag. Platzhalter — Aufbau ist #13. */}
      <header className="shrink-0 px-5 pt-6 pb-3">
        <div className="text-[11px] font-medium tracking-wide text-neutral-400 uppercase">
          Platzhalter · Tagesansicht ist #13
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          <h1 className="text-base font-semibold text-neutral-900">
            {new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}
          </h1>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <TotalNumber total={total} />
          <span className="text-base text-neutral-500">g KH{target ? ` von ${target} g` : ''}</span>
        </div>
        {target && (
          <div className="mt-2 h-1.5 w-full rounded-full bg-neutral-200">
            <div
              className={`h-full rounded-full transition-all ${total > target ? 'bg-amber-500' : 'bg-neutral-800'}`}
              style={{ width: `${Math.min(100, (total / target) * 100)}%` }}
            />
          </div>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto border-t border-neutral-100">
        {list.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-neutral-400">Heute noch nichts erfasst.</p>
        )}
        {list.map((e) => (
          <div
            key={e.id}
            className={`flex items-center gap-3 border-b border-neutral-100 px-5 py-2.5 ${
              highlight === e.id ? 'proto-flash' : ''
            }`}
          >
            <span className="w-11 shrink-0 text-xs tabular-nums text-neutral-400">{timeOf(e)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-neutral-900">{e.foodName}</span>
              <span className="block text-xs text-neutral-400">
                {e.portion ? `${formatCount(e.portion.count)} × ${e.portion.name} · ${e.grams} g` : `${e.grams} g`}
              </span>
            </span>
            <span className="shrink-0 text-sm font-medium tabular-nums text-neutral-900">{e.carbs} g</span>
          </div>
        ))}
      </div>

      {/* Das Kachelband. Kein „+" — die Erfassung ist schon offen. */}
      <div className="shrink-0 border-t border-neutral-200 bg-neutral-50">
        {searching ? (
          <div className="flex max-h-[60vh] flex-col">
            <div className="flex items-center gap-2 px-3 py-2">
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Lebensmittel suchen"
                className="min-w-0 flex-1 rounded-xl bg-white px-3 py-2 outline-none ring-1 ring-neutral-200"
              />
              <button
                onClick={() => {
                  setSearching(false)
                  setQuery('')
                }}
                className="shrink-0 px-1 text-sm text-neutral-500"
              >
                Abbrechen
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {results.map((food) => (
                <button
                  key={food.id}
                  onClick={() => setEditingFood(food)}
                  className="flex w-full items-center gap-2 border-t border-neutral-200 bg-white px-4 py-3 text-left active:bg-neutral-100"
                >
                  <span className="min-w-0 flex-1 truncate text-[15px]">{food.name}</span>
                  <span className="shrink-0 text-xs text-neutral-400 tabular-nums">
                    {food.carbsPer100g.toString().replace('.', ',')} g/100 g
                  </span>
                </button>
              ))}
              {query.trim() && results.length === 0 && (
                <button
                  onClick={() => setCreating(true)}
                  className="w-full border-t border-neutral-200 bg-white px-4 py-4 text-left text-[15px]"
                >
                  <span className="text-neutral-400">+ </span>„{query.trim()}"{' '}
                  <span className="text-neutral-500">neu anlegen</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="px-3 pt-2 pb-3">
            <button
              onClick={() => setSearching(true)}
              className="mb-2 flex w-full items-center gap-2 rounded-xl bg-white px-3 py-2 text-left text-sm text-neutral-400 ring-1 ring-neutral-200"
            >
              Lebensmittel suchen
            </button>
            <div className="grid grid-cols-4 gap-1.5">
              {tiles.map((food) => {
                const prefill = prefillFor(food.id, store.entries)
                return (
                  <button
                    key={food.id}
                    onClick={() => setEditingFood(food)}
                    className="flex h-16 flex-col justify-between rounded-xl bg-white p-1.5 text-left ring-1 ring-neutral-200 active:bg-neutral-100"
                  >
                    <span className="line-clamp-2 text-[11px] leading-tight font-medium text-neutral-900">
                      {food.isFavorite && <span className="text-[9px] text-neutral-400">★ </span>}
                      {food.name}
                    </span>
                    <span className="text-[10px] text-neutral-400 tabular-nums">
                      {prefill ? `${prefill.grams} g` : `${food.carbsPer100g.toString().replace('.', ',')}/100`}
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

      {editingFood && (
        <AmountOverlay
          key={editingFood.id}
          food={editingFood}
          store={store}
          onDone={landed}
          onCancel={() => setEditingFood(null)}
        />
      )}

      {creating && (
        <NewFoodOverlay
          initialName={query.trim()}
          store={store}
          onCancel={() => setCreating(false)}
          onCreated={(food) => {
            setCreating(false)
            setEditingFood(food)
          }}
        />
      )}
    </div>
  )
}

function TotalNumber({ total }: { total: number }) {
  const [pulse, setPulse] = useState(false)
  const prev = useRef(total)

  useEffect(() => {
    if (prev.current === total) return
    prev.current = total
    setPulse(true)
    const t = setTimeout(() => setPulse(false), 900)
    return () => clearTimeout(t)
  }, [total])

  return (
    <span
      className={`rounded px-1 text-4xl font-semibold tabular-nums transition-colors duration-300 ${
        pulse ? 'bg-neutral-900 text-white' : 'text-neutral-900'
      }`}
    >
      {total}
    </span>
  )
}

/** Nur die eine Menge, sonst nichts — C's fokussiertes Blatt mit D's Bedienelement. */
function AmountOverlay({
  food,
  store,
  onDone,
  onCancel,
}: {
  food: Food
  store: Store
  onDone: (e: Entry) => void
  onCancel: () => void
}) {
  const prefill = useMemo(() => prefillFor(food.id, store.entries), [food.id, store.entries])
  const [gramsText, setGramsText] = useState(prefill ? String(prefill.grams) : '')
  const [portion, setPortion] = useState<Entry['portion']>(prefill?.portion)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const grams = Math.round(Number(gramsText.replace(',', '.')) || 0)
  const carbs = carbsFor(grams, food.carbsPer100g)

  const applyPortion = (name: string, portionGrams: number, count: number) => {
    setPortion({ name, grams: portionGrams, count })
    setGramsText(String(Math.round(portionGrams * count)))
  }

  const bump = (delta: number) => {
    if (!portion) return
    applyPortion(portion.name, portion.grams, Math.max(0.5, Math.round((portion.count + delta) * 100) / 100))
  }

  const submit = async () => {
    setSaving(true)
    setError(null)
    try {
      onDone(await store.saveEntry({ food, grams, portion }))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="absolute inset-0 z-30 flex items-end">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative w-full rounded-t-3xl bg-white p-5 pb-7 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold text-neutral-900">{food.name}</h2>
            <p className="text-xs text-neutral-400">
              {food.carbsPer100g.toString().replace('.', ',')} g KH / 100 g
            </p>
          </div>
          <button onClick={onCancel} className="-mt-1 -mr-1 h-8 w-8 shrink-0 text-lg text-neutral-400">
            ✕
          </button>
        </div>

        <div className="mt-4 flex items-end gap-3">
          <div className="flex items-baseline gap-2">
            <input
              autoFocus
              type="text"
              inputMode="decimal"
              value={gramsText}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                setGramsText(e.target.value)
                setPortion(undefined)
              }}
              placeholder="0"
              className="w-28 rounded-xl border-2 border-neutral-900 px-3 py-2.5 text-right text-3xl tabular-nums outline-none"
            />
            <span className="text-lg text-neutral-600">g</span>
          </div>
          <div className="ml-auto text-right">
            <span className="text-4xl leading-none font-semibold tabular-nums text-neutral-900">{carbs}</span>
            <span className="ml-1 text-base text-neutral-500">g KH</span>
          </div>
        </div>

        {food.portions.length > 0 && (
          <div className="mt-4">
            <p className="text-[11px] tracking-wide text-neutral-400 uppercase">Abkürzung</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {food.portions.map((p) => (
                <button
                  key={p.name}
                  onClick={() => applyPortion(p.name, p.grams, 1)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    portion?.name === p.name
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-300 text-neutral-700'
                  }`}
                >
                  {p.name} <span className="opacity-60">{p.grams} g · {carbsFor(p.grams, food.carbsPer100g)} g KH</span>
                </button>
              ))}
            </div>
            {portion && (
              <div className="mt-3 flex items-center gap-3">
                <button
                  onClick={() => bump(-0.5)}
                  className="h-11 w-11 rounded-full border border-neutral-300 text-xl text-neutral-700 active:bg-neutral-100"
                >
                  −
                </button>
                <span className="min-w-24 text-center text-base tabular-nums">
                  <b>{formatCount(portion.count)}</b> × {portion.name}
                </span>
                <button
                  onClick={() => bump(0.5)}
                  className="h-11 w-11 rounded-full border border-neutral-300 text-xl text-neutral-700 active:bg-neutral-100"
                >
                  +
                </button>
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error} <span className="opacity-70">Nichts wurde erfasst.</span>
          </p>
        )}

        <button
          disabled={grams <= 0 || saving}
          onClick={submit}
          className="mt-5 w-full rounded-2xl bg-neutral-900 py-4 text-base font-medium text-white disabled:opacity-30"
        >
          {saving ? 'Sichern …' : error ? 'Nochmal sichern' : 'Sichern'}
        </button>
      </div>
    </div>
  )
}

function NewFoodOverlay({
  initialName,
  store,
  onCreated,
  onCancel,
}: {
  initialName: string
  store: Store
  onCreated: (f: Food) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initialName)
  const [carbs, setCarbs] = useState('')
  const [pName, setPName] = useState('')
  const [pGrams, setPGrams] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const create = async () => {
    setBusy(true)
    setError(null)
    try {
      const portions = pName.trim() && Number(pGrams) > 0 ? [{ name: pName.trim(), grams: Number(pGrams) }] : []
      onCreated(await store.addFood(name.trim(), Number(carbs.replace(',', '.')), portions))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="absolute inset-0 z-30 flex items-end">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative w-full rounded-t-3xl bg-white p-5 pb-7 shadow-2xl">
        <div className="flex items-start">
          <h2 className="flex-1 text-lg font-semibold">Neues Lebensmittel</h2>
          <button onClick={onCancel} className="-mt-1 -mr-1 h-8 w-8 text-lg text-neutral-400">
            ✕
          </button>
        </div>
        <p className="text-xs text-neutral-400">Auch ohne Waage, in einem Durchgang</p>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name, z. B. Laugenkastanie"
          className="mt-3 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none"
        />
        <div className="mt-2 flex items-center gap-2">
          <input
            value={carbs}
            onChange={(e) => setCarbs(e.target.value)}
            inputMode="decimal"
            placeholder="0"
            className="w-24 rounded-xl border border-neutral-300 px-3 py-2.5 text-right tabular-nums outline-none"
          />
          <span className="text-sm text-neutral-500">g KH / 100 g — aus der Auskunft</span>
        </div>
        <div className="mt-3 rounded-xl border border-dashed border-neutral-300 p-2.5">
          <p className="text-[11px] tracking-wide text-neutral-400 uppercase">
            Abkürzung fürs nächste Mal (optional)
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="1 Stück"
              className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-3 py-2 outline-none"
            />
            <input
              value={pGrams}
              onChange={(e) => setPGrams(e.target.value)}
              inputMode="numeric"
              placeholder="g"
              className="w-16 rounded-lg border border-neutral-300 px-3 py-2 text-right tabular-nums outline-none"
            />
          </div>
          <p className="mt-1.5 text-[11px] text-neutral-400">
            Gewicht geschätzt — die Kohlenhydrate rechnet die App daraus aus.
            {Number(pGrams) > 0 && Number(carbs) > 0 && (
              <>
                {' '}
                <b className="text-neutral-600">
                  = {carbsFor(Number(pGrams), Number(carbs.replace(',', '.')))} g KH
                </b>
              </>
            )}
          </p>
        </div>
        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button
          disabled={!name.trim() || !carbs.trim() || busy}
          onClick={create}
          className="mt-4 w-full rounded-2xl bg-neutral-900 py-4 text-base font-medium text-white disabled:opacity-30"
        >
          {busy ? 'Anlegen …' : 'Anlegen und Menge eingeben'}
        </button>
      </div>
    </div>
  )
}

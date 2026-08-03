// PROTOTYPE — Variante D: die Synthese aus der Diskussion an #12.
//
//  * Gramm sind der Hauptweg: das Grammfeld ist immer offen, fokussiert und vorbelegt-aber-ersetzbar.
//  * Die Portion ist eine Abkürzung, nicht die Voreinstellung — sie erscheint nur, wo es eine gibt,
//    und sie füllt das Grammfeld, statt es zu verdrängen.
//  * Nach dem Sichern passiert so wenig wie möglich: der Bildschirm bleibt offen (mehrere Einträge
//    je Mahlzeit), die Zeile klappt zu, und die einzige Rückmeldung ist der Tagesverbrauch oben,
//    der hochzählt. Kein Band, kein Rückgängig, kein Korrigieren — alles Nachträgliche läuft über
//    die Tagesansicht (#13/#17), damit es für jede Sache genau einen Weg gibt.
//  * Neues Lebensmittel unterwegs in einem Durchgang, mit geschätztem Portionsgewicht.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Entry, Food } from './domain'
import { carbsFor, dailyTotal, filterFoods, formatCount, orderFoods, prefillFor, today } from './domain'
import type { Store } from './store'
import { DayViewStub } from './DayViewStub'

export const meta = { key: 'D', name: 'Gramm zuerst, Portion als Abkürzung' }

export function VariantD({ store }: { store: Store }) {
  const [screen, setScreen] = useState<'day' | 'capture'>('day')
  const [highlight, setHighlight] = useState<string | null>(null)

  if (screen === 'day') {
    return (
      <DayViewStub
        entries={store.entries}
        targetGrams={store.targetGrams}
        highlightEntryId={highlight}
        onOpenCapture={() => setScreen('capture')}
      />
    )
  }
  return (
    <Capture
      store={store}
      onClose={(lastId) => {
        setHighlight(lastId)
        setScreen('day')
      }}
    />
  )
}

function Capture({ store, onClose }: { store: Store; onClose: (lastId: string | null) => void }) {
  const [query, setQuery] = useState('')
  const [editingFood, setEditingFood] = useState<Food | null>(null)
  const [creating, setCreating] = useState(false)
  const lastIdRef = useRef<string | null>(null)

  const ordered = useMemo(() => orderFoods(store.foods, store.entries), [store.foods, store.entries])
  const results = useMemo(() => filterFoods(ordered, query), [ordered, query])
  const total = dailyTotal(store.entries, today())

  const landed = (entry: Entry) => {
    lastIdRef.current = entry.id
    setEditingFood(null)
    setQuery('')
  }

  return (
    <div className="flex h-full flex-col bg-white">
      <header className="border-b border-neutral-100 px-3 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onClose(lastIdRef.current)}
            className="-ml-1 flex h-9 items-center rounded-lg px-2 text-sm text-neutral-500 active:bg-neutral-100"
          >
            ‹ Fertig
          </button>
          <TodayTotal total={total} target={store.targetGrams} />
        </div>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setEditingFood(null)
            setCreating(false)
          }}
          placeholder="Lebensmittel suchen"
          className="mt-2 w-full rounded-xl bg-neutral-100 px-3 py-2.5 text-base outline-none placeholder:text-neutral-400 focus:bg-neutral-50 focus:ring-2 focus:ring-neutral-900/10"
        />
      </header>

      <div className="flex-1 overflow-y-auto">
        {results.map((food) => {
          const prefill = prefillFor(food.id, store.entries)
          const open = editingFood?.id === food.id
          return (
            <div key={food.id} className="border-b border-neutral-100">
              <button
                onClick={() => setEditingFood(open ? null : food)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-neutral-50"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    {food.isFavorite && <span className="text-[10px] text-neutral-400">★</span>}
                    <span className="truncate text-[15px] text-neutral-900">{food.name}</span>
                  </span>
                  <span className="block text-xs text-neutral-400">
                    {food.carbsPer100g.toString().replace('.', ',')} g KH / 100 g
                  </span>
                </span>
                {prefill && (
                  <span className="shrink-0 text-xs text-neutral-400 tabular-nums">
                    zuletzt {prefill.grams} g
                  </span>
                )}
              </button>
              {open && (
                <AmountEditor
                  key={`new-${food.id}`}
                  food={food}
                  store={store}
                  startGrams={prefill?.grams ?? null}
                  startPortion={prefill?.portion}
                  onDone={landed}
                  onCancel={() => setEditingFood(null)}
                />
              )}
            </div>
          )
        })}

        {results.length === 0 && !creating && (
          <button
            onClick={() => setCreating(true)}
            className="flex w-full items-center gap-2 px-4 py-4 text-left text-[15px] active:bg-neutral-50"
          >
            <span className="text-neutral-400">+</span>
            <span>
              „{query.trim()}" <span className="text-neutral-500">neu anlegen</span>
            </span>
          </button>
        )}
        {creating && (
          <NewFood
            initialName={query.trim()}
            store={store}
            onCancel={() => setCreating(false)}
            onCreated={(food) => {
              setCreating(false)
              setEditingFood(food)
            }}
          />
        )}
        <div className="h-28" />
      </div>
    </div>
  )
}

/** Die einzige Bestätigung nach dem Sichern: die Zahl zählt hoch und wird dabei kurz hervorgehoben.
 *  ADR 0012 verlangt, dass sich der Bildschirm erst nach bestätigter Niederschrift ändert — genau
 *  das ist hier zu sehen, ohne dass etwas zum Wegklicken erscheint. */
function TodayTotal({ total, target }: { total: number; target: number | null }) {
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
    <span className="ml-auto text-sm tabular-nums text-neutral-500">
      Heute{' '}
      <b
        className={`rounded px-1 transition-colors duration-300 ${
          pulse ? 'bg-neutral-900 text-white' : 'text-neutral-900'
        }`}
      >
        {total} g
      </b>
      {target ? ` / ${target} g` : ''}
    </span>
  )
}

function AmountEditor({
  food,
  store,
  startGrams,
  startPortion,
  onDone,
  onCancel,
}: {
  food: Food
  store: Store
  startGrams: number | null
  startPortion?: Entry['portion']
  onDone: (e: Entry) => void
  onCancel: () => void
}) {
  const [gramsText, setGramsText] = useState(startGrams !== null ? String(startGrams) : '')
  // A portion is only "attached" while grams have not been touched by hand (ADR 0003).
  const [portion, setPortion] = useState<Entry['portion']>(startPortion)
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
    const next = Math.max(0.5, Math.round((portion.count + delta) * 100) / 100)
    applyPortion(portion.name, portion.grams, next)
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
    <div className="bg-neutral-50 px-4 pt-3 pb-4">
      {/* Gramm: der Hauptweg. Immer offen, fokussiert, beim ersten Tippen ersetzt. */}
      <div className="flex items-end gap-3">
        <div className="flex items-baseline gap-2">
          <input
            autoFocus
            type="text"
            inputMode="decimal"
            value={gramsText}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              setGramsText(e.target.value)
              setPortion(undefined) // Gramm tippen löst die Portion ab
            }}
            placeholder="0"
            className="w-24 rounded-xl border-2 border-neutral-900 bg-white px-3 py-2 text-right text-2xl tabular-nums outline-none"
          />
          <span className="text-base text-neutral-600">g</span>
        </div>
        <div className="ml-auto text-right">
          <span className="text-3xl leading-none font-semibold tabular-nums text-neutral-900">
            {carbs}
          </span>
          <span className="ml-1 text-sm text-neutral-500">g KH</span>
        </div>
      </div>

      {/* Portion: nur eine Abkürzung, und nur wo es eine gibt. */}
      {food.portions.length > 0 && (
        <div className="mt-3">
          <p className="text-[11px] tracking-wide text-neutral-400 uppercase">Abkürzung</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {food.portions.map((p) => {
              const active = portion?.name === p.name
              return (
                <button
                  key={p.name}
                  onClick={() => applyPortion(p.name, p.grams, 1)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    active
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-300 bg-white text-neutral-700'
                  }`}
                >
                  {p.name}{' '}
                  <span className="opacity-60">
                    {p.grams} g · {carbsFor(p.grams, food.carbsPer100g)} g KH
                  </span>
                </button>
              )
            })}
          </div>
          {portion && (
            <div className="mt-2.5 flex items-center gap-3">
              <button
                onClick={() => bump(-0.5)}
                className="h-11 w-11 rounded-full border border-neutral-300 bg-white text-xl text-neutral-700 active:bg-neutral-100"
              >
                −
              </button>
              <span className="min-w-24 text-center text-base tabular-nums">
                <b>{formatCount(portion.count)}</b> × {portion.name}
              </span>
              <button
                onClick={() => bump(0.5)}
                className="h-11 w-11 rounded-full border border-neutral-300 bg-white text-xl text-neutral-700 active:bg-neutral-100"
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

      <div className="mt-3 flex gap-2">
        <button onClick={onCancel} className="rounded-xl px-3 py-3 text-sm text-neutral-500 active:bg-neutral-200">
          Abbrechen
        </button>
        <button
          disabled={grams <= 0 || saving}
          onClick={submit}
          className="flex-1 rounded-xl bg-neutral-900 py-3 text-[15px] font-medium text-white disabled:opacity-30"
        >
          {saving ? 'Sichern …' : error ? 'Nochmal sichern' : 'Sichern'}
        </button>
      </div>
    </div>
  )
}

function NewFood({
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
      const portions =
        pName.trim() && Number(pGrams) > 0 ? [{ name: pName.trim(), grams: Number(pGrams) }] : []
      onCreated(await store.addFood(name.trim(), Number(carbs.replace(',', '.')), portions))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="border-b border-neutral-100 bg-neutral-50 px-4 pt-3 pb-4">
      <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
        Neu — auch ohne Waage in einem Durchgang
      </p>
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name, z. B. Laugenkastanie"
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 outline-none"
      />
      <div className="mt-2 flex items-center gap-2">
        <input
          value={carbs}
          onChange={(e) => setCarbs(e.target.value)}
          inputMode="decimal"
          placeholder="0"
          className="w-24 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-right tabular-nums outline-none"
        />
        <span className="text-sm text-neutral-500">g KH / 100 g — aus der Auskunft</span>
      </div>
      <div className="mt-3 rounded-lg border border-dashed border-neutral-300 p-2.5">
        <p className="text-[11px] tracking-wide text-neutral-400 uppercase">
          Abkürzung fürs nächste Mal (optional)
        </p>
        <div className="mt-1.5 flex items-center gap-2">
          <input
            value={pName}
            onChange={(e) => setPName(e.target.value)}
            placeholder="1 Stück"
            className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 outline-none"
          />
          <input
            value={pGrams}
            onChange={(e) => setPGrams(e.target.value)}
            inputMode="numeric"
            placeholder="g"
            className="w-16 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-right tabular-nums outline-none"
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
      {error && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button onClick={onCancel} className="rounded-xl px-3 py-3 text-sm text-neutral-500">
          Abbrechen
        </button>
        <button
          disabled={!name.trim() || !carbs.trim() || busy}
          onClick={create}
          className="flex-1 rounded-xl bg-neutral-900 py-3 text-[15px] font-medium text-white disabled:opacity-30"
        >
          {busy ? 'Anlegen …' : 'Anlegen und Menge eingeben'}
        </button>
      </div>
    </div>
  )
}

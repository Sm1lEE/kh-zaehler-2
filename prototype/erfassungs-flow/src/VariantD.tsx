// PROTOTYPE — Variante D: die Synthese aus der Diskussion an #12.
//
//  * Gramm sind der Hauptweg: das Grammfeld ist immer offen, fokussiert und vorbelegt-aber-ersetzbar.
//  * Die Portion ist eine Abkürzung, nicht die Voreinstellung — sie erscheint nur, wo es eine gibt,
//    und sie füllt das Grammfeld, statt es zu verdrängen.
//  * Nach dem Sichern bleibt der Bildschirm offen (mehrere Einträge je Mahlzeit) und bietet
//    KORRIGIEREN neben Rückgängig — die Restemenge ist der häufigste Griff, nicht der Irrtum.
//  * Neues Lebensmittel unterwegs in einem Durchgang, mit geschätztem Portionsgewicht.
import { useMemo, useRef, useState } from 'react'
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

type Editing = { kind: 'new'; food: Food } | { kind: 'correct'; entry: Entry; food: Food }

function Capture({ store, onClose }: { store: Store; onClose: (lastId: string | null) => void }) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Editing | null>(null)
  const [banner, setBanner] = useState<Entry | null>(null)
  const [creating, setCreating] = useState(false)
  const lastIdRef = useRef<string | null>(null)

  const ordered = useMemo(() => orderFoods(store.foods, store.entries), [store.foods, store.entries])
  const results = useMemo(() => filterFoods(ordered, query), [ordered, query])
  const total = dailyTotal(store.entries, today())

  const landed = (entry: Entry) => {
    lastIdRef.current = entry.id
    setBanner(entry)
    setEditing(null)
    setQuery('')
  }

  const bannerFood = banner ? store.foods.find((f) => f.id === banner.foodId) : undefined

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
          <span className="ml-auto text-sm tabular-nums text-neutral-500">
            Heute <b className="text-neutral-900">{total} g</b>
            {store.targetGrams ? ` / ${store.targetGrams} g` : ''}
          </span>
        </div>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setEditing(null)
            setCreating(false)
          }}
          placeholder="Lebensmittel suchen"
          className="mt-2 w-full rounded-xl bg-neutral-100 px-3 py-2.5 text-base outline-none placeholder:text-neutral-400 focus:bg-neutral-50 focus:ring-2 focus:ring-neutral-900/10"
        />
      </header>

      {banner && bannerFood && (
        <div className="border-b border-emerald-100 bg-emerald-50 px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-sm text-emerald-900">
              {banner.grams} g {banner.foodName} · <b>{banner.carbs} g KH</b>
            </span>
            <button
              onClick={() => setEditing({ kind: 'correct', entry: banner, food: bannerFood })}
              className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-sm font-medium text-emerald-900 ring-1 ring-emerald-200 active:bg-emerald-100"
            >
              Menge korrigieren
            </button>
            <button
              onClick={() => {
                store.undo(banner.id)
                setBanner(null)
              }}
              className="shrink-0 rounded-lg px-2 py-1 text-sm text-emerald-800 underline active:bg-emerald-100"
            >
              Rückgängig
            </button>
          </div>
        </div>
      )}

      {editing?.kind === 'correct' && (
        <AmountEditor
          key={`correct-${editing.entry.id}`}
          food={editing.food}
          store={store}
          startGrams={editing.entry.grams}
          startPortion={editing.entry.portion}
          correcting={editing.entry}
          onDone={(entry) => {
            setBanner(entry)
            setEditing(null)
          }}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="flex-1 overflow-y-auto">
        {results.map((food) => {
          const prefill = prefillFor(food.id, store.entries)
          const open = editing?.kind === 'new' && editing.food.id === food.id
          return (
            <div key={food.id} className="border-b border-neutral-100">
              <button
                onClick={() => setEditing(open ? null : { kind: 'new', food })}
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
                  onCancel={() => setEditing(null)}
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
              setEditing({ kind: 'new', food })
            }}
          />
        )}
        <div className="h-28" />
      </div>
    </div>
  )
}

function AmountEditor({
  food,
  store,
  startGrams,
  startPortion,
  correcting,
  onDone,
  onCancel,
}: {
  food: Food
  store: Store
  startGrams: number | null
  startPortion?: Entry['portion']
  correcting?: Entry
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
      const entry = correcting
        ? await store.updateEntryAmount(correcting.id, grams, portion)
        : await store.saveEntry({ food, grams, portion })
      onDone(entry)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={`px-4 pt-3 pb-4 ${correcting ? 'border-b border-amber-200 bg-amber-50' : 'bg-neutral-50'}`}>
      {correcting && (
        <p className="mb-2 text-xs font-medium tracking-wide text-amber-800 uppercase">
          Menge korrigieren · {correcting.foodName}
        </p>
      )}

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
          {error} <span className="opacity-70">{correcting ? 'Die alte Menge steht noch.' : 'Nichts wurde erfasst.'}</span>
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
          {saving ? 'Sichern …' : error ? 'Nochmal sichern' : correcting ? `Auf ${grams} g korrigieren` : 'Sichern'}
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

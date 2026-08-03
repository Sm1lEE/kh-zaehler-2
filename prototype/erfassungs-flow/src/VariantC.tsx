// PROTOTYPE — Variante C: Blatt über dem Tag. Der Tag bleibt sichtbar, und beim Einstellen der
// Menge steht die Folge für den Tag daneben („danach 150 g von 180 g").
import { useMemo, useState } from 'react'
import type { Entry, Food } from './domain'
import {
  carbsFor,
  dailyTotal,
  filterFoods,
  formatCount,
  orderFoods,
  prefillFor,
  today,
} from './domain'
import type { Store } from './store'
import { DayViewStub } from './DayViewStub'

export const meta = { key: 'C', name: 'Blatt mit Tagesfolge' }

type Stage =
  | { name: 'closed' }
  | { name: 'grid' }
  | { name: 'search' }
  | { name: 'amount'; food: Food }
  | { name: 'newFood'; initialName: string }

const TILE_COUNT = 8

export function VariantC({ store }: { store: Store }) {
  const [stage, setStage] = useState<Stage>({ name: 'closed' })
  const [highlight, setHighlight] = useState<string | null>(null)

  const open = stage.name !== 'closed'

  return (
    <DayViewStub
      entries={store.entries}
      targetGrams={store.targetGrams}
      highlightEntryId={highlight}
      dimmed={open}
      onOpenCapture={() => setStage({ name: 'grid' })}
    >
      {open ? (
        <Sheet
          stage={stage}
          setStage={setStage}
          store={store}
          onSaved={(e) => {
            setHighlight(e.id)
            setStage({ name: 'grid' })
          }}
        />
      ) : undefined}
    </DayViewStub>
  )
}

function Sheet({
  stage,
  setStage,
  store,
  onSaved,
}: {
  stage: Stage
  setStage: (s: Stage) => void
  store: Store
  onSaved: (e: Entry) => void
}) {
  const tall = stage.name === 'amount' || stage.name === 'newFood' || stage.name === 'search'

  return (
    <>
      <div
        className="absolute inset-0 z-10 bg-black/20"
        onClick={() => setStage({ name: 'closed' })}
      />
      <div
        className={`absolute inset-x-0 bottom-0 z-20 flex flex-col rounded-t-3xl bg-white shadow-[0_-8px_40px_rgba(0,0,0,0.25)] transition-[height] duration-200 ${
          tall ? 'h-[86%]' : 'h-[62%]'
        }`}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-neutral-300" />
        {stage.name === 'grid' && <Grid store={store} setStage={setStage} />}
        {stage.name === 'search' && <Search store={store} setStage={setStage} />}
        {stage.name === 'amount' && (
          <Amount
            key={stage.food.id}
            food={stage.food}
            store={store}
            onBack={() => setStage({ name: 'grid' })}
            onSaved={onSaved}
          />
        )}
        {stage.name === 'newFood' && (
          <NewFood
            initialName={stage.initialName}
            store={store}
            onBack={() => setStage({ name: 'grid' })}
            onCreated={(food) => setStage({ name: 'amount', food })}
          />
        )}
      </div>
    </>
  )
}

function Grid({ store, setStage }: { store: Store; setStage: (s: Stage) => void }) {
  const ordered = useMemo(() => orderFoods(store.foods, store.entries), [store.foods, store.entries])
  const tiles = ordered.slice(0, TILE_COUNT)

  return (
    <>
      <div className="flex items-center gap-2 px-4 pt-3 pb-2">
        <h2 className="text-base font-semibold text-neutral-900">Erfassen</h2>
        <button
          onClick={() => setStage({ name: 'search' })}
          className="ml-auto rounded-full bg-neutral-100 px-3 py-1.5 text-sm text-neutral-600 active:bg-neutral-200"
        >
          Suchen
        </button>
        <button
          onClick={() => setStage({ name: 'closed' })}
          className="rounded-full bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white"
        >
          Fertig
        </button>
      </div>
      <div className="grid flex-1 grid-cols-2 content-start gap-2 overflow-y-auto px-4 pb-4">
        {tiles.map((food) => {
          const prefill = prefillFor(food.id, store.entries)
          return (
            <button
              key={food.id}
              onClick={() => setStage({ name: 'amount', food })}
              className="flex h-24 flex-col justify-between rounded-2xl border border-neutral-200 bg-neutral-50 p-3 text-left active:bg-neutral-100"
            >
              <span className="line-clamp-2 text-sm leading-tight font-medium text-neutral-900">
                {food.isFavorite && <span className="mr-1 text-[10px] text-neutral-400">★</span>}
                {food.name}
              </span>
              <span className="text-xs text-neutral-400">
                {prefill
                  ? prefill.portion
                    ? `${formatCount(prefill.portion.count)} × ${prefill.portion.name}`
                    : `${prefill.grams} g`
                  : `${food.carbsPer100g.toString().replace('.', ',')} g/100 g`}
              </span>
            </button>
          )
        })}
        <button
          onClick={() => setStage({ name: 'newFood', initialName: '' })}
          className="flex h-24 flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 text-sm text-neutral-500 active:bg-neutral-50"
        >
          <span className="text-xl leading-none">+</span>
          <span className="mt-1">Neu</span>
        </button>
      </div>
    </>
  )
}

function Search({ store, setStage }: { store: Store; setStage: (s: Stage) => void }) {
  const [query, setQuery] = useState('')
  const ordered = useMemo(() => orderFoods(store.foods, store.entries), [store.foods, store.entries])
  const results = useMemo(() => filterFoods(ordered, query), [ordered, query])

  return (
    <>
      <div className="flex items-center gap-2 px-4 pt-3 pb-2">
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Lebensmittel suchen"
          className="min-w-0 flex-1 rounded-xl bg-neutral-100 px-3 py-2 outline-none"
        />
        <button
          onClick={() => setStage({ name: 'grid' })}
          className="shrink-0 text-sm text-neutral-500"
        >
          Abbrechen
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {results.map((food) => (
          <button
            key={food.id}
            onClick={() => setStage({ name: 'amount', food })}
            className="flex w-full items-center gap-2 border-b border-neutral-100 px-4 py-3 text-left active:bg-neutral-50"
          >
            <span className="min-w-0 flex-1 truncate text-[15px]">{food.name}</span>
            <span className="shrink-0 text-xs text-neutral-400">
              {food.carbsPer100g.toString().replace('.', ',')} g/100 g
            </span>
          </button>
        ))}
        {query.trim() && results.length === 0 && (
          <button
            onClick={() => setStage({ name: 'newFood', initialName: query.trim() })}
            className="w-full px-4 py-4 text-left text-[15px]"
          >
            <span className="text-neutral-400">+ </span>„{query.trim()}"{' '}
            <span className="text-neutral-500">neu anlegen</span>
          </button>
        )}
      </div>
    </>
  )
}

function Amount({
  food,
  store,
  onBack,
  onSaved,
}: {
  food: Food
  store: Store
  onBack: () => void
  onSaved: (e: Entry) => void
}) {
  const prefill = useMemo(() => prefillFor(food.id, store.entries), [food.id, store.entries])
  const [portionIndex, setPortionIndex] = useState(
    prefill?.portion
      ? Math.max(0, food.portions.findIndex((p) => p.name === prefill.portion!.name))
      : food.portions.length > 0
        ? 0
        : -1,
  )
  const [count, setCount] = useState(prefill?.portion?.count ?? 1)
  const [gramsText, setGramsText] = useState(prefill && !prefill.portion ? String(prefill.grams) : '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const activePortion = portionIndex >= 0 ? food.portions[portionIndex] : undefined
  const grams = activePortion
    ? Math.round(activePortion.grams * count)
    : Math.round(Number(gramsText.replace(',', '.')) || 0)
  const carbs = carbsFor(grams, food.carbsPer100g)

  const total = dailyTotal(store.entries, today())
  const after = total + carbs
  const target = store.targetGrams
  const pctNow = target ? Math.min(100, (total / target) * 100) : 0
  const pctAfter = target ? Math.min(100, (after / target) * 100) : 0

  const bump = (d: number) => setCount((c) => Math.max(0, Math.round((c + d) * 100) / 100))

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      const entry = await store.saveEntry({
        food,
        grams,
        portion: activePortion
          ? { name: activePortion.name, grams: activePortion.grams, count }
          : undefined,
      })
      onSaved(entry)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2 px-4 pt-3 pb-1">
        <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-neutral-500">
          ‹ Liste
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-2">
        <h2 className="text-xl font-semibold text-neutral-900">{food.name}</h2>
        <p className="mt-0.5 text-xs text-neutral-400">
          {food.carbsPer100g.toString().replace('.', ',')} g KH / 100 g
        </p>

        {food.portions.length > 0 && (
          <div className="mt-4 flex gap-1.5 overflow-x-auto">
            {food.portions.map((p, i) => (
              <button
                key={p.name}
                onClick={() => setPortionIndex(i)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${
                  portionIndex === i
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : 'border-neutral-300 text-neutral-700'
                }`}
              >
                {p.name}
              </button>
            ))}
            <button
              onClick={() => {
                if (portionIndex >= 0 && grams > 0) setGramsText(String(grams))
                setPortionIndex(-1)
              }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${
                portionIndex < 0
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-300 text-neutral-700'
              }`}
            >
              Gramm
            </button>
          </div>
        )}

        {activePortion ? (
          <div className="mt-5">
            <div className="flex items-center justify-center gap-5">
              <button
                onClick={() => bump(-0.5)}
                className="h-14 w-14 rounded-full border border-neutral-300 text-2xl text-neutral-700 active:bg-neutral-100"
              >
                −
              </button>
              <div className="w-28 text-center">
                <div className="text-4xl font-semibold tabular-nums">{formatCount(count)}</div>
                <div className="text-xs text-neutral-500">{activePortion.name}</div>
              </div>
              <button
                onClick={() => bump(0.5)}
                className="h-14 w-14 rounded-full border border-neutral-300 text-2xl text-neutral-700 active:bg-neutral-100"
              >
                +
              </button>
            </div>
            <p className="mt-3 text-center text-sm text-neutral-500 tabular-nums">= {grams} g</p>
          </div>
        ) : (
          <div className="mt-5 flex items-center justify-center gap-2">
            <input
              autoFocus
              inputMode="decimal"
              value={gramsText}
              onChange={(e) => setGramsText(e.target.value)}
              placeholder="0"
              className="w-32 rounded-xl border border-neutral-300 px-3 py-3 text-center text-3xl tabular-nums outline-none focus:ring-2 focus:ring-neutral-900/15"
            />
            <span className="text-neutral-500">Gramm</span>
          </div>
        )}

        <div className="mt-6 rounded-2xl bg-neutral-50 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-neutral-500">Dieser Eintrag</span>
            <span className="text-2xl font-semibold tabular-nums">{carbs} g KH</span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-sm text-neutral-500">Tagesverbrauch danach</span>
            <span className="text-sm tabular-nums text-neutral-900">
              <b>{after} g</b>
              {target ? ` von ${target} g` : ''}
            </span>
          </div>
          {target && (
            <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-neutral-200">
              <div className="h-full bg-neutral-800" style={{ width: `${pctNow}%` }} />
              <div
                className={`h-full ${after > target ? 'bg-amber-500' : 'bg-neutral-400'}`}
                style={{ width: `${Math.max(0, pctAfter - pctNow)}%` }}
              />
            </div>
          )}
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error} <span className="opacity-70">Nichts wurde erfasst.</span>
          </p>
        )}
      </div>

      <div className="border-t border-neutral-100 p-3 pb-16">
        <button
          disabled={grams <= 0 || saving}
          onClick={save}
          className="w-full rounded-2xl bg-neutral-900 py-4 text-base font-medium text-white disabled:opacity-30"
        >
          {saving ? 'Sichern …' : error ? 'Nochmal sichern' : 'Sichern'}
        </button>
      </div>
    </>
  )
}

function NewFood({
  initialName,
  store,
  onBack,
  onCreated,
}: {
  initialName: string
  store: Store
  onBack: () => void
  onCreated: (f: Food) => void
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
    <>
      <div className="flex items-center px-4 pt-3">
        <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-neutral-500">
          ‹ Liste
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5">
        <h2 className="mt-1 text-lg font-semibold">Neues Lebensmittel</h2>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="mt-4 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none"
        />
        <div className="mt-3 flex items-center gap-2">
          <input
            value={carbs}
            onChange={(e) => setCarbs(e.target.value)}
            inputMode="decimal"
            placeholder="0"
            className="w-24 rounded-xl border border-neutral-300 px-3 py-2.5 text-right tabular-nums outline-none"
          />
          <span className="text-sm text-neutral-500">g KH / 100 g</span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <input
            value={pName}
            onChange={(e) => setPName(e.target.value)}
            placeholder="Portion (optional)"
            className="min-w-0 flex-1 rounded-xl border border-neutral-300 px-3 py-2.5 outline-none"
          />
          <input
            value={pGrams}
            onChange={(e) => setPGrams(e.target.value)}
            inputMode="numeric"
            placeholder="g"
            className="w-16 rounded-xl border border-neutral-300 px-3 py-2.5 text-right tabular-nums outline-none"
          />
        </div>
        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      </div>
      <div className="border-t border-neutral-100 p-3 pb-16">
        <button
          disabled={!name.trim() || !carbs.trim() || busy}
          onClick={create}
          className="w-full rounded-2xl bg-neutral-900 py-4 text-base font-medium text-white disabled:opacity-30"
        >
          {busy ? 'Anlegen …' : 'Weiter zur Menge'}
        </button>
      </div>
    </>
  )
}

// PROTOTYPE — Variante A: eine Liste, alles inline, bleibt für den nächsten Eintrag offen.
import { useMemo, useRef, useState } from 'react'
import type { Entry, Food } from './domain'
import { dailyTotal, filterFoods, formatCount, orderFoods, prefillFor, today } from './domain'
import { COUNT_CHIPS, useAmount } from './amount'
import type { Store } from './store'
import { DayViewStub } from './DayViewStub'

export const meta = { key: 'A', name: 'Liste, alles inline' }

export function VariantA({ store }: { store: Store }) {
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
    <CaptureScreen
      store={store}
      onClose={(lastId) => {
        setHighlight(lastId)
        setScreen('day')
      }}
    />
  )
}

function CaptureScreen({ store, onClose }: { store: Store; onClose: (lastId: string | null) => void }) {
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [justSaved, setJustSaved] = useState<Entry | null>(null)
  const [creating, setCreating] = useState(false)
  const lastIdRef = useRef<string | null>(null)

  const ordered = useMemo(() => orderFoods(store.foods, store.entries), [store.foods, store.entries])
  const results = useMemo(() => filterFoods(ordered, query), [ordered, query])
  const total = dailyTotal(store.entries, today())

  const afterSave = (entry: Entry) => {
    lastIdRef.current = entry.id
    setJustSaved(entry)
    setOpenId(null)
    setQuery('')
    window.setTimeout(() => setJustSaved((s) => (s?.id === entry.id ? null : s)), 6000)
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
          <span className="ml-auto text-sm tabular-nums text-neutral-500">
            Heute <b className="text-neutral-900">{total} g</b>
            {store.targetGrams ? ` / ${store.targetGrams} g` : ''}
          </span>
        </div>
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpenId(null)
            setCreating(false)
          }}
          placeholder="Lebensmittel suchen"
          className="mt-2 w-full rounded-xl bg-neutral-100 px-3 py-2.5 text-base outline-none placeholder:text-neutral-400 focus:bg-neutral-50 focus:ring-2 focus:ring-neutral-900/10"
        />
      </header>

      {justSaved && (
        <div className="flex items-center gap-2 border-b border-emerald-100 bg-emerald-50 px-4 py-2 text-sm">
          <span className="text-emerald-800">
            {justSaved.foodName} · <b>{justSaved.carbs} g KH</b> erfasst
          </span>
          <button
            onClick={() => {
              store.undo(justSaved.id)
              setJustSaved(null)
            }}
            className="ml-auto rounded-lg px-2 py-1 text-sm font-medium text-emerald-900 underline active:bg-emerald-100"
          >
            Rückgängig
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {results.map((food) => (
          <div key={food.id} className="border-b border-neutral-100">
            <button
              onClick={() => setOpenId(openId === food.id ? null : food.id)}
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
              <PrefillHint food={food} entries={store.entries} />
            </button>
            {openId === food.id && (
              <InlineEditor
                key={food.id}
                food={food}
                store={store}
                onSaved={afterSave}
                onCancel={() => setOpenId(null)}
              />
            )}
          </div>
        ))}

        {results.length === 0 && !creating && (
          <button
            onClick={() => setCreating(true)}
            className="flex w-full items-center gap-2 px-4 py-4 text-left text-[15px] text-neutral-900 active:bg-neutral-50"
          >
            <span className="text-neutral-400">+</span>
            <span>
              „{query.trim()}" <span className="text-neutral-500">neu anlegen</span>
            </span>
          </button>
        )}
        {creating && (
          <NewFoodInline
            initialName={query.trim()}
            store={store}
            onCancel={() => setCreating(false)}
            onCreated={(food) => {
              setCreating(false)
              setOpenId(food.id)
            }}
          />
        )}
        <div className="h-28" />
      </div>
    </div>
  )
}

function PrefillHint({ food, entries }: { food: Food; entries: Entry[] }) {
  const prefill = prefillFor(food.id, entries)
  if (!prefill) return null
  return (
    <span className="shrink-0 text-xs text-neutral-400">
      {prefill.portion
        ? `${formatCount(prefill.portion.count)} × ${prefill.portion.name}`
        : `${prefill.grams} g`}
    </span>
  )
}

function InlineEditor({
  food,
  store,
  onSaved,
  onCancel,
}: {
  food: Food
  store: Store
  onSaved: (e: Entry) => void
  onCancel: () => void
}) {
  const prefill = useMemo(() => prefillFor(food.id, store.entries), [food.id, store.entries])
  const a = useAmount(food, prefill)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      const entry = await store.saveEntry({ food, grams: a.grams, portion: a.portion })
      onSaved(entry)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-neutral-50 px-4 pt-3 pb-4">
      {food.portions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {food.portions.map((p, i) => (
            <button
              key={p.name}
              onClick={() => a.pickPortion(i)}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                a.mode === 'portion' && a.portionIndex === i
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-300 bg-white text-neutral-700'
              }`}
            >
              {p.name} <span className="opacity-60">{p.grams} g</span>
            </button>
          ))}
          <button
            onClick={a.switchToGrams}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              a.mode === 'grams'
                ? 'border-neutral-900 bg-neutral-900 text-white'
                : 'border-neutral-300 bg-white text-neutral-700'
            }`}
          >
            Gramm
          </button>
        </div>
      )}

      {a.mode === 'portion' && a.activePortion ? (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {COUNT_CHIPS.map((c) => (
            <button
              key={c}
              onClick={() => a.setCount(c)}
              className={`min-w-11 rounded-lg border px-3 py-2 text-sm tabular-nums ${
                a.count === c
                  ? 'border-neutral-900 bg-white font-semibold text-neutral-900 ring-1 ring-neutral-900'
                  : 'border-neutral-200 bg-white text-neutral-700'
              }`}
            >
              {formatCount(c)}×
            </button>
          ))}
          <button
            onClick={() => a.setCount(a.count + 1)}
            className="min-w-11 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700"
          >
            +1
          </button>
        </div>
      ) : (
        <div className="mt-2.5 flex items-center gap-2">
          <input
            autoFocus
            type="text"
            inputMode="decimal"
            value={a.gramsText}
            onChange={(e) => a.typeGrams(e.target.value)}
            placeholder="0"
            className="w-28 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-right text-lg tabular-nums outline-none focus:ring-2 focus:ring-neutral-900/15"
          />
          <span className="text-sm text-neutral-500">Gramm</span>
        </div>
      )}

      <div className="mt-3 flex items-end justify-between">
        <div className="text-sm text-neutral-500 tabular-nums">
          {a.grams > 0 ? `${a.grams} g` : '—'}
        </div>
        <div className="text-right">
          <div className="text-3xl leading-none font-semibold tabular-nums text-neutral-900">
            {a.carbs}
          </div>
          <div className="text-xs text-neutral-500">g KH</div>
        </div>
      </div>

      {error && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error} <span className="opacity-70">Nichts wurde erfasst.</span>
        </p>
      )}

      <div className="mt-3 flex gap-2">
        <button
          onClick={onCancel}
          className="rounded-xl px-3 py-3 text-sm text-neutral-500 active:bg-neutral-200"
        >
          Abbrechen
        </button>
        <button
          disabled={!a.isValid || saving}
          onClick={save}
          className="flex-1 rounded-xl bg-neutral-900 py-3 text-[15px] font-medium text-white disabled:opacity-30"
        >
          {saving ? 'Sichern …' : error ? 'Nochmal sichern' : 'Sichern'}
        </button>
      </div>
    </div>
  )
}

function NewFoodInline({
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

  const valid = name.trim().length > 0 && carbs.trim().length > 0

  const create = async () => {
    setBusy(true)
    setError(null)
    try {
      const portions =
        pName.trim() && Number(pGrams) > 0 ? [{ name: pName.trim(), grams: Number(pGrams) }] : []
      const food = await store.addFood(name.trim(), Number(carbs.replace(',', '.')), portions)
      onCreated(food)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="border-b border-neutral-100 bg-neutral-50 px-4 pt-3 pb-4">
      <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">Neues Lebensmittel</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name"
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
        <span className="text-sm text-neutral-500">g KH / 100 g</span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <input
          value={pName}
          onChange={(e) => setPName(e.target.value)}
          placeholder="Portion (optional)"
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
      {error && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button onClick={onCancel} className="rounded-xl px-3 py-3 text-sm text-neutral-500">
          Abbrechen
        </button>
        <button
          disabled={!valid || busy}
          onClick={create}
          className="flex-1 rounded-xl bg-neutral-900 py-3 text-[15px] font-medium text-white disabled:opacity-30"
        >
          {busy ? 'Anlegen …' : 'Anlegen und Menge eingeben'}
        </button>
      </div>
    </div>
  )
}

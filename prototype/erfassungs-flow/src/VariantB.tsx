// PROTOTYPE — Variante B: ein Feld zuerst. Häufiger Fall = ein Tipp auf die Mengen-Pille,
// seltener Fall = eigener Vollbild-Schritt mit eigenem Zahlenblatt. Danach zurück auf den Tag.
import { useMemo, useState } from 'react'
import type { Entry, Food, Portion } from './domain'
import { carbsFor, filterFoods, formatCount, orderFoods, prefillFor } from './domain'
import type { Store } from './store'
import { DayViewStub } from './DayViewStub'

export const meta = { key: 'B', name: 'Ein Feld, ein Satz' }

type Screen =
  | { name: 'day' }
  | { name: 'search' }
  | { name: 'amount'; food: Food; presetGrams?: number }
  | { name: 'newFood'; initialName: string }

/** "brot 90" → Suchwort plus Gramm. Der Text-Weg ist B's Abkürzung. */
function splitQuery(raw: string): { text: string; grams?: number } {
  const m = raw.trim().match(/^(.*?)[\s]+(\d{1,4})$/)
  if (!m || !m[1].trim()) return { text: raw }
  return { text: m[1], grams: Number(m[2]) }
}

export function VariantB({ store }: { store: Store }) {
  const [screen, setScreen] = useState<Screen>({ name: 'day' })
  const [toast, setToast] = useState<Entry | null>(null)

  const landed = (entry: Entry) => {
    setToast(entry)
    setScreen({ name: 'day' })
    window.setTimeout(() => setToast((t) => (t?.id === entry.id ? null : t)), 6000)
  }

  if (screen.name === 'amount') {
    return (
      <AmountScreen
        key={screen.food.id}
        food={screen.food}
        presetGrams={screen.presetGrams}
        store={store}
        onBack={() => setScreen({ name: 'search' })}
        onSaved={landed}
      />
    )
  }
  if (screen.name === 'newFood') {
    return (
      <NewFoodScreen
        initialName={screen.initialName}
        store={store}
        onBack={() => setScreen({ name: 'search' })}
        onCreated={(food) => setScreen({ name: 'amount', food })}
      />
    )
  }
  if (screen.name === 'search') {
    return (
      <SearchScreen
        store={store}
        onBack={() => setScreen({ name: 'day' })}
        onPickFood={(food, presetGrams) => setScreen({ name: 'amount', food, presetGrams })}
        onNewFood={(initialName) => setScreen({ name: 'newFood', initialName })}
        onSavedDirectly={landed}
      />
    )
  }

  return (
    <div className="relative h-full">
      <DayViewStub
        entries={store.entries}
        targetGrams={store.targetGrams}
        highlightEntryId={toast?.id ?? null}
        onOpenCapture={() => setScreen({ name: 'search' })}
      />
      {toast && (
        <div className="absolute inset-x-4 bottom-44 flex items-center gap-3 rounded-2xl bg-neutral-900 px-4 py-3 text-white shadow-xl">
          <span className="min-w-0 flex-1 text-sm">
            <b>{toast.foodName}</b>
            {toast.portion ? ` · ${formatCount(toast.portion.count)} × ${toast.portion.name}` : ''} ·{' '}
            {toast.carbs} g KH
          </span>
          <button
            onClick={() => {
              store.undo(toast.id)
              setToast(null)
            }}
            className="shrink-0 rounded-lg px-2 py-1 text-sm font-medium underline"
          >
            Rückgängig
          </button>
        </div>
      )}
    </div>
  )
}

function SearchScreen({
  store,
  onBack,
  onPickFood,
  onNewFood,
  onSavedDirectly,
}: {
  store: Store
  onBack: () => void
  onPickFood: (food: Food, presetGrams?: number) => void
  onNewFood: (initialName: string) => void
  onSavedDirectly: (e: Entry) => void
}) {
  const [raw, setRaw] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { text, grams } = splitQuery(raw)

  const ordered = useMemo(() => orderFoods(store.foods, store.entries), [store.foods, store.entries])
  const results = useMemo(() => filterFoods(ordered, text).slice(0, 7), [ordered, text])

  const saveDirect = async (food: Food, g: number, portion?: Entry['portion']) => {
    setBusyId(food.id)
    setError(null)
    try {
      const entry = await store.saveEntry({ food, grams: g, portion })
      onSavedDirectly(entry)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="px-4 pt-5 pb-3">
        <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-neutral-500">
          ‹ Abbrechen
        </button>
        <input
          autoFocus
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder="Was hast du gegessen?"
          className="mt-3 w-full border-b-2 border-neutral-900 pb-2 text-2xl outline-none placeholder:text-neutral-300"
        />
        <p className="mt-2 text-xs text-neutral-400">
          {grams
            ? `„${text.trim()}" mit ${grams} g`
            : 'Tipp: „brot 90" nimmt die 90 direkt als Gramm.'}
        </p>
      </div>

      {error && (
        <p className="mx-4 mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error} <span className="opacity-70">Nichts wurde erfasst.</span>
        </p>
      )}

      <div className="flex-1 overflow-y-auto">
        {results.map((food) => {
          const prefill = prefillFor(food.id, store.entries)
          const directGrams = grams ?? prefill?.grams
          const directPortion = grams ? undefined : prefill?.portion
          const busy = busyId === food.id
          return (
            <div key={food.id} className="flex items-stretch gap-2 border-b border-neutral-100 px-4">
              <button
                onClick={() => onPickFood(food, grams)}
                className="min-w-0 flex-1 py-3.5 text-left active:opacity-60"
              >
                <span className="flex items-center gap-1.5">
                  {food.isFavorite && <span className="text-[10px] text-neutral-400">★</span>}
                  <span className="truncate text-[15px] text-neutral-900">{food.name}</span>
                </span>
                <span className="block text-xs text-neutral-400">
                  {food.carbsPer100g.toString().replace('.', ',')} g KH / 100 g
                </span>
              </button>
              {directGrams ? (
                <button
                  disabled={busy}
                  onClick={() => saveDirect(food, directGrams, directPortion)}
                  className="my-2 shrink-0 rounded-xl bg-neutral-900 px-3 text-right text-white disabled:opacity-40"
                >
                  <span className="block text-[11px] leading-tight opacity-70">
                    {busy
                      ? 'sichern …'
                      : directPortion
                        ? `${formatCount(directPortion.count)} × ${directPortion.name}`
                        : `${directGrams} g`}
                  </span>
                  <span className="block text-sm leading-tight font-semibold tabular-nums">
                    {carbsFor(directGrams, food.carbsPer100g)} g KH
                  </span>
                </button>
              ) : (
                <span className="my-auto shrink-0 text-neutral-300">›</span>
              )}
            </div>
          )
        })}

        {text.trim() && results.length === 0 && (
          <button
            onClick={() => onNewFood(text.trim())}
            className="w-full px-4 py-4 text-left text-[15px] active:bg-neutral-50"
          >
            <span className="text-neutral-400">+ </span>„{text.trim()}"{' '}
            <span className="text-neutral-500">neu anlegen</span>
          </button>
        )}
        <div className="h-28" />
      </div>
    </div>
  )
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫']

function AmountScreen({
  food,
  presetGrams,
  store,
  onBack,
  onSaved,
}: {
  food: Food
  presetGrams?: number
  store: Store
  onBack: () => void
  onSaved: (e: Entry) => void
}) {
  const prefill = useMemo(() => prefillFor(food.id, store.entries), [food.id, store.entries])
  const startPortion = presetGrams
    ? -1
    : prefill?.portion
      ? Math.max(0, food.portions.findIndex((p) => p.name === prefill.portion!.name))
      : food.portions.length > 0
        ? 0
        : -1
  const [portionIndex, setPortionIndex] = useState(startPortion)
  const [buf, setBuf] = useState(
    presetGrams
      ? String(presetGrams)
      : startPortion >= 0
        ? formatCount(prefill?.portion?.count ?? 1)
        : prefill
          ? String(prefill.grams)
          : '',
  )
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const num = Number(buf.replace(',', '.')) || 0
  const activePortion: Portion | undefined = portionIndex >= 0 ? food.portions[portionIndex] : undefined
  const grams = activePortion ? Math.round(activePortion.grams * num) : Math.round(num)
  const carbs = carbsFor(grams, food.carbsPer100g)

  // The prefilled value is a suggestion, not a prefix: the first keypress replaces it.
  const press = (k: string) => {
    setTouched(true)
    if (k === '⌫') return setBuf((b) => (touched ? b.slice(0, -1) : ''))
    if (!touched) return setBuf(k === ',' ? '0,' : k)
    if (k === ',' && buf.includes(',')) return
    setBuf((b) => (b === '0' ? k : b + k))
  }

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      const entry = await store.saveEntry({
        food,
        grams,
        portion: activePortion ? { name: activePortion.name, grams: activePortion.grams, count: num } : undefined,
      })
      onSaved(entry)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="px-4 pt-5">
        <button onClick={onBack} className="-ml-2 rounded-lg px-2 py-1 text-sm text-neutral-500">
          ‹ Zurück
        </button>
      </div>

      <div className="px-5 pt-2 pb-4">
        <h2 className="text-lg font-semibold text-neutral-900">{food.name}</h2>
        <div className="mt-3 flex items-end justify-between">
          <div className="text-sm text-neutral-500 tabular-nums">
            {activePortion
              ? `${buf || '0'} × ${activePortion.name} = ${grams} g`
              : `${grams} g`}
          </div>
          <div className="text-right">
            <span className="text-5xl leading-none font-semibold tabular-nums text-neutral-900">
              {carbs}
            </span>
            <span className="ml-1 text-lg text-neutral-500">g KH</span>
          </div>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto px-5 pb-3">
        {food.portions.map((p, i) => (
          <button
            key={p.name}
            onClick={() => {
              setPortionIndex(i)
              setBuf('1')
              setTouched(false)
            }}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${
              portionIndex === i
                ? 'border-neutral-900 bg-neutral-900 text-white'
                : 'border-neutral-300 text-neutral-700'
            }`}
          >
            {p.name} <span className="opacity-60">{p.grams} g</span>
          </button>
        ))}
        <button
          onClick={() => {
            if (portionIndex >= 0 && grams > 0) setBuf(String(grams))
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

      {error && (
        <p className="mx-5 mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error} <span className="opacity-70">Nichts wurde erfasst.</span>
        </p>
      )}

      <div className="mt-auto grid grid-cols-3 gap-px bg-neutral-200">
        {KEYS.map((k) => (
          <button
            key={k}
            onClick={() => press(k)}
            className="bg-white py-4 text-2xl font-light text-neutral-900 tabular-nums active:bg-neutral-100"
          >
            {k}
          </button>
        ))}
      </div>

      <div className="p-3 pb-20">
        <button
          disabled={grams <= 0 || saving}
          onClick={save}
          className="w-full rounded-2xl bg-neutral-900 py-4 text-base font-medium text-white disabled:opacity-30"
        >
          {saving ? 'Sichern …' : error ? 'Nochmal sichern' : `Sichern · ${carbs} g KH`}
        </button>
      </div>
    </div>
  )
}

function NewFoodScreen({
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
    <div className="flex h-full flex-col bg-white px-5 pt-5">
      <button onClick={onBack} className="-ml-2 self-start rounded-lg px-2 py-1 text-sm text-neutral-500">
        ‹ Zurück
      </button>
      <h2 className="mt-2 text-lg font-semibold">Neues Lebensmittel</h2>
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name"
        className="mt-4 w-full border-b border-neutral-300 py-2 text-lg outline-none focus:border-neutral-900"
      />
      <div className="mt-5 flex items-baseline gap-2">
        <input
          value={carbs}
          onChange={(e) => setCarbs(e.target.value)}
          inputMode="decimal"
          placeholder="0"
          className="w-24 border-b border-neutral-300 py-2 text-right text-lg tabular-nums outline-none focus:border-neutral-900"
        />
        <span className="text-sm text-neutral-500">g KH / 100 g</span>
      </div>
      <div className="mt-5 flex items-baseline gap-2">
        <input
          value={pName}
          onChange={(e) => setPName(e.target.value)}
          placeholder="Portion (optional)"
          className="min-w-0 flex-1 border-b border-neutral-300 py-2 outline-none focus:border-neutral-900"
        />
        <input
          value={pGrams}
          onChange={(e) => setPGrams(e.target.value)}
          inputMode="numeric"
          placeholder="g"
          className="w-14 border-b border-neutral-300 py-2 text-right tabular-nums outline-none focus:border-neutral-900"
        />
      </div>
      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button
        disabled={!name.trim() || !carbs.trim() || busy}
        onClick={create}
        className="mt-auto mb-20 w-full rounded-2xl bg-neutral-900 py-4 text-base font-medium text-white disabled:opacity-30"
      >
        {busy ? 'Anlegen …' : 'Weiter zur Menge'}
      </button>
    </div>
  )
}

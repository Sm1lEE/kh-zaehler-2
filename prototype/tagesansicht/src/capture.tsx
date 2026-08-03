// PROTOTYPE — the settled parts, shared by all variants so the variants can disagree
// about the day view instead of re-litigating #12.
//
//  * ADR 0018: a tap on a food opens an overlay that carries *only* the amount.
//  * ADR 0017: grams are the main path — always open, focused, prefilled but replaceable;
//    the portion is a shortcut that fills the grams field.
//  * ADR 0012: the write happens before the screen changes; a failure lands in the overlay.
//
// The same sheet does double duty: capturing a new entry and correcting an existing one.
// That is deliberate — "for each thing exactly one way" (ADR 0018) — and variants A/B/D lean
// on it, while C offers an inline stepper instead so the two can be compared.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Entry, Food, MealLabel } from './domain'
import {
  MEAL_LABEL_DE,
  MEAL_ORDER,
  carbsFor,
  dayHeading,
  formatCount,
  formatDecimal,
  inDisplayUnit,
  prefillFor,
  today,
} from './domain'
import type { Store } from './store'

export type SheetTarget =
  | { kind: 'new'; food: Food; day: string }
  | { kind: 'correct'; entry: Entry }

/** The count-up of the day's total is the only feedback after saving (ADR 0018). */
export function useTotalPulse(total: number): boolean {
  const [pulse, setPulse] = useState(false)
  const prev = useRef(total)
  useEffect(() => {
    if (prev.current === total) return
    prev.current = total
    setPulse(true)
    const t = setTimeout(() => setPulse(false), 900)
    return () => clearTimeout(t)
  }, [total])
  return pulse
}

export function AmountSheet({
  target,
  store,
  onDone,
  onCancel,
  onDeleted,
  offerMeal = true,
}: {
  target: SheetTarget
  store: Store
  onDone: (entryId: string) => void
  onCancel: () => void
  onDeleted?: (entry: Entry) => void
  offerMeal?: boolean
}) {
  const correcting = target.kind === 'correct'
  const foodId = correcting ? target.entry.foodId : target.food.id
  const food = store.foods.find((f) => f.id === foodId)
  const name = correcting ? target.entry.foodName : target.food.name
  const carbsPer100g = correcting ? target.entry.carbsPer100g : target.food.carbsPer100g
  const portions = food?.portions ?? []

  const prefill = useMemo(
    () => (correcting ? null : prefillFor(foodId, store.entries)),
    [correcting, foodId, store.entries],
  )

  const [gramsText, setGramsText] = useState(
    correcting ? String(target.entry.grams) : prefill ? String(prefill.grams) : '',
  )
  const [portion, setPortion] = useState<Entry['portion']>(
    correcting ? target.entry.portion : prefill?.portion,
  )
  const [meal, setMeal] = useState<MealLabel | undefined>(
    correcting ? target.entry.mealLabel : undefined,
  )
  const [busy, setBusy] = useState<'saving' | 'deleting' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const grams = Math.round(Number(gramsText.replace(',', '.')) || 0)
  const carbs = carbsFor(grams, carbsPer100g)
  const unit = inDisplayUnit(carbs, store.displayUnit)

  const applyPortion = (pName: string, pGrams: number, count: number) => {
    setPortion({ name: pName, grams: pGrams, count })
    setGramsText(String(Math.round(pGrams * count)))
  }

  const bump = (delta: number) => {
    if (!portion) return
    applyPortion(portion.name, portion.grams, Math.max(0.5, Math.round((portion.count + delta) * 100) / 100))
  }

  const submit = async () => {
    setBusy('saving')
    setError(null)
    try {
      if (correcting) {
        await store.updateEntryAmount(target.entry.id, grams, portion)
        if (meal !== target.entry.mealLabel) await store.setEntryMeal(target.entry.id, meal)
        onDone(target.entry.id)
      } else {
        const entry = await store.saveEntry({ food: target.food, grams, portion, day: target.day })
        onDone(entry.id)
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const remove = async () => {
    if (!correcting) return
    setBusy('deleting')
    setError(null)
    try {
      const gone = await store.deleteEntry(target.entry.id)
      onDeleted?.(gone)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const backfill = target.kind === 'new' && target.day !== today()

  return (
    <div className="absolute inset-0 z-30 flex items-end">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative max-h-full w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            {correcting && (
              <p className="text-[11px] font-medium tracking-wide text-neutral-400 uppercase">Menge korrigieren</p>
            )}
            {backfill && target.kind === 'new' && (
              <p className="text-[11px] font-medium tracking-wide text-amber-600 uppercase">
                Nachtrag für {dayHeading(target.day)}
              </p>
            )}
            <h2 className="truncate text-lg font-semibold text-neutral-900">{name}</h2>
            <p className="text-xs text-neutral-400">{formatDecimal(carbsPer100g)} g KH / 100 g</p>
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
                setPortion(undefined) // typing grams detaches the portion (ADR 0003)
              }}
              placeholder="0"
              className="w-28 rounded-xl border-2 border-neutral-900 px-3 py-2.5 text-right text-3xl tabular-nums outline-none"
            />
            <span className="text-lg text-neutral-600">g</span>
          </div>
          <div className="ml-auto text-right">
            <div>
              <span className="text-4xl leading-none font-semibold tabular-nums text-neutral-900">{carbs}</span>
              <span className="ml-1 text-base text-neutral-500">g KH</span>
            </div>
            {unit && <div className="text-sm text-neutral-400 tabular-nums">{unit}</div>}
          </div>
        </div>

        {portions.length > 0 && (
          <div className="mt-4">
            <p className="text-[11px] tracking-wide text-neutral-400 uppercase">Abkürzung</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {portions.map((p) => (
                <button
                  key={p.name}
                  onClick={() => applyPortion(p.name, p.grams, 1)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    portion?.name === p.name
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-300 text-neutral-700'
                  }`}
                >
                  {p.name}{' '}
                  <span className="opacity-60">
                    {p.grams} g · {carbsFor(p.grams, carbsPer100g)} g KH
                  </span>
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

        {/* Only on the correcting path: ADR 0018 keeps the capture sheet to the amount alone,
            so the optional meal label is assigned from the day view. */}
        {correcting && offerMeal && (
          <div className="mt-4">
            <p className="text-[11px] tracking-wide text-neutral-400 uppercase">Etikett (optional)</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {MEAL_ORDER.map((m) => (
                <button
                  key={m}
                  onClick={() => setMeal(meal === m ? undefined : m)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    meal === m ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300 text-neutral-600'
                  }`}
                >
                  {MEAL_LABEL_DE[m]}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error} <span className="opacity-70">{correcting ? 'Nichts wurde geändert.' : 'Nichts wurde erfasst.'}</span>
          </p>
        )}

        <button
          disabled={grams <= 0 || busy !== null}
          onClick={submit}
          className="mt-5 w-full rounded-2xl bg-neutral-900 py-4 text-base font-medium text-white disabled:opacity-30"
        >
          {busy === 'saving' ? 'Sichern …' : error ? 'Nochmal sichern' : correcting ? 'Übernehmen' : 'Sichern'}
        </button>

        {correcting && (
          <div className="mt-2 text-center">
            {confirmDelete ? (
              <button
                onClick={remove}
                disabled={busy !== null}
                className="w-full rounded-2xl border border-red-200 bg-red-50 py-3 text-sm font-medium text-red-700"
              >
                {busy === 'deleting' ? 'Löschen …' : 'Wirklich löschen — kein Papierkorb'}
              </button>
            ) : (
              <button onClick={() => setConfirmDelete(true)} className="px-4 py-3 text-sm text-red-600">
                Eintrag löschen
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export function NewFoodSheet({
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
      <div className="relative max-h-full w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl">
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

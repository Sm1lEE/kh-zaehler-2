// PROTOTYPE — in-memory only. IndexedDB is what this prototype is *checking* against, not using.
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { DisplayUnit, Entry, EntryPortion, Food, MealLabel, Portion } from './domain'
import { carbsFor, localIso, today } from './domain'
import type { DayFixture } from './data'
import { FOODS, SEED_TARGETS, newId, seedEntries } from './data'

/** ADR 0012: the screen changes only after the write is confirmed. Latency here is fake
 *  so the pending state and the failure case can actually be judged. */
export type DiskMode = 'fast' | 'slow' | 'broken'
const LATENCY: Record<DiskMode, number> = { fast: 120, slow: 900, broken: 400 }

export type EntryDraft = {
  food: Food
  grams: number
  portion?: EntryPortion
  mealLabel?: MealLabel
  /** The day being looked at — a backfill lands on that day, not on today. */
  day: string
}

export function useProtoStore() {
  const [fixture, setFixture] = useState<DayFixture>('normal')
  const [foods, setFoods] = useState<Food[]>(FOODS)
  const [entries, setEntries] = useState<Entry[]>(() => seedEntries('normal'))
  const [diskMode, setDiskMode] = useState<DiskMode>('fast')
  const [displayUnit, setDisplayUnit] = useState<DisplayUnit>(null)
  const [targets, setTargets] = useState(SEED_TARGETS)

  // Switching the fixture rebuilds the day — it is the whole point of the switch.
  useEffect(() => {
    setEntries(seedEntries(fixture))
  }, [fixture])

  const disk = useCallback(
    async () => {
      await new Promise((r) => setTimeout(r, LATENCY[diskMode]))
      if (diskMode === 'broken') throw new Error('Nicht gesichert — der Speicher ist nicht erreichbar.')
    },
    [diskMode],
  )

  const saveEntry = useCallback(
    async (draft: EntryDraft): Promise<Entry> => {
      const at = new Date()
      const [y, m, d] = draft.day.split('-').map(Number)
      at.setFullYear(y, m - 1, d)
      const entry: Entry = {
        id: newId(),
        foodId: draft.food.id,
        foodName: draft.food.name,
        carbsPer100g: draft.food.carbsPer100g,
        grams: Math.round(draft.grams),
        carbs: carbsFor(draft.grams, draft.food.carbsPer100g),
        portion: draft.portion,
        mealLabel: draft.mealLabel,
        eatenAt: localIso(at),
      }
      await disk()
      setEntries((prev) => [...prev, entry])
      return entry
    },
    [disk],
  )

  /** Correcting the amount leaves the snapshot alone — carbs are recomputed from the
   *  entry's own carbsPer100g and rounded afresh (ADR 0001, ADR 0004). */
  const updateEntryAmount = useCallback(
    async (entryId: string, grams: number, portion?: EntryPortion): Promise<void> => {
      await disk()
      setEntries((prev) =>
        prev.map((e) =>
          e.id === entryId
            ? { ...e, grams: Math.round(grams), carbs: carbsFor(grams, e.carbsPer100g), portion }
            : e,
        ),
      )
    },
    [disk],
  )

  const setEntryMeal = useCallback(
    async (entryId: string, mealLabel: MealLabel | undefined): Promise<void> => {
      await disk()
      setEntries((prev) => prev.map((e) => (e.id === entryId ? { ...e, mealLabel } : e)))
    },
    [disk],
  )

  const deleteEntry = useCallback(
    async (entryId: string): Promise<Entry> => {
      const gone = entries.find((e) => e.id === entryId)!
      await disk()
      setEntries((prev) => prev.filter((e) => e.id !== entryId))
      return gone
    },
    [disk, entries],
  )

  /** Only variant B offers this — writing the same record back, same id. */
  const restoreEntry = useCallback(
    async (entry: Entry): Promise<void> => {
      await disk()
      setEntries((prev) => [...prev, entry])
    },
    [disk],
  )

  const addFood = useCallback(
    async (name: string, carbsPer100g: number, portions: Portion[]): Promise<Food> => {
      const food: Food = { id: newId(), name, carbsPer100g, portions, isFavorite: false }
      await disk()
      setFoods((prev) => [...prev, food])
      return food
    },
    [disk],
  )

  const toggleFavorite = useCallback((foodId: string) => {
    setFoods((prev) => prev.map((f) => (f.id === foodId ? { ...f, isFavorite: !f.isFavorite } : f)))
  }, [])

  const toggleTarget = useCallback(() => {
    // ADR 0009: having no target is a normal, lasting state — so it must be seen.
    setTargets((prev) =>
      prev[prev.length - 1].grams === null
        ? SEED_TARGETS
        : [...prev, { validFrom: today(), grams: null }],
    )
  }, [])

  return useMemo(
    () => ({
      foods,
      entries,
      targets,
      displayUnit,
      setDisplayUnit,
      diskMode,
      setDiskMode,
      fixture,
      setFixture,
      toggleTarget,
      saveEntry,
      updateEntryAmount,
      setEntryMeal,
      deleteEntry,
      restoreEntry,
      addFood,
      toggleFavorite,
    }),
    [
      foods, entries, targets, displayUnit, diskMode, fixture,
      toggleTarget, saveEntry, updateEntryAmount, setEntryMeal, deleteEntry, restoreEntry, addFood, toggleFavorite,
    ],
  )
}

export type Store = ReturnType<typeof useProtoStore>

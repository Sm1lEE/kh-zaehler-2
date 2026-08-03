// PROTOTYPE — in-memory only. IndexedDB is what this prototype is *checking* against, not using.
import { useCallback, useMemo, useState } from 'react'
import type { Entry, EntryPortion, Food, Portion } from './domain'
import { carbsFor, localIso } from './domain'
import { FOODS, SEED_ENTRIES, SEED_TARGET_GRAMS, newId } from './data'

/** ADR 0012: the screen changes only after the write is confirmed. Latency here is fake
 *  so the pending state and the failure case can actually be judged. */
export type DiskMode = 'fast' | 'slow' | 'broken'
const LATENCY: Record<DiskMode, number> = { fast: 120, slow: 900, broken: 400 }

export type EntryDraft = {
  food: Food
  grams: number
  portion?: EntryPortion
}

export type SaveState =
  | { status: 'idle' }
  | { status: 'saving' }
  | { status: 'error'; message: string }
  | { status: 'saved'; entry: Entry }

export function useProtoStore() {
  const [foods, setFoods] = useState<Food[]>(FOODS)
  const [entries, setEntries] = useState<Entry[]>(SEED_ENTRIES)
  const [diskMode, setDiskMode] = useState<DiskMode>('fast')

  const saveEntry = useCallback(
    async (draft: EntryDraft): Promise<Entry> => {
      const entry: Entry = {
        id: newId(),
        foodId: draft.food.id,
        foodName: draft.food.name,
        carbsPer100g: draft.food.carbsPer100g,
        grams: Math.round(draft.grams),
        carbs: carbsFor(draft.grams, draft.food.carbsPer100g),
        portion: draft.portion,
        eatenAt: localIso(new Date()),
      }
      await new Promise((r) => setTimeout(r, LATENCY[diskMode]))
      if (diskMode === 'broken') {
        throw new Error('Nicht gesichert — der Speicher ist nicht erreichbar.')
      }
      setEntries((prev) => [...prev, entry])
      return entry
    },
    [diskMode],
  )

  const addFood = useCallback(
    async (name: string, carbsPer100g: number, portions: Portion[]): Promise<Food> => {
      const food: Food = { id: newId(), name, carbsPer100g, portions, isFavorite: false }
      await new Promise((r) => setTimeout(r, LATENCY[diskMode]))
      if (diskMode === 'broken') {
        throw new Error('Nicht gesichert — der Speicher ist nicht erreichbar.')
      }
      setFoods((prev) => [...prev, food])
      return food
    },
    [diskMode],
  )

  /** Correcting the amount leaves the snapshot alone — carbs are recomputed from the
   *  entry's own carbsPer100g and rounded afresh (ADR 0001, ADR 0004). */
  const updateEntryAmount = useCallback(
    async (entryId: string, grams: number, portion?: EntryPortion): Promise<Entry> => {
      await new Promise((r) => setTimeout(r, LATENCY[diskMode]))
      if (diskMode === 'broken') {
        throw new Error('Nicht gesichert — der Speicher ist nicht erreichbar.')
      }
      let updated: Entry | null = null
      setEntries((prev) =>
        prev.map((e) => {
          if (e.id !== entryId) return e
          updated = { ...e, grams: Math.round(grams), carbs: carbsFor(grams, e.carbsPer100g), portion }
          return updated
        }),
      )
      return updated!
    },
    [diskMode],
  )

  const undo = useCallback(async (entryId: string) => {
    await new Promise((r) => setTimeout(r, LATENCY[diskMode]))
    setEntries((prev) => prev.filter((e) => e.id !== entryId))
  }, [diskMode])

  const toggleFavorite = useCallback((foodId: string) => {
    setFoods((prev) => prev.map((f) => (f.id === foodId ? { ...f, isFavorite: !f.isFavorite } : f)))
  }, [])

  return useMemo(
    () => ({
      foods,
      entries,
      targetGrams: SEED_TARGET_GRAMS as number | null,
      diskMode,
      setDiskMode,
      saveEntry,
      updateEntryAmount,
      addFood,
      undo,
      toggleFavorite,
    }),
    [foods, entries, diskMode, saveEntry, updateEntryAmount, addFood, undo, toggleFavorite],
  )
}

export type Store = ReturnType<typeof useProtoStore>

// PROTOTYPE — throwaway. Only the bits of the domain the flow needs to feel real.
// Identifiers English, UI text German (ADR 0007).

export type Portion = { name: string; grams: number }

export type Food = {
  id: string
  name: string
  carbsPer100g: number
  portions: Portion[]
  isFavorite: boolean
}

export type EntryPortion = { name: string; grams: number; count: number }

export type Entry = {
  id: string
  foodId: string
  // Snapshot — ADR 0001
  foodName: string
  carbsPer100g: number
  grams: number
  carbs: number
  portion?: EntryPortion
  eatenAt: string // frozen local time, ADR 0008
}

export const USAGE_WINDOW_DAYS = 30

/** ADR 0003: one arithmetic path. ADR 0004: rounded exactly once, here. */
export function carbsFor(grams: number, carbsPer100g: number): number {
  return Math.round((grams * carbsPer100g) / 100)
}

export function localIso(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const off = -d.getTimezoneOffset()
  const sign = off >= 0 ? '+' : '-'
  const oh = pad(Math.floor(Math.abs(off) / 60))
  const om = pad(Math.abs(off) % 60)
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}${sign}${oh}:${om}`
  )
}

export const dayOf = (e: Entry) => e.eatenAt.slice(0, 10)
export const today = () => localIso(new Date()).slice(0, 10)
export const timeOf = (e: Entry) => e.eatenAt.slice(11, 16)

/** ADR 0004: the day is the sum of already-rounded entries. */
export function dailyTotal(entries: Entry[], day: string): number {
  return entries.filter((e) => dayOf(e) === day).reduce((s, e) => s + e.carbs, 0)
}

type Usage = { count: number; lastUsed: string | null }

function usageOf(entries: Entry[]): Map<string, Usage> {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - USAGE_WINDOW_DAYS)
  const cutoffDay = localIso(cutoff).slice(0, 10)
  const map = new Map<string, Usage>()
  for (const e of entries) {
    const u = map.get(e.foodId) ?? { count: 0, lastUsed: null }
    if (dayOf(e) >= cutoffDay) u.count += 1
    if (!u.lastUsed || e.eatenAt > u.lastUsed) u.lastUsed = e.eatenAt
    map.set(e.foodId, u)
  }
  return map
}

/** ADR 0010: one list, four clauses, fully derived. */
export function orderFoods(foods: Food[], entries: Entry[]): Food[] {
  const usage = usageOf(entries)
  const byName = (a: Food, b: Food) => a.name.localeCompare(b.name, 'de')
  const clause = (f: Food) => {
    if (f.isFavorite) return 0
    const u = usage.get(f.id)
    if (u && u.count > 0) return 1
    if (u) return 2
    return 3
  }
  return [...foods].sort((a, b) => {
    const ca = clause(a)
    const cb = clause(b)
    if (ca !== cb) return ca - cb
    const ua = usage.get(a.id)
    const ub = usage.get(b.id)
    if (ca === 1) {
      if (ub!.count !== ua!.count) return ub!.count - ua!.count
      return ub!.lastUsed!.localeCompare(ua!.lastUsed!)
    }
    if (ca === 2) return ub!.lastUsed!.localeCompare(ua!.lastUsed!)
    return byName(a, b)
  })
}

export type Prefill = { grams: number; portion?: EntryPortion }

/** Derived, never stored — the last entry for this food. */
export function prefillFor(foodId: string, entries: Entry[]): Prefill | null {
  const last = entries
    .filter((e) => e.foodId === foodId)
    .sort((a, b) => b.eatenAt.localeCompare(a.eatenAt))[0]
  if (!last) return null
  return { grams: last.grams, portion: last.portion }
}

/** Search filters the same list — no separate ranking (ADR 0010). */
export function filterFoods(ordered: Food[], query: string): Food[] {
  const q = query.trim().toLowerCase()
  if (!q) return ordered
  return ordered.filter((f) => f.name.toLowerCase().includes(q))
}

export function formatGrams(g: number): string {
  return `${Math.round(g)} g`
}

export function formatCount(n: number): string {
  return Number.isInteger(n) ? String(n) : String(n).replace('.', ',')
}

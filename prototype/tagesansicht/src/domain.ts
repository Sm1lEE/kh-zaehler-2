// PROTOTYPE — throwaway. Only the bits of the domain the day view needs to feel real.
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

/** ADR: an optional label out of a fixed set, never a mandatory drawer. */
export type MealLabel = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export const MEAL_ORDER: MealLabel[] = ['breakfast', 'lunch', 'dinner', 'snack']

export const MEAL_LABEL_DE: Record<MealLabel, string> = {
  breakfast: 'Frühstück',
  lunch: 'Mittag',
  dinner: 'Abend',
  snack: 'Snack',
}

export type Entry = {
  id: string
  foodId: string
  // Snapshot — ADR 0001
  foodName: string
  carbsPer100g: number
  grams: number
  carbs: number
  portion?: EntryPortion
  mealLabel?: MealLabel
  eatenAt: string // frozen local time, ADR 0008
}

/** ADR 0009: versioned, one value for all days, `null` means "from here on without a target". */
export type Target = { validFrom: string; grams: number | null }

export type DisplayUnit = 'BE' | 'KE' | null

export const USAGE_WINDOW_DAYS = 30
export const HISTORY_HEADROOM_MONTHS = 1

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

export function addDays(day: string, delta: number): string {
  const [y, m, d] = day.split('-').map(Number)
  const date = new Date(y, m - 1, d + delta)
  return localIso(date).slice(0, 10)
}

export function toDate(day: string): Date {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Monday = 0, so a week is one row starting Monday. */
export function weekdayIndex(day: string): number {
  return (toDate(day).getDay() + 6) % 7
}

export const WEEKDAYS_DE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

export function dayHeading(day: string): string {
  const t = today()
  if (day === t) return 'Heute'
  if (day === addDays(t, -1)) return 'Gestern'
  return toDate(day).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function dayHeadingLong(day: string): string {
  return toDate(day).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function entriesOfDay(entries: Entry[], day: string): Entry[] {
  return entries.filter((e) => dayOf(e) === day).sort((a, b) => a.eatenAt.localeCompare(b.eatenAt))
}

/** ADR 0004: the day is the sum of already-rounded entries. */
export function dailyTotal(entries: Entry[], day: string): number {
  return entries.filter((e) => dayOf(e) === day).reduce((s, e) => s + e.carbs, 0)
}

/** ADR 0009: the last version with validFrom <= day wins. */
export function targetFor(day: string, targets: Target[]): number | null {
  let found: number | null = null
  for (const t of [...targets].sort((a, b) => a.validFrom.localeCompare(b.validFrom))) {
    if (t.validFrom <= day) found = t.grams
  }
  return found
}

// ── Verlauf (ADR 0011) ────────────────────────────────────────────────────────

export type DayCell = {
  day: string
  total: number | null // null = Lücke, never 0
  target: number | null
  isFuture: boolean
  beforeFirstEntry: boolean
}

/** One fixed scale for the whole history, so bar heights mean the same in every month. */
export const historyScale = (cells: DayCell[]): number =>
  Math.max(...cells.map((c) => c.total ?? 0), 1)

export function buildHistory(entries: Entry[], targets: Target[]): DayCell[] {
  const t = today()
  const days = new Map<string, number>()
  for (const e of entries) {
    const d = dayOf(e)
    days.set(d, (days.get(d) ?? 0) + e.carbs)
  }
  const recorded = [...days.keys()].sort()
  const firstEntry = recorded[0] ?? t
  // Headroom before the first entry, so earlier days can still be backfilled.
  const start = addDays(firstEntry, -30 * HISTORY_HEADROOM_MONTHS)
  // Pad to full weeks: begin on a Monday, end on a Sunday.
  const gridStart = addDays(start, -weekdayIndex(start))
  const lastOfWeek = addDays(t, 6 - weekdayIndex(t))

  const cells: DayCell[] = []
  for (let d = gridStart; d <= lastOfWeek; d = addDays(d, 1)) {
    cells.push({
      day: d,
      total: days.has(d) ? days.get(d)! : null,
      target: targetFor(d, targets),
      isFuture: d > t,
      beforeFirstEntry: d < firstEntry,
    })
  }
  return cells
}

// ── Vorschlagsreihenfolge (ADR 0010) ──────────────────────────────────────────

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

// ── Formatting ────────────────────────────────────────────────────────────────

export function formatGrams(g: number): string {
  return `${Math.round(g)} g`
}

export function formatCount(n: number): string {
  return Number.isInteger(n) ? String(n) : String(n).replace('.', ',')
}

export function formatDecimal(n: number): string {
  return n.toString().replace('.', ',')
}

const UNIT_GRAMS: Record<'BE' | 'KE', number> = { BE: 12, KE: 10 }

/** Display only — nothing is ever recorded in BE or KE. */
export function inDisplayUnit(carbs: number, unit: DisplayUnit): string | null {
  if (!unit) return null
  const v = carbs / UNIT_GRAMS[unit]
  return `${(Math.round(v * 10) / 10).toFixed(1).replace('.', ',')} ${unit}`
}

export function amountLine(e: Entry): string {
  return e.portion
    ? `${formatCount(e.portion.count)} × ${e.portion.name} · ${e.grams} g`
    : `${e.grams} g`
}

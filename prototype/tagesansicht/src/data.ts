// PROTOTYPE — throwaway sample data. Not the Startliste; numbers are plausible, not curated (#15).
import type { Entry, Food, MealLabel, Target } from './domain'
import { carbsFor, localIso } from './domain'

export const FOODS: Food[] = [
  { id: 'brot-vollkorn', name: 'Vollkornbrot', carbsPer100g: 38.5, isFavorite: true, portions: [{ name: '1 Scheibe', grams: 45 }] },
  { id: 'brot-weizenmisch', name: 'Weizenmischbrot', carbsPer100g: 45.0, isFavorite: false, portions: [{ name: '1 Scheibe', grams: 40 }] },
  { id: 'broetchen-weizen', name: 'Brötchen, Weizen', carbsPer100g: 55.0, isFavorite: false, portions: [{ name: '1 Stück', grams: 45 }] },
  { id: 'knaeckebrot', name: 'Knäckebrot', carbsPer100g: 66.0, isFavorite: false, portions: [{ name: '1 Scheibe', grams: 10 }] },
  { id: 'haferflocken', name: 'Haferflocken', carbsPer100g: 58.7, isFavorite: false, portions: [{ name: '1 EL', grams: 10 }, { name: '1 Portion', grams: 50 }] },
  { id: 'muesli-basis', name: 'Müsli, ungesüßt', carbsPer100g: 60.0, isFavorite: false, portions: [{ name: '1 Portion', grams: 60 }] },
  { id: 'kartoffeln-gekocht', name: 'Kartoffeln, gekocht', carbsPer100g: 14.6, isFavorite: true, portions: [{ name: '1 mittlere', grams: 90 }, { name: '1 Portion', grams: 200 }] },
  { id: 'kartoffeln-roh', name: 'Kartoffeln, roh', carbsPer100g: 15.5, isFavorite: false, portions: [{ name: '1 mittlere', grams: 100 }] },
  { id: 'reis-gekocht', name: 'Reis, gekocht', carbsPer100g: 25.6, isFavorite: false, portions: [{ name: '1 Portion', grams: 180 }] },
  { id: 'reis-roh', name: 'Reis, roh', carbsPer100g: 74.0, isFavorite: false, portions: [{ name: '1 Portion', grams: 60 }] },
  { id: 'nudeln-gekocht', name: 'Nudeln, gekocht', carbsPer100g: 24.3, isFavorite: false, portions: [{ name: '1 Portion', grams: 200 }] },
  { id: 'nudeln-roh', name: 'Nudeln, roh', carbsPer100g: 70.5, isFavorite: false, portions: [{ name: '1 Portion', grams: 80 }] },
  { id: 'pommes', name: 'Pommes frites', carbsPer100g: 35.0, isFavorite: false, portions: [{ name: '1 Portion', grams: 150 }] },
  { id: 'pizza-margherita', name: 'Pizza Margherita', carbsPer100g: 27.0, isFavorite: false, portions: [{ name: '1 Stück', grams: 120 }, { name: '1 ganze', grams: 350 }] },
  { id: 'laugenkastanie', name: 'Laugenkastanie', carbsPer100g: 52.0, isFavorite: false, portions: [{ name: '1 Stück', grams: 85 }] },
  { id: 'banane', name: 'Banane', carbsPer100g: 20.0, isFavorite: false, portions: [{ name: '1 mittlere', grams: 120 }] },
  { id: 'apfel', name: 'Apfel', carbsPer100g: 11.4, isFavorite: false, portions: [{ name: '1 mittlerer', grams: 150 }] },
  { id: 'weintrauben', name: 'Weintrauben', carbsPer100g: 15.6, isFavorite: false, portions: [{ name: '1 Handvoll', grams: 80 }] },
  { id: 'orange', name: 'Orange', carbsPer100g: 8.3, isFavorite: false, portions: [{ name: '1 mittlere', grams: 180 }] },
  { id: 'milch-35', name: 'Milch, 3,5 %', carbsPer100g: 4.7, isFavorite: false, portions: [{ name: '1 Glas', grams: 200 }] },
  { id: 'joghurt-natur', name: 'Naturjoghurt, 3,5 %', carbsPer100g: 3.7, isFavorite: false, portions: [{ name: '1 Becher', grams: 150 }] },
  { id: 'joghurt-frucht', name: 'Fruchtjoghurt', carbsPer100g: 13.0, isFavorite: false, portions: [{ name: '1 Becher', grams: 150 }] },
  { id: 'apfelsaft', name: 'Apfelsaft', carbsPer100g: 10.5, isFavorite: false, portions: [{ name: '1 Glas', grams: 200 }] },
  { id: 'cola', name: 'Cola', carbsPer100g: 10.6, isFavorite: false, portions: [{ name: '1 Glas', grams: 200 }, { name: '1 Dose', grams: 330 }] },
  { id: 'traubenzucker', name: 'Traubenzucker', carbsPer100g: 96.0, isFavorite: true, portions: [{ name: '1 Plättchen', grams: 3 }, { name: '1 Rolle', grams: 33 }] },
  { id: 'eiscreme-vanille', name: 'Eiscreme, Vanille', carbsPer100g: 22.0, isFavorite: false, portions: [{ name: '1 Kugel', grams: 50 }] },
  { id: 'zucker', name: 'Zucker', carbsPer100g: 99.8, isFavorite: false, portions: [{ name: '1 TL', grams: 5 }] },
  { id: 'karotte', name: 'Karotte', carbsPer100g: 4.8, isFavorite: false, portions: [{ name: '1 mittlere', grams: 70 }] },
  { id: 'tomate', name: 'Tomate', carbsPer100g: 2.6, isFavorite: false, portions: [{ name: '1 mittlere', grams: 100 }] },
  { id: 'gurke', name: 'Gurke', carbsPer100g: 1.8, isFavorite: false, portions: [] },
  { id: 'ei', name: 'Ei', carbsPer100g: 0.6, isFavorite: false, portions: [{ name: '1 Stück', grams: 60 }] },
  { id: 'gouda', name: 'Gouda', carbsPer100g: 0.0, isFavorite: false, portions: [{ name: '1 Scheibe', grams: 30 }] },
  { id: 'butter', name: 'Butter', carbsPer100g: 0.6, isFavorite: false, portions: [{ name: '1 TL', grams: 5 }] },
]

const byId = new Map(FOODS.map((f) => [f.id, f]))

let seq = 0
export function newId(): string {
  seq += 1
  return `p${String(seq).padStart(4, '0')}`
}

type Spec = {
  foodId: string
  daysAgo: number
  hh: number
  mm: number
  count?: number | null
  grams?: number
  meal?: MealLabel
}

function mk(s: Spec): Entry {
  const food = byId.get(s.foodId)!
  const d = new Date()
  d.setDate(d.getDate() - s.daysAgo)
  d.setHours(s.hh, s.mm, 0, 0)
  const count = s.count ?? null
  const portion = count !== null && food.portions[0] ? food.portions[0] : undefined
  const g = s.grams ?? (portion ? portion.grams * count! : 100)
  return {
    id: newId(),
    foodId: s.foodId,
    foodName: food.name,
    carbsPer100g: food.carbsPer100g,
    grams: Math.round(g),
    carbs: carbsFor(g, food.carbsPer100g),
    portion: portion ? { name: portion.name, grams: portion.grams, count: count! } : undefined,
    mealLabel: s.meal,
    eatenAt: localIso(d),
  }
}

// ── Heute: drei Füllstände, damit die Höhenaufteilung überhaupt beurteilbar ist ──
// Das ist die eigentliche Frage an #13: was gewinnt, wenn Band und Tag um eine
// Bildschirmhöhe streiten — und der leere Tag ist der zweite harte Fall.

export type DayFixture = 'leer' | 'normal' | 'voll'

const TODAY_NORMAL: Spec[] = [
  { foodId: 'brot-vollkorn', daysAgo: 0, hh: 7, mm: 20, count: 2, meal: 'breakfast' },
  { foodId: 'gouda', daysAgo: 0, hh: 7, mm: 22, count: 1, meal: 'breakfast' },
  { foodId: 'joghurt-frucht', daysAgo: 0, hh: 10, mm: 5, count: 1 },
  { foodId: 'kartoffeln-gekocht', daysAgo: 0, hh: 12, mm: 40, count: 3, meal: 'lunch' },
]

// Ein voller Tag: 11 Einträge, drei Mahlzeiten, zwei ohne Etikett, ein langer Name
// und ein Traubenzucker um 3 Uhr — der Fall aus ADR 0010.
const TODAY_VOLL: Spec[] = [
  { foodId: 'traubenzucker', daysAgo: 0, hh: 3, mm: 10, count: 4 },
  { foodId: 'brot-vollkorn', daysAgo: 0, hh: 7, mm: 15, count: 2, meal: 'breakfast' },
  { foodId: 'gouda', daysAgo: 0, hh: 7, mm: 16, count: 1, meal: 'breakfast' },
  { foodId: 'milch-35', daysAgo: 0, hh: 7, mm: 20, count: 1, meal: 'breakfast' },
  { foodId: 'banane', daysAgo: 0, hh: 10, mm: 0, count: 1 },
  { foodId: 'kartoffeln-gekocht', daysAgo: 0, hh: 12, mm: 30, count: 3, meal: 'lunch' },
  { foodId: 'karotte', daysAgo: 0, hh: 12, mm: 32, count: 2, meal: 'lunch' },
  { foodId: 'apfelsaft', daysAgo: 0, hh: 15, mm: 0, count: 1, meal: 'snack' },
  { foodId: 'laugenkastanie', daysAgo: 0, hh: 15, mm: 5, count: 1, meal: 'snack' },
  { foodId: 'brot-weizenmisch', daysAgo: 0, hh: 19, mm: 0, count: 2, meal: 'dinner' },
  { foodId: 'weintrauben', daysAgo: 0, hh: 21, mm: 30, count: 1 },
]

export const TODAY_FIXTURES: Record<DayFixture, Spec[]> = {
  leer: [],
  normal: TODAY_NORMAL,
  voll: TODAY_VOLL,
}

// ── Vergangene Tage ───────────────────────────────────────────────────────────
// Handverlesen für die nahe Vergangenheit (die man antippt), generiert für den
// langen Rücklauf (den man im Verlauf ansieht) — mit Lücken, einem Ausreißer und
// einem Anfang, vor dem nichts liegt.

const RECENT_PAST: Spec[] = [
  { foodId: 'brot-vollkorn', daysAgo: 1, hh: 7, mm: 10, count: 2, meal: 'breakfast' },
  { foodId: 'banane', daysAgo: 1, hh: 9, mm: 30, count: 1 },
  { foodId: 'nudeln-gekocht', daysAgo: 1, hh: 12, mm: 30, count: 1, meal: 'lunch' },
  { foodId: 'apfel', daysAgo: 1, hh: 16, mm: 0, count: 1 },
  { foodId: 'brot-weizenmisch', daysAgo: 1, hh: 19, mm: 0, count: 2, meal: 'dinner' },

  { foodId: 'traubenzucker', daysAgo: 2, hh: 3, mm: 10, count: 4 },
  { foodId: 'brot-vollkorn', daysAgo: 2, hh: 7, mm: 15, count: 2, meal: 'breakfast' },
  { foodId: 'reis-gekocht', daysAgo: 2, hh: 12, mm: 45, count: 1, meal: 'lunch' },
  { foodId: 'milch-35', daysAgo: 2, hh: 20, mm: 0, count: 1 },

  { foodId: 'brot-vollkorn', daysAgo: 3, hh: 7, mm: 5, count: 1, meal: 'breakfast' },
  { foodId: 'kartoffeln-gekocht', daysAgo: 3, hh: 12, mm: 20, count: 2, meal: 'lunch' },
  { foodId: 'cola', daysAgo: 3, hh: 15, mm: 0, count: 1 },

  // Tag 4 ist eine Lücke — nichts erfasst, nicht null gegessen.

  { foodId: 'haferflocken', daysAgo: 5, hh: 7, mm: 40, count: 1, meal: 'breakfast' },
  { foodId: 'brot-vollkorn', daysAgo: 5, hh: 18, mm: 30, count: 2, meal: 'dinner' },

  // Der Ausreißer: eine Feier. Drückt nach ADR 0011 alle anderen Balken flach.
  { foodId: 'pizza-margherita', daysAgo: 6, hh: 19, mm: 20, count: 2, meal: 'dinner' },
  { foodId: 'cola', daysAgo: 6, hh: 19, mm: 40, grams: 660 },
  { foodId: 'eiscreme-vanille', daysAgo: 6, hh: 21, mm: 0, count: 4 },
  { foodId: 'zucker', daysAgo: 6, hh: 22, mm: 0, grams: 120 },
]

/** Deterministic, so every reload and every device sees the same history. */
function lcg(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

function generatedPast(): Spec[] {
  const rnd = lcg(20260803)
  const breakfast = ['brot-vollkorn', 'haferflocken', 'muesli-basis', 'broetchen-weizen', 'knaeckebrot']
  const lunch = ['kartoffeln-gekocht', 'reis-gekocht', 'nudeln-gekocht', 'pommes', 'pizza-margherita']
  const dinner = ['brot-weizenmisch', 'brot-vollkorn', 'kartoffeln-gekocht', 'knaeckebrot']
  const snacks = ['banane', 'apfel', 'weintrauben', 'joghurt-frucht', 'cola', 'orange', 'apfelsaft']
  const pick = (a: string[]) => a[Math.floor(rnd() * a.length)]
  const out: Spec[] = []

  for (let daysAgo = 7; daysAgo <= 104; daysAgo++) {
    // Lücken: rund jeder achte Tag ist gar nicht erfasst, am Wochenende häufiger.
    const d = new Date()
    d.setDate(d.getDate() - daysAgo)
    const weekend = d.getDay() === 0 || d.getDay() === 6
    if (rnd() < (weekend ? 0.22 : 0.1)) continue

    out.push({ foodId: pick(breakfast), daysAgo, hh: 7, mm: Math.floor(rnd() * 50), count: 1 + Math.round(rnd()), meal: 'breakfast' })
    out.push({ foodId: pick(lunch), daysAgo, hh: 12, mm: Math.floor(rnd() * 50), count: 1 + Math.round(rnd() * 2), meal: 'lunch' })
    if (rnd() < 0.8) {
      out.push({ foodId: pick(dinner), daysAgo, hh: 18 + Math.round(rnd()), mm: Math.floor(rnd() * 50), count: 1 + Math.round(rnd()), meal: 'dinner' })
    }
    if (rnd() < 0.7) out.push({ foodId: pick(snacks), daysAgo, hh: 10 + Math.floor(rnd() * 8), mm: Math.floor(rnd() * 50), count: 1 })
    if (rnd() < 0.15) out.push({ foodId: 'traubenzucker', daysAgo, hh: Math.floor(rnd() * 5), mm: Math.floor(rnd() * 50), count: 3 })
  }
  return out
}

export function seedEntries(fixture: DayFixture): Entry[] {
  return [...TODAY_FIXTURES[fixture], ...RECENT_PAST, ...generatedPast()].map(mk)
}

/** ADR 0009: versioned. The older version proves that a past day keeps its own target. */
export const SEED_TARGETS: Target[] = [
  { validFrom: '2026-01-01', grams: 200 },
  { validFrom: '2026-05-01', grams: 180 },
]

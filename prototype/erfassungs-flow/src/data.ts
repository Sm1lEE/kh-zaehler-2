// PROTOTYPE — throwaway sample data. Not the Startliste; numbers are plausible, not curated.
import type { Entry, Food } from './domain'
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

function mk(foodId: string, daysAgo: number, hh: number, mm: number, count: number | null, grams?: number): Entry {
  const food = byId.get(foodId)!
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hh, mm, 0, 0)
  const portion = count !== null && food.portions[0] ? food.portions[0] : undefined
  const g = grams ?? (portion ? portion.grams * count! : 100)
  return {
    id: newId(),
    foodId,
    foodName: food.name,
    carbsPer100g: food.carbsPer100g,
    grams: Math.round(g),
    carbs: carbsFor(g, food.carbsPer100g),
    portion: portion ? { name: portion.name, grams: portion.grams, count: count! } : undefined,
    eatenAt: localIso(d),
  }
}

// A plausible history: bread most days, potatoes often, grapes once, dextrose at 3 a.m.
export const SEED_ENTRIES: Entry[] = [
  mk('brot-vollkorn', 0, 7, 20, 2),
  mk('gouda', 0, 7, 20, 1),
  mk('joghurt-frucht', 0, 10, 5, 1),
  mk('kartoffeln-gekocht', 0, 12, 40, 3),

  mk('brot-vollkorn', 1, 7, 10, 2),
  mk('banane', 1, 9, 30, 1),
  mk('nudeln-gekocht', 1, 12, 30, 1),
  mk('apfel', 1, 16, 0, 1),
  mk('brot-weizenmisch', 1, 19, 0, 2),

  mk('brot-vollkorn', 2, 7, 15, 2),
  mk('reis-gekocht', 2, 12, 45, 1),
  mk('traubenzucker', 2, 3, 10, 4),
  mk('milch-35', 2, 20, 0, 1),

  mk('brot-vollkorn', 3, 7, 5, 1),
  mk('kartoffeln-gekocht', 3, 12, 20, 2),
  mk('cola', 3, 15, 0, 1),

  mk('haferflocken', 5, 7, 40, 1),
  mk('brot-vollkorn', 5, 18, 30, 2),
  mk('pizza-margherita', 6, 19, 20, 2),
  mk('weintrauben', 9, 15, 30, 1),
  mk('kartoffeln-gekocht', 11, 12, 0, 2),
  mk('brot-vollkorn', 12, 7, 0, 2),
  mk('eiscreme-vanille', 40, 20, 0, 2), // outside the usage window on purpose
  mk('pommes', 55, 13, 0, 1),
]

export const SEED_TARGET_GRAMS = 180

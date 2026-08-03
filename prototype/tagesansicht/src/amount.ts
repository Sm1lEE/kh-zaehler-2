// PROTOTYPE — amount maths only, no UI. ADR 0003: grams are the truth, a portion is a converter;
// touching grams detaches the portion. ADR 0004: rounded once, at the entry.
import { useState } from 'react'
import type { EntryPortion, Food, Prefill } from './domain'
import { carbsFor } from './domain'

export function useAmount(food: Food, prefill: Prefill | null) {
  const initialIndex = prefill?.portion
    ? Math.max(0, food.portions.findIndex((p) => p.name === prefill.portion!.name))
    : 0
  const [mode, setMode] = useState<'portion' | 'grams'>(
    prefill ? (prefill.portion ? 'portion' : 'grams') : food.portions.length > 0 ? 'portion' : 'grams',
  )
  const [portionIndex, setPortionIndex] = useState(initialIndex)
  const [count, setCount] = useState<number>(prefill?.portion?.count ?? 1)
  const [gramsText, setGramsText] = useState<string>(
    prefill && !prefill.portion ? String(prefill.grams) : '',
  )

  const activePortion = food.portions[portionIndex]
  const grams =
    mode === 'portion' && activePortion
      ? Math.round(activePortion.grams * count)
      : Math.round(Number(gramsText.replace(',', '.')) || 0)

  const carbs = carbsFor(grams, food.carbsPer100g)

  const portion: EntryPortion | undefined =
    mode === 'portion' && activePortion
      ? { name: activePortion.name, grams: activePortion.grams, count }
      : undefined

  return {
    mode,
    portionIndex,
    count,
    gramsText,
    grams,
    carbs,
    portion,
    activePortion,
    hasPrefill: prefill !== null,
    isValid: grams > 0,
    pickPortion(i: number) {
      setPortionIndex(i)
      setMode('portion')
    },
    setCount(n: number) {
      setCount(Math.max(0, Math.round(n * 100) / 100))
      setMode('portion')
    },
    /** Typing grams drops the portion — the grams win (ADR 0003). */
    typeGrams(text: string) {
      setGramsText(text)
      setMode('grams')
    },
    switchToGrams() {
      if (mode === 'portion' && grams > 0) setGramsText(String(grams))
      setMode('grams')
    },
  }
}

export type Amount = ReturnType<typeof useAmount>

export const COUNT_CHIPS = [0.5, 1, 2, 3, 4]

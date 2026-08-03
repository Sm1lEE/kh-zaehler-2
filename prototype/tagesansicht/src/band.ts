// PROTOTYPE — the *data* behind the Kachelband (ADR 0010, ADR 0018). Deliberately no markup:
// how the band is laid out and how much height it takes is exactly what the variants disagree about.
import { useMemo, useState } from 'react'
import type { Food } from './domain'
import { filterFoods, orderFoods, prefillFor } from './domain'
import type { Store } from './store'

export function useFoodBand(store: Store) {
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)

  const ordered = useMemo(() => orderFoods(store.foods, store.entries), [store.foods, store.entries])
  const results = useMemo(() => filterFoods(ordered, query), [ordered, query])

  return {
    query,
    searching,
    ordered,
    results,
    setQuery,
    open() {
      setSearching(true)
    },
    close() {
      setSearching(false)
      setQuery('')
    },
    prefill(food: Food) {
      return prefillFor(food.id, store.entries)
    },
  }
}

export type FoodBand = ReturnType<typeof useFoodBand>

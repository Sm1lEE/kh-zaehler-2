// PROTOTYPE — the one contract every variant gets. Nothing about layout lives here.
import type { Store } from './store'

export type VariantProps = {
  store: Store
  /** The day being looked at. The Verlauf is the only way to a distant day (ADR 0011). */
  day: string
  setDay: (day: string) => void
  openHistory: () => void
}

export type VariantMeta = { key: string; name: string }

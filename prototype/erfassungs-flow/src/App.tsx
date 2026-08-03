// PROTOTYPE — three variants of the Erfassungs-Flow on one route, switched via ?variant=.
// Ticket #12 of map #1. Throwaway: lives only on branch prototype/erfassungs-flow.
import { useEffect, useState } from 'react'
import { PrototypeSwitcher, type VariantMeta } from './PrototypeSwitcher'
import { useProtoStore } from './store'
import { VariantA, meta as metaA } from './VariantA'
import { VariantB, meta as metaB } from './VariantB'
import { VariantC, meta as metaC } from './VariantC'
import { VariantD, meta as metaD } from './VariantD'
import { VariantE, meta as metaE } from './VariantE'

// E and D are the live candidates; A/B/C stay reachable as the record.
const VARIANTS: VariantMeta[] = [metaE, metaD, metaA, metaB, metaC]

function readVariant(): string {
  const v = new URLSearchParams(window.location.search).get('variant')
  return VARIANTS.some((x) => x.key === v) ? v! : 'E'
}

export function App() {
  const [variant, setVariant] = useState(readVariant)
  const store = useProtoStore()

  useEffect(() => {
    const onPop = () => setVariant(readVariant())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const change = (key: string) => {
    const url = new URL(window.location.href)
    url.searchParams.set('variant', key)
    window.history.replaceState(null, '', url)
    setVariant(key)
  }

  return (
    <div className="flex min-h-full justify-center sm:py-6">
      <div className="relative h-[100dvh] w-full max-w-[420px] overflow-hidden bg-white sm:h-[860px] sm:rounded-[2rem] sm:shadow-2xl">
        {variant === 'E' && <VariantE key="E" store={store} />}
        {variant === 'D' && <VariantD key="D" store={store} />}
        {variant === 'A' && <VariantA key="A" store={store} />}
        {variant === 'B' && <VariantB key="B" store={store} />}
        {variant === 'C' && <VariantC key="C" store={store} />}
      </div>
      <PrototypeSwitcher
        variants={VARIANTS}
        current={variant}
        onChange={change}
        diskMode={store.diskMode}
        setDiskMode={store.setDiskMode}
      />
    </div>
  )
}

// PROTOTYPE — Ticket #13: „Wie sieht die Tagesansicht aus?"
//
// Vier Fassungen auf einer Route, umschaltbar über ?variant=A|B|C|D und die Leiste unten.
// Der Verlauf (ADR 0011) ist für alle vier derselbe Bildschirm — er ist #9s Entscheidung und
// steht hier nur, weil #13 eine Frage von dort geerbt hat: reichen ~51 px Spaltenbreite?
import { useEffect, useState } from 'react'
import { today } from './domain'
import { useProtoStore } from './store'
import { PrototypeSwitcher } from './PrototypeSwitcher'
import { Verlauf } from './Verlauf'
import { VariantA, meta as metaA } from './VariantA'
import { VariantB, meta as metaB } from './VariantB'
import { VariantC, meta as metaC } from './VariantC'
import { VariantD, meta as metaD } from './VariantD'
import type { VariantProps } from './variant'

const VARIANTS = [
  { ...metaA, Component: VariantA },
  { ...metaB, Component: VariantB },
  { ...metaC, Component: VariantC },
  { ...metaD, Component: VariantD },
]

function currentKey(): string {
  const k = new URLSearchParams(window.location.search).get('variant')?.toUpperCase()
  return VARIANTS.some((v) => v.key === k) ? k! : 'A'
}

export function App() {
  const store = useProtoStore()
  const [key, setKey] = useState(currentKey)
  const [day, setDay] = useState(today())
  const [screen, setScreen] = useState<'day' | 'history'>('day')

  const change = (next: string) => {
    const url = new URL(window.location.href)
    url.searchParams.set('variant', next)
    window.history.replaceState(null, '', url)
    setKey(next)
    setScreen('day')
    setDay(today())
  }

  useEffect(() => {
    const onPop = () => setKey(currentKey())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const variant = VARIANTS.find((v) => v.key === key)!
  const props: VariantProps = { store, day, setDay, openHistory: () => setScreen('history') }
  const hasTarget = store.targets[store.targets.length - 1].grams !== null

  return (
    <div className="flex h-full justify-center bg-neutral-900">
      {/* Auf dem Handy volle Höhe; am Schreibtisch ein Rahmen, damit die Höhenaufteilung
          nicht durch ein 900 px hohes Fenster geschmeichelt wird. */}
      <div className="relative h-full w-full max-w-[420px] overflow-hidden bg-white sm:my-4 sm:h-[844px] sm:max-h-[calc(100%-2rem)] sm:rounded-[28px] sm:shadow-2xl">
        {screen === 'history' ? (
          <Verlauf
            store={store}
            onClose={() => setScreen('day')}
            onPick={(d) => {
              setDay(d)
              setScreen('day')
            }}
          />
        ) : (
          <variant.Component {...props} />
        )}
      </div>

      <PrototypeSwitcher
        variants={VARIANTS.map(({ key: k, name }) => ({ key: k, name }))}
        current={key}
        onChange={change}
        diskMode={store.diskMode}
        setDiskMode={store.setDiskMode}
        fixture={store.fixture}
        setFixture={store.setFixture}
        displayUnit={store.displayUnit}
        setDisplayUnit={store.setDisplayUnit}
        hasTarget={hasTarget}
        toggleTarget={store.toggleTarget}
      />
    </div>
  )
}

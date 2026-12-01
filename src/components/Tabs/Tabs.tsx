import type { TabsProps } from './Tabs.types'

export function Tabs<K extends string>({ items, value, onChange }: TabsProps<K>) {
  const move = (step: number) => {
    const i = items.findIndex((t) => t.key === value)
    const next = items[(i + step + items.length) % items.length]
    onChange(next.key)
    document.getElementById(`tab-${next.key}`)?.focus()
  }
  return (
    <div
      className="dl-tabs"
      role="tablist"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') move(1)
        if (e.key === 'ArrowLeft') move(-1)
      }}
    >
      {items.map((t) => {
        const selected = t.key === value
        return (
          <button
            key={t.key}
            id={`tab-${t.key}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`panel-${t.key}`}
            tabIndex={selected ? 0 : -1}
            className="dl-tab"
            onClick={() => onChange(t.key)}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

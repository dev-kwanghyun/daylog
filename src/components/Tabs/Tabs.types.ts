export interface TabItem<K extends string> {
  key: K
  label: string
}

export interface TabsProps<K extends string> {
  items: TabItem<K>[]
  value: K
  onChange: (key: K) => void
}

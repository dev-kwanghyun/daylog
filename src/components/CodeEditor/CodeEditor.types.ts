export interface CodeEditorProps {
  docKey: string
  value: string
  onChange: (value: string) => void
  onRun: () => void
}

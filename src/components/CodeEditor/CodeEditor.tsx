import { indentWithTab } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorState } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { basicSetup } from 'codemirror'
import { useEffect, useRef } from 'react'
import type { CodeEditorProps } from './CodeEditor.types'

const theme = EditorView.theme({
  '&': {
    height: '100%',
    background: 'var(--dt-color-field)',
    color: 'var(--dt-color-text)',
    fontSize: '13px',
  },
  '.cm-scroller': { fontFamily: "'GalmuriMono11', ui-monospace, monospace", lineHeight: '1.6' },
  '.cm-content': { caretColor: 'var(--dt-color-primary)' },
  '.cm-cursor': { borderLeft: '2px solid var(--dt-color-primary)' },
  '.cm-gutters': {
    background: 'var(--dt-color-surface)',
    color: 'var(--dt-color-text-muted)',
    border: 'none',
  },
  '.cm-activeLine, .cm-activeLineGutter': { background: 'color-mix(in srgb, var(--dt-color-secondary) 45%, transparent)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
    background: 'color-mix(in srgb, var(--dt-sky-300) 40%, transparent)',
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-matchingBracket': { background: 'var(--dt-color-secondary)', outline: 'none' },
  '.cm-tooltip': { background: 'var(--dt-color-surface)', border: '2px solid var(--dt-color-border)' },
})

const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword], color: 'var(--dl-claude)' },
  { tag: [tags.string, tags.regexp], color: 'var(--dl-git)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--dl-terminal)' },
  { tag: [tags.typeName, tags.className], color: 'var(--dl-chrome)' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: 'var(--dt-color-text)', fontWeight: 'bold' },
  { tag: tags.comment, color: 'var(--dt-color-text-muted)', fontStyle: 'italic' },
])

export function CodeEditor({ docKey, value, onChange, onRun }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const handlers = useRef({ onChange, onRun })
  handlers.current = { onChange, onRun }

  useEffect(() => {
    const state = EditorState.create({
      doc: value,
      extensions: [
        basicSetup,
        keymap.of([
          { key: 'Mod-Enter', run: () => (handlers.current.onRun(), true) },
          indentWithTab,
        ]),
        javascript({ typescript: true }),
        theme,
        syntaxHighlighting(highlight),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) handlers.current.onChange(u.state.doc.toString())
        }),
      ],
    })
    view.current?.destroy()
    view.current = new EditorView({ state, parent: host.current! })
    return () => view.current?.destroy()
  }, [docKey])

  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== value) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } })
    }
  }, [value])

  return <div ref={host} className="dl-editor" />
}

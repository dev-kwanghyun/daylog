import { Button } from 'dotori-ui'
import { useEffect, useRef, useState } from 'react'
import type { DailyReportDialogProps } from './DailyReportDialog.types'

export function DailyReportDialog({ text, onClose }: DailyReportDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState('')
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (text !== null) {
      setDraft(text)
      setIsCopied(false)
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [text])

  const copy = async () => {
    await navigator.clipboard.writeText(draft)
    setIsCopied(true)
  }

  return (
    <dialog ref={ref} className="dl-dialog" aria-labelledby="daily-title" onClose={onClose}>
      <h2 id="daily-title" className="dl-dialog__title">
        데일리 보고
      </h2>
      <p className="dl-muted">AI가 정리한 글이에요. 고친 다음 복사해도 돼요.</p>
      <textarea
        className="dl-dialog__text"
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value)
          setIsCopied(false)
        }}
        spellCheck={false}
        rows={18}
      />
      <div className="dl-dialog__actions">
        <span className="dl-muted" role="status">
          {isCopied ? '복사했어요' : ''}
        </span>
        <Button variant="ghost" onClick={onClose}>
          닫기
        </Button>
        <Button onClick={() => void copy()}>복사</Button>
      </div>
    </dialog>
  )
}

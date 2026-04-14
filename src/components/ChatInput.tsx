import { useCallback, useState } from 'react'

interface Props {
  disabled?: boolean
  error: string | null
  onSend: (text: string) => Promise<void>
  onRetry: () => void
}

export function ChatInput({ disabled, error, onSend, onRetry }: Props) {
  const [value, setValue] = useState('')

  const submit = useCallback(async () => {
    const t = value.trim()
    if (!t || disabled) return
    const backup = t
    setValue('')
    try {
      await onSend(backup)
    } catch {
      setValue(backup)
    }
  }, [value, disabled, onSend])

  return (
    <div className="chat-input">
      {error ? (
        <div className="chat-input__error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn secondary" onClick={onRetry}>
            Повторить
          </button>
        </div>
      ) : null}
      <div className="chat-input__row">
        <textarea
          className="chat-input__field"
          rows={2}
          placeholder="Сообщение…"
          value={value}
          disabled={disabled}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              void submit()
            }
          }}
        />
        <button type="button" className="btn primary" disabled={disabled} onClick={() => void submit()}>
          Отправить
        </button>
      </div>
    </div>
  )
}

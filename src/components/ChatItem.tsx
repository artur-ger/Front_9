import { memo } from 'react'
import type { Chat } from '../types/chat'

interface Props {
  chat: Chat
  active: boolean
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, title: string) => void
}

export const ChatItem = memo(function ChatItem({
  chat,
  active,
  onSelect,
  onDelete,
  onRename,
}: Props) {
  return (
    <div className={`chat-item ${active ? 'chat-item--active' : ''}`}>
      <button
        type="button"
        className="chat-item__main"
        onClick={() => onSelect(chat.id)}
        title={chat.title}
      >
        <span className="chat-item__title">{chat.title}</span>
      </button>
      <div className="chat-item__actions">
        <button
          type="button"
          className="btn icon"
          aria-label="Переименовать"
          onClick={() => {
            const next = window.prompt('Название чата', chat.title)
            if (next != null && next.trim()) onRename(chat.id, next.trim())
          }}
        >
          ✎
        </button>
        <button
          type="button"
          className="btn icon danger"
          aria-label="Удалить"
          onClick={() => {
            if (window.confirm('Удалить чат?')) onDelete(chat.id)
          }}
        >
          ×
        </button>
      </div>
    </div>
  )
})

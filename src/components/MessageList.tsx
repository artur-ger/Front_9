import { memo } from 'react'
import type { ChatMessage } from '../types/chat'
import { MessageBubble } from './MessageBubble'

interface Props {
  messages: ChatMessage[]
}

export const MessageList = memo(function MessageList({ messages }: Props) {
  return (
    <div className="message-list">
      {messages.length === 0 ? (
        <p className="message-list__empty">Напишите сообщение — ответит GigaChat.</p>
      ) : (
        messages.map((m) => <MessageBubble key={m.id} role={m.role} content={m.content} />)
      )}
    </div>
  )
})

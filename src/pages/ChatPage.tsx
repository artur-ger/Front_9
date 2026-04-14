import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { sendChatCompletion, type ApiMessage } from '../lib/chatApi'
import { useChatStore } from '../store/useChatStore'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { MessageList } from '../components/MessageList'
import { ChatInput } from '../components/ChatInput'

const SYSTEM_PROMPT = {
  role: 'system' as const,
  content: 'Ты полезный ассистент. Отвечай кратко и по делу.',
}

export default function ChatPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const chats = useChatStore((s) => s.chats)
  const appendMessage = useChatStore((s) => s.appendMessage)
  const ensureTitle = useChatStore((s) => s.ensureTitle)
  const removeChat = useChatStore((s) => s.removeChat)

  const [inputError, setInputError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const chat = id ? chats.find((c) => c.id === id) : undefined

  useEffect(() => {
    if (id && !chats.some((c) => c.id === id)) {
      navigate('/', { replace: true })
    }
  }, [id, chats, navigate])

  const fetchReply = useCallback(async () => {
    if (!id) return
    setInputError(null)
    setPending(true)
    try {
      const current = useChatStore.getState().chats.find((c) => c.id === id)
      const rest: ApiMessage[] = (current?.messages ?? []).map((m) => ({
        role: m.role,
        content: m.content,
      }))
      const apiMessages: ApiMessage[] = [SYSTEM_PROMPT, ...rest]
      const reply = await sendChatCompletion(apiMessages)
      appendMessage(id, { role: 'assistant', content: reply })
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Ошибка запроса'
      setInputError(msg)
      throw e
    } finally {
      setPending(false)
    }
  }, [appendMessage, id])

  const handleSend = useCallback(
    async (text: string) => {
      if (!id) return
      setInputError(null)
      appendMessage(id, { role: 'user', content: text })
      ensureTitle(id)
      await fetchReply()
    },
    [appendMessage, ensureTitle, fetchReply, id]
  )

  const handleRetry = useCallback(() => {
    void fetchReply()
  }, [fetchReply])

  if (!id || !chat) {
    return null
  }

  return (
    <div className="chat-page">
      <header className="chat-page__head">
        <h1 className="chat-page__title">{chat.title}</h1>
        <button
          type="button"
          className="btn secondary"
          onClick={() => {
            removeChat(id)
            navigate('/')
          }}
        >
          Удалить чат
        </button>
      </header>
      <ErrorBoundary key={id}>
        <MessageList messages={chat.messages} />
      </ErrorBoundary>
      <ChatInput
        disabled={pending}
        error={inputError}
        onSend={handleSend}
        onRetry={handleRetry}
      />
    </div>
  )
}

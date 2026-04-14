import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useChatStore } from '../store/useChatStore'

export default function HomePage() {
  const navigate = useNavigate()
  const createChat = useChatStore((s) => s.createChat)

  const start = useCallback(() => {
    const id = createChat()
    navigate(`/chat/${id}`)
  }, [createChat, navigate])

  return (
    <div className="home">
      <h1>GigaChat</h1>
      <p className="home__lead">Чаты с моделью GigaChat через защищённый прокси API.</p>
      <button type="button" className="btn primary" onClick={start}>
        Новый чат
      </button>
    </div>
  )
}

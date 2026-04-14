import { lazy, Suspense, useCallback, useState } from 'react'
import { Outlet, useMatch, useNavigate } from 'react-router-dom'
import { useChatStore } from '../store/useChatStore'

const Sidebar = lazy(() => import('../components/Sidebar'))
const SettingsPanel = lazy(() => import('../components/SettingsPanel'))

export default function AppLayout() {
  const navigate = useNavigate()
  const match = useMatch('/chat/:id')
  const activeChatId = match?.params.id ?? null

  const createChat = useChatStore((s) => s.createChat)
  const removeChat = useChatStore((s) => s.removeChat)
  const renameChat = useChatStore((s) => s.renameChat)

  const [settingsOpen, setSettingsOpen] = useState(false)

  const onNewChat = useCallback(() => {
    const id = createChat()
    navigate(`/chat/${id}`)
  }, [createChat, navigate])

  const onDeleteChat = useCallback(
    (chatId: string) => {
      removeChat(chatId)
      if (chatId === activeChatId) navigate('/')
    },
    [activeChatId, navigate, removeChat]
  )

  const onRenameChat = useCallback(
    (chatId: string, title: string) => {
      renameChat(chatId, title)
    },
    [renameChat]
  )

  return (
    <div className="app-shell">
      <Suspense
        fallback={
          <aside className="sidebar sidebar--fallback" aria-hidden>
            <p>Загрузка боковой панели…</p>
          </aside>
        }
      >
        <Sidebar
          activeChatId={activeChatId}
          onDeleteChat={onDeleteChat}
          onRenameChat={onRenameChat}
          onNewChat={onNewChat}
        />
      </Suspense>
      <div className="app-main">
        <header className="app-toolbar">
          <span className="app-brand">GigaChat UI</span>
          <button type="button" className="btn secondary" onClick={() => setSettingsOpen(true)}>
            Настройки
          </button>
        </header>
        <div className="app-outlet">
          <Suspense fallback={<div className="route-fallback">Загрузка экрана…</div>}>
            <Outlet />
          </Suspense>
        </div>
        {settingsOpen ? (
          <Suspense fallback={null}>
            <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
          </Suspense>
        ) : null}
      </div>
    </div>
  )
}

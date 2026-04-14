import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useChatStore } from '../store/useChatStore'
import { ChatItem } from './ChatItem'

interface Props {
  activeChatId: string | null
  onDeleteChat: (id: string) => void
  onRenameChat: (id: string, title: string) => void
  onNewChat: () => void
}

export default function Sidebar({
  activeChatId,
  onDeleteChat,
  onRenameChat,
  onNewChat,
}: Props) {
  const navigate = useNavigate()
  const chats = useChatStore((s) => s.chats)
  const search = useChatStore((s) => s.search)
  const setSearch = useChatStore((s) => s.setSearch)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return chats
    return chats.filter((c) => c.title.toLowerCase().includes(q))
  }, [chats, search])

  return (
    <aside className="sidebar">
      <div className="sidebar__top">
        <button type="button" className="btn primary block" onClick={onNewChat}>
          Новый чат
        </button>
        <input
          type="search"
          className="sidebar__search"
          placeholder="Поиск чатов…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Поиск чатов"
        />
      </div>
      <nav className="sidebar__list" aria-label="Чаты">
        {filtered.map((chat) => (
          <ChatItem
            key={chat.id}
            chat={chat}
            active={chat.id === activeChatId}
            onSelect={(cid) => navigate(`/chat/${cid}`)}
            onDelete={onDeleteChat}
            onRename={onRenameChat}
          />
        ))}
      </nav>
    </aside>
  )
}

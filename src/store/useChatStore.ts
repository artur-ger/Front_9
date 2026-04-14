import { create } from 'zustand'
import type { Chat, ChatMessage } from '../types/chat'

function newId(): string {
  return crypto.randomUUID()
}

interface ChatState {
  chats: Chat[]
  search: string
  setSearch: (q: string) => void
  createChat: () => string
  removeChat: (id: string) => void
  renameChat: (id: string, title: string) => void
  appendMessage: (chatId: string, msg: Omit<ChatMessage, 'id'>) => void
  ensureTitle: (chatId: string) => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  search: '',

  setSearch: (q) => set({ search: q }),

  createChat: () => {
    const id = newId()
    set((s) => ({
      chats: [{ id, title: 'Новый чат', messages: [] }, ...s.chats],
    }))
    return id
  },

  removeChat: (id) =>
    set((s) => ({
      chats: s.chats.filter((c) => c.id !== id),
    })),

  renameChat: (id, title) =>
    set((s) => ({
      chats: s.chats.map((c) => (c.id === id ? { ...c, title } : c)),
    })),

  appendMessage: (chatId, msg) =>
    set((s) => ({
      chats: s.chats.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: [...c.messages, { ...msg, id: newId() }],
            }
          : c
      ),
    })),

  ensureTitle: (chatId) => {
    const chat = get().chats.find((c) => c.id === chatId)
    if (!chat || chat.title !== 'Новый чат') return
    const firstUser = chat.messages.find((m) => m.role === 'user')
    if (!firstUser) return
    const snippet = firstUser.content.trim().slice(0, 48)
    if (snippet) get().renameChat(chatId, snippet + (firstUser.content.length > 48 ? '…' : ''))
  },
}))

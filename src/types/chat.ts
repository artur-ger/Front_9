export type MessageRole = 'user' | 'assistant' | 'system'

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
}

export interface Chat {
  id: string
  title: string
  messages: ChatMessage[]
}

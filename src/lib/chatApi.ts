export interface ApiMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export async function sendChatCompletion(messages: ApiMessage[]): Promise<string> {
  const base = import.meta.env.VITE_API_BASE_URL ?? ''
  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  })

  const data = (await res.json().catch(() => ({}))) as { content?: string; error?: string }

  if (!res.ok) {
    throw new Error(data.error ?? (res.statusText || 'Ошибка сети'))
  }

  if (!data.content) {
    throw new Error('Пустой ответ')
  }

  return data.content
}

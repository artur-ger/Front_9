import type { VercelRequest, VercelResponse } from '@vercel/node'
import { gigachatChatCompletions, type GigaMessage } from '../server/gigachat'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(204).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const body =
      typeof req.body === 'string' ? (JSON.parse(req.body) as unknown) : req.body
    const messages = (body as { messages?: unknown })?.messages
    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: 'Нужен массив messages' })
    }

    const normalized: GigaMessage[] = messages.map((m: { role?: string; content?: string }) => ({
      role: (m.role === 'assistant' || m.role === 'system' ? m.role : 'user') as GigaMessage['role'],
      content: String(m.content ?? ''),
    }))

    const env = process.env as Record<string, string | undefined>
    const content = await gigachatChatCompletions(normalized, env)
    return res.status(200).json({ content })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Неизвестная ошибка'
    return res.status(500).json({ error: message })
  }
}

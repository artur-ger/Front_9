export type GigaRole = 'system' | 'user' | 'assistant'

export interface GigaMessage {
  role: GigaRole
  content: string
}

function rqUid(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
}

let tokenCache: { value: string; expiresAt: number } | null = null

export async function obtainAccessToken(
  env: Record<string, string | undefined>
): Promise<string> {
  const direct = env.GIGACHAT_ACCESS_TOKEN ?? env.VITE_GIGACHAT_ACCESS_TOKEN
  if (direct) return direct

  const id = env.GIGACHAT_CLIENT_ID
  const secret = env.GIGACHAT_CLIENT_SECRET
  if (!id || !secret) {
    throw new Error(
      'Задайте GIGACHAT_ACCESS_TOKEN или пару GIGACHAT_CLIENT_ID / GIGACHAT_CLIENT_SECRET'
    )
  }

  if (tokenCache && tokenCache.expiresAt > Date.now() + 60_000) {
    return tokenCache.value
  }

  const basic = Buffer.from(`${id}:${secret}`).toString('base64')
  const res = await fetch('https://ngw.devices.sberbank.ru:9443/api/v2/oauth', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
      RqUID: rqUid(),
      Authorization: `Basic ${basic}`,
    },
    body: new URLSearchParams({
      scope: 'GIGACHAT_API_PERS',
      grant_type: 'client_credentials',
    }).toString(),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`OAuth GigaChat: ${res.status} ${text}`)
  }

  const data = (await res.json()) as { access_token: string; expires_in?: number }
  const expiresIn = data.expires_in ?? 1800
  tokenCache = {
    value: data.access_token,
    expiresAt: Date.now() + expiresIn * 1000,
  }
  return data.access_token
}

export async function gigachatChatCompletions(
  messages: GigaMessage[],
  env: Record<string, string | undefined>
): Promise<string> {
  const token = await obtainAccessToken(env)
  const res = await fetch('https://gigachat.devices.sberbank.ru/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      model: 'GigaChat',
      messages,
      temperature: 0.7,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`GigaChat: ${res.status} ${text}`)
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('Пустой ответ GigaChat')
  return content
}

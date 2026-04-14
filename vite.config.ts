import type { IncomingMessage, ServerResponse } from 'node:http'
import { defineConfig, loadEnv, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import { gigachatChatCompletions, type GigaMessage } from './server/gigachat'

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (c) => chunks.push(c as Buffer))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function gigachatApiMiddleware(env: Record<string, string | undefined>) {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const url = req.url ?? ''
    if (!url.startsWith('/api/chat')) {
      next()
      return
    }

    if (req.method === 'OPTIONS') {
      res.statusCode = 204
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
      res.end()
      return
    }

    if (req.method !== 'POST') {
      res.statusCode = 405
      res.end()
      return
    }

    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Content-Type', 'application/json')

    try {
      const raw = await readBody(req)
      const body = JSON.parse(raw) as { messages?: unknown }
      const messages = body.messages
      if (!Array.isArray(messages)) {
        res.statusCode = 400
        res.end(JSON.stringify({ error: 'Нужен массив messages' }))
        return
      }

      const normalized: GigaMessage[] = messages.map(
        (m: { role?: string; content?: string }) => ({
          role: (m.role === 'assistant' || m.role === 'system' ? m.role : 'user') as GigaMessage['role'],
          content: String(m.content ?? ''),
        })
      )

      const content = await gigachatChatCompletions(normalized, env)
      res.statusCode = 200
      res.end(JSON.stringify({ content }))
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Неизвестная ошибка'
      res.statusCode = 500
      res.end(JSON.stringify({ error: message }))
    }
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      {
        name: 'gigachat-dev-api',
        configureServer(server: ViteDevServer) {
          server.middlewares.use(gigachatApiMiddleware(env))
        },
      },
      mode === 'analyze' &&
        visualizer({
          filename: 'docs/bundle-stats.html',
          gzipSize: true,
          template: 'treemap',
          open: false,
        }),
    ].filter(Boolean),
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react-markdown') || id.includes('node_modules/mdast') || id.includes('node_modules/unist')) {
              return 'markdown'
            }
            if (id.includes('node_modules/highlight.js') || id.includes('node_modules/lowlight')) {
              return 'highlight'
            }
            if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
              return 'react-vendor'
            }
            if (id.includes('node_modules/react-router')) {
              return 'router'
            }
          },
        },
      },
    },
  }
})

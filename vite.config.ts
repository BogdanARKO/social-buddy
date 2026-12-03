import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

export default defineConfig(({ mode }) => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'groq-api-dev-server',
        configureServer(server) {
          server.middlewares.use('/api/chat', async (req, res, next) => {
            if (req.method !== 'POST') {
              return next()
            }

            // Dynamisch .env.local / .env.local.txt nachladen, falls geändert
            const env = loadEnv(mode || 'development', process.cwd(), '')
            if (env.GROQ_API_KEY) {
              process.env.GROQ_API_KEY = env.GROQ_API_KEY
            } else {
              // Fallback: Falls Windows die Datei als .env.local.txt gespeichert hat
              const txtPath = path.join(process.cwd(), '.env.local.txt')
              if (fs.existsSync(txtPath)) {
                const content = fs.readFileSync(txtPath, 'utf-8')
                const match = content.match(/GROQ_API_KEY\s*=\s*(.+)/)
                if (match && match[1]) {
                  process.env.GROQ_API_KEY = match[1].trim()
                }
              }
            }
            if (env.GROQ_MODEL) {
              process.env.GROQ_MODEL = env.GROQ_MODEL
            }

            let bodyStr = ''
            req.on('data', (chunk) => {
              bodyStr += chunk
            })

            req.on('end', async () => {
              try {
                let parsedBody: unknown
                try {
                  parsedBody = JSON.parse(bodyStr)
                } catch {
                  res.statusCode = 400
                  res.setHeader('Content-Type', 'application/json')
                  res.end(JSON.stringify({ error: 'Ungültiges JSON im Request-Body.' }))
                  return
                }

                // Lädt api/chat.ts direkt über die Vite SSR Engine im lokalen Modus
                const { processChat } = await server.ssrLoadModule('/api/chat.ts')
                const result = await processChat(parsedBody)

                res.statusCode = result.status
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify(result.data))
              } catch (err: any) {
                res.statusCode = 500
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ error: err?.message || 'Serverfehler im Chat-Endpunkt.' }))
              }
            })
          })

          // Lokaler Persistenz-Endpunkt (/api/state?user=...)
          server.middlewares.use('/api/state', async (req, res, next) => {
            if (req.method !== 'GET' && req.method !== 'POST') {
              return next()
            }
            try {
              const urlObj = new URL(req.url || '/', 'http://localhost')
              const user = urlObj.searchParams.get('user')
              const { readServerState, writeServerState } = await server.ssrLoadModule('/api/state.ts')
              if (req.method === 'GET') {
                const state = readServerState(user)
                res.statusCode = 200
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ ok: true, state }))
                return
              }

              let bodyStr = ''
              req.on('data', (chunk) => {
                bodyStr += chunk
              })
              req.on('end', () => {
                try {
                  const parsed = JSON.parse(bodyStr)
                  const saved = writeServerState(parsed, user)
                  res.statusCode = saved ? 200 : 400
                  res.setHeader('Content-Type', 'application/json')
                  res.end(JSON.stringify({ ok: saved }))
                } catch {
                  res.statusCode = 400
                  res.setHeader('Content-Type', 'application/json')
                  res.end(JSON.stringify({ ok: false, error: 'Ungültiges JSON' }))
                }
              })
            } catch (err: any) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: false, error: err?.message || 'Serverfehler' }))
            }
          })

          // Lokaler Übersetzungs-Endpunkt (/api/translate)
          server.middlewares.use('/api/translate', async (req, res, next) => {
            if (req.method !== 'POST') {
              return next()
            }
            let bodyStr = ''
            req.on('data', (chunk) => {
              bodyStr += chunk
            })
            req.on('end', async () => {
              try {
                const parsed = JSON.parse(bodyStr)
                const { processTranslate } = await server.ssrLoadModule('/api/translate.ts')
                const result = await processTranslate(parsed)
                res.statusCode = result.status
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify(result.data))
              } catch (err: any) {
                res.statusCode = 500
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ ok: false, error: err?.message || 'Translate error' }))
              }
            })
          })

          // Lokaler Authentifizierungs-Endpunkt (/api/auth/*)
          server.middlewares.use('/api/auth', async (req, res) => {
            try {
              const { handleAuthRequest } = await server.ssrLoadModule('/api/auth.ts')
              const method = req.method || 'GET'
              const urlPath = req.url || '/'

              const sendResult = (result: { status: number; data: Record<string, unknown>; setCookie?: string | string[] }) => {
                res.statusCode = result.status
                res.setHeader('Content-Type', 'application/json')
                if (result.setCookie) {
                  res.setHeader('Set-Cookie', result.setCookie)
                }
                res.end(JSON.stringify(result.data))
              }

              if (method === 'GET') {
                const result = await handleAuthRequest(method, urlPath, null, req.headers.cookie)
                sendResult(result)
                return
              }

              let bodyStr = ''
              req.on('data', (chunk) => {
                bodyStr += chunk
              })
              req.on('end', async () => {
                try {
                  const parsed = bodyStr ? JSON.parse(bodyStr) : {}
                  const result = await handleAuthRequest(method, urlPath, parsed, req.headers.cookie)
                  sendResult(result)
                } catch {
                  res.statusCode = 400
                  res.setHeader('Content-Type', 'application/json')
                  res.end(JSON.stringify({ ok: false, error: 'Ungültiges JSON' }))
                }
              })
            } catch (err: any) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: false, error: err?.message || 'Auth error' }))
            }
          })
        },
      },
    ],
  }
})

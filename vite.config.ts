import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'
import path from 'path'

// 价格数据读写 API
function priceApiPlugin(): Plugin {
  const PRICE_FILE = path.resolve(__dirname, 'src/data/prices-live.json')
  return {
    name: 'price-api',
    configureServer(server) {
      server.middlewares.use('/api/prices', (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        if (req.method === 'OPTIONS') { res.end(); return }

        if (req.method === 'GET') {
          try {
            const data = fs.readFileSync(PRICE_FILE, 'utf-8')
            res.setHeader('Content-Type', 'application/json')
            res.end(data)
          } catch {
            res.end(JSON.stringify({ updatedAt: null, prices: {} }))
          }
          return
        }

        if (req.method === 'POST') {
          let body = ''
          req.on('data', c => body += c)
          req.on('end', () => {
            try {
              const p = JSON.parse(body)
              p.updatedAt = new Date().toISOString()
              for (const k of Object.keys(p.prices || {})) {
                if (!p.prices[k].fetchedAt) p.prices[k].fetchedAt = p.updatedAt
              }
              fs.writeFileSync(PRICE_FILE, JSON.stringify(p, null, 2), 'utf-8')
              res.end(JSON.stringify({ ok: true, updatedAt: p.updatedAt }))
            } catch (e: any) {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: e.message }))
            }
          })
          return
        }
        res.statusCode = 405; res.end()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), priceApiPlugin()],
  server: {
    host: '0.0.0.0',
    allowedHosts: ['loca.lt', '.loca.lt', 'localhost'],
    watch: {
      ignored: ['**/.browser-data/**', '**/.playwright-profile/**', '**/.browser-profile/**'],
    },
  },
})

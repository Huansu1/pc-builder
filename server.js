/**
 * 生产环境服务器 — 静态文件 + 价格API + 公网隧道
 * 用法: node server.js --tunnel
 */
import http from 'http'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { spawn } from 'child_process'
import os from 'os'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 8080
const PRICE_FILE = path.join(__dirname, 'src/data/prices-live.json')
const DIST = path.join(__dirname, 'dist')

const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
}

function serveFile(filepath, res) {
  try {
    const ext = path.extname(filepath)
    res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream')
    res.end(fs.readFileSync(filepath))
  } catch { res.statusCode = 404; res.end('Not Found') }
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') { res.statusCode = 200; res.end(); return }

  // API: 价格
  if (req.url === '/api/prices') {
    if (req.method === 'GET') {
      try { res.setHeader('Content-Type', 'application/json'); res.end(fs.readFileSync(PRICE_FILE, 'utf-8')) }
      catch { res.end(JSON.stringify({ updatedAt: null, prices: {} })) }
      return
    }
    if (req.method === 'POST') {
      let body = ''
      req.on('data', c => body += c)
      req.on('end', () => {
        try {
          const data = JSON.parse(body)
          data.updatedAt = new Date().toISOString()
          for (const k of Object.keys(data.prices || {})) {
            if (!data.prices[k].fetchedAt) data.prices[k].fetchedAt = data.updatedAt
          }
          fs.writeFileSync(PRICE_FILE, JSON.stringify(data, null, 2), 'utf-8')
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true, updatedAt: data.updatedAt }))
        } catch (e) { res.statusCode = 400; res.end(JSON.stringify({ ok: false, error: e.message })) }
      })
      return
    }
  }

  // 静态文件
  const urlPath = req.url.split('?')[0]
  const filePath = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath)
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    serveFile(filePath, res)
  } else {
    // SPA fallback
    serveFile(path.join(DIST, 'index.html'), res)
  }
})

server.listen(PORT, '0.0.0.0', () => {
  const ip = Object.values(os.networkInterfaces()).flat().find(i => i?.family === 'IPv4' && !i.internal)?.address || 'localhost'
  console.log(`\n✅ 服务已启动`)
  console.log(`   本地: http://localhost:${PORT}`)
  console.log(`   局域网: http://${ip}:${PORT}`)
  console.log(`   Ctrl+C 停止\n`)

  if (process.argv.includes('--tunnel')) {
    console.log('🔗 公网隧道启动中...')
    const lt = spawn('npx', ['localtunnel', '--port', String(PORT)], { stdio: 'pipe', shell: true })
    lt.stdout.on('data', d => {
      const s = d.toString()
      if (s.includes('url is:')) console.log('   ' + s.trim() + '\n')
    })
    lt.stderr.on('data', d => process.stdout.write(d))
  }
})

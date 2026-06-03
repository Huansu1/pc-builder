/**
 * 价格刷新脚本 — 从京东/闲鱼抓取实时价格
 *
 * 用法: npx tsx scripts/refresh-prices.ts
 *
 * 工作原理:
 * 1. 读取 src/data/parts.ts 中的所有配件
 * 2. 用 Puppeteer 打开京东搜索页,提取第一个搜索结果的价格
 * 3. 写入 src/data/prices-live.json (带时间戳)
 * 4. 前端自动读取缓存文件,显示实时价格
 */

import puppeteer from 'puppeteer'
import fs from 'fs'
import path from 'path'

const OUTPUT = path.resolve(__dirname, '../src/data/prices-live.json')
const CONCURRENCY = 3 // 并发数,太高会被封

interface LivePrice {
  partId: string
  priceNew: number
  priceUsed: number
  jdUrl: string
  xianyuUrl: string
  fetchedAt: string
}

interface PricesCache {
  updatedAt: string
  prices: Record<string, LivePrice>
}

// 配件列表（简化版，只包含关键信息）
const PARTS = [
  // CPU
  { id: 'cpu-03', kw: 'i5-14600KF', expectMin: 1000, expectMax: 1800 },
  { id: 'cpu-05', kw: 'i5-12400F', expectMin: 400, expectMax: 700 },
  { id: 'cpu-10', kw: '7500F', expectMin: 600, expectMax: 900 },
  { id: 'cpu-12', kw: 'R5-5600', expectMin: 350, expectMax: 600 },
  // GPU
  { id: 'gpu-06', kw: 'RTX4060', expectMin: 1500, expectMax: 2500 },
  { id: 'gpu-03', kw: 'RTX4070Super', expectMin: 3000, expectMax: 4500 },
  { id: 'gpu-09', kw: 'RX7800XT', expectMin: 2400, expectMax: 3500 },
  { id: 'gpu-01', kw: 'RTX4090', expectMin: 10000, expectMax: 15000 },
  // RAM
  { id: 'ram-01', kw: '金士顿DDR5-32G-6000', expectMin: 400, expectMax: 700 },
  { id: 'ram-03', kw: '光威天策DDR5-6000-32G', expectMin: 300, expectMax: 500 },
  // SSD
  { id: 'stor-02', kw: '三星990PRO-1TB', expectMin: 450, expectMax: 700 },
  { id: 'stor-04', kw: '致钛TiPlus7100-1TB', expectMin: 300, expectMax: 500 },
]

async function fetchPrice(page: puppeteer.Page, keyword: string): Promise<number | null> {
  const url = `https://search.jd.com/Search?keyword=${encodeURIComponent(keyword)}&enc=utf-8&wq=${encodeURIComponent(keyword)}`
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 })
    // 等待价格元素加载
    await page.waitForSelector('.p-price i, .price J-p-${keyword}', { timeout: 8000 }).catch(() => {})

    // 提取第一个价格
    const price = await page.evaluate(() => {
      const el = document.querySelector('.p-price i') || document.querySelector('.p-price span')
      if (el) {
        const text = el.textContent?.replace(/[^0-9.]/g, '') ?? ''
        return parseFloat(text) || null
      }
      return null
    })
    return price
  } catch {
    return null
  }
}

async function main() {
  console.log('🔍 启动价格刷新...')
  console.log(`   目标: ${PARTS.length} 个配件\n`)

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled'],
  })

  const cache: PricesCache = {
    updatedAt: new Date().toISOString(),
    prices: {},
  }

  // 分批并发
  for (let i = 0; i < PARTS.length; i += CONCURRENCY) {
    const batch = PARTS.slice(i, i + CONCURRENCY)
    const results = await Promise.allSettled(
      batch.map(async (part) => {
        const page = await browser.newPage()
        await page.setUserAgent(
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
        )
        await page.setViewport({ width: 1920, height: 1080 })

        const price = await fetchPrice(page, part.kw)
        await page.close()

        if (price && price >= part.expectMin && price <= part.expectMax) {
          console.log(`  ✅ ${part.kw}: ¥${price}`)
          cache.prices[part.id] = {
            partId: part.id,
            priceNew: price,
            priceUsed: Math.round(price * 0.7), // 二手约为新品7折
            jdUrl: `https://search.jd.com/Search?keyword=${encodeURIComponent(part.kw)}`,
            xianyuUrl: `https://s.2.taobao.com/list/list.htm?q=${encodeURIComponent(part.kw)}`,
            fetchedAt: new Date().toISOString(),
          }
        } else {
          console.log(`  ⚠️  ${part.kw}: 价格异常(获取到 ¥${price}),跳过`)
        }
      })
    )
    await new Promise((r) => setTimeout(r, 2000)) // 间隔避免被封
  }

  await browser.close()

  // 写入缓存文件
  fs.writeFileSync(OUTPUT, JSON.stringify(cache, null, 2), 'utf-8')
  const count = Object.keys(cache.prices).length
  console.log(`\n✅ 完成! 成功更新 ${count}/${PARTS.length} 个配件`)
  console.log(`   缓存文件: ${OUTPUT}`)
  console.log(`   更新时间: ${cache.updatedAt}`)
}

main().catch((err) => {
  console.error('❌ 价格刷新失败:', err.message)
  process.exit(1)
})

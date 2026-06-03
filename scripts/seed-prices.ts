import { adaptedParts } from '../src/data/parts'
import fs from 'fs'

const now = new Date().toISOString()
const prices: Record<string, any> = {}
adaptedParts.forEach(p => {
  prices[p.id] = {
    partId: p.id,
    priceNew: p.priceNew,
    priceUsed: p.priceUsed,
    jdUrl: p.jdUrl,
    xianyuUrl: p.xianyuUrl,
    fetchedAt: now,
  }
})
fs.writeFileSync('src/data/prices-live.json', JSON.stringify({ updatedAt: now, prices }, null, 2), 'utf-8')
console.log(`✅ 已初始化 ${Object.keys(prices).length} 个配件价格`)
console.log(`   文件: src/data/prices-live.json`)

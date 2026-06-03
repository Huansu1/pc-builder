/**
 * 京东联盟 API 价格同步脚本
 *
 * 用途：每日调用京东联盟官方API，获取所有配件实时价格
 * 运行：npm run sync-prices  或  GitHub Actions 每日定时
 *
 * 前置条件：
 *   1. 注册京东联盟: https://union.jd.com
 *   2. 创建应用 → 获取 app_key + app_secret
 *   3. 填入下方 CONFIG
 *
 * API文档: https://union.jd.com/openplatform/api/10421
 */

import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ====== 配置：在这里填入你的京东联盟密钥 ======
const CONFIG = {
  appKey: process.env.JD_APP_KEY || 'YOUR_APP_KEY',
  appSecret: process.env.JD_APP_SECRET || 'YOUR_APP_SECRET',
  // 从环境变量读取更安全，不要硬编码在代码里
}

const API_URL = 'https://api.jd.com/routerjson'
const OUT_FILE = path.resolve(__dirname, '..', 'src/data/prices-live.json')

// ====== 配件分类对应的京东类目ID ======
const CATEGORY_KEYWORDS = [
  // CPU
  'i9-14900K', 'i7-14700KF', 'i5-14600KF', 'i5-14400F', 'i5-12400F', 'i3-12100F',
  'Ultra9-285K', 'Ultra7-265K', 'Ultra5-245K',
  '9950X3D', '9800X3D', '9700X', '9600X', '7800X3D', '7500F', '5700X', '5600',
  // GPU
  'RTX5090', 'RTX5080', 'RTX5070Ti', 'RTX5070', 'RTX5060Ti', 'RTX5060',
  'RTX4090', 'RTX4080Super', 'RTX4070Super', 'RTX4060Ti', 'RTX4060',
  'RX9070XT', 'RX9070', 'RX7900XTX', 'RX7800XT', 'RX6750XT', 'RX6600', 'Arc-B580',
  // 主板
  '华硕Z890', '微星B860M迫击炮', '技嘉B860M', '华硕Z790吹雪', '微星B760M迫击炮',
  '技嘉B760M小雕', '铭瑄B760M', '华硕H610M-A', '华硕X870E', '微星B850', '技嘉B850M',
  '华硕B650M重炮手', '微星B650M', '微星B550M迫击炮',
  // 内存
  '金士顿DDR5-32G-6000', '光威龙武DDR5-6000', '光威龙武弈DDR5-6000',
  '金士顿DDR5-16G-5600', '宏碁掠夺者DDR5-7200', '芝奇DDR5-6800',
  '金士顿DDR4-32G-3200', '金士顿DDR4-16G-3200',
  // 固态
  '三星9100PRO', '三星990PRO-1TB', '三星990PRO-2TB', '英睿达T705',
  '西数SN770-1TB', '致钛TiPlus7100-1TB', '梵想S790-2TB', '三星870EVO-1TB',
  // 电源
  '海盗船RM850x', '海盗船RM750x', '海韵GX1000', '海韵GX850', '海韵GX750',
  '振华LEADEX850', '振华LEADEX750', '安钛克NE850', '安钛克HCG750',
  '酷冷V-SFX-850', '长城G7-750W', '先马XF750', 'EVGA-850-G7',
  // 机箱
  '联力O11-Vision', '联力LANCOOL-216', '追风者NV5', '海盗船4000D',
  '海盗船6500X', '分形工艺North', '乔思伯D31', '先马新境界', '骨伽MX600',
  '恩杰H5-Flow', '安钛克P20C', '乔思伯Z20', '银欣FARA-R1',
  // 散热
  '利民PA120SE', '利民AX120R-SE', '猫头鹰NH-D15-G2', '九州风神AK620',
  '九州风神AG400', '超频三RZ620', 'ID-COOLING-SE255', '九州风神LS720SE',
  '瓦尔基里A360', '瓦尔基里A240', '酷冷T620S', '海盗船H150i',
]

// ====== JD API 签名算法 ======
function sign(params: Record<string, any>, secret: string): string {
  const sorted = Object.keys(params).sort()
  let str = secret
  for (const k of sorted) {
    if (params[k] !== undefined && params[k] !== null && k !== 'sign') {
      str += k + String(params[k])
    }
  }
  str += secret
  return crypto.createHash('md5').update(str).digest('hex').toUpperCase()
}

async function jdApi(method: string, params: Record<string, any>): Promise<any> {
  const body: Record<string, any> = {
    method,
    app_key: CONFIG.appKey,
    access_token: '',  // 不需要token的接口
    timestamp: new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14),
    format: 'json',
    v: '1.0',
    sign_method: 'md5',
    param_json: JSON.stringify(params),
  }
  body.sign = sign(body, CONFIG.appSecret)

  const formBody = new URLSearchParams()
  for (const [k, v] of Object.entries(body)) {
    formBody.append(k, String(v))
  }

  const res = await fetch(API_URL, { method: 'POST', body: formBody, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
  return res.json()
}

async function searchProduct(kw: string): Promise<{ name: string; price: number; skuId: string } | null> {
  if (CONFIG.appKey === 'YOUR_APP_KEY') {
    console.log(`   ⚠️  未配置API密钥，跳过: ${kw}`)
    return null
  }
  try {
    const result = await jdApi('jd.union.open.goods.query', {
      goodsReqDTO: {
        keyword: kw,
        pageIndex: 1,
        pageSize: 3,
        isCoupon: 0,
      }
    })
    const items = result?.jd_union_open_goods_query_response?.result || []
    if (items.length > 0) {
      return { name: items[0].skuName, price: items[0].priceInfo?.price || items[0].price, skuId: String(items[0].skuId) }
    }
  } catch (e: any) {
    console.log(`   ❌ API错误: ${e.message}`)
  }
  return null
}

// ==== 历史价格存储 ====
interface PricePoint { date: string; price: number }
interface LivePrice { partId: string; priceNew: number; priceUsed: number; jdUrl: string; xianyuUrl: string; fetchedAt: string; history: PricePoint[] }
interface Cache { updatedAt: string | null; prices: Record<string, LivePrice> }

async function main() {
  console.log('🔗 京东联盟 API 价格同步\n')

  if (CONFIG.appKey === 'YOUR_APP_KEY') {
    console.log('⚠️  请先配置京东联盟API密钥！')
    console.log('   1. 打开 https://union.jd.com → 注册账号')
    console.log('   2. 创建应用 → 获取 app_key 和 app_secret')
    console.log('   3. 设置环境变量:')
    console.log('      set JD_APP_KEY=你的app_key')
    console.log('      set JD_APP_SECRET=你的app_secret')
    console.log('   4. 重新运行: npm run sync-prices\n')
  }

  // 读取现有缓存（保留历史数据）
  let cache: Cache = { updatedAt: null, prices: {} }
  try { cache = JSON.parse(fs.readFileSync(OUT_FILE, 'utf-8')) } catch {}

  const now = new Date().toISOString()
  const today = now.slice(0, 10)
  let updated = 0

  for (let i = 0; i < CATEGORY_KEYWORDS.length; i++) {
    const kw = CATEGORY_KEYWORDS[i]
    process.stdout.write(`  [${String(i+1).padStart(3)}/${CATEGORY_KEYWORDS.length}] ${kw.padEnd(28)} `)

    const item = await searchProduct(kw)

    if (item && item.price > 0) {
      console.log(`✅ ¥${item.price}`)
      const partId = kw.replace(/[^a-zA-Z0-9一-鿿-]/g, '').toLowerCase().slice(0, 30)

      const existing = cache.prices[partId]
      const history = existing?.history || []
      // 如果今天已经有一条记录，更新；否则追加
      const lastEntry = history[history.length - 1]
      if (lastEntry && lastEntry.date === today) {
        lastEntry.price = item.price
      } else {
        history.push({ date: today, price: item.price })
      }
      // 只保留最近90天
      const trimmed = history.slice(-90)

      cache.prices[partId] = {
        partId,
        priceNew: item.price,
        priceUsed: Math.round(item.price * 0.7),
        jdUrl: `https://item.jd.com/${item.skuId}.html`,
        xianyuUrl: `https://s.2.taobao.com/list/list.htm?q=${encodeURIComponent(kw)}`,
        fetchedAt: now,
        history: trimmed,
      }
      updated++
    } else {
      console.log('⏭️  跳过')
    }

    // 间隔避免请求过快
    if (i < CATEGORY_KEYWORDS.length - 1) {
      await new Promise(r => setTimeout(r, 500))
    }
  }

  cache.updatedAt = now
  fs.writeFileSync(OUT_FILE, JSON.stringify(cache, null, 2), 'utf-8')

  console.log(`\n✅ 完成! 更新 ${updated}/${CATEGORY_KEYWORDS.length} 个配件`)
  console.log(`   文件: ${OUT_FILE}`)
  console.log(`   时间: ${now}`)
}

main().catch(e => { console.error('❌', e.message); process.exit(1) })

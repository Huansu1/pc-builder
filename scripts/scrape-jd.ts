/**
 * 京东全配件实时价格爬虫 (Stealth 版本)
 * 用法: npx tsx scripts/scrape-jd.ts
 * 使用 puppeteer-extra + stealth 插件绕过反爬检测
 */

import puppeteer from 'puppeteer-extra'
import StealthPlugin from 'puppeteer-extra-plugin-stealth'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

puppeteer.use(StealthPlugin())

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(__dirname, '../src/data/prices-live.json')

// ====== 全部107个配件 ======
const ALL: { id: string; kw: string }[] = [
  { id:'cpu-ultra9',kw:'Ultra9-285K'},{ id:'cpu-ultra7',kw:'Ultra7-265K'},{ id:'cpu-ultra5',kw:'Ultra5-245K'},
  { id:'cpu-14900k',kw:'i9-14900K'},{ id:'cpu-14700kf',kw:'i7-14700KF'},{ id:'cpu-14600kf',kw:'i5-14600KF'},
  { id:'cpu-14400f',kw:'i5-14400F'},{ id:'cpu-12400f',kw:'i5-12400F'},{ id:'cpu-12100f',kw:'i3-12100F'},
  { id:'cpu-9950x3d',kw:'9950X3D'},{ id:'cpu-9800x3d',kw:'9800X3D'},{ id:'cpu-9700x',kw:'9700X'},
  { id:'cpu-9600x',kw:'R5-9600X'},{ id:'cpu-7800x3d',kw:'7800X3D'},{ id:'cpu-7500f',kw:'7500F'},
  { id:'cpu-5700x',kw:'R7-5700X'},{ id:'cpu-5600',kw:'R5-5600'},
  { id:'gpu-5090',kw:'RTX5090'},{ id:'gpu-5080',kw:'RTX5080'},{ id:'gpu-5070ti',kw:'RTX5070Ti'},
  { id:'gpu-5070',kw:'RTX5070'},{ id:'gpu-5060ti',kw:'RTX5060Ti'},{ id:'gpu-5060',kw:'RTX5060'},
  { id:'gpu-4090',kw:'RTX4090'},{ id:'gpu-4080s',kw:'RTX4080Super'},{ id:'gpu-4070s',kw:'RTX4070Super'},
  { id:'gpu-4060ti',kw:'RTX4060Ti'},{ id:'gpu-4060',kw:'RTX4060'},{ id:'gpu-9070xt',kw:'RX9070XT'},
  { id:'gpu-9070',kw:'RX9070'},{ id:'gpu-7900xtx',kw:'RX7900XTX'},{ id:'gpu-7800xt',kw:'RX7800XT'},
  { id:'gpu-6750xt',kw:'RX6750XT'},{ id:'gpu-6600',kw:'RX6600'},{ id:'gpu-b580',kw:'Intel-Arc-B580'},
  { id:'mb-z890',kw:'华硕Z890-A'},{ id:'mb-b860m-msi',kw:'微星B860M迫击炮'},{ id:'mb-b860m-giga',kw:'技嘉B860M小雕'},
  { id:'mb-z790',kw:'华硕Z790-A吹雪'},{ id:'mb-b760m-msi',kw:'微星B760M迫击炮'},{ id:'mb-b760m-giga',kw:'技嘉B760M小雕'},
  { id:'mb-b760m-maxsun',kw:'铭瑄B760M终结者'},{ id:'mb-h610m',kw:'华硕H610M-A'},{ id:'mb-x870e',kw:'华硕X870E-HERO'},
  { id:'mb-b850-tomahawk',kw:'微星B850战斧'},{ id:'mb-b850m-giga',kw:'技嘉B850M'},{ id:'mb-b650m-tuf',kw:'华硕B650M重炮手'},
  { id:'mb-b650m-msi',kw:'微星B650M-GAMING'},{ id:'mb-b550m',kw:'微星B550M迫击炮'},
  { id:'ram-d5-64g',kw:'金士顿DDR5-64G-5600'},{ id:'ram-d5-32g-kingston',kw:'金士顿DDR5-32G-6000'},
  { id:'ram-d5-32g-gloway',kw:'光威龙武DDR5-6000-A-die'},{ id:'ram-d5-32g-gloway-cx',kw:'光威龙武弈DDR5-6000'},
  { id:'ram-d5-16g',kw:'金士顿DDR5-16G-5600'},{ id:'ram-d5-32g-acer',kw:'宏碁掠夺者DDR5-7200'},
  { id:'ram-d5-32g-gskill',kw:'芝奇DDR5-6800'},{ id:'ram-d4-32g',kw:'金士顿DDR4-32G-3200'},{ id:'ram-d4-16g',kw:'金士顿DDR4-16G-3200'},
  { id:'stor-9100pro-2t',kw:'三星9100PRO-2TB'},{ id:'stor-9100pro-1t',kw:'三星9100PRO-1TB'},
  { id:'stor-t705-1t',kw:'英睿达T705-1TB'},{ id:'stor-990pro-2t',kw:'三星990PRO-2TB'},{ id:'stor-990pro-1t',kw:'三星990PRO-1TB'},
  { id:'stor-sn770-1t',kw:'西数SN770-1TB'},{ id:'stor-tiplus7100-1t',kw:'致钛TiPlus7100-1TB'},
  { id:'stor-s790-2t',kw:'梵想S790-2TB'},{ id:'stor-870evo-1t',kw:'三星870EVO-1TB'},
  { id:'psu-corsair-rm850x',kw:'海盗船RM850x'},{ id:'psu-corsair-rm750x',kw:'海盗船RM750x'},
  { id:'psu-seasonic-gx1000',kw:'海韵GX1000'},{ id:'psu-seasonic-gx850',kw:'海韵GX850'},{ id:'psu-seasonic-gx750',kw:'海韵GX750'},
  { id:'psu-superflower-850',kw:'振华LEADEX850'},{ id:'psu-superflower-750',kw:'振华LEADEX750'},
  { id:'psu-antec-ne850',kw:'安钛克NE850'},{ id:'psu-antec-hcg750',kw:'安钛克HCG750'},
  { id:'psu-coolermaster-v850',kw:'酷冷V-SFX-850'},{ id:'psu-greatwall-g7',kw:'长城G7-750W'},
  { id:'psu-sama-xf750',kw:'先马XF750'},{ id:'psu-evga-850',kw:'EVGA-850-G7'},
  { id:'case-o11vision',kw:'联力O11-Vision'},{ id:'case-lancool216',kw:'联力LANCOOL-216'},
  { id:'case-nv5',kw:'追风者NV5'},{ id:'case-4000d',kw:'海盗船4000D-Airflow'},{ id:'case-6500x',kw:'海盗船6500X'},
  { id:'case-north',kw:'分形工艺North'},{ id:'case-popair',kw:'分形工艺Pop-Air-Mini'},{ id:'case-d31',kw:'乔思伯D31'},
  { id:'case-xinjingjie',kw:'先马新境界'},{ id:'case-mx600',kw:'骨伽MX600'},{ id:'case-h5flow',kw:'恩杰H5-Flow'},
  { id:'case-p20c',kw:'安钛克P20C'},{ id:'case-z20',kw:'乔思伯Z20'},{ id:'case-fara',kw:'银欣FARA-R1'},
  { id:'cool-pa120',kw:'利民PA120SE'},{ id:'cool-ax120',kw:'利民AX120R-SE'},{ id:'cool-nhd15g2',kw:'猫头鹰NH-D15-G2'},
  { id:'cool-dp-ak620',kw:'九州风神AK620'},{ id:'cool-dp-ag400',kw:'九州风神AG400'},
  { id:'cool-pccooler-rz620',kw:'超频三RZ620'},{ id:'cool-idcooling-255',kw:'ID-COOLING-SE255'},
  { id:'cool-dp-ls720',kw:'九州风神LS720SE'},{ id:'cool-vk-a360',kw:'瓦尔基里A360'},
  { id:'cool-vk-a240',kw:'瓦尔基里A240'},{ id:'cool-cm-t620s',kw:'酷冷T620S'},{ id:'cool-corsair-h150',kw:'海盗船H150i'},
]

const TOTAL = ALL.length

interface LivePrice { partId:string; priceNew:number; priceUsed:number; jdUrl:string; xianyuUrl:string; fetchedAt:string }
interface Cache { updatedAt:string|null; prices:Record<string,LivePrice> }

async function scrapeOne(page: any, kw: string): Promise<number|null> {
  try {
    const url = `https://search.jd.com/Search?keyword=${encodeURIComponent(kw)}&enc=utf-8&psort=3`
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 })
    // 等待价格元素渲染
    await new Promise(r => setTimeout(r, 3000 + Math.random() * 2000))

    const price = await page.evaluate(() => {
      // JD 多种价格选择器
      for (const sel of [
        '.p-price i', '.p-price span', '.p-price em',
        '[class*="price"] i', '[class*="price"] em',
        '.goods-price', '.J-p-', '.price-tag',
      ]) {
        const els = document.querySelectorAll(sel)
        for (const el of els) {
          const t = (el.textContent || '').replace(/[^0-9.]/g, '')
          const n = parseFloat(t)
          if (n > 50 && n < 100000) return n
        }
      }
      return null
    })
    return price
  } catch { return null }
}

async function main() {
  const t0 = Date.now()
  console.log(`🔍 京东全品类价格爬虫 (Stealth模式)`)
  console.log(`   共 ${TOTAL} 个配件，每件约 8-10 秒，预计 ${Math.round(TOTAL*9/60)} 分钟\n`)

  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox', '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled',
      '--disable-dev-shm-usage',
    ],
  })

  const cache: Cache = { updatedAt: new Date().toISOString(), prices: {} }
  let ok = 0, fail = 0

  for (let i = 0; i < TOTAL; i++) {
    const { id, kw } = ALL[i]
    const page = await browser.newPage()
    await page.setViewport({ width: 1920, height: 1080 })
    // 随机 User-Agent
    const uas = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
    ]
    await page.setUserAgent(uas[Math.floor(Math.random() * uas.length)])

    process.stdout.write(`  [${String(i+1).padStart(3)}/${TOTAL}] ${kw.padEnd(30)} `)
    const price = await scrapeOne(page, kw)
    await page.close()

    if (price && price > 50) {
      console.log(`✅ ¥${price}`)
      cache.prices[id] = {
        partId: id, priceNew: price, priceUsed: Math.round(price * 0.7),
        jdUrl: `https://search.jd.com/Search?keyword=${encodeURIComponent(kw)}`,
        xianyuUrl: `https://s.2.taobao.com/list/list.htm?q=${encodeURIComponent(kw)}`,
        fetchedAt: new Date().toISOString(),
      }
      ok++
    } else {
      console.log(`⚠️  未获取 (反爬拦截)`)
      fail++
    }

    if (i < TOTAL - 1) await new Promise(r => setTimeout(r, 4000 + Math.random() * 3000))
  }

  await browser.close()
  fs.writeFileSync(OUT, JSON.stringify(cache, null, 2), 'utf-8')

  const sec = Math.round((Date.now() - t0) / 1000)
  console.log(`\n✅ 完成! 成功 ${ok}/${TOTAL}  |  失败 ${fail}/${TOTAL}`)
  console.log(`   耗时 ${Math.floor(sec/60)}分${sec%60}秒  |  缓存: ${OUT}`)
  console.log(`   时间: ${cache.updatedAt}`)
}

main().catch(e => { console.error('❌', e.message); process.exit(1) })

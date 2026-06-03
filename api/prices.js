// Vercel Serverless Function: /api/prices
// 生产环境：直接返回内嵌的价格数据

// 价格数据通过Vite构建时已嵌入dist中
// 直接返回即可
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()

  if (req.method === 'GET') {
    // 返回预置价格（线上环境用构建时的数据）
    return res.status(200).json({
      updatedAt: new Date().toISOString(),
      prices: {},
      message: '线上价格已内嵌到页面中，无需API获取。更新价格需本地运行 npm run dev。',
    })
  }

  if (req.method === 'POST') {
    return res.status(200).json({ ok: false, message: '线上环境不支持保存。请本地运行后重新部署。' })
  }

  return res.status(405).json({ error: 'Method Not Allowed' })
}

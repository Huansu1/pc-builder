/**
 * 方向B：聚合数据版
 *
 * 思路：从中关村在线(ZOL)获取配件参数库（5000+ 配件），
 *      从慢慢买(manmanbuy)获取京东/天猫历史价格，
 *      通过定时任务每日自动更新价格缓存。
 *
 * 优点：配件覆盖全(500+)，价格自动更新
 * 缺点：需要开发爬虫+API对接，数据源稳定性依赖第三方
 *
 * 数据来源：
 *  - ZOL product library: 参数规格
 *  - 慢慢买: 京东/天猫价格历史
 *  - 京东联盟 API: 实时价格(需注册)
 *
 * 技术路线：
 *  1. 爬取 ZOL 各分类产品列表 → 获取型号和参数
 *  2. 爬取 慢慢买 价格对比 → 获取京东当前价
 *  3. 服务端定时任务 → 每日凌晨更新
 *  4. 前端读取缓存 → 展示实时价格
 */

import { useState } from 'react'

const SOURCES = [
  { name: '中关村在线', url: 'detail.zol.com.cn', data: '5000+ 配件参数', status: '需爬虫', icon: '📋' },
  { name: '慢慢买', url: 'manmanbuy.com', data: '京东/天猫 历史价格', status: '需爬虫', icon: '📈' },
  { name: '京东联盟API', url: 'union.jd.com', data: '实时价格+购买链接', status: '需注册', icon: '🔗' },
  { name: '什么值得买', url: 'smzdm.com', data: '优惠价+好价提醒', status: '可选', icon: '💡' },
]

export function ProtoB() {
  const [showDemo, setShowDemo] = useState(false)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* 方案标头 */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-8 text-white mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">🤖</span>
          <div>
            <h1 className="text-2xl font-bold">方向B：聚合数据版</h1>
            <p className="text-blue-100 text-sm">自动采集 · 覆盖面广 · 每日更新</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/15 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">500+</div>
            <div className="text-sm text-blue-100">配件覆盖</div>
          </div>
          <div className="bg-white/15 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">每日</div>
            <div className="text-sm text-blue-100">自动更新</div>
          </div>
          <div className="bg-white/15 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">~90%</div>
            <div className="text-sm text-blue-100">价格准确率</div>
          </div>
        </div>
      </div>

      {/* 数据来源 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="font-bold text-slate-800 mb-4">📡 数据来源架构</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          {SOURCES.map(s => (
            <div key={s.name} className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl">
              <span className="text-2xl">{s.icon}</span>
              <div className="flex-1">
                <div className="font-medium text-slate-800">{s.name}</div>
                <div className="text-xs text-slate-500">{s.url}</div>
                <div className="text-xs text-slate-600 mt-1">{s.data}</div>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                s.status.includes('需') ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
              }`}>{s.status}</span>
            </div>
          ))}
        </div>

        {/* 数据流示意 */}
        <div className="p-4 bg-slate-50 rounded-xl">
          <div className="text-sm font-medium text-slate-600 mb-3">数据流向</div>
          <div className="flex items-center justify-center gap-3 text-xs flex-wrap">
            {['ZOL 参数库', '慢慢买 价格', '京东API'].map((src, i) => (
              <span key={src}>
                <span className="px-3 py-1.5 bg-white border rounded-lg">{src}</span>
                {i < 2 && <span className="mx-1 text-slate-400">→</span>}
              </span>
            ))}
            <span className="mx-1 text-slate-400">→</span>
            <span className="px-3 py-1.5 bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg font-medium">聚合服务</span>
            <span className="mx-1 text-slate-400">→</span>
            <span className="px-3 py-1.5 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg font-medium">prices-live.json</span>
            <span className="mx-1 text-slate-400">→</span>
            <span className="px-3 py-1.5 bg-purple-100 text-purple-700 border border-purple-200 rounded-lg font-medium">装机助手前端</span>
          </div>
        </div>
      </div>

      {/* 模拟效果 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="font-bold text-slate-800 mb-4">📊 预期效果</h2>
        <button onClick={() => setShowDemo(!showDemo)}
          className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 mb-4">
          {showDemo ? '收起' : '查看模拟数据'}
        </button>
        {showDemo && (
          <div className="space-y-2">
            {[
              { name: '三星 990 PRO 1TB', jd: '¥1,479', zol: '¥1,459~1,529', mmb: '历史低¥1,299', time: '10分钟前' },
              { name: '金士顿 DDR5 32GB 6000', jd: '¥899', zol: '¥869~939', mmb: '历史低¥719', time: '10分钟前' },
              { name: 'RTX 4060 影驰', jd: '¥1,899', zol: '¥1,849~1,999', mmb: '历史低¥1,699', time: '10分钟前' },
              { name: '海韵 GX-750', jd: '¥619', zol: '¥599~659', mmb: '历史低¥549', time: '8分钟前' },
              { name: '利民 PA120 SE', jd: '¥119', zol: '¥109~129', mmb: '历史低¥99', time: '8分钟前' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-sm">
                <span className="font-medium text-slate-700 w-48 truncate">{item.name}</span>
                <span className="text-red-600 font-bold w-24">{item.jd}</span>
                <span className="text-slate-500 w-28 text-xs">ZOL: {item.zol}</span>
                <span className="text-amber-600 w-32 text-xs">{item.mmb}</span>
                <span className="text-emerald-600 text-xs">✓ {item.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 优缺点 */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
          <h3 className="font-bold text-emerald-800 mb-3">✅ 优点</h3>
          <ul className="space-y-2 text-sm text-emerald-700">
            <li>• 覆盖 500+ 配件，远超手动维护</li>
            <li>• 每日自动更新价格，无需人工干预</li>
            <li>• 多数据源交叉验证，价格可靠性高</li>
            <li>• ZOL提供完整参数规格，兼容性检查更准确</li>
            <li>• 慢慢买历史价格可做"好价"判断</li>
          </ul>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <h3 className="font-bold text-amber-800 mb-3">⚠️ 缺点</h3>
          <ul className="space-y-2 text-sm text-amber-700">
            <li>• ZOL和慢慢买都有反爬，需要维护爬虫</li>
            <li>• 京东联盟API需要企业/个人注册认证</li>
            <li>• 数据源可能变更页面结构，爬虫需持续维护</li>
            <li>• 非京东官方的价格可能有延迟</li>
            <li>• 开发周期约1-2周</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

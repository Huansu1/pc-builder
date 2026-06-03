/**
 * 方向A：精选版
 *
 * 思路：人工精选 200 个最热门配件，每周手动核对京东价格。
 *      配件少但质量高，每一条价格都经过人工确认。
 *      适合追求准确度的用户。
 *
 * 优点：价格 100% 准确，配置单可靠
 * 缺点：配件数量有限，手动维护工作量大
 *
 * 数据来源：京东搜索页 → 人工查看 → 填入价格管理页
 * 更新频率：每周一次，约 15 分钟
 */

import { useState } from 'react'
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../../store/build-store'
import { PartCategory } from '../../types/part'

// 模拟：精选200配件在各分类的分布
const PLAN = [
  { cat: PartCategory.CPU, total: 24, verified: 24, prices: '京东手动核价', freq: '每周一', cost: '15分钟' },
  { cat: PartCategory.GPU, total: 28, verified: 28, prices: '京东手动核价', freq: '每周一', cost: '20分钟' },
  { cat: PartCategory.MOTHERBOARD, total: 20, verified: 20, prices: '京东手动核价', freq: '每周一', cost: '15分钟' },
  { cat: PartCategory.RAM, total: 16, verified: 16, prices: '京东手动核价', freq: '每周一', cost: '10分钟' },
  { cat: PartCategory.STORAGE, total: 16, verified: 16, prices: '京东手动核价', freq: '每周一', cost: '10分钟' },
  { cat: PartCategory.PSU, total: 20, verified: 20, prices: '京东手动核价', freq: '每周一', cost: '12分钟' },
  { cat: PartCategory.CASE, total: 24, verified: 24, prices: '京东手动核价', freq: '每周一', cost: '10分钟' },
  { cat: PartCategory.COOLER, total: 16, verified: 16, prices: '京东手动核价', freq: '每周一', cost: '8分钟' },
]

export function ProtoA() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* 方案标头 */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-8 text-white mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">🎯</span>
          <div>
            <h1 className="text-2xl font-bold">方向A：精选版</h1>
            <p className="text-emerald-100 text-sm">质量优先 · 人工核价 · 100%准确</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/15 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">164</div>
            <div className="text-sm text-emerald-100">精选配件</div>
          </div>
          <div className="bg-white/15 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">100%</div>
            <div className="text-sm text-emerald-100">价格准确率</div>
          </div>
          <div className="bg-white/15 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">~1.5h</div>
            <div className="text-sm text-emerald-100">每周维护时间</div>
          </div>
        </div>
      </div>

      {/* 如何运作 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="font-bold text-slate-800 mb-4">🔧 如何运作</h2>
        <div className="grid grid-cols-4 gap-4">
          {[
            { step: '1', title: '打开价格管理页', desc: '点击导航栏 💰价格管理' },
            { step: '2', title: '选分类 点京东查价', desc: '每行🛒按钮打开京东商品页' },
            { step: '3', title: '填入京东价格', desc: '✏️输入看到的真实价格' },
            { step: '4', title: '一键保存', desc: '自动写入缓存,配置页实时生效' },
          ].map(s => (
            <div key={s.step} className="text-center p-4 bg-slate-50 rounded-xl">
              <div className="w-10 h-10 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 font-bold">{s.step}</div>
              <div className="font-medium text-sm text-slate-800">{s.title}</div>
              <div className="text-xs text-slate-500 mt-1">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 配件分布 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="font-bold text-slate-800 mb-4">📊 200配件分布计划</h2>
        <div className="space-y-3">
          {PLAN.map(p => (
            <div key={p.cat} className="flex items-center gap-4">
              <span className="text-sm font-medium text-slate-600 w-16">{CATEGORY_ICONS[p.cat]} {CATEGORY_LABELS[p.cat]}</span>
              <div className="flex-1 h-7 bg-slate-100 rounded-full relative overflow-hidden">
                <div className="absolute inset-0 bg-emerald-400 rounded-full" style={{ width: `${(p.verified/p.total)*100}%` }} />
                <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">{p.verified}/{p.total}</span>
              </div>
              <span className="text-xs text-slate-400 w-28 text-right">更新: {p.cost}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 优缺点 */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
          <h3 className="font-bold text-emerald-800 mb-3">✅ 优点</h3>
          <ul className="space-y-2 text-sm text-emerald-700">
            <li>• 每个配件价格都是人工从京东确认的，100%准确</li>
            <li>• 不需要任何API注册、爬虫、反爬对抗</li>
            <li>• 配件质量高，都是热门型号，不会推荐冷门产品</li>
            <li>• 实现简单，现在就能用</li>
            <li>• 闲鱼二手价 = 京东价×0.7，逻辑清晰</li>
          </ul>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <h3 className="font-bold text-amber-800 mb-3">⚠️ 缺点</h3>
          <ul className="space-y-2 text-sm text-amber-700">
            <li>• 只能覆盖 200 个热门配件，无法覆盖全部市场</li>
            <li>• 每周需要 1.5 小时手动更新价格</li>
            <li>• 如果忘记更新，价格可能过时</li>
            <li>• 无法追踪每日价格波动</li>
            <li>• 新品需要手动加入数据库</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

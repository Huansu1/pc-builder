/**
 * 方向C：社区驱动版
 *
 * 思路：把价格采集变成众包任务。
 *       1. 浏览器插件：用户浏览京东时自动捕获价格
 *       2. 用户贡献价格可获得积分/排名
 *       3. 价格数据存在云端，所有用户共享
 *       4. 配合爬虫补充，最终覆盖全市场
 *
 * 优点：理论上可以覆盖所有配件，价格最实时
 * 缺点：需要用户基数，冷启动困难，开发复杂
 *
 * 技术路线：
 *  1. Chrome/Edge 浏览器插件 → 捕获京东商品页价格
 *  2. 云端服务(Firebase/Supabase) → 存储众包价格
 *  3. 装机助手前端 → 读取云端价格
 *  4. 辅以爬虫 → 补充冷门配件
 */

import { useState } from 'react'

export function ProtoC() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* 方案标头 */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl p-8 text-white mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">👥</span>
          <div>
            <h1 className="text-2xl font-bold">方向C：社区驱动版</h1>
            <p className="text-purple-100 text-sm">众包采集 · 全面覆盖 · 实时更新</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/15 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">∞</div>
            <div className="text-sm text-purple-100">理论配件覆盖</div>
          </div>
          <div className="bg-white/15 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">实时</div>
            <div className="text-sm text-purple-100">价格更新</div>
          </div>
          <div className="bg-white/15 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold">零</div>
            <div className="text-sm text-purple-100">维护成本</div>
          </div>
        </div>
      </div>

      {/* 架构图 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="font-bold text-slate-800 mb-4">🏗️ 众包架构</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: '🧩', title: '浏览器插件', desc: 'Chrome/Edge 扩展\n浏览京东时自动抓取\n商品名称+价格+链接\n一键提交到云端', color: 'border-purple-200 bg-purple-50' },
            { icon: '☁️', title: '云端数据库', desc: 'Supabase/Firebase\n存储所有用户贡献\n去重+投票验证\n高票价格=可信价格', color: 'border-blue-200 bg-blue-50' },
            { icon: '🖥️', title: '装机助手', desc: '读取云端实时价格\n显示价格来源+投票数\n贡献榜激励用户\n配置推荐使用可信价格', color: 'border-emerald-200 bg-emerald-50' },
          ].map(m => (
            <div key={m.title} className={`p-5 rounded-xl border ${m.color}`}>
              <div className="text-3xl mb-2">{m.icon}</div>
              <div className="font-bold text-slate-800 mb-2">{m.title}</div>
              <div className="text-sm text-slate-600 whitespace-pre-line">{m.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 插件工作流 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="font-bold text-slate-800 mb-4">🧩 浏览器插件工作流程</h2>
        <div className="flex items-center justify-center gap-3 text-sm flex-wrap">
          {[
            '用户浏览京东', '插件检测商品页', '提取：名称/价格/链接', '一键提交', '云端验证', '装机助手可用'
          ].map((step, i) => (
            <span key={i} className="flex items-center gap-1">
              <span className="px-3 py-2 bg-purple-100 text-purple-700 rounded-lg font-medium">{step}</span>
              {i < 5 && <span className="text-slate-300 text-lg">→</span>}
            </span>
          ))}
        </div>
      </div>

      {/* 模拟贡献榜 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="font-bold text-slate-800 mb-4">🏆 贡献榜 (模拟)</h2>
        <div className="space-y-2">
          {[
            { rank: '🥇', name: '装机达人张', count: 847, verified: '98%' },
            { rank: '🥈', name: '数码控小李', count: 623, verified: '95%' },
            { rank: '🥉', name: '硬件玩家王', count: 501, verified: '97%' },
            { rank: '4', name: '游戏宅赵', count: 312, verified: '93%' },
            { rank: '5', name: '你', count: 0, verified: '-' },
          ].map(u => (
            <div key={u.name} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-xl w-8">{u.rank}</span>
                <span className="font-medium text-slate-700">{u.name}</span>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-sm text-slate-500">贡献 {u.count} 条</span>
                <span className="text-sm text-emerald-600">准确率 {u.verified}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 优缺点 */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
          <h3 className="font-bold text-emerald-800 mb-3">✅ 优点</h3>
          <ul className="space-y-2 text-sm text-emerald-700">
            <li>• 理论上可以覆盖京东/天猫所有在售配件</li>
            <li>• 价格完全实时（用户浏览即采集）</li>
            <li>• 多人投票验证 = 价格可靠性高</li>
            <li>• 零维护成本（用户自动贡献）</li>
            <li>• 可以做成社区产品</li>
          </ul>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <h3 className="font-bold text-amber-800 mb-3">⚠️ 缺点</h3>
          <ul className="space-y-2 text-sm text-amber-700">
            <li>• 冷启动：没有用户就没数据</li>
            <li>• 浏览器插件开发复杂（Manifest V3等）</li>
            <li>• 需要云端数据库和用户系统</li>
            <li>• 需要审核机制防止恶意提交</li>
            <li>• 推广获取用户需要时间</li>
            <li>• 开发周期约3-4周</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { useBuildStore, getPriceUpdatedAt } from '../../store/build-store'
import { games } from '../../data/games'
import { adaptedParts } from '../../data/parts'
import { Condition } from '../../types/part'
import type { Game } from '../../types/part'

interface Props { onStart: () => void }

export function HomePage({ onStart }: Props) {
  const { setBudget, setCondition, toggleGame, selectedGames, budget, generateBuild } = useBuildStore()
  const [localBudget, setLocalBudget] = useState(budget)
  const gameCategories = [...new Set(games.map(g => g.category))]
  const [priceCount, setPriceCount] = useState(0)

  useEffect(() => {
    fetch('/api/prices').then(r => r.json()).then(c => {
      setPriceCount(Object.keys(c.prices || {}).length)
    }).catch(() => {})
  }, [])

  const handleStart = () => {
    setBudget(localBudget)
    generateBuild()
    onStart()
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-800 mb-3">
          🖥️ 智能装机助手
        </h1>
        <p className="text-lg text-slate-500">
          输入预算，选择常玩游戏，一键生成最优配置方案
        </p>
      </div>

      {/* 快速配置卡片 */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        {/* 预算 */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-slate-700 mb-3">
            💰 你的预算是多少？
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min={2000}
              max={30000}
              step={500}
              value={localBudget}
              onChange={(e) => setLocalBudget(Number(e.target.value))}
              className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="relative">
              <span className="text-3xl font-bold text-indigo-600">
                ¥{localBudget.toLocaleString()}
              </span>
            </div>
          </div>
          <div className="flex justify-between text-xs text-slate-400 mt-1 px-1">
            <span>¥2,000</span>
            <span>¥30,000</span>
          </div>
        </div>

        {/* 新旧偏好 */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-slate-700 mb-3">
            🔧 配件偏好
          </label>
          <div className="flex gap-2">
            {[
              { value: Condition.NEW, label: '🆕 仅全新', desc: '官方质保，品质保障' },
              { value: Condition.USED, label: '♻️ 接受二手', desc: '性价比更高，灵活搭配' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setCondition(opt.value)}
                className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${
                  useBuildStore.getState().condition === opt.value
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-medium text-sm text-slate-800">{opt.label}</div>
                <div className="text-xs text-slate-500 mt-1">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 游戏选择 */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-slate-700 mb-3">
            🎮 你主玩哪些游戏？（可多选）
          </label>
          <div className="space-y-3">
            {gameCategories.map((cat) => (
              <div key={cat}>
                <div className="text-xs font-medium text-slate-400 mb-2">{cat}</div>
                <div className="flex flex-wrap gap-2">
                  {games
                    .filter((g) => g.category === cat)
                    .map((game) => {
                      const isSelected = selectedGames.some((sg) => sg.id === game.id)
                      return (
                        <button
                          key={game.id}
                          onClick={() => toggleGame(game)}
                          className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {game.name}
                        </button>
                      )
                    })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA 按钮 */}
        <button
          onClick={handleStart}
          className="w-full py-4 bg-indigo-600 text-white text-lg font-semibold rounded-xl hover:bg-indigo-700 active:scale-[0.99] transition-all shadow-lg shadow-indigo-200"
        >
          🚀 生成配置方案
        </button>
      </div>

      {/* 数据看板 */}
      <div className="grid grid-cols-4 gap-4 mt-10 mb-0">
        {[
          { icon: '📦', value: adaptedParts.length, label: '配件总数', color: 'text-indigo-600' },
          { icon: '💰', value: priceCount, label: '已有价格', color: 'text-emerald-600' },
          { icon: '🎮', value: games.length, label: '支持游戏', color: 'text-purple-600' },
          { icon: '🕐', value: getPriceUpdatedAt() ? new Date(getPriceUpdatedAt()!).toLocaleDateString('zh-CN',{month:'short',day:'numeric'}) : '待更新', label: '价格更新', color: 'text-amber-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* 特色说明 */}
      <div className="grid grid-cols-3 gap-6 mt-10">
        {[
          { icon:'✅', title:'兼容性检查', desc:'10条规则实时检测CPU/主板/内存/机箱等配件兼容性，ERROR/WARNING两级' },
          { icon:'💰', title:'预算优化', desc:'根据游戏需求自动分配预算，剩余自动升级GPU/CPU' },
          { icon:'🔄', title:'每日价格', desc:'价格管理页一键同步京东价，闲鱼价自动估算7折' },
        ].map(f => (
          <div key={f.title} className="text-center">
            <div className="text-3xl mb-2">{f.icon}</div>
            <div className="font-medium text-slate-800 mb-1">{f.title}</div>
            <div className="text-sm text-slate-500">{f.desc}</div>
          </div>
        ))}
      </div>
    </main>
  )
}

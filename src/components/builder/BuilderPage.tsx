import { useBuildStore, CATEGORY_LABELS, CATEGORY_ICONS, getEffectivePrice, getPriceUpdatedAt } from '../../store/build-store'
import { PartCategory, IssueSeverity, Condition } from '../../types/part'
import type { Part } from '../../types/part'
import { Viewer2D } from '../viewer/Viewer2D'

function formatTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diffMin = Math.floor((now.getTime() - d.getTime()) / 60000)
  if (diffMin < 1) return '刚刚'
  if (diffMin < 60) return `${diffMin}分钟前`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour}小时前`
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const CATEGORIES = Object.values(PartCategory)

export function BuilderPage() {
  const {
    budget, totalPrice, remainingBudget, condition,
    selectedParts, activeCategory, selectedGames,
    setActiveCategory, selectPart, removePart,
    compatibleParts, compatibilityIssues,
    isComplete, missingCategories,
    clearAll, generateBuild,
  } = useBuildStore()

  const compResult = compatibilityIssues()
  const errors = compResult.issues.filter(i => i.severity === IssueSeverity.ERROR)
  const warnings = compResult.issues.filter(i => i.severity === IssueSeverity.WARNING)
  const currentCompatibles = compatibleParts(activeCategory)
  const preferUsed = condition === Condition.USED

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* 顶部信息栏 */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-6 flex-wrap">
          <div className="text-sm text-slate-500">
            预算：<span className="font-bold text-xl text-slate-800">¥{budget.toLocaleString()}</span>
          </div>
          <div className="text-sm text-slate-500">
            已用：<span className="font-bold text-xl text-indigo-600">¥{totalPrice().toLocaleString()}</span>
          </div>
          <div className="text-sm text-slate-500">
            剩余：<span className={`font-bold text-xl ${remainingBudget() >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              ¥{remainingBudget().toLocaleString()}
            </span>
          </div>
          <div className="text-xs text-slate-400">
            价格来源：<span className="font-medium text-red-500">京东</span>
            {preferUsed && <span className="font-medium text-amber-600 ml-1">/ 闲鱼（二手优先）</span>}
            {getPriceUpdatedAt() && (
              <span className="ml-2 text-slate-400">
                | 价格更新于 <span className="text-slate-500">{formatTime(getPriceUpdatedAt()!)}</span>
              </span>
            )}
          </div>
          {selectedGames.length > 0 && (
            <div className="text-xs text-slate-400">
              目标游戏：{selectedGames.map(g => g.name).join('、')}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={generateBuild}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">
            🤖 重新生成
          </button>
          <button onClick={clearAll}
            className="px-4 py-2 bg-slate-100 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors">
            清空全部
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* 左侧：配件分类 + 选择列表 */}
        <div className="col-span-7 space-y-4">
          {/* 分类标签 */}
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map((cat) => {
              const selected = selectedParts[cat]
              const isActive = activeCategory === cat
              return (
                <button key={cat} onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all flex items-center gap-1.5 ${
                    isActive ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                    : selected ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                  }`}>
                  <span>{CATEGORY_ICONS[cat]}</span>
                  <span>{CATEGORY_LABELS[cat]}</span>
                  {selected && <span className="text-emerald-500">✓</span>}
                </button>
              )
            })}
          </div>

          {/* 兼容性警告 */}
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="font-medium text-red-800 mb-2">⚠️ 不兼容问题</div>
              {errors.map((e, i) => (
                <div key={i} className="text-sm text-red-700 mb-1">
                  • {e.message}
                  {e.suggestion && <span className="text-red-500 ml-2">→ {e.suggestion}</span>}
                </div>
              ))}
            </div>
          )}
          {warnings.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <div className="font-medium text-yellow-800 mb-2">💡 建议</div>
              {warnings.map((w, i) => (
                <div key={i} className="text-sm text-yellow-700 mb-1">• {w.message}</div>
              ))}
            </div>
          )}

          {/* 配件列表 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-slate-800">
                选择 {CATEGORY_ICONS[activeCategory]} {CATEGORY_LABELS[activeCategory]}
              </h3>
              <span className="text-xs text-slate-400">{currentCompatibles.length} 个可选配件</span>
            </div>

            {currentCompatibles.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                <div className="text-4xl mb-2">🔍</div>
                <div className="text-slate-500">没有找到兼容的{CATEGORY_LABELS[activeCategory]}配件</div>
                <div className="text-xs text-slate-400 mt-1">请先调整已选的其他配件</div>
              </div>
            ) : (
              <div className="grid gap-3 max-h-[500px] overflow-y-auto pr-1">
                {currentCompatibles.map((part) => {
                  const isSelected = selectedParts[activeCategory]?.id === part.id
                  const activePrice = getEffectivePrice(part, condition)
                  return (
                    <button key={part.id} onClick={() => selectPart(part)}
                      className={`text-left p-4 rounded-xl border-2 transition-all ${
                        isSelected ? 'border-indigo-500 bg-indigo-50 shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                      }`}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-slate-800 truncate">{part.model}</div>
                          <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                            <span>{part.brand}</span>
                            {part.seller && preferUsed && (
                              <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-xs flex items-center gap-1">
                                🏢 {part.seller.name} · {part.seller.rating}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right ml-3 flex-shrink-0">
                          {/* 京东价 */}
                          <div className="text-xs text-slate-400">
                            <span className="text-red-500">京东</span> ¥{part.priceNew.toLocaleString()}
                          </div>
                          {/* 闲鱼价 */}
                          <div className="text-xs text-slate-400">
                            <span className="text-amber-600">闲鱼</span> ¥{part.priceUsed.toLocaleString()}
                          </div>
                          {/* 当前有效价 */}
                          <div className="text-lg font-bold text-indigo-600 mt-0.5">
                            ¥{activePrice.toLocaleString()}
                            {preferUsed ? <span className="text-xs text-amber-600 font-normal ml-1">二手价</span>
                            : <span className="text-xs text-red-500 font-normal ml-1">京东价</span>}
                          </div>
                          {isSelected && (
                            <div className="text-xs text-emerald-600 font-medium mt-1">已选择 ✓</div>
                          )}
                        </div>
                      </div>
                      {/* 简要规格 */}
                      <div className="flex gap-3 mt-2 text-xs text-slate-500 flex-wrap">
                        {formatSpecs(part)}
                      </div>
                      {/* 购买链接 */}
                      <div className="flex gap-2 mt-2 pt-2 border-t border-slate-100">
                        <a href={part.jdUrl} target="_blank" rel="noopener noreferrer"
                          className="text-xs px-2 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
                          onClick={(e) => e.stopPropagation()}>
                          🛒 京东购买
                        </a>
                        <a href={part.xianyuUrl} target="_blank" rel="noopener noreferrer"
                          className="text-xs px-2 py-1 bg-amber-50 text-amber-700 rounded hover:bg-amber-100 transition-colors"
                          onClick={(e) => e.stopPropagation()}>
                          ♻️ 闲鱼搜索
                        </a>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* 右侧：配置摘要 + 购买清单 + 2D 可视化 */}
        <div className="col-span-5 space-y-4">
          {/* 配置摘要 */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-800 mb-4">📋 当前配置</h3>
            <div className="space-y-2">
              {CATEGORIES.map((cat) => {
                const part = selectedParts[cat]
                return (
                  <div key={cat} className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-slate-50">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg">{CATEGORY_ICONS[cat]}</span>
                      <span className="text-sm text-slate-500 flex-shrink-0">{CATEGORY_LABELS[cat]}</span>
                    </div>
                    {part ? (
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="text-right min-w-0">
                          <div className="text-sm font-medium text-slate-800 truncate">{part.model}</div>
                          <div className="text-xs text-slate-400">
                            {part.brand} · ¥{getEffectivePrice(part, condition).toLocaleString()}
                          </div>
                        </div>
                        <button onClick={() => removePart(cat)}
                          className="text-red-400 hover:text-red-600 text-sm ml-1 flex-shrink-0" title="移除">✕</button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-300">尚未选择</span>
                    )}
                  </div>
                )
              })}
            </div>

            {/* 总计 */}
            <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
              <span className="font-semibold text-slate-800">合计</span>
              <span className="text-2xl font-bold text-indigo-600">¥{totalPrice().toLocaleString()}</span>
            </div>

            {isComplete() && errors.length === 0 && (
              <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700 text-center">
                ✅ 配置完整且兼容！可以放心下单
              </div>
            )}
            {!isComplete() && (
              <div className="mt-3 text-xs text-slate-400 text-center">
                还需选择：{missingCategories().map(c => CATEGORY_LABELS[c]).join('、')}
              </div>
            )}
          </div>

          {/* 购买链接汇总 */}
          {Object.keys(selectedParts).length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-800 mb-3">🛒 购买链接汇总</h3>
              <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
                {(Object.entries(selectedParts) as [PartCategory, Part][]).map(([cat, part]) => {
                  const link = condition === Condition.USED ? part.xianyuUrl : part.jdUrl
                  const sourceName = condition === Condition.USED ? '闲鱼' : '京东'
                  const price = getEffectivePrice(part, condition)
                  return (
                    <a key={cat} href={link} target="_blank" rel="noopener noreferrer"
                      className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50 hover:bg-indigo-50 transition-colors text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <span>{CATEGORY_ICONS[cat]}</span>
                        <span className="text-slate-700 truncate">{part.brand} {part.model}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                        <span className="text-indigo-600 font-medium">¥{price.toLocaleString()}</span>
                        <span className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded">
                          {sourceName}
                        </span>
                        <span className="text-indigo-400">→</span>
                      </div>
                    </a>
                  )
                })}
              </div>
            </div>
          )}

          {/* 2D 可视化 */}
          <Viewer2D selectedParts={selectedParts} />
        </div>
      </div>
    </div>
  )
}

// 格式化配件规格摘要
function formatSpecs(part: Part): string[] {
  const specs = part.specs as any
  const lines: string[] = []
  if (specs.socket) lines.push(`插槽: ${specs.socket}`)
  if (specs.cores) lines.push(`${specs.cores}核${specs.threads}线程`)
  if (specs.tdp) lines.push(`${specs.tdp}W`)
  if (specs.chipset && !specs.cores) lines.push(specs.chipset)
  if (specs.vram) lines.push(`${specs.vram}GB`)
  if (specs.length) lines.push(`${specs.length}mm`)
  if (specs.speed && !specs.cores) lines.push(`${specs.speed}MHz`)
  if (specs.capacity && specs.cores === undefined) {
    if (specs.sticks) lines.push(`${specs.capacity * specs.sticks}GB (${specs.capacity}GB×${specs.sticks})`)
    else lines.push(`${specs.capacity}GB`)
  }
  if (specs.wattage) lines.push(`${specs.wattage}W`)
  if (specs.rating) lines.push(specs.rating)
  if (specs.style) lines.push(specs.style)
  if (specs.readSpeed) lines.push(`读${specs.readSpeed}MB/s`)
  return lines.slice(0, 5)
}

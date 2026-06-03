import { useState, useEffect } from 'react'
import { PartCategory } from '../../types/part'
import { adaptedParts } from '../../data/parts'
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../../store/build-store'

interface LivePrice { partId:string; priceNew:number; priceUsed:number; jdUrl:string; xianyuUrl:string; fetchedAt:string }
interface Cache { updatedAt:string|null; prices:Record<string,LivePrice> }

export function PriceManager() {
  const [cache, setCache] = useState<Cache>({ updatedAt: null, prices: {} })
  const [category, setCategory] = useState<PartCategory>(PartCategory.CPU)
  const [editId, setEditId] = useState<string | null>(null)
  const [editVal, setEditVal] = useState('')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetch('/api/prices').then(r => r.json()).then(setCache)
  }, [])

  const prices = cache.prices
  const parts = adaptedParts.filter(p => p.category === category)
  const updatedCount = Object.keys(prices).length
  const totalCount = adaptedParts.length

  // 统计各分类覆盖
  const catStats: Record<string, { total: number; updated: number }> = {} as any
  for (const c of Object.values(PartCategory)) {
    const ps = adaptedParts.filter(p => p.category === c)
    catStats[CATEGORY_LABELS[c]] = {
      total: ps.length,
      updated: ps.filter(p => prices[p.id]).length,
    }
  }

  const updatePrice = async (id: string, priceNew: number) => {
    const p = adaptedParts.find(x => x.id === id)
    if (!p) return
    const nc = { ...cache }
    nc.prices[id] = { partId: id, priceNew, priceUsed: Math.round(priceNew * 0.7), jdUrl: p.jdUrl, xianyuUrl: p.xianyuUrl, fetchedAt: new Date().toISOString() }
    setCache(nc)
    await fetch('/api/prices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(nc) })
  }

  const updateAllCategory = async () => {
    const nc = { ...cache }
    for (const p of parts) {
      nc.prices[p.id] = { partId: p.id, priceNew: p.priceNew, priceUsed: p.priceUsed, jdUrl: p.jdUrl, xianyuUrl: p.xianyuUrl, fetchedAt: new Date().toISOString() }
    }
    setCache(nc)
    await fetch('/api/prices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(nc) })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* 顶部数据看板 */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-2xl font-bold text-indigo-600">{totalCount}</div>
          <div className="text-sm text-slate-500">配件总数</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-2xl font-bold text-emerald-600">{updatedCount}</div>
          <div className="text-sm text-slate-500">已有价格</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-2xl font-bold text-amber-600">{totalCount - updatedCount}</div>
          <div className="text-sm text-slate-500">待更新</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-sm font-bold text-slate-600">
            {cache.updatedAt ? new Date(cache.updatedAt).toLocaleString('zh-CN', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }) : '尚未'}
          </div>
          <div className="text-sm text-slate-500">最后更新</div>
        </div>
      </div>

      {/* 分类覆盖热力图 */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
        <h3 className="font-semibold text-slate-800 mb-3">📊 分类覆盖</h3>
        <div className="grid grid-cols-4 gap-3">
          {Object.entries(catStats).map(([name, s]) => (
            <div key={name} className="flex items-center gap-3">
              <span className="text-xs text-slate-500 w-12">{name}</span>
              <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${s.updated === s.total ? 'bg-emerald-500' : s.updated > s.total/2 ? 'bg-amber-400' : 'bg-red-400'}`}
                  style={{ width: `${(s.updated / Math.max(s.total,1)) * 100}%` }}
                />
              </div>
              <span className="text-xs font-medium text-slate-600">{s.updated}/{s.total}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 分类标签 */}
      <div className="flex gap-2 mb-4 flex-wrap items-center">
        {Object.values(PartCategory).map(cat => (
          <button key={cat} onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
              category === cat ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
            }`}>
            {CATEGORY_ICONS[cat]} {CATEGORY_LABELS[cat]}
          </button>
        ))}
        <button onClick={updateAllCategory}
          className="ml-auto px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors">
          🔄 一键同步本类默认价
        </button>
      </div>

      {/* 配件价格列表 */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b text-xs font-medium text-slate-500 grid grid-cols-12 gap-2">
          <div className="col-span-4">配件型号</div>
          <div className="col-span-2">京东价</div>
          <div className="col-span-2">闲鱼价(~7折)</div>
          <div className="col-span-2">更新时间</div>
          <div className="col-span-2">操作</div>
        </div>
        <div className="max-h-[500px] overflow-y-auto divide-y divide-slate-100">
          {parts.map(part => {
            const live = prices[part.id]
            const isEditing = editId === part.id
            return (
              <div key={part.id} className="px-4 py-3 grid grid-cols-12 gap-2 items-center hover:bg-slate-50 transition-colors">
                <div className="col-span-4 min-w-0">
                  <div className="text-sm font-medium text-slate-800 truncate">{part.model}</div>
                  <div className="text-xs text-slate-400">{part.brand}</div>
                </div>
                <div className="col-span-2">
                  {isEditing ? (
                    <input type="number" value={editVal} onChange={e => setEditVal(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { updatePrice(part.id, parseFloat(editVal)); setEditId(null) } }}
                      className="w-24 px-2 py-1 border-2 border-indigo-400 rounded text-sm font-bold text-indigo-600" autoFocus />
                  ) : (
                    <span className={`text-sm font-bold ${live ? 'text-emerald-600' : 'text-slate-400'}`}>
                      ¥{(live?.priceNew ?? part.priceNew).toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="col-span-2">
                  <span className="text-sm text-amber-600 font-medium">
                    ¥{(live?.priceUsed ?? part.priceUsed).toLocaleString()}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-xs text-slate-400">
                    {live?.fetchedAt ? new Date(live.fetchedAt).toLocaleDateString('zh-CN', { month:'short', day:'numeric' }) : '-'}
                  </span>
                </div>
                <div className="col-span-2 flex gap-1.5 flex-wrap">
                  {isEditing ? (
                    <button onClick={() => { updatePrice(part.id, parseFloat(editVal)); setEditId(null) }}
                      className="px-3 py-1 bg-indigo-600 text-white text-xs rounded hover:bg-indigo-700">保存</button>
                  ) : (
                    <button onClick={() => { setEditId(part.id); setEditVal(String(live?.priceNew ?? part.priceNew)) }}
                      className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded hover:bg-slate-200">✏️</button>
                  )}
                  <a href={part.jdUrl} target="_blank" rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-red-50 text-red-600 text-xs rounded hover:bg-red-100">🛒</a>
                  <a href={part.xianyuUrl} target="_blank" rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-amber-50 text-amber-600 text-xs rounded hover:bg-amber-100">♻️</a>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

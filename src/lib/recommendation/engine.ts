import { PartCategory, Condition } from '../../types/part'
import type { Part, CpuSpecs, GpuSpecs, Game } from '../../types/part'
import { checkCompatibility, filterCompatibleParts } from '../compatibility/engine'

function getPrice(part: Part, condition: Condition): number {
  return condition === Condition.USED ? part.priceUsed : part.priceNew
}

// 预算分配：GPU 权重最大，设置弹性范围
const ALLOC: Partial<Record<PartCategory, { pct: number; minPct: number; maxPct: number }>> = {
  [PartCategory.GPU]:          { pct: 0.38, minPct: 0.28, maxPct: 0.48 },
  [PartCategory.CPU]:          { pct: 0.18, minPct: 0.12, maxPct: 0.24 },
  [PartCategory.MOTHERBOARD]:  { pct: 0.10, minPct: 0.06, maxPct: 0.14 },
  [PartCategory.RAM]:          { pct: 0.08, minPct: 0.04, maxPct: 0.12 },
  [PartCategory.STORAGE]:      { pct: 0.08, minPct: 0.04, maxPct: 0.12 },
  [PartCategory.PSU]:          { pct: 0.07, minPct: 0.04, maxPct: 0.10 },
  [PartCategory.CASE]:         { pct: 0.06, minPct: 0.03, maxPct: 0.09 },
  [PartCategory.COOLER]:       { pct: 0.05, minPct: 0.02, maxPct: 0.08 },
}

const ORDER: PartCategory[] = [PartCategory.CPU, PartCategory.GPU, PartCategory.MOTHERBOARD,
  PartCategory.RAM, PartCategory.STORAGE, PartCategory.PSU, PartCategory.CASE, PartCategory.COOLER]

export interface RecommendResult {
  parts: Partial<Record<PartCategory, Part>>
  totalPrice: number
  remainingBudget: number
  warnings: string[]
}

export function recommendBuild(
  budget: number, games: Game[], condition: Condition, allParts: Part[]
): RecommendResult {
  const warnings: string[] = []
  const selected: Partial<Record<PartCategory, Part>> = {}

  // 1. 游戏等级需求
  let minCpu = 1, minGpu = 1
  if (games.length > 0) {
    minCpu = Math.max(...games.map(g => g.recCpuTier))
    minGpu = Math.max(...games.map(g => g.recGpuTier))
  }

  // 2. 根据游戏需求调整GPU/CPU分配比例
  const gpuAlloc = ALLOC[PartCategory.GPU]!
  const cpuAlloc = ALLOC[PartCategory.CPU]!
  if (minGpu >= 5) { gpuAlloc.pct = 0.45; cpuAlloc.pct = 0.15 }
  else if (minGpu >= 4) { gpuAlloc.pct = 0.42; cpuAlloc.pct = 0.16 }

  // 3. 第一轮：初步选择
  let spent = 0
  for (const cat of ORDER) {
    const alloc = ALLOC[cat] ?? { pct: 0.08, minPct: 0.04, maxPct: 0.12 }
    let targetBudget = budget * alloc.pct

    const candidates = filterCompatibleParts(cat, allParts, selected)
    if (candidates.length === 0) { warnings.push(`没有兼容的${getName(cat)}`); continue }

    let pick: Part | null = null
    if (cat === PartCategory.CPU) {
      const ok = candidates.filter(p => (p.specs as CpuSpecs).tier >= minCpu)
      pick = pickBest(ok.length > 0 ? ok : candidates, targetBudget, condition)
      if (ok.length === 0) warnings.push(`CPU不满足游戏需求(≥Tier${minCpu})，已降级`)
    } else if (cat === PartCategory.GPU) {
      const ok = candidates.filter(p => (p.specs as GpuSpecs).tier >= minGpu)
      pick = pickBest(ok.length > 0 ? ok : candidates, targetBudget, condition)
      if (ok.length === 0) warnings.push(`显卡不满足游戏需求(≥Tier${minGpu})，已降级`)
    } else {
      pick = pickBest(candidates, targetBudget, condition)
    }

    if (pick) { selected[cat] = pick; spent += getPrice(pick, condition) }
  }

  // 4. 剩余预算利用：如果剩余 > 5%，尝试升级
  let remaining = budget - spent
  if (remaining > budget * 0.05 && remaining > 100) {
    // 按优先级尝试升级：GPU → CPU → 内存 → 固态
    const upgradeOrder = [PartCategory.GPU, PartCategory.CPU, PartCategory.RAM, PartCategory.STORAGE]
    for (const cat of upgradeOrder) {
      const current = selected[cat]
      if (!current) continue
      const currentPrice = getPrice(current, condition)
      const currentTier = (current.specs as any).tier ?? 0

      // 找更高一级、价格在剩余预算内的
      const upgrades = allParts
        .filter(p => p.category === cat && (p.specs as any).tier > currentTier && getPrice(p, condition) <= currentPrice + remaining)
        .sort((a, b) => getPrice(b, condition) - getPrice(a, condition)) // 价格从高到低

      for (const up of upgrades) {
        const test = { ...selected, [cat]: up }
        if (checkCompatibility(test).isCompatible) {
          const diff = getPrice(up, condition) - currentPrice
          if (diff <= remaining && diff > 0) {
            selected[cat] = up
            spent += diff
            remaining -= diff
            break
          }
        }
      }
    }
  }

  // 5. 如果剩余还很多但没得升级了，说明配置已经很好了
  const total = Object.values(selected).reduce((s, p) => s + (p ? getPrice(p, condition) : 0), 0)

  return { parts: selected, totalPrice: total, remainingBudget: budget - total, warnings }
}

// 选预算内最好的：优先选价格接近预算上限的（紧贴预算）
function pickBest(candidates: Part[], maxBudget: number, condition: Condition): Part | null {
  // 优先选价格在预算70%-100%之间的，层级最高的
  const ideal = candidates.filter(p => {
    const price = getPrice(p, condition)
    return price >= maxBudget * 0.7 && price <= maxBudget * 1.05
  })

  const pool = ideal.length > 0 ? ideal : candidates

  const sorted = [...pool].sort((a, b) => {
    const ta = (a.specs as any).tier ?? 0, tb = (b.specs as any).tier ?? 0
    if (tb !== ta) return tb - ta
    // 同层级选价格最接近预算的
    return Math.abs(getPrice(b, condition) - maxBudget) - Math.abs(getPrice(a, condition) - maxBudget)
  })

  // 如果最便宜的也超出预算5%以上，选最便宜的
  const best = sorted[0]
  if (best && getPrice(best, condition) > maxBudget * 1.1 && pool === candidates) {
    return [...candidates].sort((a, b) => getPrice(a, condition) - getPrice(b, condition))[0] ?? null
  }

  return best ?? null
}

function getName(c: PartCategory): string {
  const m: Record<PartCategory,string> = {
    [PartCategory.CPU]:'CPU',[PartCategory.GPU]:'显卡',[PartCategory.MOTHERBOARD]:'主板',
    [PartCategory.RAM]:'内存',[PartCategory.STORAGE]:'硬盘',[PartCategory.PSU]:'电源',
    [PartCategory.CASE]:'机箱',[PartCategory.COOLER]:'散热器',
  }
  return m[c]
}

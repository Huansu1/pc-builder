import { create } from 'zustand'
import { PartCategory, Condition } from '../types/part'
import type { Part, Game } from '../types/part'
import { adaptedParts } from '../data/parts'
import { games } from '../data/games'
import { checkCompatibility, filterCompatibleParts } from '../lib/compatibility/engine'
import { recommendBuild } from '../lib/recommendation/engine'
import livePricesRaw from '../data/prices-live.json'

// ---- 实时价格缓存 ----
interface LivePrice {
  partId: string
  priceNew: number
  priceUsed: number
  jdUrl: string
  xianyuUrl: string
  fetchedAt: string
}
interface PricesCache { updatedAt: string | null; prices: Record<string, LivePrice> }
const liveCache = livePricesRaw as PricesCache

/** 价格最后更新时间 (null = 使用静态数据) */
export function getPriceUpdatedAt(): string | null {
  return liveCache.updatedAt ?? null
}

/** 用实时价格覆盖配件（非破坏性，返回新对象） */
function applyLivePrice(part: Part): Part {
  const live = liveCache.prices[part.id]
  if (!live) return part
  return {
    ...part,
    priceNew: live.priceNew,
    priceUsed: live.priceUsed,
    jdUrl: live.jdUrl || part.jdUrl,
    xianyuUrl: live.xianyuUrl || part.xianyuUrl,
  }
}

/** 所有配件（已应用实时价格） */
function getPartsWithLivePrices(): Part[] {
  if (!liveCache.updatedAt) return adaptedParts
  return adaptedParts.map(applyLivePrice)
}

export const CATEGORY_LABELS: Record<PartCategory, string> = {
  [PartCategory.CPU]: 'CPU',
  [PartCategory.GPU]: '显卡',
  [PartCategory.MOTHERBOARD]: '主板',
  [PartCategory.RAM]: '内存',
  [PartCategory.STORAGE]: '硬盘',
  [PartCategory.PSU]: '电源',
  [PartCategory.CASE]: '机箱',
  [PartCategory.COOLER]: '散热器',
}

export const CATEGORY_ICONS: Record<PartCategory, string> = {
  [PartCategory.CPU]: '🧠',
  [PartCategory.GPU]: '🎮',
  [PartCategory.MOTHERBOARD]: '📟',
  [PartCategory.RAM]: '💾',
  [PartCategory.STORAGE]: '💿',
  [PartCategory.PSU]: '🔌',
  [PartCategory.CASE]: '🖥️',
  [PartCategory.COOLER]: '❄️',
}

/** 获取配件有效价格（根据新旧偏好） */
export function getEffectivePrice(part: Part, condition: Condition): number {
  return condition === Condition.USED ? part.priceUsed : part.priceNew
}

interface BuildState {
  budget: number
  condition: Condition
  selectedGames: Game[]
  selectedParts: Partial<Record<PartCategory, Part>>
  activeCategory: PartCategory
  showUsedPrices: boolean  // 是否显示二手价格

  setBudget: (budget: number) => void
  setCondition: (condition: Condition) => void
  toggleGame: (game: Game) => void
  setActiveCategory: (category: PartCategory) => void
  selectPart: (part: Part) => void
  removePart: (category: PartCategory) => void
  generateBuild: () => void
  clearAll: () => void
  togglePriceView: () => void

  totalPrice: () => number
  remainingBudget: () => number
  compatibleParts: (category: PartCategory) => Part[]
  compatibilityIssues: () => import('../types/part').CompatibilityResult
  isComplete: () => boolean
  missingCategories: () => PartCategory[]
}

export const useBuildStore = create<BuildState>((set, get) => ({
  budget: 6000,
  condition: Condition.NEW,
  selectedGames: [],
  selectedParts: {},
  activeCategory: PartCategory.CPU,
  showUsedPrices: false,

  setBudget: (budget) => set({ budget }),
  setCondition: (condition) => set({ condition }),
  toggleGame: (game) => set((state) => {
    const exists = state.selectedGames.find(g => g.id === game.id)
    return {
      selectedGames: exists
        ? state.selectedGames.filter(g => g.id !== game.id)
        : [...state.selectedGames, game]
    }
  }),
  setActiveCategory: (category) => set({ activeCategory: category }),
  selectPart: (part) => set((state) => ({
    selectedParts: { ...state.selectedParts, [part.category]: part }
  })),
  removePart: (category) => set((state) => {
    const newParts = { ...state.selectedParts }
    delete newParts[category]
    return { selectedParts: newParts }
  }),
  generateBuild: () => {
    const state = get()
    const result = recommendBuild(state.budget, state.selectedGames, state.condition, getPartsWithLivePrices())
    set({ selectedParts: result.parts })
  },
  clearAll: () => set({ selectedParts: {}, selectedGames: [] }),
  togglePriceView: () => set((s) => ({ showUsedPrices: !s.showUsedPrices })),

  totalPrice: () => {
    const state = get()
    return Object.values(state.selectedParts).reduce(
      (sum, p) => sum + (p ? getEffectivePrice(p, state.condition) : 0), 0
    )
  },
  remainingBudget: () => {
    return get().budget - get().totalPrice()
  },
  compatibleParts: (category) => {
    const state = get()
    return filterCompatibleParts(category, getPartsWithLivePrices(), state.selectedParts)
  },
  compatibilityIssues: () => {
    return checkCompatibility(get().selectedParts)
  },
  isComplete: () => {
    const parts = get().selectedParts
    return Object.values(PartCategory).every(cat => parts[cat] !== undefined)
  },
  missingCategories: () => {
    const parts = get().selectedParts
    return Object.values(PartCategory).filter(cat => parts[cat] === undefined)
  },
}))

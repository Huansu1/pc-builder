// ============================================================
// PC 配件类型定义
// ============================================================

export enum PartCategory {
  CPU = 'CPU',
  GPU = 'GPU',
  MOTHERBOARD = 'MOTHERBOARD',
  RAM = 'RAM',
  STORAGE = 'STORAGE',
  PSU = 'PSU',
  CASE = 'CASE',
  COOLER = 'COOLER',
}

export enum SocketType {
  LGA1700 = 'LGA1700',
  LGA1851 = 'LGA1851',
  LGA1200 = 'LGA1200',
  AM4 = 'AM4',
  AM5 = 'AM5',
}

export enum MemoryType {
  DDR4 = 'DDR4',
  DDR5 = 'DDR5',
}

export enum FormFactor {
  ATX = 'ATX',
  MicroATX = 'MicroATX',
  MiniITX = 'MiniITX',
  EATX = 'EATX',
}

export enum CoolerType {
  AIR = 'AIR',
  AIO_120 = 'AIO_120',
  AIO_240 = 'AIO_240',
  AIO_360 = 'AIO_360',
}

export enum Condition {
  NEW = 'NEW',
  USED = 'USED',
}

export enum PriceSource {
  JD = '京东',
  XIANYU = '闲鱼',
}

export interface SellerInfo {
  name: string
  isEnterprise: boolean    // 企业资质认证
  rating: '优秀' | '良好' | '一般'
  link: string
}

// ---- 基础配件 ----
export interface Part {
  id: string
  category: PartCategory
  brand: string
  model: string
  imageUrl?: string
  condition: Condition
  // 全新价格（京东自营/旗舰店）
  priceNew: number
  jdUrl: string            // 京东购买链接
  // 二手价格（闲鱼企业卖家）
  priceUsed: number
  xianyuUrl: string        // 闲鱼搜索链接
  seller?: SellerInfo      // 闲鱼卖家信息（仅二手有）
  // 规格
  specs: PartSpecs
}

export type PartSpecs = CpuSpecs | GpuSpecs | MotherboardSpecs | RamSpecs | StorageSpecs | PsuSpecs | CaseSpecs | CoolerSpecs

// ---- 各类配件规格 ----
export interface CpuSpecs {
  socket: SocketType
  cores: number
  threads: number
  baseClock: number      // GHz
  boostClock: number
  tdp: number            // W
  memoryType: MemoryType
  integratedGpu: boolean
  tier: number           // 1-6 性能层级
}

export interface GpuSpecs {
  chipset: string
  vram: number           // GB
  length: number         // mm
  tdp: number            // W
  pcieVersion: string
  powerConnectors: string // "1x8pin", "2x8pin", "12VHPWR"
  tier: number           // 1-6 性能层级
}

export interface MotherboardSpecs {
  socket: SocketType
  chipset: string
  formFactor: FormFactor
  memoryType: MemoryType
  memorySlots: number
  maxMemory: number      // GB
  m2Slots: number
  sataPorts: number
  wifiIncluded: boolean
}

export interface RamSpecs {
  memoryType: MemoryType
  speed: number          // MHz
  capacity: number       // GB (单条)
  sticks: number         // 条数 (1 or 2)
  latency: string        // "CL16", "CL30"
}

export interface StorageSpecs {
  interface: string      // "NVMe PCIe 4.0", "SATA III"
  formFactor: string     // "M.2 2280", "2.5inch"
  capacity: number       // GB
  readSpeed: number      // MB/s
  writeSpeed: number     // MB/s
}

export interface PsuSpecs {
  wattage: number        // W
  rating: string         // "80+ Gold", "80+ Bronze"
  modularity: string     // "全模组", "半模组", "非模组"
  pcieConnectors: number // 6+2pin 数量
  twelveVhpwr: boolean   // 12VHPWR 原生支持
}

export interface CaseSpecs {
  supportedFormFactors: FormFactor[]
  maxGpuLength: number       // mm
  maxCpuCoolerHeight: number // mm
  includedFans: number
  style: string              // "海景房", "静音", "散热", "ITX", "RGB"
}

export interface CoolerSpecs {
  coolerType: CoolerType
  height: number             // mm
  radiatorSize?: string      // "240mm", "360mm" (水冷)
  tdpRating: number          // W
  supportedSockets: SocketType[]
}

// ---- 游戏 ----
export interface Game {
  id: string
  name: string
  nameEn?: string
  category: string
  minCpuTier: number
  minGpuTier: number
  recCpuTier: number
  recGpuTier: number
}

// ---- 配置单 ----
export interface BuildPart {
  partId: string
  category: PartCategory
  brand: string
  model: string
  price: number
  jdUrl?: string
  xianyuUrl?: string
}

export interface Build {
  id: string
  name: string
  budget: number
  condition: Condition
  games: string[]
  parts: Partial<Record<PartCategory, BuildPart>>
  totalPrice: number
}

// ---- 兼容性 ----
export enum IssueSeverity {
  ERROR = 'ERROR',
  WARNING = 'WARNING',
}

export interface CompatibilityIssue {
  severity: IssueSeverity
  message: string
  suggestion?: string
}

export interface CompatibilityResult {
  isCompatible: boolean
  issues: CompatibilityIssue[]
}

// ---- 推荐输入/输出 ----
export interface RecommendInput {
  budget: number
  games: string[]
  condition: Condition
}

export interface RecommendResult {
  parts: Partial<Record<PartCategory, BuildPart>>
  totalPrice: number
  remainingBudget: number
  warnings: string[]
}

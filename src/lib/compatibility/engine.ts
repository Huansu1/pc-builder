import { PartCategory, IssueSeverity, SocketType, MemoryType, FormFactor } from '../../types/part'
import type {
  Part, CompatibilityResult, CompatibilityIssue,
  CpuSpecs, GpuSpecs, MotherboardSpecs, RamSpecs, StorageSpecs, PsuSpecs, CaseSpecs, CoolerSpecs,
} from '../../types/part'

// ============================================================
// 兼容性检查引擎
// ============================================================

function issue(severity: IssueSeverity, message: string, suggestion?: string): CompatibilityIssue {
  return { severity, message, suggestion }
}

export function checkCompatibility(selectedParts: Partial<Record<PartCategory, Part | null>>): CompatibilityResult {
  const issues: CompatibilityIssue[] = []

  const cpu = selectedParts[PartCategory.CPU]
  const gpu = selectedParts[PartCategory.GPU]
  const mb = selectedParts[PartCategory.MOTHERBOARD]
  const ram = selectedParts[PartCategory.RAM]
  const storage = selectedParts[PartCategory.STORAGE]
  const psu = selectedParts[PartCategory.PSU]
  const pcCase = selectedParts[PartCategory.CASE]
  const cooler = selectedParts[PartCategory.COOLER]

  // ---- CPU ↔ 主板 ----
  if (cpu && mb) {
    const cs = cpu.specs as CpuSpecs
    const ms = mb.specs as MotherboardSpecs
    if (cs.socket !== ms.socket) {
      issues.push(issue(IssueSeverity.ERROR,
        `CPU插槽 ${cs.socket} 与主板插槽 ${ms.socket} 不匹配`,
        `请选择 ${cs.socket} 接口的主板`
      ))
    }
    if (cs.memoryType !== ms.memoryType) {
      issues.push(issue(IssueSeverity.ERROR,
        `CPU仅支持 ${cs.memoryType} 内存，但主板使用 ${ms.memoryType}`,
        `请选择支持 ${cs.memoryType} 的主板`
      ))
    }
  }

  // ---- CPU ↔ 散热器 ----
  if (cpu && cooler) {
    const cs = cpu.specs as CpuSpecs
    const cls = cooler.specs as CoolerSpecs
    if (!cls.supportedSockets.includes(cs.socket)) {
      issues.push(issue(IssueSeverity.ERROR,
        `散热器不支持 ${cs.socket} 插槽`,
        `请选择支持 ${cs.socket} 的散热器`
      ))
    }
    if (cls.tdpRating < cs.tdp) {
      issues.push(issue(IssueSeverity.WARNING,
        `散热器TDP散热能力(${cls.tdpRating}W)低于CPU功耗(${cs.tdp}W)，可能导致高温降频`,
        `建议选择TDP≥${cs.tdp}W的散热器`
      ))
    }
  }

  // ---- CPU ↔ 内存类型 ----
  if (cpu && ram) {
    const cs = cpu.specs as CpuSpecs
    const rs = ram.specs as RamSpecs
    if (cs.memoryType !== rs.memoryType) {
      issues.push(issue(IssueSeverity.ERROR,
        `CPU仅支持 ${cs.memoryType}，但选择了 ${rs.memoryType} 内存`,
        `请更换为 ${cs.memoryType} 内存`
      ))
    }
  }

  // ---- 内存 ↔ 主板 ----
  if (ram && mb) {
    const rs = ram.specs as RamSpecs
    const ms = mb.specs as MotherboardSpecs
    if (rs.memoryType !== ms.memoryType) {
      issues.push(issue(IssueSeverity.ERROR,
        `${rs.memoryType} 内存无法插入 ${ms.memoryType} 主板`,
        `请选择 ${ms.memoryType} 内存`
      ))
    }
    if (rs.sticks > ms.memorySlots) {
      issues.push(issue(IssueSeverity.ERROR,
        `内存条数(${rs.sticks})超过主板插槽数(${ms.memorySlots})`,
        `该主板最多支持 ${ms.memorySlots} 条内存`
      ))
    }
    const totalRam = rs.capacity * rs.sticks
    if (totalRam > ms.maxMemory) {
      issues.push(issue(IssueSeverity.WARNING,
        `内存总量(${totalRam}GB)超过主板支持上限(${ms.maxMemory}GB)`
      ))
    }
  }

  // ---- GPU ↔ 主板 (PCIe) ----
  if (gpu && mb) {
    const gs = gpu.specs as GpuSpecs
    // PCIe is backward compatible – just a warning for old slots
    if (gs.pcieVersion === '5.0') {
      issues.push(issue(IssueSeverity.WARNING,
        `GPU使用PCIe ${gs.pcieVersion}，确认主板支持该版本以获得最佳性能`
      ))
    }
  }

  // ---- GPU ↔ 机箱 ----
  if (gpu && pcCase) {
    const gs = gpu.specs as GpuSpecs
    const cs = pcCase.specs as CaseSpecs
    if (gs.length > cs.maxGpuLength) {
      issues.push(issue(IssueSeverity.ERROR,
        `显卡长度(${gs.length}mm)超过机箱支持上限(${cs.maxGpuLength}mm)`,
        `请选择长度≤${cs.maxGpuLength}mm的显卡，或更换更大的机箱`
      ))
    }
  }

  // ---- GPU ↔ 电源 ----
  if (gpu && psu) {
    const gs = gpu.specs as GpuSpecs
    const ps = psu.specs as PsuSpecs
    const connectorCount = gs.powerConnectors.includes('12VHPWR') ? 1 :
      parseInt(gs.powerConnectors.match(/(\d+)x/)?.at(1) ?? '0')
    if (connectorCount > ps.pcieConnectors) {
      issues.push(issue(IssueSeverity.ERROR,
        `显卡需要 ${connectorCount} 个PCIe供电接口，电源仅有 ${ps.pcieConnectors} 个`,
        `请更换供电接口更多的电源`
      ))
    }
  }

  // ---- 主板 ↔ 机箱 ----
  if (mb && pcCase) {
    const ms = mb.specs as MotherboardSpecs
    const cs = pcCase.specs as CaseSpecs
    if (!cs.supportedFormFactors.includes(ms.formFactor)) {
      issues.push(issue(IssueSeverity.ERROR,
        `${ms.formFactor} 主板无法装入该机箱（仅支持 ${cs.supportedFormFactors.join(', ')}）`,
        `请选择 ${ms.formFactor} 兼容的机箱`
      ))
    }
  }

  // ---- 散热器 ↔ 机箱 ----
  if (cooler && pcCase) {
    const cls = cooler.specs as CoolerSpecs
    const cs = pcCase.specs as CaseSpecs
    if (cls.height > cs.maxCpuCoolerHeight) {
      issues.push(issue(IssueSeverity.ERROR,
        `散热器高度(${cls.height}mm)超过机箱支持上限(${cs.maxCpuCoolerHeight}mm)`,
        `请选择高度≤${cs.maxCpuCoolerHeight}mm的散热器，或更换更大的机箱`
      ))
    }
  }

  // ---- 电源总功耗检查 ----
  if (cpu || gpu || mb) {
    let totalWattage = 0
    if (cpu) totalWattage += (cpu.specs as CpuSpecs).tdp
    if (gpu) totalWattage += (gpu.specs as GpuSpecs).tdp
    totalWattage += 60  // 主板
    if (ram) totalWattage += (ram.specs as RamSpecs).sticks * 4
    if (storage) totalWattage += 8
    totalWattage += 32 // 风扇 + USB
    const recommended = Math.ceil(totalWattage * 1.5 / 50) * 50

    if (psu) {
      const ps = psu.specs as PsuSpecs
      if (ps.wattage < totalWattage) {
        issues.push(issue(IssueSeverity.ERROR,
          `电源功率不足：系统满载约需${totalWattage}W，电源仅${ps.wattage}W`,
          `建议更换≥${recommended}W的电源`
        ))
      } else if (ps.wattage < recommended * 0.7) {
        issues.push(issue(IssueSeverity.WARNING,
          `电源余量较小（${ps.wattage}W），推荐${recommended}W以获得更好的稳定性和升级空间`
        ))
      }
    }
  }

  // ---- 主板 M.2 槽位检查 ----
  if (storage && mb) {
    const ss = storage.specs as StorageSpecs
    const ms = mb.specs as MotherboardSpecs
    if (ss.formFactor.startsWith('M.2')) {
      // Count M.2 drives selected
      if (ms.m2Slots < 1) {
        issues.push(issue(IssueSeverity.ERROR,
          `M.2固态硬盘需要主板的M.2插槽，但该主板没有M.2接口`,
          `请选择SATA接口的硬盘或更换带M.2接口的主板`
        ))
      }
    }
  }

  const errors = issues.filter(i => i.severity === IssueSeverity.ERROR)
  return {
    isCompatible: errors.length === 0,
    issues,
  }
}

// ============================================================
// 过滤兼容配件：根据已选配件，筛选某个分类下可用的配件列表
// ============================================================
export function filterCompatibleParts(
  category: PartCategory,
  allParts: Part[],
  selectedParts: Partial<Record<PartCategory, Part | null>>
): Part[] {
  const candidates = allParts.filter(p => p.category === category)

  return candidates.filter(candidate => {
    const testParts = { ...selectedParts, [category]: candidate }
    const result = checkCompatibility(testParts)
    // 只过滤掉 ERROR 级别的，WARNING 可以展示但允许选择
    const errors = result.issues.filter(i => i.severity === IssueSeverity.ERROR)
    // 只关心涉及当前 candidate 分类的 ERROR
    const relevantErrors = errors.filter(i =>
      i.message.includes(getCategoryLabel(category))
    )
    return relevantErrors.length === 0
  })
}

function getCategoryLabel(category: PartCategory): string {
  const labels: Record<PartCategory, string> = {
    [PartCategory.CPU]: 'CPU',
    [PartCategory.GPU]: '显卡',
    [PartCategory.MOTHERBOARD]: '主板',
    [PartCategory.RAM]: '内存',
    [PartCategory.STORAGE]: '硬盘',
    [PartCategory.PSU]: '电源',
    [PartCategory.CASE]: '机箱',
    [PartCategory.COOLER]: '散热器',
  }
  return labels[category]
}

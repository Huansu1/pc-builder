import { PartCategory } from '../../types/part'
import type { Part, CpuSpecs, GpuSpecs } from '../../types/part'
import { CATEGORY_LABELS } from '../../store/build-store'

interface Props {
  selectedParts: Partial<Record<PartCategory, Part>>
}

const CATEGORY_COLORS: Record<PartCategory, string> = {
  [PartCategory.CPU]: '#6366f1',
  [PartCategory.GPU]: '#f59e0b',
  [PartCategory.MOTHERBOARD]: '#10b981',
  [PartCategory.RAM]: '#3b82f6',
  [PartCategory.STORAGE]: '#8b5cf6',
  [PartCategory.PSU]: '#ef4444',
  [PartCategory.CASE]: '#6b7280',
  [PartCategory.COOLER]: '#06b6d4',
}

// 配件在机箱内的相对位置（ATX 标准布局参考）
const SLOT_LAYOUT: { category: PartCategory; top: string; left: string; width: string; height: string; label: string }[] = [
  { category: PartCategory.CPU, top: '28%', left: '40%', width: '18%', height: '8%', label: 'CPU' },
  { category: PartCategory.GPU, top: '42%', left: '30%', width: '42%', height: '12%', label: '显卡' },
  { category: PartCategory.MOTHERBOARD, top: '20%', left: '10%', width: '70%', height: '50%', label: '主板' },
  { category: PartCategory.RAM, top: '22%', left: '55%', width: '12%', height: '12%', label: '内存' },
  { category: PartCategory.STORAGE, top: '26%', left: '58%', width: '10%', height: '4%', label: '硬盘' },
  { category: PartCategory.PSU, top: '70%', left: '10%', width: '25%', height: '15%', label: '电源' },
  { category: PartCategory.CASE, top: '5%', left: '5%', width: '90%', height: '90%', label: '机箱' },
  { category: PartCategory.COOLER, top: '22%', left: '38%', width: '22%', height: '16%', label: '散热' },
]

export function Viewer2D({ selectedParts }: Props) {
  const selectedCount = Object.keys(selectedParts).length

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h3 className="font-semibold text-slate-800 mb-4">🖥️ 装机预览</h3>

      <div className="relative bg-slate-100 rounded-lg border-2 border-slate-300 mx-auto"
        style={{ width: '100%', aspectRatio: '4/3', maxHeight: '400px' }}
      >
        {/* 机箱框架 */}
        <div className="absolute inset-2 border-2 border-dashed border-slate-400 rounded-lg" />

        {/* 机箱标签 */}
        <div className="absolute top-1 left-3 text-xs text-slate-400 font-medium">
          机箱内部布局
        </div>

        {/* 各配件区域 */}
        {SLOT_LAYOUT.map((slot) => {
          const part = selectedParts[slot.category]
          const isSelected = !!part

          return (
            <div
              key={slot.category}
              className={`absolute rounded-lg border-2 flex flex-col items-center justify-center text-center transition-all duration-300 ${
                isSelected
                  ? 'opacity-100 shadow-lg'
                  : 'opacity-30 border-slate-300 bg-slate-200'
              }`}
              style={{
                top: slot.top,
                left: slot.left,
                width: slot.width,
                height: slot.height,
                backgroundColor: isSelected
                  ? `${CATEGORY_COLORS[slot.category]}20`
                  : undefined,
                borderColor: isSelected
                  ? CATEGORY_COLORS[slot.category]
                  : undefined,
              }}
              title={part ? `${part.brand} ${part.model}` : slot.label}
            >
              {isSelected ? (
                <>
                  <span className="text-xs font-semibold truncate px-1 w-full"
                    style={{ color: CATEGORY_COLORS[slot.category] }}
                  >
                    {getShortName(part)}
                  </span>
                </>
              ) : (
                <span className="text-xs text-slate-400">{slot.label}</span>
              )}
            </div>
          )
        })}

        {/* 空状态指示 */}
        {selectedCount === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-slate-400">
              <div className="text-3xl mb-2">📦</div>
              <div className="text-sm">选择配件后<br/>在此预览组装效果</div>
            </div>
          </div>
        )}
      </div>

      {/* 图例 */}
      <div className="flex flex-wrap gap-3 mt-4">
        {Object.values(PartCategory).map((cat) => (
          <div key={cat} className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: CATEGORY_COLORS[cat] }}
            />
            <span className="text-xs text-slate-500">{CATEGORY_LABELS[cat]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function getShortName(part: Part): string {
  const specs = part.specs as any
  switch (part.category) {
    case PartCategory.CPU:
      return part.model.replace('酷睿 ', '').replace('Ryzen ', '')
    case PartCategory.GPU: {
      const gs = specs as GpuSpecs
      return `${gs.chipset}`
    }
    case PartCategory.MOTHERBOARD:
      return specs.chipset || part.model.slice(0, 8)
    case PartCategory.RAM:
      return `${specs.capacity * specs.sticks}GB`
    case PartCategory.STORAGE:
      return `${specs.capacity >= 1024 ? specs.capacity / 1024 + 'TB' : specs.capacity + 'GB'}`
    case PartCategory.PSU:
      return `${specs.wattage}W`
    case PartCategory.CASE:
      return part.model.slice(0, 6)
    case PartCategory.COOLER:
      return part.model.slice(0, 6)
    default:
      return part.model.slice(0, 8)
  }
}

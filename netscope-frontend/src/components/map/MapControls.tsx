import { Map as MapIcon, Globe, Crosshair } from 'lucide-react'
import { MAP_ACCENT, type Projection } from './mapStyle'

interface MapControlsProps {
  projection: Projection
  onProjection: (p: Projection) => void
  onReset: () => void
}

export function MapControls({ projection, onProjection, onReset }: MapControlsProps) {
  const seg = (active: boolean) =>
    [
      'flex items-center gap-1.5 px-2.5 py-1 text-[12px] rounded-md transition-colors',
      active ? 'text-white shadow-sm' : 'text-ink-soft hover:bg-subtle',
    ].join(' ')
  const segStyle = (active: boolean) => (active ? { backgroundColor: MAP_ACCENT } : undefined)

  return (
    <div className="absolute right-3 top-3 z-10 flex flex-col items-end gap-2">
      <div className="flex items-center gap-1 rounded-lg border border-line bg-surface/95 p-1 shadow-sm backdrop-blur-sm">
        <button
          type="button"
          className={seg(projection === 'mercator')}
          style={segStyle(projection === 'mercator')}
          onClick={() => onProjection('mercator')}
        >
          <MapIcon size={13} strokeWidth={1.8} /> 平面
        </button>
        <button
          type="button"
          className={seg(projection === 'globe')}
          style={segStyle(projection === 'globe')}
          onClick={() => onProjection('globe')}
        >
          <Globe size={13} strokeWidth={1.8} /> 地球
        </button>
        <div className="mx-0.5 h-4 w-px bg-line" />
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] text-ink-soft transition-colors hover:bg-subtle"
          onClick={onReset}
          title="重置视图"
        >
          <Crosshair size={13} strokeWidth={1.8} /> 重置
        </button>
      </div>

      <div className="flex flex-col gap-1.5 rounded-lg border border-line bg-surface/95 px-3 py-2 text-[11px] shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full border-2 bg-white" style={{ borderColor: MAP_ACCENT }} />
          <span className="text-ink-soft">本机</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full border border-white" style={{ backgroundColor: MAP_ACCENT }} />
          <span className="text-ink-soft">远端 IP</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: MAP_ACCENT }} />
          <span className="text-ink-soft">流量（粗细 ∝ 字节）</span>
        </div>
      </div>
    </div>
  )
}

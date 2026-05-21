import { useStatsStore } from '../../store/statsStore'
import { usePacketStore } from '../../store/packetStore'
import { formatBps } from '../../lib/utils'

export function StatusBar() {
  const packetCount = useStatsStore((s) => s.packetCount)
  const timeline = useStatsStore((s) => s.timeline)
  const displayCount = usePacketStore((s) => s.packets.length)
  const autoScroll = usePacketStore((s) => s.autoScroll)
  const toggleAutoScroll = usePacketStore((s) => s.toggleAutoScroll)
  const lastPoint = timeline[timeline.length - 1]

  return (
    <div className="flex items-center gap-5 px-4 border-t border-line bg-surface text-[11px] text-muted h-7 shrink-0">
      <span>
        已捕获 <span className="text-ink font-mono">{packetCount.toLocaleString()}</span> 包
      </span>
      <span>
        显示 <span className="text-ink font-mono">{displayCount.toLocaleString()}</span>
      </span>
      {lastPoint && (
        <span>
          速率 <span className="text-accent font-mono">{formatBps(lastPoint.bps)}</span>
          {' / '}
          <span className="text-ink-soft font-mono">{lastPoint.pps} pps</span>
        </span>
      )}
      <button
        onClick={toggleAutoScroll}
        className={`ml-auto text-[10px] px-2 py-0.5 rounded-md border transition-colors ${
          autoScroll ? 'border-accent/40 text-accent bg-accent-soft' : 'border-line text-muted hover:bg-subtle'
        }`}
      >
        自动滚动 {autoScroll ? 'ON' : 'OFF'}
      </button>
    </div>
  )
}

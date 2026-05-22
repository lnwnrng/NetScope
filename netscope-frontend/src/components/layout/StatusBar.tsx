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
    <div className="flex items-center gap-6 px-5 border-t border-line bg-surface text-[12px] text-muted h-9 shrink-0">
      <span>
        已捕获 <span className="text-ink font-mono font-medium">{packetCount.toLocaleString()}</span> 包
      </span>
      <span>
        显示 <span className="text-ink font-mono font-medium">{displayCount.toLocaleString()}</span>
      </span>
      {lastPoint && (
        <span className="flex items-center gap-1.5">
          速率
          <span className="font-mono font-medium" style={{ color: '#3B82F6' }}>{formatBps(lastPoint.bps)}</span>
          <span className="text-line-strong">/</span>
          <span className="font-mono font-medium" style={{ color: '#F59E0B' }}>{lastPoint.pps} pps</span>
        </span>
      )}
      <button
        onClick={toggleAutoScroll}
        className={`ml-auto text-[11px] px-2.5 py-1 rounded-md border transition-colors ${
          autoScroll ? 'border-accent/40 text-accent bg-accent-soft' : 'border-line text-muted hover:bg-subtle'
        }`}
      >
        自动滚动 {autoScroll ? 'ON' : 'OFF'}
      </button>
    </div>
  )
}

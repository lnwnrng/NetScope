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
    <div className="flex items-center gap-4 px-4 py-1 border-t border-[#1F2937] bg-[#0A0E17] text-[11px] text-gray-600 h-7 shrink-0">
      <span>
        已捕获 <span className="text-gray-400">{packetCount.toLocaleString()}</span> 包
      </span>
      <span>
        显示 <span className="text-gray-400">{displayCount.toLocaleString()}</span>
      </span>
      {lastPoint && (
        <span>
          速率 <span className="text-blue-400">{formatBps(lastPoint.bps)}</span>
          {' / '}
          <span className="text-purple-400">{lastPoint.pps} pps</span>
        </span>
      )}
      <button
        onClick={toggleAutoScroll}
        className={`ml-auto text-[10px] px-2 py-0.5 rounded border transition-colors ${
          autoScroll ? 'border-blue-800 text-blue-400' : 'border-[#1F2937] text-gray-600'
        }`}
      >
        自动滚动 {autoScroll ? 'ON' : 'OFF'}
      </button>
    </div>
  )
}

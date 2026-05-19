import { ProtocolPie } from './ProtocolPie'
import { TrafficTimeline } from './TrafficTimeline'
import { TopIPBar } from './TopIPBar'

export function ChartsView() {
  return (
    <div className="flex-1 flex flex-col gap-2 p-2 overflow-hidden">
      <div className="flex gap-2" style={{ height: '45%' }}>
        <div className="bg-[#111827] rounded border border-[#1F2937] p-2 flex flex-col" style={{ width: '35%' }}>
          <div className="text-xs text-gray-400 mb-1 shrink-0">协议分布</div>
          <div className="flex-1 min-h-0">
            <ProtocolPie />
          </div>
        </div>
        <div className="bg-[#111827] rounded border border-[#1F2937] p-2 flex flex-col flex-1">
          <div className="text-xs text-gray-400 mb-1 shrink-0">流量趋势（60秒）</div>
          <div className="flex-1 min-h-0">
            <TrafficTimeline />
          </div>
        </div>
      </div>
      <div className="bg-[#111827] rounded border border-[#1F2937] p-2 flex flex-col flex-1">
        <div className="flex items-center gap-3 mb-1 shrink-0">
          <span className="text-xs text-gray-400">Top 10 IP 流量</span>
          <span className="flex items-center gap-1 text-[10px] text-gray-400">
            <span className="inline-block w-3 h-2 rounded-sm bg-[#3B82F6]" />
            发送
          </span>
          <span className="flex items-center gap-1 text-[10px] text-gray-400">
            <span className="inline-block w-3 h-2 rounded-sm bg-[#8B5CF6]" />
            接收
          </span>
        </div>
        <div className="flex-1 min-h-0">
          <TopIPBar />
        </div>
      </div>
    </div>
  )
}

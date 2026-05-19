import { useState } from 'react'
import { ProtocolPie } from './ProtocolPie'
import { TrafficTimeline } from './TrafficTimeline'
import { TopIPBar } from './TopIPBar'

export function ChartsView() {
  // The chips next to the Top-10 title double as a legend AND a toggle.
  // Clicking one hides that series, just like ECharts' built-in legend
  // would — we rolled our own because the built-in legend was clipping
  // the long bars.
  const [seriesVisible, setSeriesVisible] = useState({ sent: true, recv: true })

  function makeChipClass(active: boolean): string {
    return [
      'flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded',
      'transition-colors cursor-pointer select-none',
      active ? 'text-gray-300 hover:bg-[#1F2937]' : 'text-gray-600 hover:bg-[#1F2937]',
    ].join(' ')
  }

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
          <button
            type="button"
            aria-pressed={seriesVisible.sent}
            onClick={() => setSeriesVisible((v) => ({ ...v, sent: !v.sent }))}
            className={makeChipClass(seriesVisible.sent)}
            title={seriesVisible.sent ? '点击隐藏发送系列' : '点击显示发送系列'}
          >
            <span
              className="inline-block w-3 h-2 rounded-sm bg-[#3B82F6]"
              style={{ opacity: seriesVisible.sent ? 1 : 0.25 }}
            />
            发送
          </button>
          <button
            type="button"
            aria-pressed={seriesVisible.recv}
            onClick={() => setSeriesVisible((v) => ({ ...v, recv: !v.recv }))}
            className={makeChipClass(seriesVisible.recv)}
            title={seriesVisible.recv ? '点击隐藏接收系列' : '点击显示接收系列'}
          >
            <span
              className="inline-block w-3 h-2 rounded-sm bg-[#8B5CF6]"
              style={{ opacity: seriesVisible.recv ? 1 : 0.25 }}
            />
            接收
          </button>
        </div>
        <div className="flex-1 min-h-0">
          <TopIPBar seriesVisible={seriesVisible} />
        </div>
      </div>
    </div>
  )
}

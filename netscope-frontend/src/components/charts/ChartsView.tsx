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
      'flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-md',
      'transition-colors cursor-pointer select-none',
      active ? 'text-ink-soft hover:bg-subtle' : 'text-muted hover:bg-subtle',
    ].join(' ')
  }

  const panel = 'bg-surface rounded-xl border border-line p-3 flex flex-col'
  const title = 'text-xs font-medium text-ink-soft mb-2 shrink-0 tracking-wide'

  return (
    <div className="flex-1 flex flex-col gap-3 p-3 overflow-hidden bg-canvas">
      <div className="flex gap-3" style={{ height: '45%' }}>
        <div className={panel} style={{ width: '35%' }}>
          <div className={title}>协议分布</div>
          <div className="flex-1 min-h-0">
            <ProtocolPie />
          </div>
        </div>
        <div className={`${panel} flex-1`}>
          <div className={title}>流量趋势（60 秒）</div>
          <div className="flex-1 min-h-0">
            <TrafficTimeline />
          </div>
        </div>
      </div>
      <div className={`${panel} flex-1`}>
        <div className="flex items-center gap-3 mb-2 shrink-0">
          <span className={title.replace('mb-2 ', '')}>Top 10 IP 流量</span>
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
              className="inline-block w-3 h-2 rounded-sm bg-[#10B981]"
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

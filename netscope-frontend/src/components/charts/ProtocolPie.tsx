import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import { useStatsStore } from '../../store/statsStore'
import { PROTOCOL_COLORS } from '../../lib/utils'

export function ProtocolPie() {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const protocols = useStatsStore((s) => s.protocols)

  useEffect(() => {
    if (!ref.current) return
    chart.current = echarts.init(ref.current, 'dark')
    chart.current.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: {
        orient: 'vertical',
        right: 8,
        top: 'center',
        textStyle: { color: '#9CA3AF', fontSize: 10 },
      },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['40%', '50%'],
        label: { show: false },
        data: [],
      }],
    })
    const observer = new ResizeObserver(() => chart.current?.resize())
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      chart.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (!chart.current) return
    const data = Object.entries(protocols).map(([name, value]) => ({
      name,
      value,
      itemStyle: { color: PROTOCOL_COLORS[name] ?? '#6B7280' },
    }))
    chart.current.setOption({ series: [{ data }] })
  }, [protocols])

  return <div ref={ref} className="w-full h-full" />
}

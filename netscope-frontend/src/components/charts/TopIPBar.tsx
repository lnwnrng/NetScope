import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import { useStatsStore } from '../../store/statsStore'

export function TopIPBar() {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const flows = useStatsStore((s) => s.flows)

  useEffect(() => {
    if (!ref.current) return
    chart.current = echarts.init(ref.current, 'dark')
    chart.current.setOption({
      backgroundColor: 'transparent',
      grid: { left: 120, right: 20, top: 10, bottom: 30 },
      xAxis: {
        type: 'value',
        axisLabel: { color: '#6B7280', fontSize: 9 },
      },
      yAxis: {
        type: 'category',
        data: [],
        axisLabel: { color: '#9CA3AF', fontSize: 10 },
      },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: {
        data: ['发送', '接收'],
        textStyle: { color: '#9CA3AF', fontSize: 10 },
        top: 0,
        right: 0,
      },
      series: [
        {
          name: '发送',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#3B82F6' },
          data: [],
        },
        {
          name: '接收',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#8B5CF6' },
          data: [],
        },
      ],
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
    const top10 = [...flows]
      .sort((a, b) => (b.bytes_sent + b.bytes_recv) - (a.bytes_sent + a.bytes_recv))
      .slice(0, 10)
      .reverse()
    chart.current.setOption({
      yAxis: { data: top10.map((f) => f.ip) },
      series: [
        { data: top10.map((f) => f.bytes_sent) },
        { data: top10.map((f) => f.bytes_recv) },
      ],
    })
  }, [flows])

  return <div ref={ref} className="w-full h-full" />
}

import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import { useStatsStore } from '../../store/statsStore'

export function TrafficTimeline() {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const timeline = useStatsStore((s) => s.timeline)

  useEffect(() => {
    if (!ref.current) return
    chart.current = echarts.init(ref.current, 'dark')
    chart.current.setOption({
      backgroundColor: 'transparent',
      grid: { left: 50, right: 60, top: 20, bottom: 30 },
      xAxis: {
        type: 'category',
        data: [],
        axisLabel: { color: '#6B7280', fontSize: 10 },
      },
      yAxis: [
        {
          type: 'value',
          name: 'B/s',
          nameTextStyle: { color: '#3B82F6', fontSize: 9 },
          axisLabel: { color: '#6B7280', fontSize: 9 },
        },
        {
          type: 'value',
          name: 'pps',
          nameTextStyle: { color: '#8B5CF6', fontSize: 9 },
          axisLabel: { color: '#6B7280', fontSize: 9 },
        },
      ],
      tooltip: { trigger: 'axis' },
      series: [
        {
          name: 'B/s',
          type: 'line',
          yAxisIndex: 0,
          smooth: true,
          lineStyle: { color: '#3B82F6' },
          areaStyle: { color: 'rgba(59,130,246,0.1)' },
          data: [],
        },
        {
          name: 'pps',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          lineStyle: { color: '#8B5CF6' },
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
    if (!chart.current || !timeline.length) return
    const labels = timeline.map((p) => {
      const d = new Date(p.timestamp)
      return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
    })
    chart.current.setOption({
      xAxis: { data: labels },
      series: [
        { data: timeline.map((p) => p.bps) },
        { data: timeline.map((p) => p.pps) },
      ],
    })
  }, [timeline])

  return <div ref={ref} className="w-full h-full" />
}

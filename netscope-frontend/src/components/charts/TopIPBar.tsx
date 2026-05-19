import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import { useStatsStore } from '../../store/statsStore'

function compactBytes(v: number): string {
  if (v >= 1024 * 1024 * 1024) return (v / 1024 / 1024 / 1024).toFixed(1) + 'G'
  if (v >= 1024 * 1024) return (v / 1024 / 1024).toFixed(1) + 'M'
  if (v >= 1024) return (v / 1024).toFixed(1) + 'K'
  return String(v)
}

export function TopIPBar() {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const flows = useStatsStore((s) => s.flows)

  useEffect(() => {
    if (!ref.current) return
    chart.current = echarts.init(ref.current, 'dark')
    chart.current.setOption({
      backgroundColor: 'transparent',
      // Push the plot area down so the bottom legend has room, and add right
      // padding so the longest bar tip stays clear of the chart frame.
      grid: { left: 130, right: 40, top: 12, bottom: 40 },
      xAxis: {
        type: 'value',
        axisLabel: {
          color: '#6B7280',
          fontSize: 9,
          formatter: (v: number) => compactBytes(v),
        },
        splitLine: { lineStyle: { color: '#1F2937', opacity: 0.4 } },
      },
      yAxis: {
        type: 'category',
        data: [],
        axisLabel: { color: '#9CA3AF', fontSize: 10 },
        axisLine: { lineStyle: { color: '#1F2937' } },
        axisTick: { show: false },
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (v: unknown) =>
          typeof v === 'number' ? compactBytes(v) + 'B' : String(v),
      },
      legend: {
        data: ['发送', '接收'],
        textStyle: { color: '#9CA3AF', fontSize: 10 },
        bottom: 4,
        left: 'center',
        itemWidth: 12,
        itemHeight: 8,
      },
      series: [
        {
          name: '发送',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#3B82F6' },
          barMaxWidth: 18,
          data: [],
        },
        {
          name: '接收',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#8B5CF6' },
          barMaxWidth: 18,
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

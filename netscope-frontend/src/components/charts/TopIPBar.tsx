import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import { useStatsStore } from '../../store/statsStore'
import {
  baseTextStyle,
  lightTooltip,
  axisLabelStyle,
  axisLineStyle,
  splitLineStyle,
  compactBytes,
  CHART,
} from '../../lib/chartTheme'

interface TopIPBarProps {
  // Drives which stacked series are visible. The legend itself lives
  // outside the chart (in ChartsView's title row); we mirror its state
  // here via ECharts' `legend.selected` map so clicks still toggle the
  // underlying series even though the visual legend is hidden.
  seriesVisible?: { sent: boolean; recv: boolean }
}

export function TopIPBar({ seriesVisible = { sent: true, recv: true } }: TopIPBarProps) {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const flows = useStatsStore((s) => s.flows)

  useEffect(() => {
    if (!ref.current) return
    chart.current = echarts.init(ref.current)
    chart.current.setOption({
      backgroundColor: 'transparent',
      textStyle: baseTextStyle,
      grid: { left: 130, right: 40, top: 8, bottom: 24 },
      xAxis: {
        type: 'value',
        axisLabel: { ...axisLabelStyle, fontSize: 9, formatter: (v: number) => compactBytes(v) },
        splitLine: splitLineStyle,
      },
      yAxis: {
        type: 'category',
        data: [],
        axisLabel: { ...axisLabelStyle, fontFamily: '"JetBrains Mono", monospace' },
        axisLine: axisLineStyle,
        axisTick: { show: false },
      },
      tooltip: {
        ...lightTooltip,
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(37,99,235,0.06)' } },
        valueFormatter: (v: unknown) =>
          typeof v === 'number' ? compactBytes(v) + 'B' : String(v),
      },
      // `show: false` hides the built-in legend boxes but keeps the
      // selection state alive — so toggling `selected['发送' | '接收']`
      // from the parent component still hides/shows the underlying bars.
      legend: {
        show: false,
        data: ['发送', '接收'],
        selected: { 发送: seriesVisible.sent, 接收: seriesVisible.recv },
      },
      series: [
        {
          name: '发送',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: CHART.accent, borderRadius: [0, 2, 2, 0] },
          barMaxWidth: 16,
          data: [],
        },
        {
          name: '接收',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: CHART.accentLight, borderRadius: [0, 2, 2, 0] },
          barMaxWidth: 16,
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
      legend: {
        selected: { 发送: seriesVisible.sent, 接收: seriesVisible.recv },
      },
      yAxis: { data: top10.map((f) => f.ip) },
      series: [
        { data: top10.map((f) => f.bytes_sent) },
        { data: top10.map((f) => f.bytes_recv) },
      ],
    })
  }, [flows, seriesVisible])

  return <div ref={ref} className="w-full h-full" />
}

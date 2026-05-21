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

export function TrafficTimeline() {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const timeline = useStatsStore((s) => s.timeline)

  useEffect(() => {
    if (!ref.current) return
    chart.current = echarts.init(ref.current)
    chart.current.setOption({
      backgroundColor: 'transparent',
      textStyle: baseTextStyle,
      grid: { left: 56, right: 56, top: 28, bottom: 36 },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: [],
        axisLabel: axisLabelStyle,
        axisLine: axisLineStyle,
        axisTick: { show: false },
      },
      yAxis: [
        {
          type: 'value',
          name: 'B/s',
          nameLocation: 'end',
          nameGap: 12,
          nameTextStyle: { color: CHART.accent, fontSize: 10, fontFamily: CHART.fontFamily },
          axisLabel: { ...axisLabelStyle, fontSize: 9, formatter: (v: number) => compactBytes(v) },
          splitLine: splitLineStyle,
        },
        {
          type: 'value',
          name: 'pps',
          nameLocation: 'end',
          nameGap: 12,
          nameTextStyle: { color: CHART.neutralStrong, fontSize: 10, fontFamily: CHART.fontFamily },
          axisLabel: { ...axisLabelStyle, fontSize: 9 },
          splitLine: { show: false },
        },
      ],
      tooltip: { ...lightTooltip, trigger: 'axis' },
      series: [
        {
          name: 'B/s',
          type: 'line',
          yAxisIndex: 0,
          smooth: true,
          showSymbol: false,
          lineStyle: { color: CHART.accent, width: 2 },
          areaStyle: { color: CHART.accentArea },
          data: [],
        },
        {
          name: 'pps',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          showSymbol: false,
          lineStyle: { color: CHART.neutralStrong, width: 1.5, type: 'dashed' },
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

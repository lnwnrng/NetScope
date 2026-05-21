import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import { useStatsStore } from '../../store/statsStore'
import { PROTOCOL_COLORS, protocolColor } from '../../lib/utils'
import { baseTextStyle, lightTooltip, CHART } from '../../lib/chartTheme'

export function ProtocolPie() {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const protocols = useStatsStore((s) => s.protocols)

  useEffect(() => {
    if (!ref.current) return
    chart.current = echarts.init(ref.current)
    chart.current.setOption({
      backgroundColor: 'transparent',
      textStyle: baseTextStyle,
      tooltip: { ...lightTooltip, trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: {
        orient: 'vertical',
        right: 8,
        top: 'center',
        itemWidth: 8,
        itemHeight: 8,
        itemGap: 8,
        icon: 'circle',
        textStyle: { color: CHART.inkSoft, fontSize: 10, fontFamily: CHART.fontFamily },
      },
      series: [{
        type: 'pie',
        radius: ['52%', '74%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: { borderColor: '#FFFFFF', borderWidth: 2 },
        label: { show: false },
        emphasis: { scale: true, scaleSize: 4 },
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
      itemStyle: { color: PROTOCOL_COLORS[name] ?? protocolColor(name) },
    }))
    chart.current.setOption({ series: [{ data }] })
  }, [protocols])

  return <div ref={ref} className="w-full h-full" />
}

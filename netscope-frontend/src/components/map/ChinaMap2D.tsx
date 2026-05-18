import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import { useMapStore } from '../../store/mapStore'

const LOCAL_COORD: [number, number] = [116.4, 39.9]

export function ChinaMap2D({ mode = 'china' }: { mode?: 'china' | 'world' }) {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const flyLines = useMapStore((s) => s.flyLines)
  const mapRegistered = useRef(false)

  useEffect(() => {
    if (!ref.current) return

    async function initChart() {
      const mapName = mode === 'china' ? 'china' : 'world'
      const fileName = mode === 'china' ? 'china.json' : 'world.json'

      if (!mapRegistered.current) {
        try {
          const res = await fetch(`/${fileName}`)
          const geoJSON = await res.json()
          echarts.registerMap(mapName, geoJSON)
          mapRegistered.current = true
        } catch {
          return
        }
      }

      if (!ref.current) return
      chart.current?.dispose()
      chart.current = echarts.init(ref.current, 'dark')
      chart.current.setOption({
        backgroundColor: '#0A0E17',
        geo: {
          map: mapName,
          roam: true,
          itemStyle: { areaColor: '#1a2744', borderColor: '#1F2937' },
          emphasis: { itemStyle: { areaColor: '#1e3a8a' } },
        },
        series: [
          {
            name: '飞线',
            type: 'lines',
            coordinateSystem: 'geo',
            effect: {
              show: true,
              period: 4,
              trailLength: 0.2,
              color: '#60A5FA',
              symbolSize: 4,
            },
            lineStyle: { color: '#3B82F6', width: 1, opacity: 0.5, curveness: 0.2 },
            data: [],
          },
          {
            name: '本地',
            type: 'effectScatter',
            coordinateSystem: 'geo',
            data: [{ name: 'Local', value: [...LOCAL_COORD, 100] }],
            symbolSize: 8,
            itemStyle: { color: '#10B981' },
            rippleEffect: { brushType: 'stroke' },
          },
        ],
      })
    }

    initChart()
    const observer = new ResizeObserver(() => chart.current?.resize())
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      chart.current?.dispose()
      chart.current = null
    }
  }, [mode])

  useEffect(() => {
    if (!chart.current) return
    const lineData = flyLines.map((l) => ({
      fromName: l.fromName,
      toName: l.toName,
      coords: l.coords,
    }))
    chart.current.setOption({ series: [{ data: lineData }] })
  }, [flyLines])

  return <div ref={ref} className="w-full h-full" />
}

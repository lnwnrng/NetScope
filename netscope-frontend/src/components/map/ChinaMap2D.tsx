import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import { useMapStore } from '../../store/mapStore'

const LOCAL_COORD: [number, number] = [116.4, 39.9]
const registeredMaps = new Set<string>()

export function ChinaMap2D({ mode = 'china' }: { mode?: 'china' | 'world' }) {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const flyLines = useMapStore((s) => s.flyLines)

  useEffect(() => {
    if (!ref.current) return

    let cancelled = false

    async function initChart() {
      const mapName = mode === 'china' ? 'china' : 'world'
      const fileName = mode === 'china' ? 'china.json' : 'world.json'

      if (!registeredMaps.has(mapName)) {
        try {
          const res = await fetch(`/${fileName}`)
          if (!res.ok) throw new Error(`fetch ${fileName} failed: ${res.status}`)
          const geoJSON = await res.json()
          echarts.registerMap(mapName, geoJSON)
          registeredMaps.add(mapName)
        } catch (err) {
          console.error('[NetScope] failed to load map', mapName, err)
          return
        }
      }

      if (cancelled || !ref.current) return
      chart.current?.dispose()
      chart.current = echarts.init(ref.current, 'dark')
      chart.current.setOption({
        backgroundColor: '#0A0E17',
        geo: {
          map: mapName,
          roam: true,
          itemStyle: { areaColor: '#1a2744', borderColor: '#1F2937' },
          emphasis: {
            itemStyle: { areaColor: '#1e3a8a' },
            label: { show: false },
          },
        },
        series: [
          {
            name: '飞线',
            type: 'lines',
            coordinateSystem: 'geo',
            zlevel: 2,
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
            name: '目的',
            type: 'effectScatter',
            coordinateSystem: 'geo',
            zlevel: 3,
            data: [],
            symbolSize: 6,
            itemStyle: { color: '#F59E0B' },
            rippleEffect: { brushType: 'stroke', scale: 3 },
          },
          {
            name: '本地',
            type: 'effectScatter',
            coordinateSystem: 'geo',
            zlevel: 3,
            data: [{ name: 'Local', value: [...LOCAL_COORD, 100] }],
            symbolSize: 8,
            itemStyle: { color: '#10B981' },
            rippleEffect: { brushType: 'stroke', scale: 4 },
          },
        ],
      })
    }

    initChart()
    const observer = new ResizeObserver(() => chart.current?.resize())
    observer.observe(ref.current)
    return () => {
      cancelled = true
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
      value: l.value,
    }))
    const destinations = flyLines.map((l) => ({
      name: l.toName,
      value: [l.coords[1][0], l.coords[1][1], l.value],
    }))
    chart.current.setOption({
      series: [
        { name: '飞线', data: lineData },
        { name: '目的', data: destinations },
      ],
    })
  }, [flyLines])

  return <div ref={ref} className="w-full h-full" />
}

import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import 'echarts-gl'
import { useMapStore } from '../../store/mapStore'

const LOCAL_COORD: [number, number] = [116.4, 39.9]
const worldMapRegistered = { current: false }

export function Globe3D() {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const flyLines = useMapStore((s) => s.flyLines)
  const ready = useRef(false)

  useEffect(() => {
    if (!ref.current) return

    let cancelled = false

    async function init() {
      if (!worldMapRegistered.current) {
        try {
          const res = await fetch('/world.json')
          if (!res.ok) throw new Error(`fetch world.json failed: ${res.status}`)
          const geoJSON = await res.json()
          echarts.registerMap('world', geoJSON)
          worldMapRegistered.current = true
        } catch (err) {
          console.error('[NetScope] failed to load world map for globe', err)
          return
        }
      }
      if (cancelled || !ref.current) return

      chart.current?.dispose()
      chart.current = echarts.init(ref.current, 'dark')
      chart.current.setOption({
        backgroundColor: '#0A0E17',
        geo3D: {
          map: 'world',
          shading: 'lambert',
          environment: '#0A0E17',
          boxWidth: 200,
          boxHeight: 1.5,
          boxDepth: 100,
          viewControl: {
            autoRotate: true,
            autoRotateSpeed: 4,
            distance: 130,
            alpha: 35,
            beta: 20,
          },
          itemStyle: {
            color: '#1a2744',
            borderColor: '#3B82F6',
            borderWidth: 0.5,
            opacity: 1,
          },
          emphasis: {
            itemStyle: { color: '#1e3a8a' },
            label: { show: false },
          },
          light: {
            main: { intensity: 1.3, shadow: false, alpha: 40 },
            ambient: { intensity: 0.4 },
          },
          regionHeight: 0.4,
        },
        series: [
          {
            name: '本地',
            type: 'scatter3D',
            coordinateSystem: 'geo3D',
            data: [{ name: 'Local', value: [...LOCAL_COORD, 1] }],
            symbolSize: 10,
            itemStyle: { color: '#10B981' },
          },
          {
            name: '目的',
            type: 'scatter3D',
            coordinateSystem: 'geo3D',
            data: [],
            symbolSize: 6,
            itemStyle: { color: '#F59E0B' },
          },
          {
            name: '飞线',
            type: 'lines3D',
            coordinateSystem: 'geo3D',
            blendMode: 'lighter',
            lineStyle: { color: '#60A5FA', width: 1.5, opacity: 0.7 },
            effect: {
              show: true,
              period: 4,
              trailLength: 0.2,
              trailColor: '#A78BFA',
              trailWidth: 2,
            },
            data: [],
          },
        ],
      })
      ready.current = true
    }

    init()
    const observer = new ResizeObserver(() => chart.current?.resize())
    observer.observe(ref.current)
    return () => {
      cancelled = true
      ready.current = false
      observer.disconnect()
      chart.current?.dispose()
      chart.current = null
    }
  }, [])

  useEffect(() => {
    if (!chart.current || !ready.current) return
    const valid = flyLines.filter((l) => l.coords[1][0] && l.coords[1][1])
    const linesData = valid.map((l) => ({
      coords: [
        [LOCAL_COORD[0], LOCAL_COORD[1]],
        [l.coords[1][0], l.coords[1][1]],
      ],
    }))
    const destinations = valid.map((l) => ({
      name: l.toName,
      value: [l.coords[1][0], l.coords[1][1], 1],
    }))
    chart.current.setOption({
      series: [
        { name: '本地' },
        { name: '目的', data: destinations },
        { name: '飞线', data: linesData },
      ],
    })
  }, [flyLines])

  return <div ref={ref} className="w-full h-full" />
}

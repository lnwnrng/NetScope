import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import 'echarts-gl'
import { useMapStore } from '../../store/mapStore'

const LOCAL_COORD: [number, number] = [116.4, 39.9]

export function Globe3D() {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const flyLines = useMapStore((s) => s.flyLines)

  useEffect(() => {
    if (!ref.current) return
    chart.current = echarts.init(ref.current, 'dark')
    chart.current.setOption({
      backgroundColor: '#0A0E17',
      globe: {
        shading: 'lambert',
        atmosphere: { show: true },
        viewControl: {
          autoRotate: true,
          autoRotateSpeed: 5,
          damping: 0.8,
        },
        environment: '#0A0E17',
        baseColor: '#1a2744',
        light: {
          main: { intensity: 1.2, shadow: false },
          ambient: { intensity: 0.3 },
        },
      },
      series: [
        {
          type: 'lines3D',
          coordinateSystem: 'globe',
          blendMode: 'lighter',
          lineStyle: { color: '#60A5FA', width: 1, opacity: 0.6 },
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
    const observer = new ResizeObserver(() => chart.current?.resize())
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      chart.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (!chart.current) return
    const data = flyLines
      .filter((l) => l.coords[1][0] && l.coords[1][1])
      .map((l) => ({
        coords: [
          [LOCAL_COORD[0], LOCAL_COORD[1], 0],
          [l.coords[1][0], l.coords[1][1], 0],
        ],
      }))
    chart.current.setOption({ series: [{ data }] })
  }, [flyLines])

  return <div ref={ref} className="w-full h-full" />
}

import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import { useMapStore } from '../../store/mapStore'
import { useStatsStore } from '../../store/statsStore'

const registeredMaps = new Set<string>()

export function ChinaMap2D({ mode = 'china' }: { mode?: 'china' | 'world' }) {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const flyLines = useMapStore((s) => s.flyLines)
  const localCoord = useMapStore((s) => s.localCoord)
  const localLabel = useMapStore((s) => s.localLabel)
  const captureState = useStatsStore((s) => s.captureState)
  const animating = captureState === 'capturing'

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
      chart.current = echarts.init(ref.current, 'dark', {
        devicePixelRatio: window.devicePixelRatio || 1,
      })
      const lc = useMapStore.getState().localCoord
      const ll = useMapStore.getState().localLabel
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
            name: '远端',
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
            data: [{ name: ll, value: [lc[0], lc[1], 100] }],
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

  // Repaint the local green dot whenever ip-api responds with a coordinate
  // change. Isolated effect so the flyline / capture-state effect below
  // doesn't fire whenever the user's IP location refreshes.
  useEffect(() => {
    if (!chart.current) return
    chart.current.setOption({
      series: [
        {
          name: '本地',
          data: [{ name: localLabel, value: [localCoord[0], localCoord[1], 100] }],
        },
      ],
    })
  }, [localCoord, localLabel])

  useEffect(() => {
    if (!chart.current) return
    const lineData = flyLines.map((l) => ({
      fromName: l.fromName,
      toName: l.toName,
      coords: l.coords,
      value: l.value,
    }))
    // The orange "remote endpoint" dot always sits on the foreign IP — never
    // on Local — even when the line is drawn remote→local for a download.
    const destinations = flyLines.map((l) => ({
      name: l.fromName === 'Local' ? l.toName : l.fromName,
      value: [l.remoteCoord[0], l.remoteCoord[1], l.value],
    }))
    // Freeze the moving-particle effect (and the destination ripple) the
    // moment the user stops capturing — the static lines remain visible
    // as a "where did traffic go" snapshot but no longer animate.
    chart.current.setOption({
      series: [
        {
          name: '飞线',
          data: lineData,
          effect: { show: animating },
        },
        {
          name: '远端',
          data: destinations,
          rippleEffect: { brushType: 'stroke', scale: animating ? 3 : 0 },
        },
        {
          name: '本地',
          rippleEffect: { brushType: 'stroke', scale: animating ? 4 : 0 },
        },
      ],
    })
  }, [flyLines, animating])

  return <div ref={ref} className="w-full h-full" />
}

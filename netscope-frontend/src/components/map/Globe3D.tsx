import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import 'echarts-gl'
import { useMapStore } from '../../store/mapStore'
import { useStatsStore } from '../../store/statsStore'

const LOCAL_COORD: [number, number] = [116.4, 39.9]
const worldMapRegistered = { current: false }

// Region top sits at this height above the base of the geo3D box.
// Endpoint markers and flyline endpoints must be ≥ this value to avoid
// being buried inside the extruded country regions.
const SURFACE_H = 0.6

/**
 * Generate a curved arc above the geo3D surface so flylines visibly rise out
 * of the source and descend into the destination instead of cutting through
 * the extruded regions.
 */
function makeArc(
  fromLon: number,
  fromLat: number,
  toLon: number,
  toLat: number,
  segments = 32,
): [number, number, number][] {
  const dLon = toLon - fromLon
  const dLat = toLat - fromLat
  const dist = Math.sqrt(dLon * dLon + dLat * dLat)
  const peakH = Math.min(10, 1 + dist * 0.05)
  const points: [number, number, number][] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const lon = fromLon + dLon * t
    const lat = fromLat + dLat * t
    const h = SURFACE_H + Math.sin(t * Math.PI) * peakH
    points.push([lon, lat, h])
  }
  return points
}

export function Globe3D() {
  const ref = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const flyLines = useMapStore((s) => s.flyLines)
  const captureState = useStatsStore((s) => s.captureState)
  const animating = captureState === 'capturing'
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
          boxHeight: 2,
          boxDepth: 100,
          viewControl: {
            // Auto-rotation distracted users who just wanted to look at a
            // specific region — leave the globe still and let the mouse drag.
            autoRotate: false,
            distance: 130,
            minDistance: 60,
            maxDistance: 400,
            alpha: 35,
            beta: 20,
            // echarts-gl's defaults make drag-to-rotate feel sluggish on a
            // flat geo3D box. Bumping sensitivities makes the camera respond
            // more naturally to the cursor.
            rotateSensitivity: 1.6,
            zoomSensitivity: 1.4,
            panSensitivity: 1.2,
            // Widen the tilt range so users can flatten the view to a near-
            // top-down or tip it almost edge-on without hitting an invisible
            // clamp mid-drag.
            minAlpha: 0,
            maxAlpha: 90,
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
          regionHeight: 0.5,
        },
        series: [
          {
            name: '本地',
            type: 'scatter3D',
            coordinateSystem: 'geo3D',
            data: [{ name: 'Local', value: [...LOCAL_COORD, SURFACE_H] }],
            symbolSize: 12,
            itemStyle: { color: '#10B981', opacity: 1 },
            label: { show: false },
          },
          {
            name: '目的',
            type: 'scatter3D',
            coordinateSystem: 'geo3D',
            data: [],
            symbolSize: 8,
            itemStyle: { color: '#F59E0B', opacity: 1 },
            label: { show: false },
          },
          {
            name: '飞线',
            type: 'lines3D',
            coordinateSystem: 'geo3D',
            polyline: true,
            blendMode: 'lighter',
            lineStyle: { color: '#60A5FA', width: 1.5, opacity: 0.7 },
            effect: {
              show: true,
              constantSpeed: 25,
              trailLength: 0.4,
              trailColor: '#A78BFA',
              trailWidth: 3,
              trailOpacity: 0.9,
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
    const valid = flyLines.filter((l) => l.remoteCoord[0] && l.remoteCoord[1])
    // Arc respects line orientation: when remote→local (download), the
    // moving particle starts at the remote endpoint and travels toward
    // Beijing. When local→remote (upload), it goes the other way.
    const linesData = valid.map((l) => ({
      coords: makeArc(
        l.coords[0][0],
        l.coords[0][1],
        l.coords[1][0],
        l.coords[1][1],
      ),
    }))
    // The orange remote-endpoint dot is always at the foreign location,
    // regardless of which way the line is drawn.
    const destinations = valid.map((l) => ({
      name: l.fromName === 'Local' ? l.toName : l.fromName,
      value: [l.remoteCoord[0], l.remoteCoord[1], SURFACE_H],
    }))
    // Only update the series whose data actually changes. Touching the
    // static '本地' series here makes echarts-gl re-resolve its line-effect
    // animation params and spam "model or view can not be found by params".
    // The moving trail is gated on capture state so it stops the moment
    // the user 停止-s — the arcs themselves stay visible as a snapshot.
    chart.current.setOption({
      series: [
        { name: '目的', data: destinations },
        {
          name: '飞线',
          data: linesData,
          effect: { show: animating },
        },
      ],
    })
  }, [flyLines, animating])

  return <div ref={ref} className="w-full h-full" />
}

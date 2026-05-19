import { useRef, useEffect } from 'react'
import * as echarts from 'echarts'
import 'echarts-gl'
import { useMapStore } from '../../store/mapStore'
import { useStatsStore } from '../../store/statsStore'

const worldMapRegistered = { current: false }

// Region top sits at this height above the base of the geo3D box.
// Endpoint markers and flyline endpoints must be ≥ this value to avoid
// being buried inside the extruded country regions.
const SURFACE_H = 0.6

// Reduced from 32: each arc went from a 32-segment polyline to a 20-segment
// one. With 50 flylines that's 600 fewer vertices per frame, which on
// integrated GPUs is the difference between 30fps and 60fps. The eye can't
// tell at this curve scale.
const ARC_SEGMENTS = 20

function makeArc(
  fromLon: number,
  fromLat: number,
  toLon: number,
  toLat: number,
): [number, number, number][] {
  const dLon = toLon - fromLon
  const dLat = toLat - fromLat
  const dist = Math.sqrt(dLon * dLon + dLat * dLat)
  const peakH = Math.min(10, 1 + dist * 0.05)
  const points: [number, number, number][] = []
  for (let i = 0; i <= ARC_SEGMENTS; i++) {
    const t = i / ARC_SEGMENTS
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
  const localCoord = useMapStore((s) => s.localCoord)
  const localLabel = useMapStore((s) => s.localLabel)
  const captureState = useStatsStore((s) => s.captureState)
  const animating = captureState === 'capturing'
  const ready = useRef(false)
  // Track what we last drew so we can skip restating the lines3D series
  // when its structure hasn't changed. Every setOption on a lines3D `data`
  // field restarts the moving-trail animation at t=0; stats arrive every
  // second, so without this guard the particle never reaches the other end.
  const lastLinesSig = useRef('')
  const lastDestSig = useRef('')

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
      // Respect the OS DPI scaling so dots/lines render crisply on HiDPI
      // displays instead of being softened by the default 1× canvas. Some
      // ECharts versions don't pick this up from the window automatically.
      chart.current = echarts.init(ref.current, 'dark', {
        devicePixelRatio: window.devicePixelRatio || 1,
      })
      // Read the latest local coord at chart-construction time. If
      // /api/local-geo already resolved we get the real coord, otherwise
      // the Beijing placeholder until the post-mount effect below patches
      // it in.
      const lc = useMapStore.getState().localCoord
      const ll = useMapStore.getState().localLabel
      chart.current.setOption({
        backgroundColor: '#0A0E17',
        // FXAA smooths jagged region edges & line ends without the cost of
        // multi-sample AA. temporalSuperSampling sharpens further when the
        // camera is still, which is most of the time.
        postEffect: {
          enable: true,
          FXAA: { enable: true },
        },
        temporalSuperSampling: { enable: true },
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
            data: [{ name: ll, value: [lc[0], lc[1], SURFACE_H] }],
            symbolSize: 14,
            itemStyle: { color: '#10B981', opacity: 1 },
            label: { show: false },
          },
          {
            name: '远端',
            type: 'scatter3D',
            coordinateSystem: 'geo3D',
            data: [],
            symbolSize: 10,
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

  // Move the green Local dot whenever /api/local-geo updates it. Only
  // touches the '本地' series so the flyline animation isn't restarted.
  useEffect(() => {
    if (!chart.current || !ready.current) return
    chart.current.setOption({
      series: [
        {
          name: '本地',
          data: [{ name: localLabel, value: [localCoord[0], localCoord[1], SURFACE_H] }],
        },
      ],
    })
  }, [localCoord, localLabel])

  useEffect(() => {
    if (!chart.current || !ready.current) return
    const valid = flyLines.filter((l) => l.remoteCoord[0] && l.remoteCoord[1])

    // Signature captures only what would visually change the lines/dots,
    // so a stats tick that re-sends the same destinations doesn't reset
    // the animation. Endpoint coords are rounded to ~1° (≈111km) so geo
    // jitter from cache vs fresh lookup doesn't churn the signature.
    const round = (n: number) => Math.round(n * 10) / 10
    const linesSig = valid
      .map(
        (l) =>
          `${round(l.coords[0][0])},${round(l.coords[0][1])}>${round(
            l.coords[1][0],
          )},${round(l.coords[1][1])}`,
      )
      .sort()
      .join('|')
    const destSig = valid
      .map(
        (l) =>
          `${round(l.remoteCoord[0])},${round(l.remoteCoord[1])}@${
            l.fromName === 'Local' ? l.toName : l.fromName
          }`,
      )
      .sort()
      .join('|')

    const updates: Record<string, unknown>[] = []
    if (destSig !== lastDestSig.current) {
      lastDestSig.current = destSig
      updates.push({
        name: '远端',
        data: valid.map((l) => ({
          name: l.fromName === 'Local' ? l.toName : l.fromName,
          value: [l.remoteCoord[0], l.remoteCoord[1], SURFACE_H],
        })),
      })
    }
    // Combine structural-change check with animating flag — flipping the
    // moving trail on/off also needs a setOption pass but doesn't need
    // new arc geometry.
    const linesKey = linesSig + (animating ? '#run' : '#stop')
    if (linesKey !== lastLinesSig.current) {
      const structureChanged = linesSig !== lastLinesSig.current.replace(/#(run|stop)$/, '')
      lastLinesSig.current = linesKey
      if (structureChanged) {
        updates.push({
          name: '飞线',
          data: valid.map((l) => ({
            coords: makeArc(
              l.coords[0][0],
              l.coords[0][1],
              l.coords[1][0],
              l.coords[1][1],
            ),
          })),
          effect: { show: animating },
        })
      } else {
        updates.push({ name: '飞线', effect: { show: animating } })
      }
    }

    if (updates.length > 0) {
      chart.current.setOption({ series: updates })
    }
  }, [flyLines, animating])

  return <div ref={ref} className="w-full h-full" />
}

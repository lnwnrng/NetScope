import { useEffect, useRef, useState, useCallback } from 'react'
import maplibregl, { type ExpressionSpecification, type GeoJSONSource } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useMapStore } from '../../store/mapStore'
import { useStatsStore } from '../../store/statsStore'
import type { FlyLine, NodeGeo } from '../../store/mapStore'
import { greatCircle, pointAlong, type LonLat } from './geoFlow'
import { BASEMAP_STYLE, type Projection } from './mapStyle'
import { MapControls } from './MapControls'
import { MapTooltip, type HoverNode } from './MapTooltip'

const ACCENT = '#2563EB'

const emptyFC = (): GeoJSON.FeatureCollection => ({ type: 'FeatureCollection', features: [] })

const RADIUS_EXPR: ExpressionSpecification = [
  'case',
  ['==', ['get', 'kind'], 'local'],
  7,
  ['interpolate', ['linear'], ['get', 'value'], 0, 5, 1e4, 7, 1e5, 10, 1e6, 14, 1e7, 18, 1e8, 22],
]

interface PulsePath {
  poly: LonLat[]
  offset: number
}

function buildNodes(flyLines: FlyLine[], localCoord: LonLat, localGeo: NodeGeo | null): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = []
  const totalDown = flyLines.reduce((s, l) => s + l.bytesDown, 0)
  const totalUp = flyLines.reduce((s, l) => s + l.bytesUp, 0)
  const totalPk = flyLines.reduce((s, l) => s + l.packets, 0)

  features.push({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: localCoord },
    properties: {
      kind: 'local',
      ip: '',
      city: localGeo?.city ?? '',
      country: localGeo?.country ?? '',
      countryCode: localGeo?.countryCode ?? '',
      isp: localGeo?.isp ?? '',
      bytesDown: totalDown,
      bytesUp: totalUp,
      packets: totalPk,
      value: 0,
      protocols: '{}',
    },
  })

  for (const l of flyLines) {
    features.push({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: l.remoteCoord },
      properties: {
        kind: 'remote',
        ip: l.ip,
        city: l.city,
        country: l.country,
        countryCode: l.countryCode,
        isp: l.isp,
        bytesDown: l.bytesDown,
        bytesUp: l.bytesUp,
        packets: l.packets,
        value: l.value,
        protocols: JSON.stringify(l.protocols ?? {}),
      },
    })
  }
  return { type: 'FeatureCollection', features }
}

function buildFlows(flyLines: FlyLine[]): { fc: GeoJSON.FeatureCollection; paths: PulsePath[] } {
  const features: GeoJSON.Feature[] = []
  const paths: PulsePath[] = []
  flyLines.forEach((l, i) => {
    const poly = greatCircle(l.coords[0], l.coords[1], 48)
    const width = Math.max(1, Math.min(5, 1 + Math.log10(l.value + 1) * 0.55))
    features.push({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: poly },
      properties: { width },
    })
    paths.push({ poly, offset: i / Math.max(1, flyLines.length) })
  })
  return { fc: { type: 'FeatureCollection', features }, paths }
}

function buildPulse(paths: PulsePath[], phase: number): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = paths.map(({ poly, offset }) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: pointAlong(poly, (phase + offset) % 1) },
    properties: {},
  }))
  return { type: 'FeatureCollection', features }
}

function safeParse(s: unknown): Record<string, number> {
  if (typeof s !== 'string') return {}
  try {
    return JSON.parse(s) as Record<string, number>
  } catch {
    return {}
  }
}

function fitToData(map: maplibregl.Map, flyLines: FlyLine[], localCoord: LonLat) {
  const coords: LonLat[] = [localCoord, ...flyLines.map((l) => l.remoteCoord)]
  if (coords.length === 1) {
    map.easeTo({ center: coords[0], zoom: 4, duration: 800 })
    return
  }
  const bounds = new maplibregl.LngLatBounds(coords[0], coords[0])
  coords.forEach((c) => bounds.extend(c))
  map.fitBounds(bounds, { padding: 90, maxZoom: 6, duration: 900 })
}

export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const loadedRef = useRef(false)
  const pathsRef = useRef<PulsePath[]>([])
  const rafRef = useRef(0)
  const didFitRef = useRef(false)

  const flyLines = useMapStore((s) => s.flyLines)
  const localCoord = useMapStore((s) => s.localCoord)
  const localGeo = useMapStore((s) => s.localGeo)

  const [projection, setProjection] = useState<Projection>('mercator')
  const [hover, setHover] = useState<HoverNode | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  const pushData = useCallback(() => {
    const map = mapRef.current
    if (!map || !loadedRef.current) return
    const state = useMapStore.getState()
    const nodes = buildNodes(state.flyLines, state.localCoord, state.localGeo)
    const { fc: flows, paths } = buildFlows(state.flyLines)
    pathsRef.current = paths
    ;(map.getSource('nodes') as GeoJSONSource | undefined)?.setData(nodes)
    ;(map.getSource('flows') as GeoJSONSource | undefined)?.setData(flows)
    if (!didFitRef.current && state.flyLines.length > 0) {
      fitToData(map, state.flyLines, state.localCoord)
      didFitRef.current = true
    }
  }, [])

  useEffect(() => {
    if (!containerRef.current) return
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: BASEMAP_STYLE,
      center: useMapStore.getState().localCoord,
      zoom: 2.2,
      attributionControl: { compact: true },
    })
    mapRef.current = map
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left')

    map.on('load', () => {
      loadedRef.current = true

      map.addSource('flows', { type: 'geojson', lineMetrics: true, data: emptyFC() })
      map.addSource('pulse', { type: 'geojson', data: emptyFC() })
      map.addSource('nodes', { type: 'geojson', data: emptyFC() })

      map.addLayer({
        id: 'flows-line',
        type: 'line',
        source: 'flows',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-width': ['get', 'width'],
          'line-blur': 0.4,
          'line-gradient': [
            'interpolate',
            ['linear'],
            ['line-progress'],
            0,
            'rgba(37,99,235,0.9)',
            0.5,
            'rgba(37,99,235,0.5)',
            1,
            'rgba(37,99,235,0.12)',
          ],
        },
      })

      map.addLayer({
        id: 'pulse-glow',
        type: 'circle',
        source: 'pulse',
        paint: { 'circle-radius': 7, 'circle-color': ACCENT, 'circle-opacity': 0.22, 'circle-blur': 0.6 },
      })
      map.addLayer({
        id: 'pulse-core',
        type: 'circle',
        source: 'pulse',
        paint: {
          'circle-radius': 2.6,
          'circle-color': '#FFFFFF',
          'circle-stroke-color': ACCENT,
          'circle-stroke-width': 1.2,
        },
      })

      map.addLayer({
        id: 'node-halo',
        type: 'circle',
        source: 'nodes',
        paint: { 'circle-radius': ['+', RADIUS_EXPR, 7], 'circle-color': ACCENT, 'circle-opacity': 0.12 },
      })
      map.addLayer({
        id: 'nodes-circle',
        type: 'circle',
        source: 'nodes',
        paint: {
          'circle-radius': RADIUS_EXPR,
          'circle-color': ['case', ['==', ['get', 'kind'], 'local'], '#FFFFFF', ACCENT],
          'circle-stroke-color': ['case', ['==', ['get', 'kind'], 'local'], ACCENT, '#FFFFFF'],
          'circle-stroke-width': ['case', ['==', ['get', 'kind'], 'local'], 3, 1.5],
        },
      })

      map.on('mousemove', 'nodes-circle', (e) => {
        const f = e.features?.[0]
        if (!f) return
        map.getCanvas().style.cursor = 'pointer'
        const p = f.properties as Record<string, unknown>
        setHover({
          kind: p.kind === 'local' ? 'local' : 'remote',
          ip: String(p.ip ?? ''),
          city: String(p.city ?? ''),
          country: String(p.country ?? ''),
          countryCode: String(p.countryCode ?? ''),
          isp: String(p.isp ?? ''),
          bytesDown: Number(p.bytesDown ?? 0),
          bytesUp: Number(p.bytesUp ?? 0),
          packets: Number(p.packets ?? 0),
          protocols: safeParse(p.protocols),
          x: e.point.x,
          y: e.point.y,
        })
      })
      map.on('mouseleave', 'nodes-circle', () => {
        map.getCanvas().style.cursor = ''
        setHover(null)
      })

      pushData()

      let last = performance.now()
      let phase = 0
      let pulseCleared = false
      const speed = 0.18
      const tick = (now: number) => {
        const dt = (now - last) / 1000
        last = now
        const m = mapRef.current
        if (m && loadedRef.current) {
          const src = m.getSource('pulse') as GeoJSONSource | undefined
          // Only animate the moving "packets" while actively capturing. Once
          // capture is stopped or paused, freeze the flow by clearing the
          // pulse dots (the static lines/nodes stay as a snapshot).
          if (useStatsStore.getState().captureState === 'capturing') {
            phase = (phase + dt * speed) % 1
            src?.setData(buildPulse(pathsRef.current, phase))
            pulseCleared = false
          } else if (!pulseCleared) {
            src?.setData(emptyFC())
            pulseCleared = true
          }
        }
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    })

    const ro = new ResizeObserver(() => {
      map.resize()
      const c = containerRef.current
      if (c) setSize({ w: c.clientWidth, h: c.clientHeight })
    })
    ro.observe(containerRef.current)

    return () => {
      cancelAnimationFrame(rafRef.current)
      ro.disconnect()
      loadedRef.current = false
      map.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    pushData()
  }, [flyLines, localCoord, localGeo, pushData])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !loadedRef.current) return
    map.setProjection({ type: projection })
  }, [projection])

  const handleReset = useCallback(() => {
    const map = mapRef.current
    if (!map) return
    const state = useMapStore.getState()
    fitToData(map, state.flyLines, state.localCoord)
  }, [])

  return (
    <div className="relative flex-1 min-w-0 self-stretch bg-canvas">
      <div ref={containerRef} className="h-full w-full" />
      <MapControls projection={projection} onProjection={setProjection} onReset={handleReset} />
      {hover && <MapTooltip node={hover} width={size.w} height={size.h} />}
    </div>
  )
}

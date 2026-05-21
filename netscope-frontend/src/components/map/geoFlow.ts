// Great-circle interpolation between two lon/lat points, returning a polyline
// suitable for a MapLibre LineString. Longitudes are "unwrapped" so the path
// stays continuous across the antimeridian (MapLibre wraps values outside
// ±180 back onto the map), avoiding the horizontal streak you'd otherwise get.

const toRad = Math.PI / 180
const toDeg = 180 / Math.PI

export type LonLat = [number, number]

export function greatCircle(from: LonLat, to: LonLat, steps = 48): LonLat[] {
  const lon1 = from[0] * toRad
  const lat1 = from[1] * toRad
  const lon2 = to[0] * toRad
  const lat2 = to[1] * toRad

  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((lat2 - lat1) / 2) ** 2 +
          Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2,
      ),
    )
  if (d === 0 || Number.isNaN(d)) return [from, to]

  const points: LonLat[] = []
  for (let i = 0; i <= steps; i++) {
    const f = i / steps
    const a = Math.sin((1 - f) * d) / Math.sin(d)
    const b = Math.sin(f * d) / Math.sin(d)
    const x = a * Math.cos(lat1) * Math.cos(lon1) + b * Math.cos(lat2) * Math.cos(lon2)
    const y = a * Math.cos(lat1) * Math.sin(lon1) + b * Math.cos(lat2) * Math.sin(lon2)
    const z = a * Math.sin(lat1) + b * Math.sin(lat2)
    const lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * toDeg
    let lon = Math.atan2(y, x) * toDeg
    if (points.length) {
      const prevLon = points[points.length - 1][0]
      while (lon - prevLon > 180) lon -= 360
      while (lon - prevLon < -180) lon += 360
    }
    points.push([lon, lat])
  }
  return points
}

// Linearly sample a point at fraction t∈[0,1] along a precomputed polyline.
export function pointAlong(points: LonLat[], t: number): LonLat {
  if (points.length <= 1) return points[0] ?? [0, 0]
  const clamped = t < 0 ? 0 : t > 1 ? 1 : t
  const seg = clamped * (points.length - 1)
  const i = Math.floor(seg)
  if (i >= points.length - 1) return points[points.length - 1]
  const f = seg - i
  const a = points[i]
  const b = points[i + 1]
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
}

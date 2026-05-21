import { create } from 'zustand'

export interface FlyLine {
  fromName: string
  toName: string
  // `coords` is ordered for *visual* direction: the moving particle on the
  // map travels from coords[0] to coords[1]. We flip it so the animation
  // matches the dominant byte direction (download → remote→local, upload →
  // local→remote) instead of always pointing outward.
  coords: [[number, number], [number, number]]
  // The remote endpoint's location, regardless of how `coords` is oriented.
  // Map components render the remote node here so the marker always sits on
  // the foreign side of the link.
  remoteCoord: [number, number]
  value: number
  // Detail surfaced in the map hover tooltip.
  ip: string
  city: string
  country: string
  countryCode: string
  isp: string
  bytesDown: number
  bytesUp: number
  packets: number
  protocols: Record<string, number>
}

export interface NodeGeo {
  city: string
  country: string
  countryCode: string
  isp: string
}

interface MapStore {
  flyLines: FlyLine[]
  setFlyLines: (lines: FlyLine[]) => void
  // Geo-located coordinate of the local machine's egress IP. Defaults to
  // Beijing so the local marker has somewhere to live before /api/local-geo
  // resolves; replaced once the backend's ip-api lookup returns.
  localCoord: [number, number]
  localLabel: string
  localGeo: NodeGeo | null
  setLocal: (coord: [number, number], label: string, geo?: NodeGeo | null) => void
}

export const useMapStore = create<MapStore>((set) => ({
  flyLines: [],
  setFlyLines: (flyLines) => set({ flyLines }),
  localCoord: [116.4, 39.9],
  localLabel: 'Local',
  localGeo: null,
  setLocal: (coord, label, geo = null) => set({ localCoord: coord, localLabel: label, localGeo: geo }),
}))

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
  // Map components render the orange "destination dot" here so the marker
  // always sits on the foreign side of the link.
  remoteCoord: [number, number]
  value: number
}

interface MapStore {
  flyLines: FlyLine[]
  setFlyLines: (lines: FlyLine[]) => void
}

export const useMapStore = create<MapStore>((set) => ({
  flyLines: [],
  setFlyLines: (flyLines) => set({ flyLines }),
}))

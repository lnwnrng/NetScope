import { create } from 'zustand'

export interface FlyLine {
  fromName: string
  toName: string
  coords: [[number, number], [number, number]]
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

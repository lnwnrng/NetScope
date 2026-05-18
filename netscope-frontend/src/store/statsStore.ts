import { create } from 'zustand'
import type { IPFlowStat, TimelinePoint } from '../types/packet'

interface StatsStore {
  flows: IPFlowStat[]
  timeline: TimelinePoint[]
  protocols: Record<string, number>
  captureState: string
  packetCount: number
  setStats: (data: { flows: IPFlowStat[]; timeline: TimelinePoint[]; protocols: Record<string, number> }) => void
  setCaptureState: (state: string, count: number) => void
}

export const useStatsStore = create<StatsStore>((set) => ({
  flows: [],
  timeline: [],
  protocols: {},
  captureState: 'stopped',
  packetCount: 0,
  setStats: (data) => set(data),
  setCaptureState: (captureState, packetCount) => set({ captureState, packetCount }),
}))

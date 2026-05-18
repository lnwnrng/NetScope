import { create } from 'zustand'
import type { IPFlowStat, TimelinePoint } from '../types/packet'

interface StatsStore {
  flows: IPFlowStat[]
  timeline: TimelinePoint[]
  protocols: Record<string, number>
  captureState: string
  packetCount: number
  wsConnected: boolean
  setStats: (data: { flows: IPFlowStat[]; timeline: TimelinePoint[]; protocols: Record<string, number> }) => void
  setCaptureState: (state: string, count: number) => void
  setWsConnected: (connected: boolean) => void
}

export const useStatsStore = create<StatsStore>((set) => ({
  flows: [],
  timeline: [],
  protocols: {},
  captureState: 'stopped',
  packetCount: 0,
  wsConnected: false,
  setStats: (data) => set(data),
  setCaptureState: (captureState, packetCount) => set({ captureState, packetCount }),
  setWsConnected: (wsConnected) => set({ wsConnected }),
}))

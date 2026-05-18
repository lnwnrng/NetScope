import { create } from 'zustand'
import type { PacketRecord } from '../types/packet'

const MAX_PACKETS = 5000
const TRIM_TO = 4000

interface PacketStore {
  packets: PacketRecord[]
  selectedId: number | null
  autoScroll: boolean
  addPacket: (p: PacketRecord) => void
  selectPacket: (id: number | null) => void
  toggleAutoScroll: () => void
  clear: () => void
}

export const usePacketStore = create<PacketStore>((set) => ({
  packets: [],
  selectedId: null,
  autoScroll: true,
  addPacket: (p) =>
    set((state) => {
      const packets = [...state.packets, p]
      return { packets: packets.length > MAX_PACKETS ? packets.slice(-TRIM_TO) : packets }
    }),
  selectPacket: (id) => set({ selectedId: id }),
  toggleAutoScroll: () => set((state) => ({ autoScroll: !state.autoScroll })),
  clear: () => set({ packets: [], selectedId: null }),
}))

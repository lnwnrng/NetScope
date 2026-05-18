import { useEffect, useRef } from 'react'
import type { WSMessage } from '../types/packet'
import { usePacketStore } from '../store/packetStore'
import { useStatsStore } from '../store/statsStore'
import { useMapStore } from '../store/mapStore'
import type { FlyLine } from '../store/mapStore'

const WS_PACKET_URL = 'ws://127.0.0.1:8000/ws/packets'
const WS_STATS_URL = 'ws://127.0.0.1:8000/ws/stats'

export function usePacketStream() {
  const addPacket = usePacketStore((s) => s.addPacket)
  const setStats = useStatsStore((s) => s.setStats)
  const setCaptureState = useStatsStore((s) => s.setCaptureState)
  const setFlyLines = useMapStore((s) => s.setFlyLines)
  const pkWs = useRef<WebSocket | null>(null)
  const stWs = useRef<WebSocket | null>(null)

  useEffect(() => {
    function connectPackets() {
      const ws = new WebSocket(WS_PACKET_URL)
      pkWs.current = ws
      ws.onmessage = (e) => {
        try {
          const msg: WSMessage = JSON.parse(e.data)
          if (msg.type === 'packet') addPacket(msg.data)
          if (msg.type === 'status') setCaptureState(msg.data.state, msg.data.count)
        } catch {}
      }
      ws.onclose = () => setTimeout(connectPackets, 2000)
    }

    function connectStats() {
      const ws = new WebSocket(WS_STATS_URL)
      stWs.current = ws
      ws.onmessage = (e) => {
        try {
          const msg: WSMessage = JSON.parse(e.data)
          if (msg.type !== 'stats') return
          setStats(msg.data)
          const lines: FlyLine[] = []
          for (const flow of msg.data.flows) {
            if (flow.geo && !flow.geo.is_private && flow.geo.lat && flow.geo.lon) {
              lines.push({
                fromName: 'Local',
                toName: flow.geo.city || flow.ip,
                coords: [[116.4, 39.9], [flow.geo.lon, flow.geo.lat]],
                value: flow.bytes_sent + flow.bytes_recv,
              })
            }
          }
          setFlyLines(lines.slice(0, 50))
        } catch {}
      }
      ws.onclose = () => setTimeout(connectStats, 2000)
    }

    connectPackets()
    connectStats()

    return () => {
      pkWs.current?.close()
      stWs.current?.close()
    }
  }, [])
}

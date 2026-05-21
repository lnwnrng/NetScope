import { useEffect } from 'react'
import type { WSMessage } from '../types/packet'
import { usePacketStore } from '../store/packetStore'
import { useStatsStore } from '../store/statsStore'
import { useMapStore } from '../store/mapStore'
import type { FlyLine } from '../store/mapStore'

const WS_PACKET_URL = 'ws://127.0.0.1:8000/ws/packets'
const WS_STATS_URL = 'ws://127.0.0.1:8000/ws/stats'
const RECONNECT_DELAY_MS = 2000

export function usePacketStream() {
  const addPacket = usePacketStore((s) => s.addPacket)
  const setStats = useStatsStore((s) => s.setStats)
  const setCaptureState = useStatsStore((s) => s.setCaptureState)
  const setWsConnected = useStatsStore((s) => s.setWsConnected)
  const setFlyLines = useMapStore((s) => s.setFlyLines)

  useEffect(() => {
    let pkWs: WebSocket | null = null
    let stWs: WebSocket | null = null
    let pkRetry: ReturnType<typeof setTimeout> | null = null
    let stRetry: ReturnType<typeof setTimeout> | null = null
    let pkConnected = false
    let stConnected = false
    let cancelled = false

    function updateConnected() {
      setWsConnected(pkConnected && stConnected)
    }

    function connectPackets() {
      if (cancelled) return
      const ws = new WebSocket(WS_PACKET_URL)
      pkWs = ws
      ws.onopen = () => {
        if (cancelled || pkWs !== ws) return
        console.log('[NetScope] packets WS connected')
        pkConnected = true
        updateConnected()
      }
      ws.onmessage = (e) => {
        if (cancelled || pkWs !== ws) return
        try {
          const msg: WSMessage = JSON.parse(e.data)
          if (msg.type === 'packet') addPacket(msg.data)
          else if (msg.type === 'status') setCaptureState(msg.data.state, msg.data.count)
        } catch (err) {
          console.error('[NetScope] packets WS parse error', err)
        }
      }
      ws.onerror = () => { /* close handler will run next */ }
      ws.onclose = () => {
        if (pkWs === ws) {
          pkConnected = false
          updateConnected()
          pkWs = null
        }
        if (cancelled) return
        console.warn('[NetScope] packets WS closed, retrying in 2s')
        pkRetry = setTimeout(connectPackets, RECONNECT_DELAY_MS)
      }
    }

    function connectStats() {
      if (cancelled) return
      const ws = new WebSocket(WS_STATS_URL)
      stWs = ws
      ws.onopen = () => {
        if (cancelled || stWs !== ws) return
        console.log('[NetScope] stats WS connected')
        stConnected = true
        updateConnected()
      }
      ws.onmessage = (e) => {
        if (cancelled || stWs !== ws) return
        try {
          const msg: WSMessage = JSON.parse(e.data)
          if (msg.type !== 'stats') return
          setStats(msg.data)
          // Pull the current local coord straight from the store rather
          // than via a hook subscription — subscribing would force this
          // effect to re-run on every coord change and tear down the WS.
          const localCoord = useMapStore.getState().localCoord
          const lines: FlyLine[] = []
          for (const flow of msg.data.flows) {
            if (flow.geo && !flow.geo.is_private && flow.geo.lat && flow.geo.lon) {
              const remoteCoord: [number, number] = [flow.geo.lon, flow.geo.lat]
              // FlowAggregator stores bytes per IP. For a remote IP record:
              //   bytes_sent  = bytes the remote *sent*  → traffic remote→local (download)
              //   bytes_recv  = bytes the remote *recv*d → traffic local→remote (upload)
              // Orient the animation so the moving particle actually points
              // the way the bytes are flowing.
              const download = flow.bytes_sent
              const upload = flow.bytes_recv
              const remoteIsSource = download > upload
              const remoteLabel = flow.geo.city || flow.ip
              lines.push({
                fromName: remoteIsSource ? remoteLabel : 'Local',
                toName: remoteIsSource ? 'Local' : remoteLabel,
                coords: remoteIsSource
                  ? [remoteCoord, localCoord]
                  : [localCoord, remoteCoord],
                remoteCoord,
                value: download + upload,
                ip: flow.ip,
                city: flow.geo.city,
                country: flow.geo.country,
                countryCode: flow.geo.country_code,
                isp: flow.geo.isp,
                bytesDown: download,
                bytesUp: upload,
                packets: flow.packets_sent + flow.packets_recv,
                protocols: flow.protocols,
              })
            }
          }
          setFlyLines(lines.slice(0, 50))
        } catch (err) {
          console.error('[NetScope] stats WS parse error', err)
        }
      }
      ws.onerror = () => { /* close handler will run next */ }
      ws.onclose = () => {
        if (stWs === ws) {
          stConnected = false
          updateConnected()
          stWs = null
        }
        if (cancelled) return
        console.warn('[NetScope] stats WS closed, retrying in 2s')
        stRetry = setTimeout(connectStats, RECONNECT_DELAY_MS)
      }
    }

    connectPackets()
    connectStats()

    return () => {
      cancelled = true
      if (pkRetry) clearTimeout(pkRetry)
      if (stRetry) clearTimeout(stRetry)
      if (pkWs) {
        pkWs.onclose = null
        pkWs.onmessage = null
        pkWs.onerror = null
        pkWs.onopen = null
        try { pkWs.close() } catch { /* ignore */ }
        pkWs = null
      }
      if (stWs) {
        stWs.onclose = null
        stWs.onmessage = null
        stWs.onerror = null
        stWs.onopen = null
        try { stWs.close() } catch { /* ignore */ }
        stWs = null
      }
      pkConnected = false
      stConnected = false
      setWsConnected(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

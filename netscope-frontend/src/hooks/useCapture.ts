import { useStatsStore } from '../store/statsStore'

const API = 'http://127.0.0.1:8000/api'

export function useCapture() {
  const setCaptureState = useStatsStore((s) => s.setCaptureState)
  const packetCount = useStatsStore((s) => s.packetCount)

  async function start(iface: string, filter = '') {
    const res = await fetch(`${API}/capture/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interface: iface, filter }),
    })
    const data = await res.json()
    setCaptureState(data.state, data.count ?? 0)
  }

  async function stop() {
    const res = await fetch(`${API}/capture/stop`, { method: 'POST' })
    const data = await res.json()
    setCaptureState(data.state, 0)
  }

  async function pause() {
    const res = await fetch(`${API}/capture/pause`, { method: 'POST' })
    const data = await res.json()
    setCaptureState(data.state, packetCount)
  }

  async function getInterfaces() {
    const res = await fetch(`${API}/interfaces`)
    return res.json()
  }

  return { start, stop, pause, getInterfaces }
}

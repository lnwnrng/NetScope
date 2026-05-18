const API = 'http://127.0.0.1:8000/api'

export function useCapture() {
  async function start(iface: string, filter = '') {
    await fetch(`${API}/capture/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interface: iface, filter }),
    })
  }

  async function stop() {
    await fetch(`${API}/capture/stop`, { method: 'POST' })
  }

  async function pause() {
    await fetch(`${API}/capture/pause`, { method: 'POST' })
  }

  async function getInterfaces() {
    const res = await fetch(`${API}/interfaces`)
    return res.json()
  }

  return { start, stop, pause, getInterfaces }
}

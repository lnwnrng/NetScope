import { useState, useEffect } from 'react'
import { Play, Pause, Square, Filter } from 'lucide-react'
import { Button } from '../ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { useCapture } from '../../hooks/useCapture'
import { useStatsStore } from '../../store/statsStore'
import { usePacketStore } from '../../store/packetStore'
import { useMapStore } from '../../store/mapStore'
import type { NetworkInterface } from '../../types/packet'

export function Header() {
  const [interfaces, setInterfaces] = useState<NetworkInterface[]>([])
  const [selected, setSelected] = useState('')
  const [filter, setFilter] = useState('')
  const captureState = useStatsStore((s) => s.captureState)
  const wsConnected = useStatsStore((s) => s.wsConnected)
  const clearPackets = usePacketStore((s) => s.clear)
  const clearFlyLines = useMapStore((s) => s.setFlyLines)
  const { start, stop, pause, getInterfaces } = useCapture()

  useEffect(() => {
    getInterfaces()
      .then((ifaces: NetworkInterface[]) => {
        setInterfaces(ifaces)
        if (ifaces.length === 0) return
        // Pick a sensible default: skip empty / loopback / APIPA link-local
        // addresses so the user lands on a real Wi-Fi or Ethernet NIC instead
        // of an idle virtual adapter that captures nothing.
        const isUseful = (ip: string) =>
          ip && !ip.startsWith('127.') && !ip.startsWith('169.254.')
        const real = ifaces.find((i) => isUseful(i.ip))
        const anyWithIp = ifaces.find((i) => i.ip && i.ip !== '')
        setSelected((real ?? anyWithIp ?? ifaces[0]).name)
      })
      .catch(() => {})
  }, [])

  const isRunning = captureState === 'capturing'
  const isPaused = captureState === 'paused'
  const selectedIface = interfaces.find((i) => i.name === selected)
  const selectedLabel = selectedIface
    ? (selectedIface.description || selectedIface.name)
    : ''

  function handleStart() {
    // A *fresh* start (stopped → capturing) clears the packet table and the
    // map's flylines so a newly-applied BPF filter is not visually
    // contaminated by packets/destinations captured under the previous
    // filter. Pause→Resume keeps history.
    clearPackets()
    clearFlyLines([])
    start(selected, filter)
  }

  // Resume preserves the running session's filter/interface — to change
  // either, the user needs to 停止 first. This keeps the mental model
  // simple and avoids "I changed the filter mid-pause and now my history
  // looks wrong" surprises.
  function handleResume() {
    pause()
  }

  return (
    <header className="flex items-center gap-3 px-4 py-2 border-b border-[#1F2937] bg-[#0A0E17] h-12 shrink-0">
      <span className="text-blue-400 font-bold text-lg mr-2 tracking-tight">NetScope</span>

      <Select value={selected} onValueChange={setSelected}>
        <SelectTrigger className="w-56 h-8">
          <SelectValue placeholder="选择网卡">{selectedLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {interfaces.map((i) => (
            <SelectItem key={i.name} value={i.name}>
              {i.description || i.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div
        className={`flex items-center gap-1 bg-[#111827] border border-[#1F2937] rounded px-2 h-8 w-64 ${
          isRunning || isPaused ? 'opacity-60' : ''
        }`}
        title={isRunning || isPaused ? '停止后才能修改过滤器' : 'BPF 过滤器'}
      >
        <Filter size={11} className="text-gray-600 shrink-0" />
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="BPF 过滤器（如 tcp port 443）"
          disabled={isRunning || isPaused}
          className="bg-transparent text-xs outline-none flex-1 text-gray-300 placeholder-gray-600 disabled:cursor-not-allowed"
        />
      </div>

      <div className="flex items-center gap-1.5 ml-auto">
        {!isRunning && !isPaused && (
          <Button size="sm" onClick={handleStart}>
            <Play size={11} className="mr-1" /> 开始
          </Button>
        )}
        {isRunning && (
          <Button size="sm" className="bg-yellow-600 hover:bg-yellow-500" onClick={pause}>
            <Pause size={11} className="mr-1" /> 暂停
          </Button>
        )}
        {isPaused && (
          <Button size="sm" className="bg-green-700 hover:bg-green-600" onClick={handleResume}>
            <Play size={11} className="mr-1" /> 继续
          </Button>
        )}
        {(isRunning || isPaused) && (
          <Button size="sm" variant="outline" onClick={stop} className="border-red-900 text-red-400 hover:bg-red-900/20">
            <Square size={11} className="mr-1" /> 停止
          </Button>
        )}

        <div className="flex items-center gap-1.5 ml-2 pl-2 border-l border-[#1F2937]">
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              isRunning ? 'bg-green-400 animate-pulse' : isPaused ? 'bg-yellow-400' : 'bg-gray-600'
            }`}
          />
          <span className="text-[11px] text-gray-500">
            {isRunning ? '正在抓包' : isPaused ? '已暂停' : '已停止'}
          </span>
        </div>

        <div className="flex items-center gap-1 ml-2 pl-2 border-l border-[#1F2937]" title={wsConnected ? 'WebSocket 已连接' : 'WebSocket 未连接'}>
          <div className={`w-1.5 h-1.5 rounded-full ${wsConnected ? 'bg-blue-400' : 'bg-red-600'}`} />
          <span className="text-[11px] text-gray-600">WS</span>
        </div>
      </div>
    </header>
  )
}

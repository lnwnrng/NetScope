import { useRef, useEffect } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { usePacketStore } from '../../store/packetStore'
import type { PacketRecord } from '../../types/packet'
import { protocolColor, formatTimestamp } from '../../lib/utils'

const COLS = [
  { key: 'id', label: '#', width: 60 },
  { key: 'timestamp', label: '时间', width: 100 },
  { key: 'src', label: '源地址', width: 160 },
  { key: 'dst', label: '目的地址', width: 160 },
  { key: 'proto', label: '协议', width: 70 },
  { key: 'length', label: '长度', width: 70 },
  { key: 'summary', label: '信息', width: undefined },
]

function getSrc(p: PacketRecord) {
  if (p.ip) return p.ip.src_ip + (p.tcp ? `:${p.tcp.src_port}` : p.udp ? `:${p.udp.src_port}` : '')
  if (p.arp) return p.arp.src_ip
  return '-'
}

function getDst(p: PacketRecord) {
  if (p.ip) return p.ip.dst_ip + (p.tcp ? `:${p.tcp.dst_port}` : p.udp ? `:${p.udp.dst_port}` : '')
  if (p.arp) return p.arp.dst_ip
  return '-'
}

function getProto(p: PacketRecord) {
  if (p.arp) return 'ARP'
  if (p.ip) return p.ip.protocol_name
  return 'Other'
}

interface Props {
  onSelect: (p: PacketRecord) => void
  selectedId: number | null
}

export function PacketTable({ onSelect, selectedId }: Props) {
  const packets = usePacketStore((s) => s.packets)
  const autoScroll = usePacketStore((s) => s.autoScroll)
  const parentRef = useRef<HTMLDivElement>(null)

  const rowVirtualizer = useVirtualizer({
    count: packets.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 24,
    overscan: 20,
  })

  useEffect(() => {
    if (autoScroll && packets.length > 0) {
      rowVirtualizer.scrollToIndex(packets.length - 1)
    }
  }, [packets.length, autoScroll])

  return (
    <div className="flex flex-col h-full bg-surface">
      <div className="flex items-center border-b border-line bg-subtle text-[10px] font-medium text-muted uppercase tracking-wider h-8 shrink-0">
        {COLS.map((col) => (
          <div
            key={col.key}
            style={{ width: col.width, flexGrow: col.width ? 0 : 1 }}
            className="px-3 truncate"
          >
            {col.label}
          </div>
        ))}
      </div>
      <div ref={parentRef} className="flex-1 overflow-auto">
        <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
          {rowVirtualizer.getVirtualItems().map((vRow) => {
            const p = packets[vRow.index]
            const proto = getProto(p)
            const color = protocolColor(proto)
            const isSelected = p.id === selectedId
            return (
              <div
                key={p.id}
                style={{
                  position: 'absolute',
                  top: vRow.start,
                  height: vRow.size,
                  width: '100%',
                }}
                onClick={() => onSelect(p)}
                className={`flex items-center text-xs cursor-pointer border-b border-line/60 ${
                  isSelected ? 'bg-accent-soft' : 'hover:bg-subtle'
                }`}
              >
                <div className="px-3 truncate text-muted font-mono" style={{ width: 60 }}>{p.id}</div>
                <div className="px-3 truncate text-ink-soft font-mono" style={{ width: 100 }}>
                  {formatTimestamp(p.timestamp)}
                </div>
                <div className="px-3 truncate text-ink font-mono" style={{ width: 160 }}>
                  {getSrc(p)}
                </div>
                <div className="px-3 truncate text-ink font-mono" style={{ width: 160 }}>
                  {getDst(p)}
                </div>
                <div className="px-3 truncate font-semibold flex items-center gap-1.5" style={{ width: 70 }}>
                  <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: color }} />
                  <span className="truncate" style={{ color }}>{proto}</span>
                </div>
                <div className="px-3 truncate text-ink-soft font-mono" style={{ width: 70 }}>
                  {p.length}
                </div>
                <div className="px-3 truncate text-ink-soft flex-1">{p.summary}</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

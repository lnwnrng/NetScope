import { X, ChevronDown, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import type { PacketRecord } from '../../types/packet'

interface FieldNode {
  label: string
  children?: FieldNode[]
  value?: string
}

function buildTree(rec: PacketRecord): FieldNode[] {
  const nodes: FieldNode[] = []

  if (rec.ethernet) {
    nodes.push({
      label: 'Ethernet Frame',
      children: [
        { label: 'Source MAC', value: rec.ethernet.src_mac },
        { label: 'Dest MAC', value: rec.ethernet.dst_mac },
        { label: 'EtherType', value: rec.ethernet.ethertype },
      ],
    })
  }
  if (rec.ip) {
    nodes.push({
      label: `IPv${rec.ip.version} Header`,
      children: [
        { label: 'Version', value: String(rec.ip.version) },
        { label: 'IHL', value: `${rec.ip.ihl} (${rec.ip.ihl * 4} bytes)` },
        { label: 'TOS', value: `0x${rec.ip.tos.toString(16).padStart(2, '0')}` },
        { label: 'Total Length', value: String(rec.ip.total_length) },
        { label: 'Identification', value: rec.ip.identification },
        { label: 'Flags', value: rec.ip.flags || 'None' },
        { label: 'Fragment Offset', value: String(rec.ip.fragment_offset) },
        { label: 'TTL', value: String(rec.ip.ttl) },
        { label: 'Protocol', value: `${rec.ip.protocol} (${rec.ip.protocol_name})` },
        { label: 'Checksum', value: rec.ip.checksum },
        { label: 'Source IP', value: rec.ip.src_ip },
        { label: 'Dest IP', value: rec.ip.dst_ip },
      ],
    })
  }
  if (rec.tcp) {
    nodes.push({
      label: 'TCP Segment',
      children: [
        { label: 'Source Port', value: String(rec.tcp.src_port) },
        { label: 'Dest Port', value: String(rec.tcp.dst_port) },
        { label: 'Sequence', value: String(rec.tcp.seq) },
        { label: 'Ack Number', value: String(rec.tcp.ack) },
        { label: 'Flags', value: rec.tcp.flags.join(', ') || 'None' },
        { label: 'Window Size', value: String(rec.tcp.window_size) },
        { label: 'Checksum', value: rec.tcp.checksum },
      ],
    })
  }
  if (rec.udp) {
    nodes.push({
      label: 'UDP Datagram',
      children: [
        { label: 'Source Port', value: String(rec.udp.src_port) },
        { label: 'Dest Port', value: String(rec.udp.dst_port) },
        { label: 'Length', value: String(rec.udp.length) },
        { label: 'Checksum', value: rec.udp.checksum },
      ],
    })
  }
  if (rec.icmp) {
    nodes.push({
      label: `ICMP — ${rec.icmp.type_name}`,
      children: [
        { label: 'Type', value: `${rec.icmp.type} (${rec.icmp.type_name})` },
        { label: 'Code', value: String(rec.icmp.code) },
        { label: 'Checksum', value: rec.icmp.checksum },
      ],
    })
  }
  if (rec.arp) {
    nodes.push({
      label: `ARP — ${rec.arp.op_name}`,
      children: [
        { label: 'Operation', value: `${rec.arp.op} (${rec.arp.op_name})` },
        { label: 'Sender MAC', value: rec.arp.src_mac },
        { label: 'Sender IP', value: rec.arp.src_ip },
        { label: 'Target MAC', value: rec.arp.dst_mac },
        { label: 'Target IP', value: rec.arp.dst_ip },
      ],
    })
  }
  return nodes
}

function TreeNode({ node, depth = 0 }: { node: FieldNode; depth?: number }) {
  const [open, setOpen] = useState(true)
  const hasChildren = node.children && node.children.length > 0
  return (
    <div style={{ paddingLeft: depth * 12 }}>
      <div
        className="flex items-center gap-1 py-0.5 px-1.5 hover:bg-subtle rounded-md cursor-pointer text-xs"
        onClick={() => hasChildren && setOpen(!open)}
      >
        {hasChildren ? (
          open
            ? <ChevronDown size={11} className="text-muted shrink-0" />
            : <ChevronRight size={11} className="text-muted shrink-0" />
        ) : (
          <span className="w-2.5 shrink-0" />
        )}
        <span className={`shrink-0 ${hasChildren ? 'text-ink font-medium' : 'text-ink-soft'}`}>{node.label}</span>
        {node.value && <span className="text-accent ml-1.5 truncate font-mono">{node.value}</span>}
      </div>
      {hasChildren && open && node.children!.map((c, i) => (
        <TreeNode key={i} node={c} depth={depth + 1} />
      ))}
    </div>
  )
}

interface Props {
  record: PacketRecord
  onClose: () => void
}

export function PacketDetail({ record, onClose }: Props) {
  const proto = record.ip?.protocol_name ?? (record.arp ? 'ARP' : 'Unknown')
  const tree = buildTree(record)

  return (
    <div className="h-full flex flex-col border-l border-line bg-surface">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-line shrink-0">
        <span className="text-xs font-semibold text-ink">PCI 字段详情</span>
        <button onClick={onClose} className="text-muted hover:text-ink transition-colors">
          <X size={15} />
        </button>
      </div>
      <div className="px-3 py-2.5 border-b border-line shrink-0 bg-subtle">
        <div className="text-[10px] text-muted font-mono">
          #{record.id} · {proto} · {record.length} bytes
        </div>
        <div className="text-xs text-ink-soft mt-1 truncate">{record.summary}</div>
      </div>
      <div className="flex-1 overflow-auto p-1.5">
        {tree.map((node, i) => <TreeNode key={i} node={node} />)}
      </div>
    </div>
  )
}

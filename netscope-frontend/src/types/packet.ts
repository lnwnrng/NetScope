export interface GeoInfo {
  city: string
  country: string
  country_code: string
  lat: number
  lon: number
  isp: string
  is_private: boolean
}

export interface EthernetInfo {
  src_mac: string
  dst_mac: string
  ethertype: string
}

export interface IPv4Info {
  version: 4 | 6
  ihl: number
  tos: number
  total_length: number
  identification: string
  flags: string
  fragment_offset: number
  ttl: number
  protocol: number
  protocol_name: string
  checksum: string
  src_ip: string
  dst_ip: string
}

export interface TCPInfo {
  src_port: number
  dst_port: number
  seq: number
  ack: number
  flags: string[]
  window_size: number
  checksum: string
}

export interface UDPInfo {
  src_port: number
  dst_port: number
  length: number
  checksum: string
}

export interface ICMPInfo {
  type: number
  code: number
  type_name: string
  checksum: string
}

export interface ARPInfo {
  op: number
  op_name: string
  src_mac: string
  src_ip: string
  dst_mac: string
  dst_ip: string
}

export interface PacketRecord {
  id: number
  timestamp: string
  length: number
  ethernet?: EthernetInfo
  ip?: IPv4Info
  tcp?: TCPInfo
  udp?: UDPInfo
  icmp?: ICMPInfo
  arp?: ARPInfo
  geo?: { src: GeoInfo | null; dst: GeoInfo | null }
  summary: string
}

export interface IPFlowStat {
  ip: string
  geo: GeoInfo | null
  packets_sent: number
  packets_recv: number
  bytes_sent: number
  bytes_recv: number
  protocols: Record<string, number>
  first_seen: string
  last_seen: string
}

export interface TimelinePoint {
  timestamp: string
  bps: number
  pps: number
}

export interface NetworkInterface {
  name: string
  description: string
  ip: string
  mac: string
}

export type WSMessage =
  | { type: 'packet'; data: PacketRecord }
  | { type: 'stats'; data: { flows: IPFlowStat[]; timeline: TimelinePoint[]; protocols: Record<string, number> } }
  | { type: 'status'; data: { state: string; count: number } }
  | { type: 'error'; data: { message: string } }

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export function formatBps(bps: number): string {
  if (bps < 1024) return `${bps} B/s`
  if (bps < 1024 * 1024) return `${(bps / 1024).toFixed(1)} KB/s`
  return `${(bps / 1024 / 1024).toFixed(1)} MB/s`
}

export const PROTOCOL_COLORS: Record<string, string> = {
  TCP: '#3B82F6',
  UDP: '#8B5CF6',
  ICMP: '#10B981',
  ICMPv6: '#34D399',
  ARP: '#F59E0B',
  IGMP: '#EC4899',
  GRE: '#06B6D4',
  ESP: '#84CC16',
  AH: '#A855F7',
  OSPF: '#F472B6',
  IPv6: '#22D3EE',
  SCTP: '#FB7185',
  Other: '#6B7280',
}

export function protocolColor(proto: string): string {
  return PROTOCOL_COLORS[proto] ?? '#6B7280'
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso)
  return (
    d.toLocaleTimeString('zh-CN', { hour12: false }) +
    '.' +
    String(d.getMilliseconds()).padStart(3, '0')
  )
}

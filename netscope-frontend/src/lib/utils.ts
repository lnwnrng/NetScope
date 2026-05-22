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
  TCP: '#3B82F6',   // blue
  UDP: '#F59E0B',   // amber
  ICMP: '#10B981',  // emerald
  ARP: '#8B5CF6',   // violet
  IPv6: '#06B6D4',  // cyan
  ICMPv6: '#6EE7B7', // light emerald
  IGMP: '#FCD34D',  // yellow
  GRE: '#F87171',   // red
  ESP: '#A78BFA',   // light violet
  AH: '#93C5FD',    // light blue
  OSPF: '#6B7280',  // gray
  SCTP: '#FB923C',  // orange
  Other: '#D1D5DB', // light gray
}

export function protocolColor(proto: string): string {
  return PROTOCOL_COLORS[proto] ?? '#D1D5DB'
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso)
  return (
    d.toLocaleTimeString('zh-CN', { hour12: false }) +
    '.' +
    String(d.getMilliseconds()).padStart(3, '0')
  )
}

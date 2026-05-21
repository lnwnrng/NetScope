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

// Single same-family slate ramp (low saturation, low contrast). Darker tones
// go to the more common protocols so they read first; everything stays in one
// hue family for a calm, monochromatic palette.
export const PROTOCOL_COLORS: Record<string, string> = {
  TCP: '#334155',
  UDP: '#64748B',
  ICMP: '#94A3B8',
  ARP: '#CBD5E1',
  IPv6: '#475569',
  ICMPv6: '#7E8B9E',
  IGMP: '#A8B4C2',
  GRE: '#5B6878',
  ESP: '#8995A6',
  AH: '#9FAAB8',
  OSPF: '#B4BECB',
  SCTP: '#D3DAE2',
  Other: '#E2E6EB',
}

export function protocolColor(proto: string): string {
  return PROTOCOL_COLORS[proto] ?? '#E2E6EB'
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso)
  return (
    d.toLocaleTimeString('zh-CN', { hour12: false }) +
    '.' +
    String(d.getMilliseconds()).padStart(3, '0')
  )
}

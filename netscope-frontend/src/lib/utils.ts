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

// Monochrome + single signature accent. TCP (most common) carries the accent;
// every other protocol is a graded neutral so the palette stays calm and legible.
export const PROTOCOL_COLORS: Record<string, string> = {
  TCP: '#2563EB',
  UDP: '#3F3F46',
  ICMP: '#71717A',
  ICMPv6: '#8E8E97',
  ARP: '#A1A1AA',
  IGMP: '#B4B4BB',
  GRE: '#52525B',
  ESP: '#6B6B73',
  AH: '#8A8A91',
  OSPF: '#9CA3AF',
  IPv6: '#52525B',
  SCTP: '#C4C4CB',
  Other: '#D4D4D8',
}

export function protocolColor(proto: string): string {
  return PROTOCOL_COLORS[proto] ?? '#D4D4D8'
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso)
  return (
    d.toLocaleTimeString('zh-CN', { hour12: false }) +
    '.' +
    String(d.getMilliseconds()).padStart(3, '0')
  )
}

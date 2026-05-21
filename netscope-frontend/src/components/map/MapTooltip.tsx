import { compactBytes } from '../../lib/chartTheme'
import { protocolColor } from '../../lib/utils'

export interface HoverNode {
  kind: 'local' | 'remote'
  ip: string
  city: string
  country: string
  countryCode: string
  isp: string
  bytesDown: number
  bytesUp: number
  packets: number
  protocols: Record<string, number>
  x: number
  y: number
}

function flagEmoji(cc: string): string {
  if (!cc || cc.length !== 2) return '🌐'
  const base = 0x1f1e6
  const A = 'A'.charCodeAt(0)
  const chars = [...cc.toUpperCase()].map((c) => base + c.charCodeAt(0) - A)
  if (chars.some((n) => n < base || n > base + 25)) return '🌐'
  return String.fromCodePoint(...chars)
}

export function MapTooltip({ node, width, height }: { node: HoverNode; width: number; height: number }) {
  const isLocal = node.kind === 'local'
  const place = [node.city, node.country].filter(Boolean).join(', ')
  const title = isLocal ? '本机 · Local' : place || node.ip

  const topProtocols = Object.entries(node.protocols)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)

  // Flip the card to the other side of the cursor when near the right/bottom edge.
  const flipX = node.x > width - 240
  const flipY = node.y > height - 180
  const style: React.CSSProperties = {
    left: node.x,
    top: node.y,
    transform: `translate(${flipX ? 'calc(-100% - 14px)' : '14px'}, ${flipY ? 'calc(-100% - 14px)' : '14px'})`,
  }

  return (
    <div
      className="pointer-events-none absolute z-20 w-56 rounded-xl border border-line bg-surface/95 backdrop-blur-sm shadow-[0_10px_40px_rgba(24,24,27,0.16)]"
      style={style}
    >
      <div className="flex items-center gap-2 px-3 pt-2.5 pb-2 border-b border-line">
        <span className="text-base leading-none">{isLocal ? '📍' : flagEmoji(node.countryCode)}</span>
        <span className="text-[13px] font-semibold text-ink truncate">{title}</span>
      </div>
      <div className="px-3 py-2 space-y-1.5">
        {!isLocal && (
          <div className="flex justify-between gap-2 text-[11px]">
            <span className="text-muted">IP</span>
            <span className="font-mono text-ink truncate">{node.ip}</span>
          </div>
        )}
        {node.isp && (
          <div className="flex justify-between gap-2 text-[11px]">
            <span className="text-muted shrink-0">ISP</span>
            <span className="text-ink-soft text-right truncate">{node.isp}</span>
          </div>
        )}
        <div className="flex justify-between gap-2 text-[11px]">
          <span className="text-muted">流量</span>
          <span className="font-mono text-ink">
            <span className="text-accent">↓{compactBytes(node.bytesDown)}</span>
            {'  '}
            <span className="text-ink-soft">↑{compactBytes(node.bytesUp)}</span>
          </span>
        </div>
        <div className="flex justify-between gap-2 text-[11px]">
          <span className="text-muted">数据包</span>
          <span className="font-mono text-ink">{node.packets.toLocaleString()}</span>
        </div>
        {topProtocols.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {topProtocols.map(([name]) => (
              <span
                key={name}
                className="inline-flex items-center gap-1 rounded-full bg-subtle px-1.5 py-0.5 text-[10px] text-ink-soft"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: protocolColor(name) }} />
                {name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

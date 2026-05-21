import { List, BarChart2, Map } from 'lucide-react'

interface SidebarProps {
  view: string
  onChange: (v: string) => void
}

const ITEMS = [
  { id: 'packets', icon: List, label: '数据包' },
  { id: 'charts', icon: BarChart2, label: '统计图' },
  { id: 'map', icon: Map, label: '地图' },
]

export function Sidebar({ view, onChange }: SidebarProps) {
  return (
    <nav className="w-20 flex flex-col items-center pt-3 gap-1.5 border-r border-line bg-surface shrink-0">
      {ITEMS.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          title={label}
          className={`w-16 h-16 flex flex-col items-center justify-center rounded-xl gap-1 text-[11px] transition-colors ${
            view === id
              ? 'bg-accent-soft text-accent font-medium'
              : 'text-muted hover:text-ink hover:bg-subtle'
          }`}
        >
          <Icon size={21} strokeWidth={view === id ? 2.1 : 1.8} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}

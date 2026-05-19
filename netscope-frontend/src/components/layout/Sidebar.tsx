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
    <nav className="w-20 flex flex-col items-center pt-3 gap-1 border-r border-[#1F2937] bg-[#0A0E17] shrink-0">
      {ITEMS.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          title={label}
          className={`w-16 h-16 flex flex-col items-center justify-center rounded-md gap-1 text-xs transition-colors ${
            view === id
              ? 'bg-blue-600/20 text-blue-400'
              : 'text-gray-500 hover:text-gray-200 hover:bg-[#111827]'
          }`}
        >
          <Icon size={22} strokeWidth={1.8} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}

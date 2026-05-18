import { useState } from 'react'
import { ChinaMap2D } from './ChinaMap2D'
import { Globe3D } from './Globe3D'
import { Map, Globe } from 'lucide-react'

export function MapContainer() {
  const [tab, setTab] = useState<'2d' | '3d'>('2d')
  const [mapMode, setMapMode] = useState<'china' | 'world'>('china')

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[#1F2937] bg-[#0A0E17] shrink-0">
        <button
          onClick={() => setTab('2d')}
          className={`flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors ${
            tab === '2d' ? 'bg-blue-600/20 text-blue-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <Map size={12} /> 2D 地图
        </button>
        <button
          onClick={() => setTab('3d')}
          className={`flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors ${
            tab === '3d' ? 'bg-blue-600/20 text-blue-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <Globe size={12} /> 3D 地球
        </button>
        {tab === '2d' && (
          <>
            <div className="w-px h-4 bg-[#1F2937] mx-1" />
            <button
              onClick={() => setMapMode('china')}
              className={`text-xs px-2 py-1 rounded transition-colors ${
                mapMode === 'china' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              中国
            </button>
            <button
              onClick={() => setMapMode('world')}
              className={`text-xs px-2 py-1 rounded transition-colors ${
                mapMode === 'world' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              世界
            </button>
          </>
        )}
      </div>
      <div className="flex-1 overflow-hidden">
        {tab === '2d' ? <ChinaMap2D mode={mapMode} /> : <Globe3D />}
      </div>
    </div>
  )
}

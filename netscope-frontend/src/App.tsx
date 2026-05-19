import { useState } from 'react'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { StatusBar } from './components/layout/StatusBar'
import { PacketTable } from './components/packets/PacketTable'
import { PacketDetail } from './components/packets/PacketDetail'
import { ChartsView } from './components/charts/ChartsView'
import { MapContainer } from './components/map/MapContainer'
import { usePacketStore } from './store/packetStore'
import { usePacketStream } from './hooks/usePacketStream'
import { useLocalGeo } from './hooks/useLocalGeo'
import type { PacketRecord } from './types/packet'

export default function App() {
  usePacketStream()
  useLocalGeo()
  const [view, setView] = useState('packets')
  const [selected, setSelected] = useState<PacketRecord | null>(null)
  const selectPacket = usePacketStore((s) => s.selectPacket)

  function handleSelect(p: PacketRecord) {
    setSelected(p)
    selectPacket(p.id)
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0A0E17]">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar view={view} onChange={setView} />
        <main className="flex-1 flex overflow-hidden">
          {view === 'packets' && (
            <>
              <div
                className="overflow-hidden flex flex-col"
                style={{ flexBasis: selected ? '60%' : '100%', flexGrow: 1, minWidth: 0 }}
              >
                <PacketTable
                  onSelect={handleSelect}
                  selectedId={selected?.id ?? null}
                />
              </div>
              {selected && (
                <div style={{ width: 340 }} className="shrink-0">
                  <PacketDetail
                    record={selected}
                    onClose={() => { setSelected(null); selectPacket(null) }}
                  />
                </div>
              )}
            </>
          )}
          {view === 'charts' && (
            <div className="flex-1 flex overflow-hidden">
              <ChartsView />
            </div>
          )}
          {view === 'map' && (
            <div className="flex-1 flex overflow-hidden">
              <MapContainer />
            </div>
          )}
        </main>
      </div>
      <StatusBar />
    </div>
  )
}

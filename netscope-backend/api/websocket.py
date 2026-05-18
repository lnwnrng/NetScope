import json
from fastapi import WebSocket, WebSocketDisconnect, APIRouter
from starlette.websockets import WebSocketState

router = APIRouter()


class ConnectionManager:
    def __init__(self):
        self.packet_connections: list[WebSocket] = []
        self.stats_connections: list[WebSocket] = []

    async def connect_packets(self, ws: WebSocket):
        await ws.accept()
        self.packet_connections.append(ws)

    async def connect_stats(self, ws: WebSocket):
        await ws.accept()
        self.stats_connections.append(ws)

    def disconnect(self, ws: WebSocket):
        self.packet_connections = [c for c in self.packet_connections if c is not ws]
        self.stats_connections = [c for c in self.stats_connections if c is not ws]

    async def broadcast_packet(self, data: dict):
        await self._broadcast(self.packet_connections, data)

    async def broadcast_stats(self, data: dict):
        await self._broadcast(self.stats_connections, data)

    async def _broadcast(self, connections: list[WebSocket], data: dict):
        msg = json.dumps(data, default=str)
        dead = []
        for ws in connections[:]:
            try:
                if ws.client_state == WebSocketState.CONNECTED:
                    await ws.send_text(msg)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


manager = ConnectionManager()


@router.websocket("/ws/packets")
async def ws_packets(websocket: WebSocket):
    await manager.connect_packets(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)


@router.websocket("/ws/stats")
async def ws_stats(websocket: WebSocket):
    await manager.connect_stats(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)

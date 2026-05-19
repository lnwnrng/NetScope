import asyncio
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routes import router as rest_router
from api.websocket import router as ws_router, manager
from capture.engine import engine
from config import config
from geo.locator import batch_lookup
from stats.flow import flow_aggregator
from stats.protocol import protocol_aggregator
from stats.timeline import timeline_aggregator


async def _packet_pusher():
    tokens = config.ws_packet_rate_limit
    last_refill = time.monotonic()
    last_status_push = 0.0

    while True:
        try:
            now = time.monotonic()
            if now - last_refill >= 1.0:
                tokens = config.ws_packet_rate_limit
                last_refill = now

            # Push a status frame ~twice per second so the UI counter stays in
            # sync with engine.session.packet_count without polling.
            if now - last_status_push >= 0.5:
                last_status_push = now
                await manager.broadcast_packet({
                    "type": "status",
                    "data": {
                        "state": engine.session.state,
                        "count": engine.session.packet_count,
                    },
                })

            packets = engine.drain()
            if not packets:
                await asyncio.sleep(0.05)
                continue

            for record in packets:
                flow_aggregator.process(record)
                timeline_aggregator.process(record.length)
                if record.ip:
                    protocol_aggregator.process(record.ip.protocol_name)
                elif record.arp:
                    # ARP packets have no IP layer but should still show in the
                    # protocol distribution pie.
                    protocol_aggregator.process("ARP")
                else:
                    protocol_aggregator.process("Other")

                if tokens > 0:
                    tokens -= 1
                    await manager.broadcast_packet(
                        {"type": "packet", "data": record.model_dump()}
                    )
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            import traceback
            print(f"[packet_pusher] error: {exc}")
            traceback.print_exc()
            await asyncio.sleep(0.1)


async def _stats_pusher():
    while True:
        try:
            await asyncio.sleep(config.stats_push_interval)
            flows = flow_aggregator.get_flows()
            points = timeline_aggregator.get_points()

            ips_without_geo = [f.ip for f in flows if f.geo is None]
            if ips_without_geo:
                geo_map = await batch_lookup(ips_without_geo[: config.geo_batch_size])
                for f in flows:
                    if f.ip in geo_map and f.geo is None:
                        g = geo_map[f.ip]
                        f.geo = g.model_dump() if g else None

            await manager.broadcast_stats({
                "type": "stats",
                "data": {
                    "flows": [f.model_dump() for f in flows],
                    "timeline": [
                        {"timestamp": p.timestamp, "bps": p.bps, "pps": p.pps}
                        for p in points
                    ],
                    "protocols": protocol_aggregator.get_distribution(),
                },
            })
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            print(f"[stats_pusher] error: {exc}")
            await asyncio.sleep(1.0)


@asynccontextmanager
async def lifespan(app: FastAPI):
    t1 = asyncio.create_task(_packet_pusher())
    t2 = asyncio.create_task(_stats_pusher())
    yield
    t1.cancel()
    t2.cancel()


app = FastAPI(title="NetScope API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(rest_router, prefix="/api")
app.include_router(ws_router)

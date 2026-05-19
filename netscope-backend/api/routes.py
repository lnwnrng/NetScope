from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel

from capture.engine import engine
from capture.session import CaptureState
from geo.locator import lookup_local_geo
from stats.flow import flow_aggregator
from stats.timeline import timeline_aggregator
from stats.protocol import protocol_aggregator

router = APIRouter()


class StartRequest(BaseModel):
    interface: str
    filter: Optional[str] = ""


def _status_payload() -> dict:
    return {
        "state": engine.session.state,
        "count": engine.session.packet_count,
        "interface": engine.session.interface,
    }


@router.get("/interfaces")
def get_interfaces():
    return engine.get_interfaces()


@router.post("/capture/start")
def capture_start(body: StartRequest):
    # Reset aggregators when starting a fresh session (stopped → capturing) OR
    # when resuming-with-a-changed-config so the protocol pie / top-N / timeline
    # don't mix stats from two different filter regimes.
    normalized = (body.filter or "").strip().lower()
    config_changed = (
        body.interface != engine.session.interface
        or normalized != engine.session.bpf_filter
    )
    if engine.session.state == CaptureState.STOPPED or config_changed:
        flow_aggregator.reset()
        timeline_aggregator.reset()
        protocol_aggregator.reset()
    engine.start(body.interface, body.filter or "")
    return _status_payload()


@router.post("/capture/stop")
def capture_stop():
    engine.stop()
    return _status_payload()


@router.post("/capture/pause")
def capture_pause():
    if engine.session.state == CaptureState.CAPTURING:
        engine.pause()
    elif engine.session.state == CaptureState.PAUSED:
        engine.resume()
    return _status_payload()


@router.get("/capture/status")
def capture_status():
    return _status_payload()


@router.get("/stats/flows")
def stats_flows():
    return [f.model_dump() for f in flow_aggregator.get_flows()]


@router.get("/stats/timeline")
def stats_timeline():
    return [
        {"timestamp": p.timestamp, "bps": p.bps, "pps": p.pps}
        for p in timeline_aggregator.get_points()
    ]


@router.get("/stats/protocols")
def stats_protocols():
    return protocol_aggregator.get_distribution()


@router.get("/local-geo")
async def get_local_geo():
    """Geo-locate the local machine's egress IP so the map can pin the green
    'Local' dot at the user's actual location instead of a hardcoded
    placeholder. First call hits ip-api; subsequent calls return the
    cached result for the lifetime of the process."""
    geo = await lookup_local_geo()
    return geo.model_dump() if geo else None

from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel

from capture.engine import engine
from capture.session import CaptureState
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
    # When transitioning from stopped → capturing, clear stale aggregator state
    # so the UI counters start from zero again.
    if engine.session.state == CaptureState.STOPPED:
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

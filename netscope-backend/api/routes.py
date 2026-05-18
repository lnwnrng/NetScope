from typing import Optional
from fastapi import APIRouter, HTTPException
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


@router.get("/interfaces")
def get_interfaces():
    return engine.get_interfaces()


@router.post("/capture/start")
def capture_start(body: StartRequest):
    engine.start(body.interface, body.filter or "")
    return {"state": engine.session.state}


@router.post("/capture/stop")
def capture_stop():
    engine.stop()
    return {"state": engine.session.state}


@router.post("/capture/pause")
def capture_pause():
    if engine.session.state == CaptureState.CAPTURING:
        engine.pause()
    elif engine.session.state == CaptureState.PAUSED:
        engine.resume()
    return {"state": engine.session.state}


@router.get("/capture/status")
def capture_status():
    return {
        "state": engine.session.state,
        "count": engine.session.packet_count,
        "interface": engine.session.interface,
    }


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

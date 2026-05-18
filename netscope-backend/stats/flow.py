import threading
from datetime import datetime, timezone
from typing import Optional

from pydantic import BaseModel
from parser.base import PacketRecord


class IPFlowStat(BaseModel):
    ip: str
    geo: Optional[dict] = None
    packets_sent: int = 0
    packets_recv: int = 0
    bytes_sent: int = 0
    bytes_recv: int = 0
    protocols: dict[str, int] = {}
    first_seen: str = ""
    last_seen: str = ""


class FlowAggregator:
    def __init__(self):
        self._flows: dict[str, IPFlowStat] = {}
        self._lock = threading.Lock()

    def process(self, record: PacketRecord) -> None:
        if not record.ip:
            return
        src, dst = record.ip.src_ip, record.ip.dst_ip
        proto = record.ip.protocol_name
        now = datetime.now(timezone.utc).isoformat(timespec="milliseconds")
        with self._lock:
            self._update(src, is_sender=True, length=record.length, proto=proto, now=now)
            self._update(dst, is_sender=False, length=record.length, proto=proto, now=now)

    def _update(self, ip: str, is_sender: bool, length: int, proto: str, now: str) -> None:
        if ip not in self._flows:
            self._flows[ip] = IPFlowStat(ip=ip, first_seen=now, last_seen=now)
        f = self._flows[ip]
        if is_sender:
            f.packets_sent += 1
            f.bytes_sent += length
        else:
            f.packets_recv += 1
            f.bytes_recv += length
        f.protocols[proto] = f.protocols.get(proto, 0) + 1
        f.last_seen = now

    def get_flows(self) -> list[IPFlowStat]:
        with self._lock:
            return list(self._flows.values())

    def reset(self) -> None:
        with self._lock:
            self._flows.clear()


flow_aggregator = FlowAggregator()

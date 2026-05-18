from enum import Enum
from dataclasses import dataclass, field
from typing import Optional


class CaptureState(str, Enum):
    STOPPED = "stopped"
    CAPTURING = "capturing"
    PAUSED = "paused"


@dataclass
class CaptureSession:
    state: CaptureState = CaptureState.STOPPED
    interface: Optional[str] = None
    bpf_filter: str = ""
    packet_count: int = 0

import threading
import time
from collections import deque
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass
class TimelinePoint:
    timestamp: str
    bps: int
    pps: int


class TimelineAggregator:
    def __init__(self, window_seconds: int = 60):
        self._window = window_seconds
        self._points: deque[TimelinePoint] = deque()
        self._current_bytes = 0
        self._current_packets = 0
        self._bucket_start = time.monotonic()
        self._lock = threading.Lock()

    def process(self, length: int) -> None:
        with self._lock:
            now = time.monotonic()
            if now - self._bucket_start >= 1.0:
                self._flush_bucket()
            self._current_bytes += length
            self._current_packets += 1

    def _flush_bucket(self) -> None:
        ts = datetime.now(timezone.utc).isoformat(timespec="milliseconds")
        self._points.append(TimelinePoint(
            timestamp=ts,
            bps=self._current_bytes,
            pps=self._current_packets,
        ))
        self._current_bytes = 0
        self._current_packets = 0
        self._bucket_start = time.monotonic()
        while len(self._points) > self._window:
            self._points.popleft()

    def get_points(self) -> list[TimelinePoint]:
        with self._lock:
            # Flush any whole seconds that have elapsed without packets so the
            # timeline keeps advancing (showing a flat zero line) during idle
            # periods instead of freezing on the last data point.
            now = time.monotonic()
            while now - self._bucket_start >= 1.0:
                self._flush_bucket()
            return list(self._points)

    def reset(self) -> None:
        with self._lock:
            self._points.clear()
            self._current_bytes = 0
            self._current_packets = 0


timeline_aggregator = TimelineAggregator()

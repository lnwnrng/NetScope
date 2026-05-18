import threading


class ProtocolAggregator:
    def __init__(self):
        self._counts: dict[str, int] = {}
        self._lock = threading.Lock()

    def process(self, protocol_name: str) -> None:
        with self._lock:
            self._counts[protocol_name] = self._counts.get(protocol_name, 0) + 1

    def get_distribution(self) -> dict[str, int]:
        with self._lock:
            return dict(self._counts)

    def reset(self) -> None:
        with self._lock:
            self._counts.clear()


protocol_aggregator = ProtocolAggregator()

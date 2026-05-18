from dataclasses import dataclass

@dataclass
class Config:
    host: str = "127.0.0.1"
    port: int = 8000
    max_packets_stored: int = 10000
    ws_packet_rate_limit: int = 100
    stats_push_interval: float = 1.0
    geo_batch_interval: float = 2.0
    geo_batch_size: int = 100
    timeline_window: int = 60

config = Config()

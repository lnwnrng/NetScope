from typing import Optional
from parser.base import UDPInfo

def parse_udp(pkt) -> Optional[UDPInfo]:
    try:
        from scapy.layers.inet import UDP
        if pkt.haslayer(UDP):
            layer = pkt[UDP]
            return UDPInfo(
                src_port=layer.sport,
                dst_port=layer.dport,
                length=layer.len or 0,
                checksum=hex(layer.chksum) if layer.chksum is not None else "0x0",
            )
    except Exception:
        pass
    return None

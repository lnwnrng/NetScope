from typing import Optional
from parser.base import TCPInfo

_TCP_FLAGS = {"F": "FIN", "S": "SYN", "R": "RST", "P": "PSH", "A": "ACK", "U": "URG"}

def parse_tcp(pkt) -> Optional[TCPInfo]:
    try:
        from scapy.layers.inet import TCP
        if pkt.haslayer(TCP):
            layer = pkt[TCP]
            flags = [name for char, name in _TCP_FLAGS.items() if char in str(layer.flags)]
            return TCPInfo(
                src_port=layer.sport,
                dst_port=layer.dport,
                seq=layer.seq,
                ack=layer.ack,
                flags=flags,
                window_size=layer.window,
                checksum=hex(layer.chksum) if layer.chksum is not None else "0x0",
            )
    except Exception:
        pass
    return None

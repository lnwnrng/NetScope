from typing import Optional
from parser.base import EthernetInfo

def parse_ethernet(pkt) -> Optional[EthernetInfo]:
    try:
        from scapy.layers.l2 import Ether
        if pkt.haslayer(Ether):
            eth = pkt[Ether]
            return EthernetInfo(
                src_mac=eth.src,
                dst_mac=eth.dst,
                ethertype=hex(eth.type),
            )
    except Exception:
        pass
    return None

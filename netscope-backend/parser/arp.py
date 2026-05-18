from typing import Optional
from parser.base import ARPInfo

_ARP_OPS = {1: "Request", 2: "Reply"}

def parse_arp(pkt) -> Optional[ARPInfo]:
    try:
        from scapy.layers.l2 import ARP
        if pkt.haslayer(ARP):
            layer = pkt[ARP]
            return ARPInfo(
                op=layer.op,
                op_name=_ARP_OPS.get(layer.op, str(layer.op)),
                src_mac=layer.hwsrc,
                src_ip=layer.psrc,
                dst_mac=layer.hwdst,
                dst_ip=layer.pdst,
            )
    except Exception:
        pass
    return None

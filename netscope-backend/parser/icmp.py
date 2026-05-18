from typing import Optional
from parser.base import ICMPInfo, _ICMP_TYPES

def parse_icmp(pkt) -> Optional[ICMPInfo]:
    try:
        from scapy.layers.inet import ICMP
        if pkt.haslayer(ICMP):
            layer = pkt[ICMP]
            return ICMPInfo(
                type=layer.type,
                code=layer.code,
                type_name=_ICMP_TYPES.get(layer.type, f"Type {layer.type}"),
                checksum=hex(layer.chksum) if layer.chksum is not None else "0x0",
            )
    except Exception:
        pass
    return None

from typing import Optional
from parser.base import IPv4Info, _PROTOCOL_NAMES

def parse_ip(pkt) -> Optional[IPv4Info]:
    try:
        from scapy.layers.inet import IP
        if pkt.haslayer(IP):
            layer = pkt[IP]
            flags_val = []
            if layer.flags.DF:
                flags_val.append("DF")
            if layer.flags.MF:
                flags_val.append("MF")
            proto = layer.proto
            return IPv4Info(
                version=layer.version or 4,
                ihl=layer.ihl or 0,
                tos=layer.tos or 0,
                total_length=layer.len or 0,
                identification=hex(layer.id) if layer.id is not None else "0x0",
                flags=" ".join(flags_val) if flags_val else "",
                fragment_offset=layer.frag or 0,
                ttl=layer.ttl or 0,
                protocol=proto,
                protocol_name=_PROTOCOL_NAMES.get(proto, str(proto)),
                checksum=hex(layer.chksum) if layer.chksum is not None else "0x0",
                src_ip=layer.src,
                dst_ip=layer.dst,
            )
    except Exception:
        pass
    return None

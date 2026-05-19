from __future__ import annotations
import itertools
from typing import Optional
from pydantic import BaseModel

_counter = itertools.count(1)

class EthernetInfo(BaseModel):
    src_mac: str
    dst_mac: str
    ethertype: str

class IPv4Info(BaseModel):
    version: int
    ihl: int
    tos: int
    total_length: int
    identification: str
    flags: str
    fragment_offset: int
    ttl: int
    protocol: int
    protocol_name: str
    checksum: str
    src_ip: str
    dst_ip: str

class TCPInfo(BaseModel):
    src_port: int
    dst_port: int
    seq: int
    ack: int
    flags: list[str]
    window_size: int
    checksum: str

class UDPInfo(BaseModel):
    src_port: int
    dst_port: int
    length: int
    checksum: str

class ICMPInfo(BaseModel):
    type: int
    code: int
    type_name: str
    checksum: str

class ARPInfo(BaseModel):
    op: int
    op_name: str
    src_mac: str
    src_ip: str
    dst_mac: str
    dst_ip: str

class GeoInfo(BaseModel):
    city: str
    country: str
    country_code: str
    lat: float
    lon: float
    isp: str
    is_private: bool

class GeoField(BaseModel):
    src: Optional[GeoInfo] = None
    dst: Optional[GeoInfo] = None

class PacketRecord(BaseModel):
    id: int
    timestamp: str
    length: int
    ethernet: Optional[EthernetInfo] = None
    ip: Optional[IPv4Info] = None
    tcp: Optional[TCPInfo] = None
    udp: Optional[UDPInfo] = None
    icmp: Optional[ICMPInfo] = None
    arp: Optional[ARPInfo] = None
    geo: Optional[GeoField] = None
    summary: str

_PROTOCOL_NAMES = {
    1: "ICMP",
    2: "IGMP",
    6: "TCP",
    17: "UDP",
    41: "IPv6",
    47: "GRE",
    50: "ESP",
    51: "AH",
    58: "ICMPv6",
    89: "OSPF",
    132: "SCTP",
}
_ICMP_TYPES = {0: "Echo Reply", 3: "Dest Unreachable", 8: "Echo Request", 11: "Time Exceeded"}

def _build_summary(ip, tcp, udp, icmp, arp) -> str:
    if arp:
        return f"ARP {arp.op_name} {arp.src_ip} → {arp.dst_ip}"
    if not ip:
        return "Unknown"
    src, dst = ip.src_ip, ip.dst_ip
    if tcp:
        flags = ",".join(tcp.flags) or "-"
        return f"TCP {src}:{tcp.src_port} → {dst}:{tcp.dst_port} [{flags}]"
    if udp:
        return f"UDP {src}:{udp.src_port} → {dst}:{udp.dst_port}"
    if icmp:
        return f"ICMP {src} → {dst} {icmp.type_name}"
    return f"{ip.protocol_name} {src} → {dst}"

def parse_packet(pkt) -> PacketRecord:
    from parser.ethernet import parse_ethernet
    from parser.ip import parse_ip
    from parser.tcp import parse_tcp
    from parser.udp import parse_udp
    from parser.icmp import parse_icmp
    from parser.arp import parse_arp
    from datetime import datetime, timezone

    ts = datetime.now(timezone.utc).isoformat(timespec='milliseconds')
    length = len(pkt)
    eth = parse_ethernet(pkt)
    ip = parse_ip(pkt)
    tcp = parse_tcp(pkt)
    udp = parse_udp(pkt)
    icmp = parse_icmp(pkt)
    arp = parse_arp(pkt)
    summary = _build_summary(ip, tcp, udp, icmp, arp)

    return PacketRecord(
        id=next(_counter),
        timestamp=ts,
        length=length,
        ethernet=eth,
        ip=ip,
        tcp=tcp,
        udp=udp,
        icmp=icmp,
        arp=arp,
        summary=summary,
    )

import pytest
from scapy.layers.l2 import Ether, ARP
from scapy.layers.inet import IP, TCP, UDP, ICMP
from parser.base import parse_packet

def make_tcp_pkt():
    return (Ether(src="aa:bb:cc:dd:ee:01", dst="aa:bb:cc:dd:ee:02") /
            IP(src="192.168.1.1", dst="8.8.8.8", ttl=64, id=0x1234) /
            TCP(sport=54321, dport=443, flags="S", seq=1000, ack=0))

def make_udp_pkt():
    return (Ether() / IP(src="10.0.0.1", dst="1.1.1.1") /
            UDP(sport=12345, dport=53))

def make_icmp_pkt():
    return Ether() / IP(src="192.168.0.1", dst="8.8.4.4") / ICMP(type=8, code=0)

def make_arp_pkt():
    return Ether() / ARP(op=1, psrc="192.168.1.2", pdst="192.168.1.1")

def test_tcp_record():
    rec = parse_packet(make_tcp_pkt())
    assert rec.ip is not None
    assert rec.ip.src_ip == "192.168.1.1"
    assert rec.ip.dst_ip == "8.8.8.8"
    assert rec.ip.ttl == 64
    assert rec.ip.protocol == 6
    assert rec.ip.protocol_name == "TCP"
    assert rec.ip.identification == "0x1234"
    assert rec.tcp is not None
    assert rec.tcp.src_port == 54321
    assert rec.tcp.dst_port == 443
    assert "SYN" in rec.tcp.flags
    assert rec.ethernet is not None
    assert "SYN" in rec.summary

def test_udp_record():
    rec = parse_packet(make_udp_pkt())
    assert rec.udp is not None
    assert rec.udp.dst_port == 53
    assert rec.ip.protocol_name == "UDP"

def test_icmp_record():
    rec = parse_packet(make_icmp_pkt())
    assert rec.icmp is not None
    assert rec.icmp.type == 8
    assert rec.icmp.type_name == "Echo Request"

def test_arp_record():
    rec = parse_packet(make_arp_pkt())
    assert rec.arp is not None
    assert rec.arp.op_name == "Request"
    assert "ARP" in rec.summary

def test_ids_are_unique():
    pkts = [parse_packet(make_tcp_pkt()) for _ in range(5)]
    ids = [p.id for p in pkts]
    assert len(set(ids)) == 5

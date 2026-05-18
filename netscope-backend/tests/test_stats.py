import pytest
from stats.flow import FlowAggregator
from stats.timeline import TimelineAggregator
from stats.protocol import ProtocolAggregator
from parser.base import PacketRecord, IPv4Info, TCPInfo


def make_record(src="1.2.3.4", dst="5.6.7.8", proto=6, proto_name="TCP", length=100):
    return PacketRecord(
        id=1,
        timestamp="2026-01-01T00:00:00.000+00:00",
        length=length,
        ip=IPv4Info(
            version=4, ihl=5, tos=0, total_length=length,
            identification="0x1", flags="", fragment_offset=0,
            ttl=64, protocol=proto, protocol_name=proto_name,
            checksum="0x0", src_ip=src, dst_ip=dst,
        ),
        tcp=TCPInfo(
            src_port=1234, dst_port=80, seq=0, ack=0,
            flags=["SYN"], window_size=65535, checksum="0x0",
        ),
        summary=f"TCP {src}:1234 → {dst}:80 [SYN]",
    )


def test_flow_sent_recv():
    agg = FlowAggregator()
    agg.process(make_record(src="1.2.3.4", dst="5.6.7.8", length=200))
    flows = {f.ip: f for f in agg.get_flows()}
    assert flows["1.2.3.4"].packets_sent == 1
    assert flows["1.2.3.4"].bytes_sent == 200
    assert flows["5.6.7.8"].packets_recv == 1
    assert flows["5.6.7.8"].bytes_recv == 200


def test_flow_protocol_tracking():
    agg = FlowAggregator()
    agg.process(make_record(proto_name="TCP"))
    agg.process(make_record(proto_name="UDP"))
    flows = {f.ip: f for f in agg.get_flows()}
    assert flows["1.2.3.4"].protocols.get("TCP") == 1
    assert flows["1.2.3.4"].protocols.get("UDP") == 1


def test_timeline_accumulates():
    agg = TimelineAggregator(window_seconds=60)
    agg.process(500)
    agg.process(300)
    assert agg._current_bytes == 800
    assert agg._current_packets == 2


def test_protocol_distribution():
    agg = ProtocolAggregator()
    for _ in range(5):
        agg.process("TCP")
    agg.process("UDP")
    dist = agg.get_distribution()
    assert dist["TCP"] == 5
    assert dist["UDP"] == 1

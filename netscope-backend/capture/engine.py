import queue
import threading
from typing import Optional

from capture.session import CaptureSession, CaptureState
from parser.base import parse_packet, PacketRecord


class CaptureEngine:
    def __init__(self):
        self.session = CaptureSession()
        self._sniffer = None
        self._packet_queue: queue.Queue[PacketRecord] = queue.Queue()
        self._lock = threading.Lock()

    def get_interfaces(self) -> list[dict]:
        from scapy.all import IFACES
        result = []
        for name, iface in IFACES.items():
            try:
                result.append({
                    "name": name,
                    "description": getattr(iface, "description", name),
                    "ip": getattr(iface, "ip", ""),
                    "mac": getattr(iface, "mac", ""),
                })
            except Exception:
                pass
        return result

    def start(self, interface: str, bpf_filter: str = "") -> None:
        with self._lock:
            if self.session.state == CaptureState.CAPTURING:
                return
            from scapy.all import AsyncSniffer
            # BPF keywords (tcp/udp/icmp/arp/host/port/...) are case-sensitive
            # lowercase in libpcap. Normalize so user-typed "TCP" still works.
            normalized = (bpf_filter or "").strip().lower()
            self.session.interface = interface
            self.session.bpf_filter = normalized
            self.session.state = CaptureState.CAPTURING

            self._sniffer = AsyncSniffer(
                iface=interface,
                filter=normalized or None,
                prn=self._on_packet,
                store=False,
            )
            self._sniffer.start()

    def pause(self) -> None:
        with self._lock:
            if self.session.state == CaptureState.CAPTURING:
                self.session.state = CaptureState.PAUSED

    def resume(self) -> None:
        with self._lock:
            if self.session.state == CaptureState.PAUSED:
                self.session.state = CaptureState.CAPTURING

    def stop(self) -> None:
        with self._lock:
            if self._sniffer and self._sniffer.running:
                self._sniffer.stop()
            self._sniffer = None
            self.session.state = CaptureState.STOPPED
            self.session.packet_count = 0

    def _on_packet(self, pkt) -> None:
        if self.session.state != CaptureState.CAPTURING:
            return
        try:
            record = parse_packet(pkt)
            self.session.packet_count += 1
            self._packet_queue.put_nowait(record)
        except Exception:
            pass

    def drain(self) -> list[PacketRecord]:
        packets = []
        try:
            while True:
                packets.append(self._packet_queue.get_nowait())
        except queue.Empty:
            pass
        return packets


engine = CaptureEngine()

import queue
import threading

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

            # BPF keywords (tcp/udp/icmp/arp/host/port/...) are case-sensitive
            # lowercase in libpcap. Normalize so a user-typed "TCP" still works.
            normalized = (bpf_filter or "").strip().lower()

            # Fast path: resuming from paused with the *exact* same config —
            # just flip state back, the existing sniffer is fine.
            if (
                self.session.state == CaptureState.PAUSED
                and interface == self.session.interface
                and normalized == self.session.bpf_filter
                and self._sniffer is not None
                and self._sniffer.running
            ):
                self.session.state = CaptureState.CAPTURING
                return

            # Otherwise (stopped, or paused with a different filter/iface) we
            # *must* tear down the previous sniffer before spawning a new one.
            # Without this, the old AsyncSniffer keeps running in its thread
            # with its original filter and feeds packets through alongside
            # the new sniffer — which is exactly what made `udp` still emit
            # TCP/ARP/Other after the user changed the filter mid-session.
            self._teardown_sniffer_locked()
            # Discard any packets the old sniffer queued but the pusher had
            # not drained yet, so the next session starts from a clean slate.
            self._drain_queue_locked()

            from scapy.all import AsyncSniffer
            self.session.interface = interface
            self.session.bpf_filter = normalized
            self.session.state = CaptureState.CAPTURING
            self.session.packet_count = 0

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
            self._teardown_sniffer_locked()
            self._drain_queue_locked()
            self.session.state = CaptureState.STOPPED
            self.session.packet_count = 0

    def _teardown_sniffer_locked(self) -> None:
        """Stop and discard the current sniffer. Caller must hold self._lock."""
        if self._sniffer is None:
            return
        try:
            if self._sniffer.running:
                self._sniffer.stop()
        except Exception:
            pass
        self._sniffer = None

    def _drain_queue_locked(self) -> None:
        """Empty any queued packets left over from a previous session."""
        try:
            while True:
                self._packet_queue.get_nowait()
        except queue.Empty:
            pass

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

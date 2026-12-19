# -*- coding: utf-8 -*-
"""BeamNG.drive - protocollo OutGauge via UDP (Opzioni > Other > Protocols)."""
import math
import socket
import struct
import threading
import time

from .base import empty_frame, gear_str

OG_FMT = "<I4sHBBfffffffIIfff16s16s"
OG_SIZE = struct.calcsize(OG_FMT)
DL_FULLBEAM, DL_HANDBRAKE, DL_PITSPEED, DL_TC = 1 << 1, 1 << 2, 1 << 3, 1 << 4
DL_SIGNAL_L, DL_SIGNAL_R, DL_ABS = 1 << 5, 1 << 6, 1 << 10
DL_LOWBEAM = 1 << 11
DL_SHIFT, DL_OILWARN, DL_BATTERY = 1 << 0, 1 << 8, 1 << 9


class BeamNGReader:
    ids = ("beamng",)
    exes = ("beamng.drive.x64.exe", "beamng.drive.exe", "beamng.tech.x64.exe")
    name = "BeamNG"

    def __init__(self, port):
        self.port = port
        self.last = None
        self.last_time = 0
        self.max_seen = 0
        threading.Thread(target=self.listen, daemon=True).start()

    def listen(self):
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.bind(("0.0.0.0", self.port))
        except OSError as e:
            print("BeamNG: impossibile aprire la porta UDP", self.port, "-", e)
            return
        while True:
            data, _ = sock.recvfrom(256)
            if len(data) >= OG_SIZE:
                self.last = struct.unpack_from(OG_FMT, data)
                self.last_time = time.time()

    def close(self):
        pass

    def read(self, procs):
        if not self.last or time.time() - self.last_time > 2:
            return None
        (_t, _car, _fl, gear, _pl, speed, rpm, turbo, eng_t, fuel, _op, oil_t,
         avail, on, thr, brk, clu, _d1, _d2) = self.last
        self.max_seen = max(self.max_seen, rpm)
        f = empty_frame()
        f["game"], f["gameId"] = self.name, "beamng"
        f["car"], f["carKey"] = "BeamNG", "beamng"
        f["rpm"] = rpm
        f["maxRpm"] = max(3000.0, math.ceil(self.max_seen / 500.0) * 500)
        f["shiftRpm"] = self.max_seen * 0.95 if self.max_seen > 2000 else 0
        f["gear"] = gear_str(gear - 1)
        f["speed"] = speed * 3.6
        f["throttle"], f["brake"], f["clutch"] = thr, brk, clu
        f["fuel"], f["fuelMax"], f["fuelPct"] = fuel * 100, 100, True
        f["turbo"] = turbo
        f["waterTemp"] = eng_t or None
        f["oilTemp"] = oil_t or None
        f["lights"] = bool(on & DL_LOWBEAM) if avail & DL_LOWBEAM else None
        f["highBeam"] = bool(on & DL_FULLBEAM) if avail & DL_FULLBEAM else None
        f["handbrake"] = bool(on & DL_HANDBRAKE) if avail & DL_HANDBRAKE else None
        f["signalL"] = bool(on & DL_SIGNAL_L)
        f["signalR"] = bool(on & DL_SIGNAL_R)
        f["pitLimiter"] = bool(on & DL_PITSPEED) if avail & DL_PITSPEED else None
        f["tc"] = (1 if on & DL_TC else 0) if avail & DL_TC else None
        f["abs"] = (1 if on & DL_ABS else 0) if avail & DL_ABS else None
        f["shiftUp"] = bool(on & DL_SHIFT)
        f["warnOil"] = bool(on & DL_OILWARN) if avail & DL_OILWARN else None
        f["warnBattery"] = bool(on & DL_BATTERY) if avail & DL_BATTERY else None
        f["engineOn"] = rpm > 300
        return f

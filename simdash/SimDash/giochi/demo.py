# -*- coding: utf-8 -*-
"""Dati finti per provare la pagina senza nessun gioco aperto."""
import math
import os
import time

from .base import empty_frame, fmt_ms


class DemoReader:
    ids = ("demo",)
    exes = ()
    name = "Demo"

    def __init__(self):
        self.t0 = time.time()
        self.bias = 56.0

    def close(self):
        pass

    def key(self, role):
        """Nella demo le frecce del ripartitore cambiano davvero il valore."""
        if role == "biasUp":
            self.bias = min(70.0, self.bias + 0.5)
        elif role == "biasDown":
            self.bias = max(45.0, self.bias - 0.5)

    def read(self, procs):
        t = time.time() - self.t0
        cyc = (t % 6) / 6
        gear = 1 + int((t % 36) / 6)
        f = empty_frame()
        f.update({
            "game": "Demo", "gameId": "demo", "car": os.environ.get("SIMDASH_DEMO_CAR", "Auto di prova"),
            "carKey": os.environ.get("SIMDASH_DEMO_CAR", "demo"),
            "rpm": 4000 + 7500 * cyc, "maxRpm": 12000, "shiftRpm": 11300,
            "gear": str(gear), "speed": 60 + gear * 35 + cyc * 30,
            "throttle": 1 if cyc < 0.85 else 0, "brake": 0.9 if cyc > 0.88 else 0,
            "clutch": 0, "steer": math.sin(t / 2) * 0.4,
            "fuel": 60 - (t / 20) % 60, "fuelMax": 110, "fuelPerLap": 2.6,
            "brakeBias": self.bias, "tc": 3, "abs": 2, "engineMap": 1,
            "drs": (t % 20) > 14, "drsAvail": (t % 20) > 10, "pitLimiter": False,
            "ers": 0.5 + 0.5 * math.sin(t / 7), "waterTemp": 92, "oilTemp": 104,
            "tyreTemp": [85 + 5 * math.sin(t / 3 + k) for k in range(4)],
            "brakeTemp": [420 + 80 * math.sin(t / 2 + k) for k in range(4)],
            "tyrePress": [27.5, 27.6, 27.2, 27.3], "pressUnit": "psi",
            "gLat": math.sin(t / 2) * 2.5, "gLon": (-3 if cyc > 0.88 else 0.8),
            "lap": 1 + int(t / 90), "position": 3,
            "lapCur": fmt_ms((t % 90) * 1000), "lapLast": "1:29.871", "lapBest": "1:28.904",
            "delta": math.sin(t / 9) * 0.6,
            "lights": False, "highBeam": False, "signalL": (t % 10) < 3, "signalR": False,
            "speedLimit": 90, "cruise": True, "cruiseSpeed": 85, "retarder": 2, "retarderMax": 5,
            "engineBrake": True, "airPressure": 8.6,
        })
        return f

# -*- coding: utf-8 -*-
"""Automobilista 2 - memoria condivisa in formato Project CARS 2 ("$pcars2$").
Nel gioco: Opzioni > Sistema > Memoria condivisa = Project CARS 2."""
from .base import Buf, DeltaTracker, SharedMem, Staleness, bias_front, empty_frame, fmt_s, gear_str

O = dict(gameState=8, viewed=20, numPart=24, participants=28, carName=6444,
         carClass=6508, bestLap=6716, lastLap=6720, curTime=6724, carFlags=6816,
         oilTemp=6820, waterTemp=6828, fuelLevel=6840, fuelCap=6844, speed=6848,
         rpm=6852, maxRpm=6856, brake=6860, throttle=6864, clutch=6868, steer=6872,
         gear=6876, absActive=6888, boost=6904, localAcc=6956, tyreTemp=7072, brakeTemp=7184,
         seq=7320, airPressure=7372, brakeBias=19380, turboPressure=19384)
PART_SIZE = 100
PART = dict(lapDist=80, position=84, lapsDone=88, curLap=92)
NEED = 19388
# mGameState: 2 in gara, 3 in pausa, 4 nel menu col tempo che scorre
IN_GAME = (2, 3, 4)
CAR_HEADLIGHT, CAR_ENGINE_ACTIVE, CAR_ENGINE_WARNING = 1, 2, 4
CAR_SPEED_LIMITER, CAR_ABS, CAR_HANDBRAKE, CAR_TCS = 8, 16, 32, 64


class AMS2Reader:
    ids = ("ams2",)
    exes = ("ams2avx.exe", "ams2.exe")
    name = "Automobilista 2"

    def __init__(self):
        self.mem = SharedMem("$pcars2$")
        self.st = Staleness(5)
        self.delta = DeltaTracker()   # AMS2 non dà il delta: lo calcolo io

    def close(self):
        self.mem.close()

    def read(self, procs):
        if not self.mem.open():
            return None
        for _ in range(3):  # numero dispari = il gioco sta scrivendo, riprova
            b = Buf(self.mem.read(NEED))
            if len(b.d) < NEED:
                return None
            if b.u(O["seq"]) % 2 == 0:
                break
        if b.u(O["gameState"]) not in IN_GAME:
            return None
        if self.st.stale((b.f(O["rpm"]), b.f(O["speed"]), b.u(O["seq"]))):
            self.close()
            return None
        f = empty_frame()
        f["game"], f["gameId"] = self.name, "ams2"
        f["car"] = b.s(O["carName"], 64)
        f["carKey"] = "ams2:" + f["car"]
        f["carClass"] = b.s(O["carClass"], 64)
        f["rpm"], f["maxRpm"] = b.f(O["rpm"]), b.f(O["maxRpm"])
        f["shiftRpm"] = f["maxRpm"] * 0.96
        f["gear"] = gear_str(b.i(O["gear"]))
        f["speed"] = b.f(O["speed"]) * 3.6
        f["throttle"], f["brake"] = b.f(O["throttle"]), b.f(O["brake"])
        f["clutch"], f["steer"] = b.f(O["clutch"]), b.f(O["steer"])
        cap = b.f(O["fuelCap"])
        f["fuel"] = b.f(O["fuelLevel"]) * cap if cap > 0 else None
        f["fuelMax"] = cap or None
        f["brakeBias"] = bias_front(b.f(O["brakeBias"]))
        flags = b.u(O["carFlags"])
        f["lights"] = bool(flags & CAR_HEADLIGHT)
        f["pitLimiter"] = bool(flags & CAR_SPEED_LIMITER)
        f["handbrake"] = bool(flags & CAR_HANDBRAKE)
        f["abs"] = "ON" if flags & CAR_ABS else "OFF"
        f["tc"] = "ON" if flags & CAR_TCS else "OFF"
        f["engineOn"] = bool(flags & CAR_ENGINE_ACTIVE)
        f["warnWater"] = bool(flags & CAR_ENGINE_WARNING)
        f["absActive"] = bool(b.u8(O["absActive"]))
        f["waterTemp"] = b.f(O["waterTemp"]) or None
        f["oilTemp"] = b.f(O["oilTemp"]) or None
        tp = b.f(O["turboPressure"])
        f["turbo"] = tp if tp > 0 else None
        acc = b.fs(O["localAcc"], 3)
        f["gLat"], f["gLon"] = acc[0] / 9.81, -acc[2] / 9.81
        f["tyreTemp"] = [round(x, 1) for x in b.fs(O["tyreTemp"], 4)]
        f["brakeTemp"] = [round(x, 1) for x in b.fs(O["brakeTemp"], 4)]
        f["tyrePress"] = [round(x, 1) for x in b.fs(O["airPressure"], 4)]
        f["pressUnit"] = "psi"
        f["lapCur"] = fmt_s(b.f(O["curTime"]))
        f["lapLast"] = fmt_s(b.f(O["lastLap"]))
        f["lapBest"] = fmt_s(b.f(O["bestLap"]))
        v = b.i(O["viewed"])
        if 0 <= v < 64:
            pbase = O["participants"] + v * PART_SIZE
            f["position"] = b.u(pbase + PART["position"]) or None
            f["lap"] = b.u(pbase + PART["curLap"]) or None
            f["delta"] = self.delta.update(f["carKey"], b.f(pbase + PART["lapDist"]), b.f(O["curTime"]))
        return f

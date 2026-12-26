# -*- coding: utf-8 -*-
"""iRacing - SDK ufficiale in memoria condivisa (irsdk). Le variabili sono
descritte dal gioco stesso, quindi le cerchiamo per nome."""
import re
import struct

from .base import Buf, SharedMem, empty_frame, fmt_s, gear_str

STATUS_CONNECTED = 1
TYPES = {0: ("c", 1), 1: ("?", 1), 2: ("i", 4), 3: ("I", 4), 4: ("f", 4), 5: ("d", 8)}
PIT_LIMITER = 0x10


class IRacingReader:
    ids = ("iracing",)
    exes = ("iracingsim64dx11.exe", "iracingsim64.exe")
    name = "iRacing"

    def __init__(self):
        self.mem = SharedMem("Local\\IRSDKMemMapFileName")
        self.vars = {}
        self.vars_key = None
        self.session_update = -1
        self.info = {}

    def close(self):
        self.mem.close()
        self.vars, self.vars_key, self.session_update = {}, None, -1

    def _load_vars(self, h):
        num, off = h.i(24), h.i(28)
        raw = self.mem.read(num * 144, off)
        out = {}
        for k in range(num):
            b = k * 144
            typ, voff, count = struct.unpack_from("<iii", raw, b)
            name = raw[b + 16:b + 48].split(b"\0")[0].decode("latin-1")
            out[name] = (typ, voff, count)
        self.vars = out

    def _load_session(self, h):
        length, off = h.i(16), h.i(20)
        text = self.mem.read(length, off).split(b"\0")[0].decode("latin-1", "replace")
        info = {}
        m = re.search(r"DriverCarIdx:\s*(\d+)", text)
        idx = m.group(1) if m else None
        for key in ("DriverCarRedLine", "DriverCarSLShiftRPM", "DriverCarFuelMaxLtr"):
            m = re.search(key + r":\s*([\d.]+)", text)
            if m:
                info[key] = float(m.group(1))
        if idx is not None:
            m = re.search(r"-\s*CarIdx:\s*%s\b(.*?)(?:\n\s*-\s*CarIdx:|\Z)" % idx, text, re.S)
            if m:
                c = re.search(r"CarScreenName:\s*(.+)", m.group(1))
                p = re.search(r"CarPath:\s*(\S+)", m.group(1))
                info["car"] = c.group(1).strip() if c else ""
                info["carPath"] = p.group(1).strip() if p else info.get("car", "")
        self.info = info

    def read(self, procs):
        if not self.mem.open():
            return None
        h = Buf(self.mem.read(112))
        if len(h.d) < 112 or not (h.i(4) & STATUS_CONNECTED):
            return None
        key = (h.i(24), h.i(28))
        if key != self.vars_key:
            self._load_vars(h)
            self.vars_key = key
        if h.i(12) != self.session_update:
            self._load_session(h)
            self.session_update = h.i(12)
        num_buf, buf_len = h.i(32), h.i(36)
        bufs = [(h.i(48 + n * 16), h.i(52 + n * 16)) for n in range(min(num_buf, 4))]
        _, boff = max(bufs)
        data = self.mem.read(buf_len, boff)

        def v(name, default=None):
            d = self.vars.get(name)
            if not d:
                return default
            fmt, size = TYPES[d[0]]
            return struct.unpack_from("<" + fmt, data, d[1])[0]

        if not v("IsOnTrack", False) and not v("IsOnTrackCar", False):
            return None
        f = empty_frame()
        f["game"], f["gameId"] = self.name, "iracing"
        f["car"] = self.info.get("car", "")
        f["carKey"] = "iracing:" + self.info.get("carPath", f["car"])
        f["rpm"] = v("RPM", 0)
        red = self.info.get("DriverCarRedLine", 0)
        f["maxRpm"] = red
        f["shiftRpm"] = v("PlayerCarSLShiftRPM") or self.info.get("DriverCarSLShiftRPM") or red * 0.96
        f["gear"] = gear_str(v("Gear", 0))
        f["speed"] = v("Speed", 0) * 3.6
        f["throttle"], f["brake"] = v("Throttle", 0), v("Brake", 0)
        f["clutch"] = 1 - v("Clutch", 1)  # in iRacing 1 = frizione innestata
        f["steer"] = v("SteeringWheelAngle", 0) / 7.0
        f["fuel"] = v("FuelLevel")
        f["fuelMax"] = self.info.get("DriverCarFuelMaxLtr")
        f["brakeBias"] = v("dcBrakeBias")
        tc, ab = v("dcTractionControl"), v("dcABS")
        f["tc"] = round(tc) if tc is not None else None
        f["abs"] = round(ab) if ab is not None else None
        em = v("dcEngineMapping") or v("dcFuelMixture")
        f["engineMap"] = round(em) if em is not None else None
        drs = v("DRS_Status")
        if drs is not None:
            f["drs"], f["drsAvail"] = drs == 3, drs >= 2
        p2 = v("P2P_Status")
        if p2 is not None:
            f["p2pAvail"], f["p2p"] = True, bool(p2)
            c = v("P2P_Count")
            f["p2pLeft"] = int(c) if c is not None and c >= 0 else None
        for k, var in (("tcOn", "dcTractionControlToggle"), ("absOn", "dcABSToggle"),
                       ("flashLights", "dcHeadlightFlash"), ("wipers", "dcToggleWindshieldWipers")):
            x = v(var)
            if x is not None:
                f[k] = bool(x)
        warn = v("EngineWarnings", 0) or 0
        f["pitLimiter"] = bool(warn & PIT_LIMITER)
        f["warnWater"] = bool(warn & 0x01)
        f["warnFuel"] = bool(warn & 0x02)
        f["warnOil"] = bool(warn & 0x04)
        f["engineOn"] = not (warn & 0x08)
        f["revLimiter"] = bool(warn & 0x20)
        sh = v("ShiftIndicatorPct")
        f["shiftUp"] = bool(sh is not None and sh >= 0.95)
        f["waterTemp"], f["oilTemp"] = v("WaterTemp"), v("OilTemp")
        f["gLat"] = (v("LatAccel", 0) or 0) / 9.81
        f["gLon"] = (v("LongAccel", 0) or 0) / 9.81
        f["lap"] = v("Lap")
        pos = v("PlayerCarPosition")
        f["position"] = pos if pos and pos > 0 else None
        f["lapCur"] = fmt_s(v("LapCurrentLapTime"))
        f["lapLast"] = fmt_s(v("LapLastLapTime"))
        f["lapBest"] = fmt_s(v("LapBestLapTime"))
        if v("LapDeltaToBestLap_OK"):
            f["delta"] = v("LapDeltaToBestLap")
        return f

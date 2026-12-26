# -*- coding: utf-8 -*-
"""Strumenti comuni per leggere la telemetria dei giochi su Windows."""
import ctypes
import threading
import struct
import sys
import time

IS_WIN = sys.platform.startswith("win")


def empty_frame():
    """Tutti i dati che la pagina sull'iPad sa mostrare. None = non disponibile."""
    return {
        "game": None, "gameId": None, "connected": False, "car": "", "carKey": "",
        "rpm": 0, "maxRpm": 0, "shiftRpm": 0, "gear": "N", "speed": 0,
        "throttle": 0, "brake": 0, "clutch": 0, "steer": 0,
        "fuel": None, "fuelMax": None, "fuelPerLap": None, "fuelPct": False,
        "brakeBias": None, "tc": None, "abs": None, "engineMap": None,
        "drs": None, "drsAvail": None, "p2p": None, "p2pAvail": None, "p2pLeft": None, "pitRequest": None, "tcOn": None, "absOn": None, "pitLimiter": None, "ers": None,
        "lights": None, "highBeam": None, "handbrake": None,
        "signalL": None, "signalR": None, "hazard": None, "wipers": None,
        "waterTemp": None, "oilTemp": None, "turbo": None,
        "tyreTemp": None, "brakeTemp": None, "tyrePress": None,
        "gLat": 0, "gLon": 0,
        "lap": None, "position": None, "lapCur": None, "lapLast": None, "lapBest": None,
        "delta": None,
        # camion
        "speedLimit": None, "cruise": None, "cruiseSpeed": None, "retarder": None,
        "retarderMax": None, "engineBrake": None, "airPressure": None, "diffLock": None,
        "beacon": None, "liftAxle": None,
        # spie e stati
        "engineOn": None, "ignition": None, "tcActive": None, "absActive": None,
        "rainLights": None, "flashLights": None, "revLimiter": None, "shiftUp": None,
        "warnFuel": None, "warnOil": None, "warnWater": None, "warnBattery": None,
        "warnAir": None, "fuelRange": None, "fuelAvg": None, "carClass": None,
        "pressUnit": None, "lapInvalid": None,
        "hint": "",
    }


def gear_str(g):
    if g < 0:
        return "R"
    if g == 0:
        return "N"
    return str(g)


def fmt_ms(ms):
    if ms is None or ms <= 0 or ms > 3600000 * 5:
        return None
    s = ms / 1000.0
    return "%d:%06.3f" % (int(s // 60), s % 60)


def fmt_s(s):
    return fmt_ms(s * 1000) if s and s > 0 else None


def cstr(b):
    """Stringa C (byte terminati da zero) -> testo."""
    return bytes(b).split(b"\0")[0].decode("utf-8", "replace").strip()


def kelvin_fix(v):
    """Alcuni giochi danno le temperature in Kelvin."""
    if v is None:
        return None
    return v - 273.15 if v > 200 else v


def bias_front(v):
    """Riporta il ripartitore come % anteriore. Accetta frazione 0-1 di un asse;
    le auto vere frenano sempre di più davanti, quindi se arriva < 0.5 è la quota
    posteriore."""
    if v is None or not (0.05 < v < 0.95):
        return None
    if v < 0.5:
        v = 1 - v
    return v * 100


class Buf:
    """Lettura comoda di numeri da un blocco di byte."""

    def __init__(self, data, base=0):
        self.d, self.b = data, base

    def i(self, off):
        return struct.unpack_from("<i", self.d, self.b + off)[0]

    def u(self, off):
        return struct.unpack_from("<I", self.d, self.b + off)[0]

    def h(self, off):
        return struct.unpack_from("<h", self.d, self.b + off)[0]

    def b8(self, off):
        return struct.unpack_from("<b", self.d, self.b + off)[0]

    def u8(self, off):
        return self.d[self.b + off]

    def f(self, off):
        return struct.unpack_from("<f", self.d, self.b + off)[0]

    def d64(self, off):
        return struct.unpack_from("<d", self.d, self.b + off)[0]

    def fs(self, off, n):
        return list(struct.unpack_from("<%df" % n, self.d, self.b + off))

    def s(self, off, n):
        return cstr(self.d[self.b + off:self.b + off + n])

    def ws(self, off, n):
        raw = self.d[self.b + off:self.b + off + n * 2]
        return raw.decode("utf-16-le", "replace").split("\0")[0].strip()


class SharedMem:
    """Apre (senza mai crearla) una memoria condivisa di Windows in sola lettura."""
    FILE_MAP_READ = 0x0004

    def __init__(self, name):
        self.name = name
        self.handle = None
        self.ptr = None
        self.size = 0

    def open(self):
        if not IS_WIN:
            return False
        if self.ptr:
            return True
        k32 = ctypes.windll.kernel32
        k32.OpenFileMappingW.restype = ctypes.c_void_p
        k32.OpenFileMappingW.argtypes = [ctypes.c_uint32, ctypes.c_int, ctypes.c_wchar_p]
        k32.MapViewOfFile.restype = ctypes.c_void_p
        k32.MapViewOfFile.argtypes = [ctypes.c_void_p, ctypes.c_uint32, ctypes.c_uint32,
                                      ctypes.c_uint32, ctypes.c_size_t]
        h = k32.OpenFileMappingW(self.FILE_MAP_READ, False, self.name)
        if not h:
            return False
        p = k32.MapViewOfFile(h, self.FILE_MAP_READ, 0, 0, 0)  # 0 = tutta la memoria
        if not p:
            k32.CloseHandle(ctypes.c_void_p(h))
            return False
        self.handle, self.ptr = h, p
        self.size = self._region_size(p)
        return True

    @staticmethod
    def _region_size(p):
        class MBI(ctypes.Structure):
            _fields_ = [("BaseAddress", ctypes.c_void_p), ("AllocationBase", ctypes.c_void_p),
                        ("AllocationProtect", ctypes.c_uint32), ("PartitionId", ctypes.c_uint16),
                        ("RegionSize", ctypes.c_size_t), ("State", ctypes.c_uint32),
                        ("Protect", ctypes.c_uint32), ("Type", ctypes.c_uint32)]
        mbi = MBI()
        k32 = ctypes.windll.kernel32
        k32.VirtualQuery.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_size_t]
        if k32.VirtualQuery(ctypes.c_void_p(p), ctypes.byref(mbi), ctypes.sizeof(mbi)):
            return mbi.RegionSize
        return 4096

    def close(self):
        if not IS_WIN or not self.ptr:
            return
        k32 = ctypes.windll.kernel32
        k32.UnmapViewOfFile.argtypes = [ctypes.c_void_p]
        k32.UnmapViewOfFile(ctypes.c_void_p(self.ptr))
        k32.CloseHandle(ctypes.c_void_p(self.handle))
        self.handle = self.ptr = None
        self.size = 0

    def read(self, length, offset=0):
        """Legge 'length' byte (mai oltre la fine della memoria)."""
        length = max(0, min(length, self.size - offset))
        return ctypes.string_at(self.ptr + offset, length) if length else b""


class Staleness:
    """Capisce se un contatore del gioco si è fermato (gioco chiuso o bloccato)."""

    def __init__(self, timeout=3.0):
        self.last = None
        self.when = 0
        self.timeout = timeout

    def stale(self, value):
        now = time.time()
        if value != self.last:
            self.last, self.when = value, now
        return now - self.when > self.timeout


# --------------------------------------------------------------------------
# Elenco dei programmi in esecuzione (per sapere quale gioco è aperto)
# --------------------------------------------------------------------------
_PROC = {}
_PROC_LOCK = threading.Lock()


def _proc_api():
    """Prepara una volta sola la struttura e i tipi delle funzioni di Windows. Prima venivano rifatti a ogni
    chiamata: con due thread insieme uno sovrascriveva i tipi dell'altro e il lettore dei giochi si fermava."""
    if not _PROC:
        from ctypes import wintypes

        class PE32(ctypes.Structure):
            _fields_ = [("dwSize", wintypes.DWORD), ("cntUsage", wintypes.DWORD),
                        ("th32ProcessID", wintypes.DWORD), ("th32DefaultHeapID", ctypes.c_void_p),
                        ("th32ModuleID", wintypes.DWORD), ("cntThreads", wintypes.DWORD),
                        ("th32ParentProcessID", wintypes.DWORD), ("pcPriClassBase", ctypes.c_long),
                        ("dwFlags", wintypes.DWORD), ("szExeFile", ctypes.c_wchar * 260)]
        k32 = ctypes.WinDLL("kernel32", use_last_error=True)   # copia nostra: nessun altro ne cambia i tipi
        k32.CreateToolhelp32Snapshot.restype = ctypes.c_void_p
        k32.CreateToolhelp32Snapshot.argtypes = [wintypes.DWORD, wintypes.DWORD]
        k32.Process32FirstW.argtypes = [ctypes.c_void_p, ctypes.POINTER(PE32)]
        k32.Process32NextW.argtypes = [ctypes.c_void_p, ctypes.POINTER(PE32)]
        k32.CloseHandle.argtypes = [ctypes.c_void_p]
        _PROC.update(PE32=PE32, k32=k32)
    return _PROC["PE32"], _PROC["k32"]


def running_processes():
    if not IS_WIN:
        return set()
    try:
        with _PROC_LOCK:
            PE32, k32 = _proc_api()
            snap = k32.CreateToolhelp32Snapshot(2, 0)
            if not snap or snap == ctypes.c_void_p(-1).value:
                return set()
            names = set()
            try:
                e = PE32()
                e.dwSize = ctypes.sizeof(PE32)
                ok = k32.Process32FirstW(snap, ctypes.byref(e))
                while ok:
                    names.add(e.szExeFile.lower())
                    ok = k32.Process32NextW(snap, ctypes.byref(e))
            finally:
                k32.CloseHandle(snap)
            return names
    except Exception as ex:
        print("Elenco programmi non riuscito:", ex)
        return set()


class DeltaTracker:
    """Delta sul giro migliore per i giochi che non lo danno: confronta il tempo del giro in corso
    con quello del giro migliore (fatto in questa sessione) allo stesso punto della pista."""
    def __init__(self):
        self.key, self.cur, self.best, self.best_t, self.prev = None, [], None, None, (-1.0, -1.0)

    def update(self, key, dist, t):
        if key != self.key:
            self.__init__()
            self.key = key
        if dist is None or t is None or t <= 0 or dist < 0:
            return None
        pd, pt = self.prev
        if t + 0.5 < pt or dist + 200 < pd:      # giro nuovo: tempo o distanza ripartiti da zero
            lap_t = pt
            if len(self.cur) > 20 and self.cur[0][0] < 50 and (self.best_t is None or lap_t < self.best_t):
                self.best, self.best_t = self.cur, lap_t
            self.cur = []
        if not self.cur or dist > self.cur[-1][0] + 1:
            self.cur.append((dist, t))
        self.prev = (dist, t)
        if not self.best or dist > self.best[-1][0]:
            return None
        b = self.best
        lo, hi = 0, len(b) - 1
        while hi - lo > 1:                        # ricerca del punto nel giro migliore
            mid = (lo + hi) // 2
            if b[mid][0] <= dist:
                lo = mid
            else:
                hi = mid
        (d0, t0), (d1, t1) = b[lo], b[hi]
        tb = t0 if d1 == d0 else t0 + (t1 - t0) * (dist - d0) / (d1 - d0)
        return round(t - tb, 3)

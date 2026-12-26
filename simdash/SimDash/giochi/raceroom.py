# -*- coding: utf-8 -*-
"""RaceRoom Racing Experience - API ufficiale r3e.h (versione 3.x, pack 1)."""
import math

from .base import Buf, SharedMem, Staleness, empty_frame, fmt_ms, gear_str

O = {
    "version_major": 0, "game_paused": 20, "game_in_menus": 24,
    "ticks": 44, "position": 988, "completed_laps": 1028, "current_lap_valid": 1032,
    "delta_best_self": 1132, "turbo_pressure": 1496, "tire_pressure": 1712,
    "lap_best": 1068, "lap_prev": 1084, "lap_cur": 1100,
    "car_name": 1196, "model_id": 1268,
    "car_speed": 1392, "engine_rps": 1396, "max_engine_rps": 1400, "upshift_rps": 1404,
    "gear": 1408, "local_acc": 1440, "fuel_left": 1456, "fuel_capacity": 1460,
    "fuel_per_lap": 1464, "engine_temp": 1480, "engine_oil_temp": 1484,
    "throttle": 1500, "brake": 1508, "clutch": 1516, "steer": 1524,
    "abs": 1536, "tc": 1540, "drs_equipped": 1556, "drs_available": 1560,
    "pit_state": 904, "slot_id": 1288, "num_cars": 2008, "drivers": 2012,
    "ptp_available": 1576, "ptp_engaged": 1580, "ptp_amount_left": 1584,
    "drs_engaged": 1568, "pit_limiter": 1572, "brake_bias": 1596,
    "battery_soc": 1608, "abs_setting": 1616, "headlights": 1620,
    "tc_setting": 1936, "engine_map_setting": 1940, "tc_percent": 1948,
    "tire_temp": 1744, "brake_temp": 1856,
}
RPS_TO_RPM = 60.0 / (2 * math.pi)


DRIVER_SIZE = 328
DRIVERS_END = 2012 + 128 * DRIVER_SIZE


class RaceRoomReader:
    ids = ("r3e",)
    exes = ("rrre64.exe", "rrre.exe")
    name = "RaceRoom"

    def __init__(self):
        self.mem = SharedMem("$R3E")
        self.st = Staleness()
        self.warned = False

    def close(self):
        self.mem.close()

    def read(self, procs):
        if not self.mem.open():
            return None
        b = Buf(self.mem.read(DRIVERS_END))
        if len(b.d) < 2000:
            return None
        i = lambda k: b.i(O[k])
        fl = lambda k, o=0: b.f(O[k] + o)
        if i("version_major") != 3 and not self.warned:
            print("ATTENZIONE: versione memoria RaceRoom", i("version_major"))
            self.warned = True
        if self.st.stale(i("ticks")):
            self.close()
            return None
        if i("game_in_menus") == 1 and i("game_paused") != 1:
            return None
        f = empty_frame()
        f["game"], f["gameId"] = self.name, "r3e"
        f["car"] = b.s(O["car_name"], 64)
        f["carKey"] = "r3e:%d" % i("model_id")
        f["rpm"] = max(0, fl("engine_rps") * RPS_TO_RPM)
        f["maxRpm"] = max(0, fl("max_engine_rps") * RPS_TO_RPM)
        up = fl("upshift_rps")
        f["shiftRpm"] = up * RPS_TO_RPM if up > 0 else f["maxRpm"] * 0.96
        g = i("gear")
        f["gear"] = "-" if g == -2 else gear_str(g)
        f["speed"] = max(0, fl("car_speed") * 3.6)
        f["throttle"] = max(0, fl("throttle"))
        f["brake"] = max(0, fl("brake"))
        f["clutch"] = max(0, fl("clutch"))
        f["steer"] = fl("steer")
        fuel, cap = fl("fuel_left"), fl("fuel_capacity")
        f["fuel"] = fuel if fuel >= 0 else None
        f["fuelMax"] = cap if cap > 0 else None
        fpl = fl("fuel_per_lap")
        f["fuelPerLap"] = fpl if fpl > 0 else None
        bb = fl("brake_bias")  # quota verso il POSTERIORE
        f["brakeBias"] = (1 - bb) * 100 if 0 < bb < 1 else None
        # "tc"/"abs" sono gli aiuti (-1 = no, 0 = spento, 1 = acceso, 5 = sta intervenendo);
        # il livello scelto in macchina è in traction_control_setting / abs_setting
        tc, ab = i("tc"), i("abs")
        tcs, abss = i("tc_setting"), i("abs_setting")
        f["tc"] = tcs if tcs >= 0 else (None if tc < 0 else ("OFF" if tc == 0 else "ON"))
        f["abs"] = abss if abss >= 0 else (None if ab < 0 else ("OFF" if ab == 0 else "ON"))
        f["tcActive"] = tc == 5 if tc >= 0 else None
        f["absActive"] = ab == 5 if ab >= 0 else None
        em = i("engine_map_setting")
        f["engineMap"] = em if em >= 0 else None
        soc = fl("battery_soc")
        f["ers"] = soc / 100 if soc >= 0 else None
        hl = i("headlights")
        f["lights"] = None if hl < 0 else hl >= 1
        f["flashLights"] = None if hl < 0 else hl == 2
        ps = i("pit_state")                   # 1 = sosta chiesta, 2-4 = in corsia box / alla piazzola
        f["pitRequest"] = None if ps < 0 else ps == 1
        # quadro e motore: sono nei dati del pilota (elenco di tutte le auto), cerco la mia
        me, n = i("slot_id"), min(max(i("num_cars"), 0), 128)
        for k in range(n):
            base = O["drivers"] + k * DRIVER_SIZE
            if base + DRIVER_SIZE > len(b.d):
                break
            if b.i(base + 92) == me:
                es = b.i(base + 300)          # -1 = n/d, 0 spento, 1 quadro, 2 avviamento, 3 in moto
                if es >= 0:
                    f["ignition"], f["engineOn"] = es >= 1, es == 3
                break
        if i("drs_equipped") == 1:
            f["drs"] = i("drs_engaged") == 1
        # Push to pass / Overtake: 1 = c'è (2 = in carica, 3 = carico), -1 = la vettura non ce l'ha
        pa = i("ptp_available")
        if pa >= 1:
            f["p2pAvail"] = True
            f["p2p"] = i("ptp_engaged") == 1
            left = i("ptp_amount_left")
            f["p2pLeft"] = left if left >= 0 else None
            f["drsAvail"] = i("drs_available") == 1
        pl = i("pit_limiter")
        f["pitLimiter"] = None if pl < 0 else pl == 1
        et, ot = fl("engine_temp"), fl("engine_oil_temp")
        f["waterTemp"] = et if et > 0 else None
        f["oilTemp"] = ot if ot > 0 else None
        tt = [fl("tire_temp", n * 24 + 4) for n in range(4)]  # temperatura al centro
        f["tyreTemp"] = [round(x, 1) for x in tt] if tt[0] > 0 else None
        bt = [fl("brake_temp", n * 16) for n in range(4)]
        f["brakeTemp"] = [round(x, 1) for x in bt] if bt[0] > 0 else None
        f["gLat"] = fl("local_acc") / 9.81
        f["gLon"] = -fl("local_acc", 8) / 9.81
        f["lap"] = i("completed_laps") + 1
        f["position"] = i("position")
        f["lapCur"] = fmt_ms(fl("lap_cur") * 1000)
        f["lapLast"] = fmt_ms(fl("lap_prev") * 1000)
        f["lapBest"] = fmt_ms(fl("lap_best") * 1000)
        d = fl("delta_best_self")             # -1000 = non disponibile
        f["delta"] = round(d, 3) if -900 < d < 900 and f["lapBest"] else None
        f["lapInvalid"] = i("current_lap_valid") == 0
        tb = fl("turbo_pressure")             # bar
        f["turbo"] = tb if tb > 0 else None
        tp = [fl("tire_pressure", n * 4) for n in range(4)]   # kPa
        if tp[0] > 0:
            f["tyrePress"] = [round(x * 0.145038, 1) for x in tp]
            f["pressUnit"] = "psi"
        return f

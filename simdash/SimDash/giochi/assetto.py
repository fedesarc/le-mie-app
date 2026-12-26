# -*- coding: utf-8 -*-
"""Assetto Corsa, Assetto Corsa Competizione, Assetto Corsa Rally (memoria
"acpmf_") e Assetto Corsa EVO (memoria "acevo_pmf_").
Le posizioni dei dati vengono dalla documentazione ufficiale Kunos
della memoria condivisa (AC 1.x, ACC 1.8.12, ACE v1)."""
from .base import (Buf, DeltaTracker, SharedMem, Staleness, bias_front, empty_frame, fmt_ms,
                   gear_str, kelvin_fix)

# ---- pagina "physics" (uguale nei 4 giochi per questa parte) ----
P = dict(packetId=0, gas=4, brake=8, fuel=12, gear=16, rpms=20, steer=24, speed=28,
         accG=44, wheelsPressure=88, tyreCore=152, tc=204, pitLimiter=248, abs=252,
         kersCharge=256, turbo=276, drsAvailable=340, drsEnabled=344, brakeTemp=348,
         clutch=364, brakeBias=564, p2pActivations=580, p2pStatus=584, currentMaxRpm=588, waterTemp=712,
         ignitionOn=772, starterEngineOn=776, isEngineRunning=780)

# ---- pagina "graphics" di AC / ACC / Rally (stringhe UTF-16) ----
G = dict(status=4, completedLaps=132, position=136, iCurrentTime=140, iLastTime=144,
         iBestTime=148, normalizedCarPosition=248)
G_ACC = dict(TC=1268, EngineMap=1276, ABS=1280, fuelXLap=1284, rainLights=1288, flashingLights=1292,
             lightsStage=1296, wiperLV=1304, iDeltaLapTime=1360,
             directionLightsLeft=1492, directionLightsRight=1496)
ACC_GRAPHICS_SIZE = 1588

# ---- pagina "static" di AC / ACC / Rally ----
S = dict(carModel=68, maxRpm=412, maxFuel=416)

# Correzione del ripartitore che il cruscotto di ACC aggiunge per ogni auto
# (documentazione ACC, appendice 4). Punti percentuali.
ACC_BIAS_OFFSET = {
    "alpine_a110_gt4": -15, "amr_v12_vantage_gt3": -7, "amr_v8_vantage_gt3": -7,
    "amr_v8_vantage_gt4": -20, "audi_r8_gt4": -15, "audi_r8_lms": -14,
    "audi_r8_lms_evo": -14, "audi_r8_lms_evo_ii": -14, "bentley_continental_gt3_2016": -7,
    "bentley_continental_gt3_2018": -7, "bmw_m2_cs_racing": -17, "bmw_m4_gt3": -14,
    "bmw_m4_gt4": -22, "bmw_m6_gt3": -15, "chevrolet_camaro_gt4r": -18,
    "ferrari_488_challenge_evo": -13, "ferrari_488_gt3": -17, "ferrari_488_gt3_evo": -17,
    "ginetta_g55_gt4": -18, "honda_nsx_gt3": -14, "honda_nsx_gt3_evo": -14, "jaguar_g3": -7,
    "ktm_xbow_gt4": -20, "lamborghini_gallardo_rex": -14, "lamborghini_huracan_gt3": -14,
    "lamborghini_huracan_gt3_evo": -14, "lamborghini_huracan_st": -14,
    "lamborghini_huracan_st_evo2": -14, "lexus_rc_f_gt3": -14, "maserati_mc_gt4": -15,
    "mclaren_570s_gt4": -9, "mclaren_650s_gt3": -17, "mclaren_720s_gt3": -17,
    "mercedes_amg_gt3": -14, "mercedes_amg_gt3_evo": -14, "mercedes_amg_gt4": -20,
    "nissan_gt_r_gt3_2017": -15, "nissan_gt_r_gt3_2018": -15,
    "porsche_718_cayman_gt4_mr": -20, "porsche_991_gt3_r": -21,
    "porsche_991ii_gt3_cup": -5, "porsche_991ii_gt3_r": -21, "porsche_992_gt3_cup": -5,
}

AC_EXES = {
    "ac": ("acs.exe", "acs_x86.exe"),
    "acc": ("ac2-win64-shipping.exe", "acc.exe"),
    "acr": ("acr.exe", "acrally.exe"),
}
NAMES = {"ac": "Assetto Corsa", "acc": "Assetto Corsa Competizione", "acr": "Assetto Corsa Rally"}


def which_ac(procs):
    for gid, exes in AC_EXES.items():
        if procs & set(exes):
            return gid
    return "ac"


class AssettoReader:
    """AC, ACC e AC Rally condividono le stesse memorie."""
    ids = ("ac", "acc", "acr")
    exes = AC_EXES["ac"] + AC_EXES["acc"] + AC_EXES["acr"]

    def __init__(self):
        self.phy = SharedMem("Local\\acpmf_physics")
        self.gfx = SharedMem("Local\\acpmf_graphics")
        self.sta = SharedMem("Local\\acpmf_static")
        self.st = Staleness()
        self.name = "Assetto Corsa"
        self.delta = DeltaTracker()   # Assetto Corsa (il primo) non dà il delta: lo calcolo io

    def close(self):
        for m in (self.phy, self.gfx, self.sta):
            m.close()

    def read(self, procs):
        if not (self.phy.open() and self.gfx.open() and self.sta.open()):
            self.close()
            return None
        p = Buf(self.phy.read(800))
        g_raw = self.gfx.read(ACC_GRAPHICS_SIZE)
        g = Buf(g_raw)
        s = Buf(self.sta.read(420))
        if len(p.d) < 568 or len(g.d) < 152 or len(s.d) < 420:
            return None
        if self.st.stale(p.i(P["packetId"])):
            self.close()
            return None
        if g.i(G["status"]) == 0:
            return None
        gid = which_ac(procs)
        rally = gid == "acr"
        extended = gid in ("acc", "acr") and len(g.d) >= ACC_GRAPHICS_SIZE
        f = empty_frame()
        f["game"], f["gameId"] = NAMES[gid], gid
        car = s.ws(S["carModel"], 33)
        f["car"], f["carKey"] = car, gid + ":" + car
        mx = s.i(S["maxRpm"])
        if mx <= 0 and len(p.d) >= 592:
            mx = p.i(P["currentMaxRpm"])
        f["rpm"], f["maxRpm"] = p.i(P["rpms"]), max(0, mx)
        f["shiftRpm"] = int(mx * 0.96) if mx > 0 else 0
        f["gear"] = gear_str(p.i(P["gear"]) - 1)
        f["speed"] = p.f(P["speed"])
        f["throttle"], f["brake"] = p.f(P["gas"]), p.f(P["brake"])
        cl = p.f(P["clutch"])
        f["clutch"] = cl if 0 <= cl <= 1 else 0
        f["steer"] = p.f(P["steer"])
        f["fuel"], f["fuelMax"] = p.f(P["fuel"]), (s.f(S["maxFuel"]) or None)
        raw_bias = p.f(P["brakeBias"])
        if gid == "acc" and raw_bias > 0:
            raw_bias += ACC_BIAS_OFFSET.get(car, 0) / 100.0
        f["brakeBias"] = bias_front(raw_bias)
        f["drs"] = bool(p.i(P["drsEnabled"]))
        f["drsAvail"] = bool(p.i(P["drsAvailable"]))
        f["pitLimiter"] = bool(p.i(P["pitLimiter"]))
        kc = p.f(P["kersCharge"])
        f["ers"] = kc if kc > 0 else None
        f["turbo"] = p.f(P["turbo"])
        f["tyreTemp"] = [round(kelvin_fix(x), 1) for x in p.fs(P["tyreCore"], 4)]
        f["brakeTemp"] = [round(kelvin_fix(x), 1) for x in p.fs(P["brakeTemp"], 4)]
        f["tyrePress"] = [round(x, 1) for x in p.fs(P["wheelsPressure"], 4)]
        f["pressUnit"] = "psi"
        acc = p.fs(P["accG"], 3)
        f["gLat"], f["gLon"] = acc[0], acc[2]
        f["lap"] = g.i(G["completedLaps"]) + 1
        f["position"] = g.i(G["position"])
        f["lapCur"] = fmt_ms(g.i(G["iCurrentTime"]))
        f["lapLast"] = fmt_ms(g.i(G["iLastTime"]))
        f["lapBest"] = fmt_ms(g.i(G["iBestTime"]))
        if extended:
            # ACC e Rally: livelli impostati di TC/ABS/mappa, luci, tergicristalli
            f["tc"], f["abs"] = g.i(G_ACC["TC"]), g.i(G_ACC["ABS"])
            f["engineMap"] = g.i(G_ACC["EngineMap"]) + 1
            fpl = g.f(G_ACC["fuelXLap"])
            f["fuelPerLap"] = fpl if fpl > 0 else None
            ls = g.i(G_ACC["lightsStage"])
            f["lights"], f["highBeam"] = ls >= 1, ls >= 2
            f["wipers"] = g.i(G_ACC["wiperLV"]) > 0
            f["rainLights"] = bool(g.i(G_ACC["rainLights"]))
            f["flashLights"] = bool(g.i(G_ACC["flashingLights"]))
            f["tcActive"] = p.f(P["tc"]) > 0
            f["absActive"] = p.f(P["abs"]) > 0
            f["signalL"] = bool(g.i(G_ACC["directionLightsLeft"]))
            f["signalR"] = bool(g.i(G_ACC["directionLightsRight"]))
            d = g.i(G_ACC["iDeltaLapTime"])
            f["delta"] = d / 1000.0 if abs(d) < 600000 else None
            wt = p.f(P["waterTemp"]) if len(p.d) >= 716 else 0
            f["waterTemp"] = kelvin_fix(wt) if wt > 0 else None
            # ACC: quadro e motore
            if len(p.d) >= 784:
                f["ignition"] = bool(p.i(P["ignitionOn"]))
                f["engineOn"] = bool(p.i(P["isEngineRunning"]))
        else:
            # Push to pass (auto che ce l'hanno): attivazioni rimaste e stato (0 = no, 1 = attivo)
            acts = p.i(P["p2pActivations"])
            if acts > 0 or p.i(P["p2pStatus"]) == 1:
                f["p2pAvail"], f["p2p"], f["p2pLeft"] = True, p.i(P["p2pStatus"]) == 1, max(acts, 0)
            # Assetto Corsa (il primo) dà solo se TC/ABS sono attivi, non il livello
            f["tc"] = "ON" if p.f(P["tc"]) > 0 else "OFF"
            f["abs"] = "ON" if p.f(P["abs"]) > 0 else "OFF"
            if len(g.d) >= 252:
                pos = g.f(G["normalizedCarPosition"])
                ct = g.i(G["iCurrentTime"])
                if 0 <= pos <= 1:
                    f["delta"] = self.delta.update(f["carKey"], pos * 10000, ct / 1000.0)
        if rally:
            f["drs"] = f["drsAvail"] = None
        return f


# ---------------------------------------------------------------------------
# Assetto Corsa EVO
# ---------------------------------------------------------------------------
EG = dict(status=4, rpm=40, revLimiter=42, shiftUp=43, tcActive=45, absActive=46,
          ignition=49, engineOn=50, drsAvailable=53, waterTemp=116, oilTemp=120, delta=184,
          lapCur=188, fuel=196, tyre=220, instr=1488, elec=1872, pos=2388,
          lapLast=2396, lapBest=2400, carModel=3086, fuelPerLap=3856, maxFuel=3928)
EG_TYRE = dict(press=8, temp=12, brakeTemp=16)
EG_ELEC = dict(tc=0, abs=2, bias=8, map=12, drsOpen=30, pitLimiter=38)
EG_INSTR = dict(lights=0, wiper=3, rain=4, left=5, right=6, flashing=7, hazard=8)
EVO_GRAPHICS_NEED = 3932


class EvoReader:
    ids = ("acevo",)
    exes = ("assettocorsaevo.exe",)
    name = "Assetto Corsa EVO"

    def __init__(self):
        self.phy = SharedMem("Local\\acevo_pmf_physics")
        self.gfx = SharedMem("Local\\acevo_pmf_graphics")
        self.st = Staleness()

    def close(self):
        self.phy.close()
        self.gfx.close()

    def read(self, procs):
        if not (self.phy.open() and self.gfx.open()):
            self.close()
            return None
        p = Buf(self.phy.read(800))
        g = Buf(self.gfx.read(EVO_GRAPHICS_NEED))
        if len(p.d) < 800 or len(g.d) < EVO_GRAPHICS_NEED:
            return None
        if self.st.stale(p.i(P["packetId"])):
            self.close()
            return None
        if g.i(EG["status"]) == 0:
            return None
        e = EG["elec"]
        ins = EG["instr"]
        f = empty_frame()
        f["game"], f["gameId"] = self.name, "acevo"
        car = g.s(EG["carModel"], 33)
        f["car"], f["carKey"] = car, "acevo:" + car
        mx = p.i(P["currentMaxRpm"])
        f["rpm"], f["maxRpm"] = p.i(P["rpms"]), max(0, mx)
        f["shiftRpm"] = int(mx * 0.96) if mx > 0 else 0
        f["gear"] = gear_str(p.i(P["gear"]) - 1)
        f["speed"] = p.f(P["speed"])
        f["throttle"], f["brake"] = p.f(P["gas"]), p.f(P["brake"])
        cl = p.f(P["clutch"])
        f["clutch"] = cl if 0 <= cl <= 1 else 0
        f["steer"] = p.f(P["steer"])
        f["fuel"] = g.f(EG["fuel"])
        mf = g.f(EG["maxFuel"])
        f["fuelMax"] = mf if mf > 0 else None
        fpl = g.f(EG["fuelPerLap"])
        f["fuelPerLap"] = fpl if fpl > 0 else None
        f["brakeBias"] = bias_front(p.f(P["brakeBias"]))
        f["tc"], f["abs"] = g.b8(e + EG_ELEC["tc"]), g.b8(e + EG_ELEC["abs"])
        f["engineMap"] = g.b8(e + EG_ELEC["map"])
        f["pitLimiter"] = bool(g.u8(e + EG_ELEC["pitLimiter"]))
        f["drs"] = bool(g.u8(e + EG_ELEC["drsOpen"]))
        f["drsAvail"] = bool(g.u8(EG["drsAvailable"]))
        f["lights"] = g.b8(ins + EG_INSTR["lights"]) > 0
        f["highBeam"] = g.b8(ins + EG_INSTR["lights"]) > 1
        f["wipers"] = g.b8(ins + EG_INSTR["wiper"]) > 0
        f["signalL"] = bool(g.u8(ins + EG_INSTR["left"]))
        f["signalR"] = bool(g.u8(ins + EG_INSTR["right"]))
        f["hazard"] = bool(g.u8(ins + EG_INSTR["hazard"]))
        f["rainLights"] = bool(g.u8(ins + EG_INSTR["rain"]))
        f["flashLights"] = bool(g.u8(ins + EG_INSTR["flashing"]))
        for k in ("revLimiter", "shiftUp", "tcActive", "absActive", "ignition", "engineOn"):
            f[k] = bool(g.u8(EG[k]))
        f["waterTemp"] = g.b8(EG["waterTemp"]) or None
        f["oilTemp"] = g.f(EG["oilTemp"]) or None
        f["turbo"] = p.f(P["turbo"])
        tyres = [EG["tyre"] + 256 * k for k in range(4)]
        f["tyreTemp"] = [round(g.f(t + EG_TYRE["temp"]), 1) for t in tyres]
        f["brakeTemp"] = [round(g.f(t + EG_TYRE["brakeTemp"]), 1) for t in tyres]
        f["tyrePress"] = [round(g.f(t + EG_TYRE["press"]), 1) for t in tyres]
        f["pressUnit"] = "psi"
        acc = p.fs(P["accG"], 3)
        f["gLat"], f["gLon"] = acc[0], acc[1]  # in EVO l'ordine è laterale, longitudinale, verticale
        f["position"] = g.u(EG["pos"]) or None
        f["lapCur"] = fmt_ms(g.i(EG["lapCur"]))
        f["lapLast"] = fmt_ms(g.i(EG["lapLast"]))
        f["lapBest"] = fmt_ms(g.i(EG["lapBest"]))
        d = g.i(EG["delta"])
        f["delta"] = d / 1000.0 if abs(d) < 600000 and f["lapBest"] else None
        return f

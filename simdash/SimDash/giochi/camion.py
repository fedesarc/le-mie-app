# -*- coding: utf-8 -*-
"""Euro Truck Simulator 2 e American Truck Simulator - plugin di telemetria
"scs-sdk-plugin" (RenCloud), memoria "Local\\SCSTelemetry"."""
from .base import Buf, SharedMem, Staleness, empty_frame

O = dict(sdkActive=0, paused=4, time=8, game=52, gears=68, retarderSteps=76,
         retarderLevel=108, gear=504, gearDash=508, fuelCapacity=704, rpmMax=740,
         speed=948, rpm=952, steer=956, throttle=960, brake=964, clutch=968,
         cruiseSpeed=988, airPressure=992, brakeTemp=996, fuel=1000, fuelAvg=1004,
         fuelRange=1008, oilPressure=1016, oilTemp=1020, waterTemp=1024, speedLimit=1068,
         parkBrake=1566, motorBrake=1567, warnAir=1568, airEmergency=1569, warnFuel=1570, warnAdblue=1571, warnOil=1572,
         warnWater=1573, warnBattery=1574, electric=1575, engineOn=1576, wipers=1577,
         signalL=1578, signalR=1579, blinkL=1580, blinkR=1581, parking=1582, lowBeam=1583, highBeam=1584,
         beacon=1585, brakeLight=1586, reverse=1587, hazard=1588, cruise=1589, diffLock=1608, liftAxle=1609, trailerLift=1611, trailerOn=6080,
         truckBrand=2364, truckName=2492)
NEED = 2560


class SCSReader:
    ids = ("ets2", "ats")
    exes = ("eurotrucks2.exe", "amtrucks.exe")
    name = "Euro Truck Simulator 2"

    def __init__(self):
        self.mem = SharedMem("Local\\SCSTelemetry")
        self.st = Staleness(4)

    def close(self):
        self.mem.close()

    def read(self, procs):
        if not self.mem.open():
            return None
        b = Buf(self.mem.read(O["trailerOn"] + 1))
        if len(b.d) < NEED or not b.u8(O["sdkActive"]):
            return None
        if self.st.stale(struct_time(b)):
            self.close()
            return None
        ats = b.u(O["game"]) == 2 or "amtrucks.exe" in procs
        gid = "ats" if ats else "ets2"
        f = empty_frame()
        f["game"] = "American Truck Simulator" if ats else "Euro Truck Simulator 2"
        f["gameId"] = gid
        brand, model = b.s(O["truckBrand"], 64), b.s(O["truckName"], 64)
        f["car"] = (brand + " " + model).strip()
        f["carKey"] = gid + ":" + f["car"]
        f["rpm"] = max(0.0, b.f(O["rpm"]))
        mx = b.f(O["rpmMax"])
        f["maxRpm"] = mx if mx > 0 else 2500
        f["shiftRpm"] = 0
        g = b.i(O["gearDash"])
        f["gear"] = "N" if g == 0 else ("R%d" % -g if g < 0 else str(g))
        sp = b.f(O["speed"]) * 3.6
        f["speed"] = abs(sp)
        f["throttle"], f["brake"] = b.f(O["throttle"]), b.f(O["brake"])
        f["clutch"], f["steer"] = b.f(O["clutch"]), b.f(O["steer"])
        f["fuel"] = b.f(O["fuel"])
        cap = b.f(O["fuelCapacity"])
        f["fuelMax"] = cap if cap > 0 else None
        rng = b.f(O["fuelRange"])
        f["fuelRange"] = rng if rng > 0 else None
        avg = b.f(O["fuelAvg"])
        f["fuelAvg"] = avg * 100 if avg > 0 else None  # litri / 100 km
        f["waterTemp"] = b.f(O["waterTemp"]) or None
        f["oilTemp"] = b.f(O["oilTemp"]) or None
        f["airPressure"] = b.f(O["airPressure"]) or None
        f["handbrake"] = bool(b.u8(O["parkBrake"]))
        f["engineBrake"] = bool(b.u8(O["motorBrake"]))
        f["wipers"] = bool(b.u8(O["wipers"]))
        # freccia inserita (fissa): sui tasti la facciamo lampeggiare noi
        f["signalL"] = bool(b.u8(O["signalL"]))
        f["signalR"] = bool(b.u8(O["signalR"]))
        f["engineOn"] = bool(b.u8(O["engineOn"]))
        f["ignition"] = bool(b.u8(O["electric"]))
        for k in ("warnAir", "warnFuel", "warnOil", "warnWater", "warnBattery", "airEmergency", "warnAdblue",
                  "brakeLight", "reverse", "trailerLift"):
            f[k] = bool(b.u8(O[k]))
        f["lights"] = bool(b.u8(O["lowBeam"]) or b.u8(O["parking"]))
        f["parkLights"] = bool(b.u8(O["parking"]))
        f["highBeam"] = bool(b.u8(O["highBeam"]))
        f["trailerOn"] = bool(b.u8(O["trailerOn"])) if len(b.d) > O["trailerOn"] else None
        f["beacon"] = bool(b.u8(O["beacon"]))
        f["hazard"] = bool(b.u8(O["hazard"]))
        f["cruise"] = bool(b.u8(O["cruise"]))
        cs = b.f(O["cruiseSpeed"]) * 3.6
        f["cruiseSpeed"] = cs if cs > 1 else None
        f["diffLock"] = bool(b.u8(O["diffLock"]))
        f["liftAxle"] = bool(b.u8(O["liftAxle"]))
        lim = b.f(O["speedLimit"]) * 3.6
        f["speedLimit"] = round(lim) if lim > 1 else None
        steps = b.u(O["retarderSteps"])
        if steps:
            f["retarder"], f["retarderMax"] = b.u(O["retarderLevel"]), steps
            f["retarderOn"] = f["retarder"] > 0
        return f


def struct_time(b):
    return b.d[8:16]

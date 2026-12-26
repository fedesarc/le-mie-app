# -*- coding: utf-8 -*-
"""Le Mans Ultimate (memoria condivisa integrata "LMU_Data") e rFactor 2
(plugin rF2SharedMemoryMapPlugin). I dati dell'auto hanno la stessa forma
(TelemInfoV01 dell'SDK ISI/Studio 397)."""
import math

from .base import Buf, DeltaTracker, SharedMem, Staleness, bias_front, empty_frame, fmt_s, gear_str

# Telemetria di un veicolo (1888 byte)
VT = dict(mID=0, mElapsedTime=12, mLapNumber=20, mLapStartET=24, mVehicleName=32,
          mLocalVel=184, mLocalAccel=208, mGear=352, mEngineRPM=356, mWaterTemp=364,
          mOilTemp=372, mThrottle=388, mOverheating=541, mIgnition=619, mBrake=396, mSteer=404, mClutch=412, mFuel=524,
          mEngineMaxRPM=532, mHeadlights=543, mSpeedLimiter=604, mFuelCapacity=608,
          mRearFlapActivated=617, mRearFlapLegalStatus=618, mRearBrakeBias=664,
          mTurbo=672, mWheels=848)
VT_SIZE = 1888
# solo Le Mans Ultimate
VT_LMU = dict(mDeltaBest=696, mBattery=704, mLapInvalidated=745, mABSActive=746,
              mTCActive=747, mSpeedLimiterActive=748, mWiperState=749,
              mTC=750, mABS=756, mMotorMap=758, mVehicleModel=796)
WHEEL_SIZE = 260
WHEEL = dict(mBrakeTemp=24, mPressure=120, mTemperature=128)
# Classifica di un veicolo (584 byte)
VS = dict(mID=0, mVehicleName=36, mTotalLaps=100, mLapDist=104, mBestLapTime=144, mLastLapTime=168,
          mIsPlayer=196, mPlace=199, mLapStartET=256, mVehicleClass=200, mPitState=457)
VS_SIZE = 584
SCORING_INFO_NUMVEH = 104


def vehicle_frame(t, game, gid, lmu):
    """Converte i byte di un veicolo in un frame per la pagina."""
    f = empty_frame()
    f["game"], f["gameId"] = game, gid
    name = t.s(VT["mVehicleName"], 64)
    f["car"] = t.s(VT_LMU["mVehicleModel"], 30) if lmu else name
    f["car"] = f["car"] or name
    f["carKey"] = gid + ":" + (f["car"] or name)
    f["rpm"] = t.d64(VT["mEngineRPM"])
    mx = t.d64(VT["mEngineMaxRPM"])
    f["maxRpm"], f["shiftRpm"] = mx, mx * 0.96
    f["gear"] = gear_str(t.i(VT["mGear"]))
    vel = [t.d64(VT["mLocalVel"] + 8 * k) for k in range(3)]
    f["speed"] = math.sqrt(sum(x * x for x in vel)) * 3.6
    f["throttle"], f["brake"] = t.d64(VT["mThrottle"]), t.d64(VT["mBrake"])
    f["clutch"], f["steer"] = t.d64(VT["mClutch"]), t.d64(VT["mSteer"])
    f["fuel"] = t.d64(VT["mFuel"])
    cap = t.d64(VT["mFuelCapacity"])
    f["fuelMax"] = cap if cap > 0 else None
    f["brakeBias"] = bias_front(1 - t.d64(VT["mRearBrakeBias"]))
    f["pitLimiter"] = bool(t.u8(VT["mSpeedLimiter"]))
    f["lights"] = bool(t.u8(VT["mHeadlights"]))
    flap = t.u8(VT["mRearFlapActivated"])
    legal = t.u8(VT["mRearFlapLegalStatus"])
    if flap or legal:
        f["drs"], f["drsAvail"] = bool(flap), legal == 2
    f["waterTemp"], f["oilTemp"] = t.d64(VT["mWaterTemp"]), t.d64(VT["mOilTemp"])
    f["warnWater"] = bool(t.u8(VT["mOverheating"]))
    ign = t.u8(VT["mIgnition"])
    f["ignition"], f["engineOn"] = ign >= 1, f["rpm"] > 300
    tb = t.d64(VT["mTurbo"])
    f["turbo"] = tb / 100.0 if tb > 0 else None  # kPa -> bar
    acc = [t.d64(VT["mLocalAccel"] + 8 * k) for k in range(3)]
    f["gLat"], f["gLon"] = -acc[0] / 9.81, -acc[2] / 9.81
    w = VT["mWheels"]
    f["tyreTemp"] = [round(t.d64(w + k * WHEEL_SIZE + WHEEL["mTemperature"] + 8) - 273.15, 1)
                     for k in range(4)]
    f["brakeTemp"] = [round(t.d64(w + k * WHEEL_SIZE + WHEEL["mBrakeTemp"]), 1) for k in range(4)]
    f["tyrePress"] = [round(t.d64(w + k * WHEEL_SIZE + WHEEL["mPressure"]) / 100, 2)
                      for k in range(4)]  # kPa -> bar
    f["pressUnit"] = "bar"
    f["lap"] = t.i(VT["mLapNumber"]) + 1
    cur = t.d64(VT["mElapsedTime"]) - t.d64(VT["mLapStartET"])
    f["lapCur"] = fmt_s(cur)
    if lmu:
        f["tc"], f["abs"] = t.u8(VT_LMU["mTC"]), t.u8(VT_LMU["mABS"])
        f["engineMap"] = t.u8(VT_LMU["mMotorMap"])
        f["pitLimiter"] = bool(t.u8(VT_LMU["mSpeedLimiterActive"])) or f["pitLimiter"]
        f["wipers"] = t.u8(VT_LMU["mWiperState"]) > 0
        f["absActive"] = bool(t.u8(VT_LMU["mABSActive"]))
        f["tcActive"] = bool(t.u8(VT_LMU["mTCActive"]))
        f["lapInvalid"] = bool(t.u8(VT_LMU["mLapInvalidated"]))
        bat = t.d64(VT_LMU["mBattery"])
        f["ers"] = bat if 0 < bat <= 1 else None
        d = t.d64(VT_LMU["mDeltaBest"])
        f["delta"] = d if abs(d) < 60 else None
    return f


def add_scoring(f, s):
    f["pitRequest"] = s.u8(VS["mPitState"]) == 1     # 1 = sosta ai box chiesta
    f["position"] = s.u8(VS["mPlace"]) or None
    f["lapLast"] = fmt_s(s.d64(VS["mLastLapTime"]))
    f["lapBest"] = fmt_s(s.d64(VS["mBestLapTime"]))
    cls = s.s(VS["mVehicleClass"], 32)
    if cls:
        f["carClass"] = cls


class LMUReader:
    ids = ("lmu",)
    exes = ("le mans ultimate.exe",)
    name = "Le Mans Ultimate"
    TEL = 128464          # inizio dati telemetria nella memoria
    SCO = 1632            # inizio dati classifica

    def __init__(self):
        self.mem = SharedMem("LMU_Data")
        self.st = Staleness()
        self.n = 0
        self.score = None

    def close(self):
        self.mem.close()

    def read(self, procs):
        if not self.mem.open():
            return None
        head = self.mem.read(4, self.TEL)
        if len(head) < 4 or not head[2]:  # playerHasVehicle
            return None
        idx = head[1]
        t = Buf(self.mem.read(VT_SIZE, self.TEL + 4 + idx * VT_SIZE))
        if len(t.d) < VT_SIZE or self.st.stale(t.d64(VT["mElapsedTime"])):
            return None
        f = vehicle_frame(t, self.name, "lmu", True)
        self.n += 1
        if self.score is None or self.n % 10 == 0:
            self.score = self._scoring(t.i(VT["mID"]))
        if self.score:
            add_scoring(f, self.score)
        return f

    def _scoring(self, my_id):
        info = Buf(self.mem.read(SCORING_INFO_NUMVEH + 4, self.SCO))
        n = min(info.i(SCORING_INFO_NUMVEH), 104)
        base = self.SCO + 560
        data = self.mem.read(n * VS_SIZE, base)
        for k in range(n):
            s = Buf(data, k * VS_SIZE)
            if s.u8(VS["mIsPlayer"]) or s.i(VS["mID"]) == my_id:
                return s
        return None


class RF2Reader:
    ids = ("rf2",)
    exes = ("rfactor2.exe",)
    name = "rFactor 2"

    def __init__(self):
        self.tel = SharedMem("$rFactor2SMMP_Telemetry$")
        self.sco = SharedMem("$rFactor2SMMP_Scoring$")
        self.st = Staleness()
        self.delta = DeltaTracker()   # rFactor 2 non dà il delta: lo calcolo io

    def close(self):
        self.tel.close()
        self.sco.close()

    def read(self, procs):
        if not (self.tel.open() and self.sco.open()):
            self.close()
            return None
        # trova il giocatore nella classifica
        n = min(Buf(self.sco.read(4, 12 + SCORING_INFO_NUMVEH)).i(0), 128)
        sdata = self.sco.read(n * VS_SIZE, 560)
        me = None
        for k in range(n):
            s = Buf(sdata, k * VS_SIZE)
            if s.u8(VS["mIsPlayer"]):
                me = s
                break
        if me is None:
            return None
        my_id = me.i(VS["mID"])
        nt = min(Buf(self.tel.read(4, 12)).i(0), 128)
        tdata = self.tel.read(nt * VT_SIZE, 16)
        for k in range(nt):
            t = Buf(tdata, k * VT_SIZE)
            if t.i(VT["mID"]) == my_id:
                if self.st.stale(t.d64(VT["mElapsedTime"])):
                    return None
                f = vehicle_frame(t, self.name, "rf2", False)
                add_scoring(f, me)
                cur = t.d64(VT["mElapsedTime"]) - t.d64(VT["mLapStartET"])
                f["delta"] = self.delta.update(f["carKey"], me.d64(VS["mLapDist"]), cur)
                return f
        return None

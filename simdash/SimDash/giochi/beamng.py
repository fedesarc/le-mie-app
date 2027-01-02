# -*- coding: utf-8 -*-
"""BeamNG.drive - protocollo OutGauge via UDP (Opzioni > Other > Protocols)
e mod "simdash" (installato da SimDash): veicolo guidato, suoi comandi ed esecuzione dei tasti."""
import json
import re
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


# tipo di mezzo per la categoria automatica: Type / Body Style del modello (dal mod) e, se manca,
# il nome del file del veicolo per i mezzi pesanti di BeamNG
BNG_HEAVY = {"midtruck": "truck", "semi": "truck", "us_semi": "truck", "citybus": "truck bus", "bus": "truck bus",
             "rollback": "truck", "dumptruck": "truck"}


def vehicle_kind(st):
    k = (st.get("kind") or "").strip()
    heavy = BNG_HEAVY.get((st.get("veh") or "").lower(), "")
    return (k + " " + heavy).strip()


def has_light(st, name):
    """Il veicolo monta queste luci? Senza notizie certe (mod vecchio, veicolo senza dati) si dice di sì."""
    lt = st.get("l")
    return not (isinstance(lt, dict) and lt.get("ok") and not lt.get(name))


def mod_states(f, st):
    """Spie dal mod SimDash (più precise di OutGauge). Un dato che il veicolo non ha resta com'è."""
    e = st.get("e") or {}
    if not e:
        return
    for field, key in (("highBeam", "highbeam"), ("fogLights", "fog"), ("hazard", "hazard_enabled"),
                       ("beacon", "lightbar"), ("underglow", "underglow"), ("engineOn", "engineRunning"),
                       ("absActive", "absActive"), ("warnOil", "oil"), ("warnBattery", "battery"),
                       ("warnFuel", "lowfuel"), ("warnAir", "lowpressure"), ("checkEngine", "checkengine"),
                       ("p2p", "nitrousOxideActive"), ("twoStep", "twoStep")):
        if key in e:
            f[field] = bool(e[key])
    for field, lamp in (("fogLights", "fog"), ("underglow", "underglow")):
        if not has_light(st, lamp):
            f[field] = None                 # il veicolo non ha queste luci: niente spia
    if "lights_state" in e:
        f["lights"] = (e.get("lights_state") or 0) >= 1
    if "parkingbrake" in e:
        f["handbrake"] = (e.get("parkingbrake") or 0) > 0.5
    if "ignitionLevel" in e:
        f["ignition"] = (e.get("ignitionLevel") or 0) >= 1
    f["cruise"] = bool(e.get("cruiseControlActive"))      # il gioco crea il dato solo al primo uso
    if f["cruise"] and isinstance(e.get("cruiseControlTarget"), (int, float)):
        f["cruiseSpeed"] = e["cruiseControlTarget"] * 3.6
    if "gearIndex" in e or "reverse" in e:
        f["reverse"] = bool(e.get("reverse")) or (e.get("gearIndex") or 0) < 0
    if "brake" in e:
        f["brakeLight"] = (e.get("brake") or 0) > 0.03
    if isinstance(e.get("watertemp"), (int, float)):
        f["warnWater"] = e["watertemp"] >= 115          # BeamNG non ha questa spia: la ricavo dalla temperatura
    if "tcsActive" in e or "escActive" in e:
        f["tcActive"] = bool(e.get("tcsActive")) or bool(e.get("escActive"))
    dev = st.get("m") if isinstance(st.get("m"), dict) else {}
    rng = [v for v in dev.values() if isinstance(v, list) and v and v[0] == "rangeBox"]
    if rng:
        f["rangeLow"] = any(device_on(v) for v in rng)
    awd = [v for k, v in dev.items() if isinstance(v, list) and v and (v[0] in ("splitShaft", "shaft") or "transfer" in k.lower())]
    if awd:
        f["awdOn"] = any(device_on(v) for v in awd)
    ex = st.get("x") if isinstance(st.get("x"), dict) else {}
    doors = [v for k, v in ex.items() if k.endswith("_notAttached") and re.search(r"door|tailgate|hood|trunk", k.lower())]
    if doors:
        f["doorOpen"] = any(doors)
    diffs = [v for v in dev.values() if isinstance(v, list) and v and v[0] == "differential"]
    if diffs:
        f["diffLock"] = any(device_on(v) for v in diffs)
    f["sw"] = switch_states(st)


LOCKED = {"locked", "activeLock", "dually", "connected", "low", "on", "enabled"}


def device_on(v):
    """v = [tipo, modalità, modalità di partenza]: acceso = bloccato / inserito / ridotte."""
    return len(v) > 1 and v[1] in LOCKED


def _side(text):
    t = text.lower()
    if re.search(r"front|_f\b|_f\d|ant", t):
        return "f"
    if re.search(r"rear|_r\b|_r\d|_rr?\d?\b|post", t):
        return "r"
    return ""


def switch_states(st):
    """Stato dei comandi propri del veicolo: id del comando -> acceso/spento (solo quelli che si possono sapere)."""
    acts = LINK.actions.get(st.get("veh") or "", ("", []))[1]
    dev = {k: v for k, v in (st.get("m") or {}).items() if isinstance(v, list)} if isinstance(st.get("m"), dict) else {}
    ex = st.get("x") if isinstance(st.get("x"), dict) else {}
    out = {}
    for a in acts:
        if not a.get("veh"):
            continue
        cmd, aid = a.get("cmd") or "", a["id"]
        txt = (aid.split("__", 1)[-1] + " " + (a.get("title") or "")).lower()
        quoted = set(re.findall(r"['\"]([^'\"]+)['\"]", cmd))
        # 1) il comando nomina il pezzo della trasmissione
        hit = [v for k, v in dev.items() if k in quoted]
        # 2) altrimenti dal nome: differenziale ant./post., ridotte, riduttore
        if not hit and "diff" in txt:
            sd = _side(txt)
            hit = [v for k, v in dev.items() if v[0] == "differential" and "transfer" not in k.lower() and (not sd or _side(k) == sd)]
        if not hit and "range" in txt:
            hit = [v for v in dev.values() if v[0] == "rangeBox"]
        if not hit and ("transfer" in txt or "4wd" in txt):
            hit = [v for k, v in dev.items() if "transfer" in k.lower() or v[0] in ("splitShaft", "shaft")]
        if hit:
            out[aid] = any(device_on(v) for v in hit)
            continue
        # 3) gomme (gruppo attivo) e portiere/sponde (aperte = non agganciate)
        for k, v in ex.items():
            base = k.rsplit("_", 1)[0]
            if base in quoted or any(base.endswith("_" + q) for q in quoted):
                out[aid] = bool(v)
                break
    return out


class ModLink:
    """Collegamento con il mod SimDash dentro BeamNG (UDP 4445 in arrivo, 4446 in uscita)."""
    PORT_IN, PORT_OUT = 4445, 4446

    def __init__(self):
        self.status, self.status_time = {}, 0.0
        self.actions = {}          # veicolo -> (sig, [azioni])
        self._parts = {}           # (veh, sig) -> {parte: lista}
        self._equip = None         # controller e luci montati sul veicolo
        self.version = 0           # cresce quando arriva un elenco nuovo
        self.sock = None
        threading.Thread(target=self.listen, daemon=True).start()

    def listen(self):
        # dopo un aggiornamento la versione vecchia può tenere la porta ancora qualche secondo: riprovo
        for k in range(10 ** 6):
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            try:
                sock.bind(("127.0.0.1", self.PORT_IN))
                break
            except OSError as e:
                sock.close()
                if k == 5:
                    print("BeamNG: la porta UDP", self.PORT_IN, "è occupata, riprovo -", e)
                time.sleep(2)
        self.sock = sock
        while True:
            try:
                data, _ = sock.recvfrom(65535)
                t = json.loads(data.decode("utf-8", "replace"))
            except (OSError, ValueError):
                continue
            if not isinstance(t, dict):
                continue
            if t.get("t") == "s":
                parti = (t.get("veh"), str(t.get("c") and sorted(t["c"])), str(t.get("l") and sorted(t["l"].items())))
                if parti != self._equip:          # so adesso cosa monta il veicolo: l'elenco dei tasti va rifatto
                    self._equip = parti
                    self.version += 1
                self.status, self.status_time = t, time.time()
            elif t.get("t") == "a" and t.get("veh"):
                key = (t["veh"], t.get("sig", ""))
                parts = self._parts.setdefault(key, {})
                parts[int(t.get("part") or 1)] = t.get("list") or []
                if len(parts) >= int(t.get("parts") or 1):
                    lst = [a for i in sorted(parts) for a in parts[i] if isinstance(a, dict) and a.get("id")]
                    old = self.actions.get(t["veh"])
                    if not old or old[1] != lst:
                        self.actions[t["veh"]] = (key[1], lst)
                        self.version += 1
                    self._parts.pop(key, None)

    def alive(self):
        return time.time() - self.status_time < 3

    def vehicle(self):
        return (self.status.get("veh") or "") if self.alive() else ""

    def current_actions(self):
        v = self.vehicle()
        return self.actions.get(v, ("", []))[1] if v else []

    def send(self, msg):
        try:
            s = self.sock or socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.sendto(json.dumps(msg).encode("utf-8"), ("127.0.0.1", self.PORT_OUT))
            return True
        except OSError:
            return False

    def resolve(self, action_id):
        """Comandi che in BeamNG vanno tradotti: start/stop motore, cruise acceso/spento, luci.
        - il motorino di BeamNG parte solo tenendo premuto oltre mezzo secondo: qui lo avvio (livello 3) o lo spengo (0)
        - set_cc_speed imposta soltanto: se il cruise è già attivo lo spengo"""
        e = self.status.get("e") or {}
        if action_id == "activateStarterMotor":
            return "setIgnitionLevel0" if e.get("engineRunning") else "setIgnitionLevel3"
        if action_id == "set_cc_speed":
            return "disable_cc" if e.get("cruiseControlActive") else "set_cc_speed"
        if action_id == "toggle_headlights" and int(self.status.get("v") or 1) >= 2:
            return "simdash_lights"        # solo anabbaglianti sì/no: gli abbaglianti hanno il loro tasto
        return action_id

    def press(self, action_id, how):
        """how: tap / down / up"""
        if how == "tap":
            action_id = self.resolve(action_id)
        if how in ("down", "tap"):
            self.send({"a": action_id, "v": 1})
        if how == "tap":
            time.sleep(0.06)
        if how in ("up", "tap"):
            self.send({"a": action_id, "v": 0})
        return True


LINK = ModLink()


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
            return self.read_mod()
        (_t, _car, _fl, gear, _pl, speed, rpm, turbo, eng_t, fuel, _op, oil_t,
         avail, on, thr, brk, clu, _d1, _d2) = self.last
        self.max_seen = max(self.max_seen, rpm)
        f = empty_frame()
        f["game"], f["gameId"] = self.name, "beamng"
        f["car"], f["carKey"] = "BeamNG", "beamng"
        st = LINK.status if LINK.alive() else {}
        if st.get("veh"):
            name = " ".join(x for x in (st.get("brand"), st.get("model")) if x) or st["veh"]
            f["car"] = name + (" · " + st["cfg"] if st.get("cfg") else "")
            f["carClass"] = vehicle_kind(st)
            f["carKey"] = "beamng:" + st["veh"]
            f["bngActions"] = LINK.version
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
        mod_states(f, st)
        return f

    def read_mod(self):
        """Cruscotto dai dati del mod SimDash (quando OutGauge è spento)."""
        st = LINK.status if LINK.alive() else {}
        e = st.get("e") or {}
        if not st.get("veh") or "rpm" not in e:
            return None
        num = lambda k, d=0.0: float(e[k]) if isinstance(e.get(k), (int, float)) and not isinstance(e.get(k), bool) else d
        rpm = num("rpm")
        self.max_seen = max(self.max_seen, rpm)
        f = empty_frame()
        f["game"], f["gameId"] = self.name, "beamng"
        name = " ".join(x for x in (st.get("brand"), st.get("model")) if x) or st["veh"]
        f["car"] = name + (" · " + st["cfg"] if st.get("cfg") else "")
        f["carClass"] = vehicle_kind(st)
        f["carKey"] = "beamng:" + st["veh"]
        f["bngActions"] = LINK.version
        mx = num("maxrpm") or self.max_seen
        f["rpm"] = rpm
        f["maxRpm"] = max(3000.0, math.ceil(mx / 500.0) * 500)
        f["shiftRpm"] = mx * 0.95 if mx > 2000 else 0
        g = e.get("gear")
        if isinstance(g, str) and g:
            f["gear"] = {"P": "P", "R": "R", "N": "N"}.get(g[:1].upper(), g[1:] if g[:1].upper() in "DMS" and g[1:].isdigit() else g)
        else:
            gi = int(num("gearIndex"))
            f["gear"] = gear_str(gi)
        f["speed"] = abs(num("wheelspeed", num("airspeed"))) * 3.6
        f["throttle"], f["brake"], f["clutch"] = num("throttle"), num("brake"), num("clutch")
        fuel = num("fuel", -1)
        if fuel >= 0:
            cap = num("fuelCapacity")
            if cap > 0:
                f["fuel"], f["fuelMax"] = fuel * cap, cap
            else:
                f["fuel"], f["fuelMax"], f["fuelPct"] = fuel * 100, 100, True
        f["turbo"] = num("turboBoost") / 14.5038 if "turboBoost" in e else None    # psi -> bar
        f["waterTemp"] = num("watertemp") or None
        f["oilTemp"] = num("oiltemp") or None
        f["signalL"] = bool(e["signal_L"]) if "signal_L" in e else None
        f["signalR"] = bool(e["signal_R"]) if "signal_R" in e else None
        f["engineOn"] = rpm > 300
        mod_states(f, st)
        f["shiftUp"] = mx > 2000 and rpm >= mx * 0.95
        return f


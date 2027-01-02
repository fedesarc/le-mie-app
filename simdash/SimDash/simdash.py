# -*- coding: utf-8 -*-
"""
SimDash - cruscotto e pulsantiera per iPad / iPhone, via WiFi.

Giochi con telemetria: RaceRoom, Assetto Corsa, Assetto Corsa Competizione,
Assetto Corsa EVO, Assetto Corsa Rally, iRacing, Le Mans Ultimate, rFactor 2,
Automobilista 2, BeamNG.drive, Euro Truck Simulator 2, American Truck Simulator.
City Car Driving: solo tasti (il gioco non fornisce telemetria).

Solo libreria standard di Python 3.8+: niente da installare.
Avvio:  python simdash.py          (oppure doppio clic su AVVIA.bat)
        python simdash.py --demo   (dati finti, per provare senza gioco)
"""
import csv
import ctypes
import json
import re
import os
import socket
import sys
import threading
import time
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)
# Avviato senza finestra nera (pythonw): i messaggi vanno nel file simdash.log
if sys.stdout is None or "pythonw" in os.path.basename(sys.executable).lower():
    _log = open(os.path.join(BASE_DIR, "simdash.log"), "w", encoding="utf-8", buffering=1)
    sys.stdout = sys.stderr = _log

from giochi.base import IS_WIN, empty_frame, running_processes
from giochi.assetto import AssettoReader, EvoReader, which_ac, NAMES as AC_NAMES
from giochi.raceroom import RaceRoomReader
from giochi.beamng import BeamNGReader, LINK as BNG_LINK
from giochi.iracing import IRacingReader
from giochi.rfactor import LMUReader, RF2Reader
from giochi.ams2 import AMS2Reader
from giochi.camion import SCSReader
from giochi.demo import DemoReader
from giochi import comandi, volanti
comandi.BNG_LINK = BNG_LINK

BASE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(BASE, "web")
CONFIG_PATH = os.path.join(BASE, "config.json")
DEFAULT_CONFIG_PATH = os.path.join(BASE, "config_predefinita.json")
LOG_DIR = os.path.join(BASE, "registrazioni")

# --------------------------------------------------------------------------
# Elenco giochi: nome, programmi (.exe), cosa impostare per la telemetria
# --------------------------------------------------------------------------
GAMES = {
    "r3e": ("RaceRoom", RaceRoomReader.exes, "Niente da impostare."),
    "ac": ("Assetto Corsa", ("acs.exe", "acs_x86.exe"), "Niente da impostare."),
    "acc": ("Assetto Corsa Competizione", ("ac2-win64-shipping.exe", "acc.exe"), "Niente da impostare."),
    "acr": ("Assetto Corsa Rally", ("acr.exe", "acrally.exe"), "Niente da impostare."),
    "acevo": ("Assetto Corsa EVO", EvoReader.exes,
              "Niente da impostare (serve il gioco aggiornato, dalla versione 0.6)."),
    "iracing": ("iRacing", IRacingReader.exes, "Niente da impostare: i dati arrivano quando sei in macchina."),
    "lmu": ("Le Mans Ultimate", LMUReader.exes,
            "Nel gioco: Impostazioni > Gameplay > Enable Plugins = ON, poi riavvia il gioco."),
    "rf2": ("rFactor 2", RF2Reader.exes,
            "Serve il plugin rFactor2SharedMemoryMapPlugin64.dll in Bin64\\Plugins, attivato (lo fa SimDash)."),
    "ams2": ("Automobilista 2", AMS2Reader.exes,
             "Nel gioco: Opzioni > Sistema > Shared Memory = Project CARS 2."),
    "beamng": ("BeamNG.drive", BeamNGReader.exes,
               "Serve il mod «simdash» (lo installa SimDash) oppure, nel gioco, Opzioni > Other > Protocols > "
               "OutGauge attivo, IP 127.0.0.1, porta 4444."),
    "ets2": ("Euro Truck Simulator 2", ("eurotrucks2.exe",),
             "Serve il plugin scs-telemetry.dll nella cartella del gioco bin\\win_x64\\plugins."),
    "ats": ("American Truck Simulator", ("amtrucks.exe",),
            "Serve il plugin scs-telemetry.dll nella cartella del gioco bin\\win_x64\\plugins."),
    "ccd": ("City Car Driving", ("starter.exe",),
            "City Car Driving non fornisce dati di telemetria: funzionano i tasti, il cruscotto no."),
}
# profilo preferito per gioco (se il gioco è di un solo tipo)
GAME_PROFILE = {"ets2": "camion", "ats": "camion", "acr": "rally", "ccd": "stradale"}

# --------------------------------------------------------------------------
# Configurazione
# --------------------------------------------------------------------------
cfg_lock = threading.Lock()


def load_config():
    with open(DEFAULT_CONFIG_PATH, "r", encoding="utf-8") as f:
        default = json.load(f)
    cfg = default
    if os.path.exists(CONFIG_PATH):
        with open(CONFIG_PATH, "r", encoding="utf-8") as f:
            cfg = json.load(f)
    for k, v in default.items():
        cfg.setdefault(k, v)
    if "profiles" in cfg or "screens" not in cfg:
        # configurazione della versione precedente (senza schermate): si riparte dalle nuove
        for old in ("profiles", "gameButtons"):
            cfg.pop(old, None)
        cfg["screens"], cfg["gameScreens"] = default["screens"], default["gameScreens"]
    for k, v in default["screens"].items():
        cfg["screens"].setdefault(k, v)
    for g, m in default["gameScreens"].items():
        cfg["gameScreens"].setdefault(g, {})
        for t, sid in m.items():
            cfg["gameScreens"][g].setdefault(t, sid)
    for sc in cfg["screens"].values():
        led_two_rows(sc)
        p2p_lamp(sc)
    vehicle_setups(cfg)
    return cfg


def vehicle_setups(cfg):
    """Memoria per veicolo: "gioco|veicolo" -> {car, game, last, list:[{id, scr, btn}]}.
    Le schermate per veicolo delle versioni precedenti diventano "Questo veicolo 1" (una volta sola)."""
    vs = cfg.setdefault("vehicleSetups", {})
    for key, sid in (cfg.get("vehicleScreens") or {}).items():
        sc = cfg["screens"].get(sid)
        if key not in vs and sc:
            v = sc.get("vehicle") or {}
            vs[key] = {"car": v.get("car", ""), "game": v.get("game", ""), "last": 1, "list": [{"id": 1, "scr": sid}]}
    cfg["vehicleScreens"] = {}
    # fino alla 1.4.64 il salvataggio toglieva i comandi BeamNG dai tasti: li rimetto dal nome del tasto
    for sc in cfg["screens"].values():
        if sc.get("vehicle"):
            for w in sc.get("widgets", []):
                wid = str(w.get("id") or "")
                if w.get("type") == "button" and not w.get("key") and wid.startswith("auto-bng-"):
                    w["key"] = "@bng:" + wid[9:]


def drop_setups(cfg, sid):
    """Toglie dalla memoria dei veicoli le combinazioni che usano una schermata cancellata."""
    vs = cfg.setdefault("vehicleSetups", {})
    for key in list(vs):
        vs[key]["list"] = [x for x in vs[key].get("list", []) if x.get("scr") != sid]
        if not vs[key]["list"]:
            vs.pop(key)


def _overlap(a, b):
    return a["x"] < b["x"] + b["w"] and b["x"] < a["x"] + a["w"] and a["y"] < b["y"] + b["h"] and b["y"] < a["y"] + a["h"]


# icone dei tasti che accendono/spengono qualcosa di cui il gioco manda lo stato (come ICON_LAMP nell'app)
LAMP_ICONS = {"high-beam", "low-beam", "signal-left", "signal-right", "hazard", "wiper", "handbrake", "parking",
              "limiter", "drs", "cruise", "engine-brake", "diff-lock", "lift-axle", "beacon", "rain-light", "flash",
              "ignition", "starter", "engine", "boost", "pit", "tc", "abs"}


def p2p_lamp(sc):
    """I tasti on/off senza spia scelta si illuminano quando la funzione è attiva (stato mandato dal gioco)."""
    if sc.get("autoLamps"):
        return
    for w in sc.get("widgets", []):
        ic = str(w.get("icon") or "")
        if w.get("type") == "button" and not w.get("lamp") and ic.startswith("lib:") and ic[4:] in LAMP_ICONS:
            w["lamp"] = "auto"
    sc["autoLamps"] = sc["p2pLamp"] = True


def led_two_rows(sc):
    """Barra LED dei giri alta 2 righe invece di 1 (una volta sola per schermata, anche per quelle salvate).
    Se l'ultima riga è libera sposta tutto giù di una riga; se la schermata è piena, in ogni colonna
    di riquadri sopra i tasti accorcia di una riga il più alto. Se qualcosa non torna, lascia com'era."""
    if sc.get("led2"):
        return
    ws = sc.get("widgets") or []
    leds = [w for w in ws if w.get("type") == "leds" and w.get("y") == 0 and w.get("h") == 1]
    others = [w for w in ws if w not in leds]
    if len(leds) != 1 or any(w.get("y", 0) == 0 for w in others):
        sc["led2"] = True
        return
    old = [dict(w) for w in ws]
    bottom = max([w["y"] + w["h"] for w in others] or [1])
    if bottom <= 15:
        for w in others:
            w["y"] += 1
    else:
        btns = [w for w in others if w.get("type") == "button"]
        bt = min([w["y"] for w in btns] or [16])
        data = [w for w in others if w["y"] + w["h"] <= bt]
        if any(w not in data and w not in btns for w in others):
            sc["led2"] = True
            return
        cols = {}
        for w in data:
            cols.setdefault((w["x"], w["w"]), []).append(w)
        for col in cols.values():
            col.sort(key=lambda w: w["y"])
            tall = max(col, key=lambda w: w["h"])
            if tall["h"] < 2 or col[0]["y"] != 1:
                sc["widgets"] = old
                sc["led2"] = True
                return
            seen = False
            for w in col:
                if w is tall:
                    w["y"] += 1
                    w["h"] -= 1
                    seen = True
                elif not seen:
                    w["y"] += 1
    leds[0]["h"] = 2
    ok = all(0 <= w["y"] and w["y"] + w["h"] <= 16 for w in ws) and \
        not any(_overlap(a, b) for i, a in enumerate(ws) for b in ws[i + 1:])
    if not ok:
        sc["widgets"] = old
    sc["led2"] = True


CONFIG_VERSION = [0]


def save_config(cfg):
    CONFIG_VERSION[0] += 1
    tmp = CONFIG_PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)
    os.replace(tmp, CONFIG_PATH)


CONFIG = load_config()

# --------------------------------------------------------------------------
# Stato condiviso
# --------------------------------------------------------------------------
state_lock = threading.Lock()
clients_lock = threading.Lock()
CLIENTS = {}  # dispositivi collegati in questo momento
STATE = {"game": None, "connected": False}
STATE_VERSION = [0]
MANUAL = {"profile": None}
DEMO = {"on": "--demo" in sys.argv}
DEMO_READER = DemoReader()

# --------------------------------------------------------------------------
# Scelta automatica del profilo
# --------------------------------------------------------------------------
F1_WORDS = ("f1", "formula", "fr2", "fr3", "fr x", "fr90", "sf15", "sf70", "sf24", "w12",
            "rss_formula", "tatuus", "lotus_98t", "lotus_exos", "mclaren_mp4", "ferrari_312",
            "f2004", "f138", "sf-", "dallara", "indy", "skip barber", "ultimate", "f-ult",
            "f-v10", "f-v12", "f-classic", "f-retro", "f-reiza", "f-vintage", "superformula")
RACE_WORDS = ("gt3", "gt2", "gt4", "gte", "gtr", "gt-r", "dtm", "lmp", "lmdh", "lmh", "cup",
              "racing", "race", "touring", "tcr", "wtcc", "wtcr", "nascar", "hypercar", "group",
              "gr.", "_gt", " gt", "stock car", "prototype", "challenge", "trophy")
TRUCK_WORDS = ("truck", "camion", "lorry", "semi", "t series", "tseries", "us_semi")
RALLY_WORDS = ("rally", "wrc", "r5", "rally2", "rally1", "group b", "gr.b")


CLASS_WORDS = [   # categoria dentro il tipo di veicolo, dal nome dell'auto e della classe
    ("prototipo", ("lmp", "lmh", "lmdh", "hypercar", "prototype", "prototipo", "dpi", "group c", "gruppo c",
                   "gr.c", "p1 ", "p2 ", "p3 ", "962c", "956", "919", "9x8", "499p", "gr010", "v-series.r")),
    ("turismo", ("dtm", "tcr", "wtcc", "wtcr", "btcc", "stcc", "touring", "turismo", "supertouring", "tc1", "tc2")),
    ("storica", ("historic", "classic", "storica", "vintage", "procar", "group 4", "gruppo 4", "group 5", "gruppo 5", "gr.5", "group 2", "196", "197")),
    ("drift", ("drift",)),
    ("fuoristrada", ("4x4", "offroad", "off-road", "pickup", "pick-up", "jeep", "trophy truck", "baja", "crawler",
                     "d-series", "roamer", "pigeon", "gavril h", "bx-series")),
    ("gt", ("gt3", "gtr", "trofeo", "challenge", "supercup", "cup car", "gt2", "gt4", "gte", "gt1", "gt500", "gt300", "cup", "rsr", " gt", "gt ")),
    ("supercar", ("supercar", "lamborghini", "mclaren", "ferrari", "bugatti", "pagani", "koenigsegg", "civetta",
                  "scintilla", "bolide", "huracan", "aventador", "sf90", "laferrari", "senna", "chiron")),
]


def car_class(f):
    name = " " + ((f.get("car") or "") + " " + (f.get("carClass") or "")).lower() + " "
    for cls, words in CLASS_WORDS:
        if any(w in name for w in words):
            return cls
    return ""


def auto_profile(f):
    gid = f.get("gameId")
    if gid in GAME_PROFILE:
        return GAME_PROFILE[gid], "tipo di gioco"
    name = ((f.get("car") or "") + " " + (f.get("carClass") or "")).lower()
    mx = f.get("maxRpm") or 0
    if any(w in name for w in TRUCK_WORDS):
        return "camion", "nome del veicolo"
    if any(w in name for w in F1_WORDS):
        return "formula", "nome del veicolo"
    if any(w in name for w in RALLY_WORDS):
        return "rally", "nome del veicolo"
    if gid != "beamng" and 0 < mx <= 3600:
        return "camion", "regime massimo basso"
    if mx >= 10500 and car_class(f) not in ("prototipo", "gt", "turismo", "supercar", "storica"):
        return "formula", "regime massimo alto"
    if any(w in name for w in RACE_WORDS):
        return "gara", "nome del veicolo"
    if gid in ("r3e", "acc", "lmu", "rf2", "iracing", "ams2", "demo"):
        return "gara", "gioco da corsa"
    if f.get("brakeBias") is not None and gid in ("ac", "acevo") and f.get("tc") not in (None, "OFF", 0):
        return "gara", "auto con TC e ripartitore"
    return "stradale", "predefinito"


# --------------------------------------------------------------------------
# Registrazione telemetria su file CSV
# --------------------------------------------------------------------------
class Logger:
    COLS = ["t", "gioco", "auto", "giro", "tempo_giro", "velocita", "giri_motore", "marcia",
            "gas", "freno", "frizione", "sterzo", "ripartitore", "tc", "abs", "carburante",
            "g_lat", "g_long", "gomma_AS", "gomma_AD", "gomma_PS", "gomma_PD",
            "freno_AS", "freno_AD", "freno_PS", "freno_PD", "acqua", "olio"]

    def __init__(self):
        self.file = self.writer = self.path = None
        self.t0 = self.last = 0

    @property
    def on(self):
        return self.file is not None

    def start(self):
        if self.file:
            return
        os.makedirs(LOG_DIR, exist_ok=True)
        self.path = os.path.join(LOG_DIR, time.strftime("telemetria_%Y%m%d_%H%M%S.csv"))
        self.file = open(self.path, "w", newline="", encoding="utf-8-sig")
        self.writer = csv.writer(self.file, delimiter=";")
        self.writer.writerow(self.COLS)
        self.t0 = time.time()
        print("Registrazione avviata:", self.path)

    def stop(self):
        if self.file:
            self.file.close()
            print("Registrazione salvata:", self.path)
        self.file = self.writer = None

    def write(self, f):
        now = time.time()
        if not self.file or now - self.last < 0.05:
            return
        self.last = now
        tt = f.get("tyreTemp") or [None] * 4
        bt = f.get("brakeTemp") or [None] * 4

        def r(v, n=3):  # virgola decimale e ";" -> si apre bene con Excel in italiano
            if v is None:
                return ""
            if isinstance(v, float):
                return str(round(v, n)).replace(".", ",")
            return v
        self.writer.writerow([
            r(now - self.t0), f["game"], f["car"], r(f["lap"]), r(f["lapCur"]),
            r(float(f["speed"]), 1), int(f["rpm"] or 0), f["gear"], r(f["throttle"]), r(f["brake"]),
            r(f["clutch"]), r(f["steer"]), r(f["brakeBias"], 1), r(f["tc"]), r(f["abs"]),
            r(f["fuel"], 2), r(f["gLat"]), r(f["gLon"]),
            *[r(x, 1) for x in tt], *[r(x, 1) for x in bt], r(f["waterTemp"], 1), r(f["oilTemp"], 1)])


LOGGER = Logger()


# --------------------------------------------------------------------------
# Ciclo principale di lettura
# --------------------------------------------------------------------------
def clean(v):
    """Rende i numeri adatti al JSON (niente NaN/infinito)."""
    if isinstance(v, float):
        return v if v == v and abs(v) < 1e12 else None
    if isinstance(v, list):
        return [clean(x) for x in v]
    return v


def detect_game(procs):
    for gid, (name, exes, hint) in GAMES.items():
        if procs & set(exes):
            if gid in ("ac", "acc", "acr"):
                gid = which_ac(procs)
                return gid, AC_NAMES[gid], GAMES[gid][2]
            return gid, name, hint
    return None, None, None


def _reader_loop():
    readers = [RaceRoomReader(), AssettoReader(), EvoReader(), IRacingReader(), LMUReader(),
               RF2Reader(), AMS2Reader(), SCSReader(), BeamNGReader(int(CONFIG.get("beamngPort", 4444)))]
    hz = max(5, min(60, int(CONFIG.get("hz", 30))))
    current = None
    procs, procs_time = set(), 0
    while True:
        now = time.time()
        if now - procs_time > 2:
            procs, procs_time = running_processes(), now
        frame = None
        if DEMO["on"]:
            frame = DEMO_READER.read(procs)
        else:
            # prima il gioco già trovato, poi quelli aperti, poi tutti gli altri
            running = [r for r in readers if procs & set(r.exes)]
            order = ([current] if current else []) + running + readers
            seen = set()
            for r in order:
                if r is None or id(r) in seen:
                    continue
                seen.add(id(r))
                try:
                    frame = r.read(procs)
                except Exception as e:  # una lettura sbagliata non deve fermare tutto
                    print("Errore lettura", r.name, "-", e)
                    frame = None
                if frame:
                    current = r
                    break
            else:
                current = None
        if frame:
            frame = {k: clean(v) for k, v in frame.items()}
            frame["connected"] = True
            auto, why = auto_profile(frame)
            frame["autoProfile"], frame["autoWhy"] = auto, why
            frame["autoClass"] = car_class(frame)
            frame["has"] = capabilities(frame)
            derive_states(frame)
            with cfg_lock:
                frame["carScreen"] = CONFIG.get("carProfiles", {}).get(frame.get("carKey") or "")
            LOGGER.write(frame)
        else:
            frame = empty_frame()
            gid, name, hint = detect_game(procs)
            if gid:
                frame["gameId"], frame["game"] = gid, name
                frame["hint"] = name + " è aperto ma non manda dati. " + scs_hint(gid, hint)
                frame["autoProfile"] = GAME_PROFILE.get(gid, CONFIG.get("defaultProfile", "gara"))
            else:
                frame["hint"] = "In attesa di un gioco…"
                frame["autoProfile"] = CONFIG.get("defaultProfile", "gara")
        frame["manualScreen"] = MANUAL["profile"]
        frame["logging"] = LOGGER.on
        frame["demo"] = DEMO["on"]
        frame["ts"] = time.time()
        frame["cfgVer"] = CONFIG_VERSION[0]
        frame["appVer"] = APP_VERSION
        frame["appLabel"] = version_label()
        frame["updState"] = UPDATE.get("stato", "")
        frame["appDir"] = BASE_DIR
        with clients_lock:
            frame["clients"] = len(CLIENTS)
        with state_lock:
            STATE.clear()
            STATE.update(frame)
            STATE_VERSION[0] += 1
        time.sleep(1.0 / hz)


# --------------------------------------------------------------------------
# Invio dei tasti a Windows (scancode: funziona anche con i giochi DirectInput).
# I nomi seguono la posizione sulla tastiera americana; tra parentesi
# il tasto che c'è nella stessa posizione sulla tastiera italiana.
# --------------------------------------------------------------------------
SCANCODES = {
    "Esc": 0x01, "1": 0x02, "2": 0x03, "3": 0x04, "4": 0x05, "5": 0x06, "6": 0x07, "7": 0x08,
    "8": 0x09, "9": 0x0A, "0": 0x0B, "-": 0x0C, "=": 0x0D, "Backspace": 0x0E, "Tab": 0x0F,
    "Q": 0x10, "W": 0x11, "E": 0x12, "R": 0x13, "T": 0x14, "Y": 0x15, "U": 0x16, "I": 0x17,
    "O": 0x18, "P": 0x19, "[": 0x1A, "]": 0x1B, "Invio": 0x1C, "A": 0x1E, "S": 0x1F, "D": 0x20,
    "F": 0x21, "G": 0x22, "H": 0x23, "J": 0x24, "K": 0x25, "L": 0x26, ";": 0x27, "'": 0x28,
    "`": 0x29, "\\": 0x2B, "Z": 0x2C, "X": 0x2D, "C": 0x2E, "V": 0x2F, "B": 0x30, "N": 0x31,
    "M": 0x32, ",": 0x33, ".": 0x34, "/": 0x35, "Spazio": 0x39,
    "F1": 0x3B, "F2": 0x3C, "F3": 0x3D, "F4": 0x3E, "F5": 0x3F, "F6": 0x40, "F7": 0x41,
    "F8": 0x42, "F9": 0x43, "F10": 0x44, "F11": 0x57, "F12": 0x58,
    "Num7": 0x47, "Num8": 0x48, "Num9": 0x49, "Num-": 0x4A, "Num4": 0x4B, "Num5": 0x4C,
    "Num6": 0x4D, "Num+": 0x4E, "Num1": 0x4F, "Num2": 0x50, "Num3": 0x51, "Num0": 0x52,
    "Num.": 0x53, "Num*": 0x37,
    "NumInvio": 0xE01C, "Num/": 0xE035, "Home": 0xE047, "Su": 0xE048, "PagSu": 0xE049,
    "Sinistra": 0xE04B, "Destra": 0xE04D, "Fine": 0xE04F, "Giu": 0xE050, "PagGiu": 0xE051,
    "Ins": 0xE052, "Canc": 0xE053,
}
ITALIAN = {"-": "'", "=": "ì", "[": "è", "]": "+", ";": "ò", "'": "à", "`": "\\",
           "\\": "ù", "/": "-"}
MODS = {"ctrl": 0x1D, "shift": 0x2A, "alt": 0x38}

if IS_WIN:
    from ctypes import wintypes

    ULONG_PTR = ctypes.c_size_t

    class KEYBDINPUT(ctypes.Structure):
        _fields_ = [("wVk", wintypes.WORD), ("wScan", wintypes.WORD), ("dwFlags", wintypes.DWORD),
                    ("time", wintypes.DWORD), ("dwExtraInfo", ULONG_PTR)]

    class MOUSEINPUT(ctypes.Structure):
        _fields_ = [("dx", wintypes.LONG), ("dy", wintypes.LONG), ("mouseData", wintypes.DWORD),
                    ("dwFlags", wintypes.DWORD), ("time", wintypes.DWORD), ("dwExtraInfo", ULONG_PTR)]

    class _INPUTUNION(ctypes.Union):
        _fields_ = [("ki", KEYBDINPUT), ("mi", MOUSEINPUT)]

    class INPUT(ctypes.Structure):
        _fields_ = [("type", wintypes.DWORD), ("u", _INPUTUNION)]


def _send_scan(code, up):
    if not IS_WIN:
        print("[tasto]", hex(code), "su" if up else "giù")
        return
    flags = 0x0008  # KEYEVENTF_SCANCODE
    if code & 0xE000:
        flags |= 0x0001  # KEYEVENTF_EXTENDEDKEY
    if up:
        flags |= 0x0002  # KEYEVENTF_KEYUP
    inp = INPUT(type=1, u=_INPUTUNION(ki=KEYBDINPUT(0, code & 0xFF, flags, 0, 0)))
    ctypes.windll.user32.SendInput(1, ctypes.byref(inp), ctypes.sizeof(INPUT))


key_lock = threading.Lock()


def key_action(action, key, mods):
    if isinstance(key, str) and key.startswith("@bng:"):      # comando eseguito dal mod SimDash in BeamNG
        return BNG_LINK.press(key[5:], action)
    code = SCANCODES.get(key)
    if code is None:
        return False
    mods = [MODS[m] for m in (mods or []) if m in MODS]
    hold_ms = int(CONFIG.get("tapMs", 60))
    with key_lock:
        if action in ("down", "tap"):
            for m in mods:
                _send_scan(m, False)
            _send_scan(code, False)
        if action == "tap":
            time.sleep(hold_ms / 1000.0)
        if action in ("up", "tap"):
            _send_scan(code, True)
            for m in reversed(mods):
                _send_scan(m, True)
    return True


def delayed_key(seconds, key, mods):
    time.sleep(seconds)
    key_action("tap", key, mods)


# --------------------------------------------------------------------------
# Server web per l'iPad
# --------------------------------------------------------------------------
def _data_url(fname):
    import base64
    try:
        with open(os.path.join(WEB, fname), "rb") as fh:
            return "data:image/png;base64," + base64.b64encode(fh.read()).decode("ascii")
    except OSError:
        return fname


def inline_icons(data):
    """Mette le icone dentro la pagina e nel manifest: con https e il certificato del PC
    l'iPhone non riesce a scaricarle a parte per la schermata Home e userebbe
    una miniatura della pagina al posto dell'icona di SimDash."""
    for f in ("icon.png", "icon-192.png", "icon-512.png", "icon-mac.png"):
        for q in (b'"', b"'"):
            data = data.replace(q + f.encode() + q, q + _data_url(f).encode() + q)
    return data


MIME = {".mp4": "video/mp4", ".webmanifest": "application/manifest+json", ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".svg": "image/svg+xml",
        ".json": "application/json"}


def valid_screen(scr):
    """Controllo di base di una schermata inviata dall'editor."""
    if not isinstance(scr, dict) or not isinstance(scr.get("widgets"), list):
        return False
    if len(scr["widgets"]) > 200 or len(json.dumps(scr)) > 3_000_000:
        return False
    for w in scr["widgets"]:
        if not isinstance(w, dict) or not isinstance(w.get("type"), str):
            return False
        if w.get("key") and w["key"] not in SCANCODES and not re.match(r"@bng:\w{1,120}$", str(w["key"])):
            w["key"] = ""
    return True


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def _json(self, obj, code=200):
        data = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def _body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 1_000_000:
            return {}
        try:
            return json.loads(self.rfile.read(n) or b"{}")
        except ValueError:
            return {}

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/stream":
            return self.stream()
        if path == "/config":
            with cfg_lock:
                return self._json({
                    "config": CONFIG,
                    "keys": [{"k": k, "it": ITALIAN.get(k)} for k in SCANCODES],
                    "games": {g: {"name": v[0], "hint": v[2]} for g, v in GAMES.items()},
                })
        if path == "/volanti":
            from urllib.parse import parse_qs, urlparse
            if (parse_qs(urlparse(self.path).query).get("nuovi") or [""])[0]:
                volanti.forget()
            return self._json({"devices": volanti.devices(), "windows": IS_WIN})
        if path == "/aggiorna-ora":
            if self.client_address[0] not in ("127.0.0.1", "::1"):
                return self._json({"ok": False}, 403)
            UPDATE_NOW.set()
            return self._json({"ok": True})
        if path == "/ripristina-tutto":
            # solo dal PC: copia del config, poi via le auto modificate, cruscotti come all'inizio,
            # e i dispositivi dimenticano le loro scelte (resetGen)
            if self.client_address[0] not in ("127.0.0.1", "::1"):
                return self._json({"ok": False}, 403)
            with open(DEFAULT_CONFIG_PATH, "r", encoding="utf-8") as fh:
                default = json.load(fh)
            with cfg_lock:
                copia = os.path.join(os.path.dirname(CONFIG_PATH), "config-copia-prima-del-ripristino-" + time.strftime("%Y%m%d-%H%M%S") + ".json")
                with open(copia, "w", encoding="utf-8") as fh:
                    json.dump(CONFIG, fh, ensure_ascii=False, indent=1)
                tolte = [k for k, v in CONFIG["screens"].items() if v.get("vehicle")]
                for k in tolte:
                    CONFIG["screens"].pop(k)
                for k, v in default["screens"].items():
                    CONFIG["screens"][k] = v
                CONFIG["gameScreens"] = default["gameScreens"]
                CONFIG["vehicleScreens"], CONFIG["vehicleSetups"], CONFIG["carProfiles"] = {}, {}, {}
                CONFIG["resetGen"] = int(CONFIG.get("resetGen") or 0) + 1
                save_config(CONFIG)
                CONFIG_VERSION[0] += 1
            MANUAL["profile"] = None
            return self._json({"ok": True, "copia": copia, "tolte": tolte, "resetGen": CONFIG["resetGen"]})
        if path == "/giochi-installati":
            from giochi import installati
            return self._json({"giochi": installati.trova()})
        if path == "/comandi":
            from urllib.parse import parse_qs, urlparse
            g = (parse_qs(urlparse(self.path).query).get("game") or [""])[0]
            res = dict(comandi.read(g))
            res["free"] = comandi.free_key(g) if res.get("ok") else None
            res["supported"] = comandi.SUPPORTED
            return self._json(res)
        if path == "/qr.svg":
            import qr
            data = qr.svg(local_urls()[0]).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "image/svg+xml")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)
            return
        if path == "/mostra":
            # un secondo avvio di SimDash chiede a questo di mostrare la finestra
            hook = APP.get("show_hook")
            if hook:
                hook()
            return self._json({"app": "simdash", "ok": True})
        if path == "/indirizzi":
            port = int(CONFIG.get("port", 8800))
            return self._json({"urls": local_urls()})
        if path == "/state":
            with state_lock:
                return self._json(STATE)
        if path == "/":
            path = "/index.html"
        full = os.path.normpath(os.path.join(WEB, path.lstrip("/")))
        if not full.startswith(WEB) or not os.path.isfile(full):
            self.send_error(404)
            return
        with open(full, "rb") as fh:
            data = fh.read()
        name = os.path.basename(full)
        if name in ("index.html", "collega.html", "manifest.webmanifest", "manifest-mac.webmanifest"):
            data = inline_icons(data)
        rng = self.headers.get("Range")
        if rng and rng.startswith("bytes="):
            # richiesta a pezzi (Safari la usa per i video)
            a, _, b = rng[6:].split(",")[0].partition("-")
            start = int(a) if a else max(0, len(data) - int(b or 0))
            end = min(int(b), len(data) - 1) if (a and b) else len(data) - 1
            part = data[start:end + 1]
            self.send_response(206)
            self.send_header("Content-Range", "bytes %d-%d/%d" % (start, end, len(data)))
            self.send_header("Content-Type", MIME.get(os.path.splitext(full)[1], "application/octet-stream"))
            self.send_header("Content-Length", str(len(part)))
            self.send_header("Accept-Ranges", "bytes")
            self.end_headers()
            self.wfile.write(part)
            return
        self.send_response(200)
        self.send_header("Content-Type", MIME.get(os.path.splitext(full)[1], "application/octet-stream"))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    def stream(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "keep-alive")
        self.end_headers()
        last, sent = -1, 0.0
        hz = max(5, min(60, int(CONFIG.get("hz", 30))))
        me = object()
        try:   # un tablet sparito senza chiudere (WiFi in standby) non deve bloccare questo collegamento per sempre
            self.connection.settimeout(20)
        except OSError:
            pass
        with clients_lock:
            CLIENTS[me] = self.client_address[0]
        conn_note(self.client_address[0], "collegato (" + ("https" if hasattr(self.connection, "cipher") else "http") + ")")
        try:
            while True:
                with state_lock:
                    v = STATE_VERSION[0]
                    # dati nuovi, oppure almeno uno al secondo: così la pagina sa che il collegamento è vivo
                    data = json.dumps(STATE, ensure_ascii=False) if (v != last or time.time() - sent > 1.0) else None
                if data:
                    last, sent = v, time.time()
                    self.wfile.write(("data: " + data + "\n\n").encode("utf-8"))
                    self.wfile.flush()
                time.sleep(1.0 / hz)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
            pass
        finally:
            with clients_lock:
                CLIENTS.pop(me, None)
            conn_note(self.client_address[0], "scollegato")

    def do_POST(self):
        path = self.path.split("?")[0]
        body = self._body()
        if path == "/key":
            if DEMO["on"] and body.get("role"):
                DEMO_READER.key(body.get("role"))
            delay = float(body.get("delay") or 0)
            if delay > 0:
                threading.Thread(target=delayed_key, args=(min(delay, 10), body.get("key"),
                                                           body.get("mods")), daemon=True).start()
                return self._json({"ok": body.get("key") in SCANCODES})
            ok = key_action(body.get("action", "tap"), body.get("key"), body.get("mods"))
            return self._json({"ok": ok})
        if path == "/impostazioni":
            with cfg_lock:
                if "assegnaTastiAuto" in body:
                    CONFIG["assegnaTastiAuto"] = bool(body["assegnaTastiAuto"])
                save_config(CONFIG)
                CONFIG_VERSION[0] += 1
            return self._json({"ok": True})
        if path == "/comandi-assegna":
            return self._json(assign_missing_keys(body.get("game")))
        if path == "/comandi-aggiungi":
            g, aid, key = body.get("game"), body.get("id"), body.get("key") or None
            if key and key not in SCANCODES:
                return self._json({"ok": False, "error": "tasto non valido"})
            exes = set(GAMES.get(g, ("", ()))[1]) if g in GAMES else set()
            if g in ("ac",):
                exes = {"acs.exe", "acs_x86.exe"}
            if IS_WIN and exes & running_processes():
                return self._json({"ok": False, "error": "Chiudi prima il gioco: quando si chiude riscrive "
                                                         "il file dei comandi e la modifica andrebbe persa."})
            try:
                used = comandi.add_key(g, aid, key)
            except Exception as e:
                return self._json({"ok": False, "error": str(e)})
            return self._json({"ok": True, "key": used})
        if path == "/profile":
            sid = body.get("profile")
            with cfg_lock:
                valid = sid in CONFIG["screens"]
            MANUAL["profile"] = sid if valid else None
            car = body.get("carKey")
            if body.get("forget") and car:          # "Usa sempre con questa auto" tolto
                with cfg_lock:
                    CONFIG.setdefault("carProfiles", {}).pop(car, None)
                    save_config(CONFIG)
            elif body.get("remember") and car:
                rid = body.get("screen") or sid     # la schermata da legare all'auto (anche se scelta solo su un dispositivo)
                with cfg_lock:
                    cp = CONFIG.setdefault("carProfiles", {})
                    if rid in CONFIG["screens"]:
                        cp[car] = rid
                    else:
                        cp.pop(car, None)
                    save_config(CONFIG)
            return self._json({"ok": True})
        if path == "/screen":
            sid, scr = str(body.get("id") or "")[:40], body.get("screen")
            if not sid or not valid_screen(scr):
                return self._json({"ok": False, "error": "schermata non valida"}, 400)
            with cfg_lock:
                CONFIG["screens"][sid] = scr
                save_config(CONFIG)
            return self._json({"ok": True})
        if path == "/veicoli":
            # memoria per veicolo: combinazioni cruscotto + tasti ("gioco|veicolo" -> elenco)
            key, ent = str(body.get("key") or "")[:200], body.get("entry")
            with cfg_lock:
                vs = CONFIG.setdefault("vehicleSetups", {})
                lst = []
                for x in ((ent or {}).get("list") or [])[:20]:
                    if isinstance(x, dict) and x.get("scr") in CONFIG["screens"]:
                        it = {"id": int(x.get("id") or 0), "scr": x["scr"]}
                        if isinstance(x.get("btn"), str):
                            it["btn"] = x["btn"][:20]
                        lst.append(it)
                if key and lst:
                    vs[key] = {"car": str(ent.get("car") or "")[:120], "game": str(ent.get("game") or "")[:20],
                               "last": int(ent.get("last") or 0), "list": lst}
                else:
                    vs.pop(key, None)
                save_config(CONFIG)
                CONFIG_VERSION[0] += 1
            return self._json({"ok": True})
        if path == "/screen-delete":
            sid = body.get("id")
            with cfg_lock:
                if sid in CONFIG["screens"] and len(CONFIG["screens"]) > 1:
                    CONFIG["screens"].pop(sid)
                    drop_setups(CONFIG, sid)
                    for m in CONFIG["gameScreens"].values():
                        for t in [t for t, v in m.items() if v == sid]:
                            m.pop(t)
                    for c in [c for c, v in CONFIG["carProfiles"].items() if v == sid]:
                        CONFIG["carProfiles"].pop(c)
                    save_config(CONFIG)
            if MANUAL["profile"] == sid:
                MANUAL["profile"] = None
            return self._json({"ok": True})
        if path == "/screen-reset":
            sid = body.get("id")
            with open(DEFAULT_CONFIG_PATH, "r", encoding="utf-8") as fh:
                default = json.load(fh)
            with cfg_lock:
                if sid in default["screens"]:
                    CONFIG["screens"][sid] = default["screens"][sid]
                    save_config(CONFIG)
                    return self._json({"ok": True})
            return self._json({"ok": False})
        if path == "/game-screen":
            # quale schermata usare per un gioco e un tipo di veicolo
            g, t, sid = body.get("game"), body.get("type"), body.get("id")
            with cfg_lock:
                m = CONFIG["gameScreens"].setdefault(str(g)[:20], {})
                if sid in CONFIG["screens"]:
                    m[str(t)[:20]] = sid
                else:
                    m.pop(t, None)
                save_config(CONFIG)
            return self._json({"ok": True})
        if path == "/log":
            LOGGER.start() if body.get("on") else LOGGER.stop()
            return self._json({"ok": True, "on": LOGGER.on})
        if path == "/demo":
            DEMO["on"] = bool(body.get("on"))
            return self._json({"ok": True})
        self.send_error(404)


def local_ips():
    ips = []
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("192.168.1.1", 80))  # non invia nulla, serve solo a scoprire la scheda di rete
        ips.append(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    try:
        for ip in socket.gethostbyname_ex(socket.gethostname())[2]:
            if ip not in ips and not ip.startswith("127."):
                ips.append(ip)
    except OSError:
        pass
    return ips or ["127.0.0.1"]


APP = {}


TLS = {"ctx": None, "err": ""}


def local_urls():
    """Indirizzi da aprire sui dispositivi: prima quelli sicuri (https), che permettono
    di tenere lo schermo acceso; poi quelli normali, come riserva."""
    port = int(CONFIG.get("port", 8800))
    ips = local_ips()
    sec = ["https://%s:%d" % (ip, port) for ip in ips] if TLS["ctx"] else []
    return sec + ["http://%s:%d" % (ip, port) for ip in ips]


def setup_tls():
    """Prepara https sulla stessa porta (la stessa regola del firewall vale per entrambi)."""
    if CONFIG.get("https", True) is False:
        return
    try:
        import ssl
        import certificato
        ips = sorted(set(local_ips()) | {"127.0.0.1"})
        cert, key = certificato.ensure(BASE_DIR, ips)
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.load_cert_chain(cert, key)
        TLS["ctx"] = ctx
    except Exception as e:
        TLS["err"] = str(e)
        print("https non disponibile:", e)


CONN_LOG = {}      # ip del dispositivo -> (ora, come si è collegato / perché non ce l'ha fatta)


def conn_note(ip, what):
    if ip in ("127.0.0.1", "::1"):
        return
    prev = CONN_LOG.get(ip)
    CONN_LOG[ip] = (time.time(), what)
    if not prev or prev[1] != what:
        print("Dispositivo %s: %s" % (ip, what))


def conn_summary():
    """Ultimi dispositivi visti (per la finestra del PC)."""
    now, out = time.time(), []
    for ip, (t, what) in sorted(CONN_LOG.items(), key=lambda x: -x[1][0])[:3]:
        ago = int(now - t)
        out.append("%s: %s (%s fa)" % (ip, what, ("%d s" % ago) if ago < 120 else ("%d min" % (ago // 60))))
    return out


class DualServer(ThreadingHTTPServer):
    """Sulla stessa porta risponde sia in http sia in https: guarda il primo byte."""
    # su Windows "riusa indirizzo" permette a DUE programmi di ascoltare sulla stessa porta
    # (vecchia e nuova versione durante l'aggiornamento): i tablet finirebbero su quella che sta chiudendo.
    # Niente nemmeno "uso esclusivo": dopo la chiusura terrebbe la porta occupata per minuti
    # (collegamenti in TIME_WAIT). Senza opzioni la porta si libera appena la vecchia versione si chiude.
    allow_reuse_address = not IS_WIN

    def finish_request(self, request, client_address):
        ctx = TLS["ctx"]
        if ctx:
            try:
                request.settimeout(10)
                first = request.recv(1, socket.MSG_PEEK)
                if first == b"\x16":  # inizio di una connessione TLS
                    request = ctx.wrap_socket(request, server_side=True)
                request.settimeout(None)
            except Exception as e:
                msg = str(e).lower()
                if "unknown ca" in msg or "certificate unknown" in msg or "bad certificate" in msg or "alert" in msg:
                    conn_note(client_address[0], "rifiuta il certificato https: riapri la pagina e accetta l'avviso, oppure usa l'indirizzo http")
                elif "timed out" not in msg:
                    conn_note(client_address[0], "collegamento https non riuscito (%s)" % str(e)[:60])
                try:
                    request.close()
                except Exception:
                    pass
                return
        super().finish_request(request, client_address)

    def handle_error(self, request, client_address):
        # telefoni che chiudono la pagina o vanno in standby: non è un errore di SimDash
        import ssl
        e = sys.exc_info()[1]
        if isinstance(e, (ConnectionError, ssl.SSLError, TimeoutError, OSError)):
            return
        super().handle_error(request, client_address)


def already_running(port):
    """Se SimDash è già aperto, gli chiede di mostrare la finestra."""
    import urllib.request
    try:
        with urllib.request.urlopen("http://127.0.0.1:%d/mostra" % port, timeout=2) as r:
            return json.loads(r.read().decode("utf-8")).get("app") == "simdash"
    except Exception:
        return False


def message_box(text):
    if IS_WIN:
        ctypes.windll.user32.MessageBoxW(None, text, "SimDash", 0x30)
    else:
        print(text)


UPDATE = {"pending": False, "stato": "", "quando": ""}
UPDATE_NOW = threading.Event()


def fixed_dir():
    """Cartella fissa dove INSTALLA.bat mette SimDash."""
    return os.path.join(os.environ.get("LOCALAPPDATA") or os.path.expanduser("~"), "SimDash")


def in_temp_folder():
    """Avviato da dentro lo zip (Windows lo estrae in una cartella temporanea che poi cancella)."""
    import tempfile
    t = os.path.normcase(os.path.realpath(tempfile.gettempdir()))
    return os.path.normcase(os.path.realpath(BASE_DIR)).startswith(t)


def ensure_shortcuts():
    """Collegamenti sul desktop e nel menu Start: li crea se mancano o se puntano a un file
    che non esiste più. Se SimDash è nella cartella fissa, li fa sempre puntare qui."""
    if not IS_WIN or in_temp_folder():
        return
    if CONFIG.get("avvioAutomatico") and in_fixed_dir():
        autostart_set(True)
    import subprocess
    force = os.path.normcase(os.path.realpath(BASE_DIR)) == os.path.normcase(os.path.realpath(fixed_dir()))
    script = r"""
$ws = New-Object -ComObject WScript.Shell
$bat = $env:SD_BAT; $dir = $env:SD_DIR; $force = $env:SD_FORCE -eq '1'
foreach ($p in @(([Environment]::GetFolderPath('Desktop') + '\SimDash.lnk'), ([Environment]::GetFolderPath('Programs') + '\SimDash.lnk'))) {
  $ok = $false
  if (Test-Path -LiteralPath $p) {
    $t = $ws.CreateShortcut($p).TargetPath
    if ($t -and (Test-Path -LiteralPath $t)) { $ok = $true }
    if ($force -and ($t -ne $bat)) { $ok = $false }
    if ($ws.CreateShortcut($p).Arguments -ne '--mostra') { $ok = $false }
  }
  if (-not $ok) {
    $s = $ws.CreateShortcut($p); $s.TargetPath = $bat; $s.Arguments = '--mostra'; $s.WorkingDirectory = $dir
    $s.IconLocation = $dir + '\simdash.ico,0'; $s.WindowStyle = 7
    $s.Description = 'SimDash - cruscotto e pulsantiera per simulatori di guida'; $s.Save()
    Write-Output ('ricreato ' + $p)
  }
}
"""
    env = dict(os.environ, SD_BAT=os.path.join(BASE_DIR, "AVVIA.bat"), SD_DIR=BASE_DIR, SD_FORCE="1" if force else "0")
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script],
                           env=env, capture_output=True, text=True, timeout=60, creationflags=0x08000000)
        if r.stdout.strip():
            print("Collegamenti:", r.stdout.strip())
        if r.returncode:
            print("Collegamenti non riusciti:", r.stderr.strip()[:300])
    except Exception as e:
        print("Collegamenti non riusciti:", e)
APP_VERSION, APP_DATE, APP_NUMBER = "", "", ""
try:
    with open(os.path.join(BASE_DIR, "VERSIONE.txt"), encoding="utf-8") as _fh:
        _v = _fh.read().split("\n")
        APP_VERSION = _v[0].strip()                         # impronta dei file (per gli aggiornamenti)
        APP_DATE = _v[1].strip() if len(_v) > 1 else ""     # data di pubblicazione
        APP_NUMBER = _v[2].strip() if len(_v) > 2 else ""   # numero di versione, es. 1.4.47
except OSError:
    pass


def version_label():
    """Numero di versione da mostrare: 1.4.47 (principale.funzioni.modifiche pubblicate)."""
    if APP_NUMBER:
        return "v" + APP_NUMBER
    if APP_DATE:
        return "v " + APP_DATE
    return ("v " + APP_VERSION[:7]) if APP_VERSION else "versione di sviluppo"


def in_fixed_dir():
    return os.path.normcase(os.path.realpath(BASE_DIR)) == os.path.normcase(os.path.realpath(fixed_dir()))


def relocate():
    """Se SimDash parte da una cartella diversa dalla sua (dentro lo zip, Download, ...),
    si copia nella cartella fissa (tenendo le tue schermate) e riparte da lì.
    Ritorna True se ha avviato la copia nella cartella fissa (questa istanza deve uscire)."""
    import aggiornamento
    import shutil
    import subprocess
    prova = "--prova-sposta" in sys.argv
    if (not IS_WIN and not prova) or in_fixed_dir() or "--qui" in sys.argv:
        return False
    if aggiornamento.in_sviluppo(BASE_DIR) and not prova:
        return False
    dest = fixed_dir()
    try:
        mia, sua = aggiornamento.versione_locale(BASE_DIR), aggiornamento.versione_locale(dest)
        if not os.path.isfile(os.path.join(dest, "simdash.py")) or (mia and mia != sua):
            # cartella fissa assente, oppure con una versione diversa: la sostituisco con questa
            print("Copio SimDash (%s) nella sua cartella: %s" % (mia or "?", dest))
            if IS_WIN and os.path.isdir(dest):
                subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command",
                                "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like ('*' + $env:SD_DEST + '*simdash.py*') } "
                                "| ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"],
                               env=dict(os.environ, SD_DEST=dest), timeout=40, creationflags=0x08000000)
                time.sleep(1.5)
            skip = shutil.ignore_patterns("config.json", "simdash.log", "simdash-cert.*", "simdash-key.pem",
                                          "registrazioni", "_versione_precedente", "__pycache__", "*.nuovo")
            shutil.copytree(BASE_DIR, dest, ignore=skip, dirs_exist_ok=True)
        src_cfg, dst_cfg = os.path.join(BASE_DIR, "config.json"), os.path.join(dest, "config.json")
        if os.path.isfile(src_cfg) and not os.path.isfile(dst_cfg):
            shutil.copy2(src_cfg, dst_cfg)       # le tue schermate vengono con te
        args = [a for a in sys.argv[1:] if a not in ("--aggiornato",)]
        flags = 0x00000008 | 0x00000200 if IS_WIN else 0
        subprocess.Popen([sys.executable, os.path.join(dest, "simdash.py")] + args, cwd=dest,
                         creationflags=flags, close_fds=True)
        print("SimDash riparte dalla sua cartella:", dest)
        return True
    except Exception as e:
        print("Non riesco a spostare SimDash nella sua cartella:", e)
        return False


def stop_other_copies():
    """Nella cartella fissa: chiude le copie di SimDash avviate da altre cartelle
    (per esempio una vecchia rimasta in Download o dentro lo zip)."""
    if not IS_WIN or not in_fixed_dir():
        return
    import subprocess
    script = ("$me=$env:SD_ME; Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*simdash.py*' "
              "-and $_.ProcessId -ne $PID -and $_.ProcessId -ne [int]$env:SD_PID -and $_.CommandLine -notlike ('*' + $me + '*') } "
              "| ForEach-Object { Stop-Process -Id $_.ProcessId -Force; Write-Output $_.CommandLine }")
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command", script],
                           env=dict(os.environ, SD_ME=os.path.join(BASE_DIR, "simdash.py"), SD_PID=str(os.getpid())),
                           capture_output=True, text=True, timeout=40, creationflags=0x08000000)
        if r.stdout.strip():
            print("Chiuse altre copie di SimDash:", r.stdout.strip()[:400])
            time.sleep(1.5)
    except Exception as e:
        print("Controllo altre copie non riuscito:", e)


def startup_lnk():
    return os.path.join(os.environ.get("APPDATA") or "", "Microsoft", "Windows", "Start Menu", "Programs",
                        "Startup", "SimDash.lnk")


def autostart_get():
    return IS_WIN and os.path.isfile(startup_lnk())


def autostart_set(on):
    """Avvio automatico all'accensione di Windows: collegamento nella cartella Esecuzione automatica.
    SimDash parte nascosto, con la sua icona vicino all'orologio."""
    CONFIG["avvioAutomatico"] = bool(on)
    save_config(CONFIG)
    if not IS_WIN:
        return
    lnk = startup_lnk()
    if not on:
        try:
            os.remove(lnk)
        except OSError:
            pass
        return
    import subprocess
    base = BASE_DIR if in_fixed_dir() or not os.path.isfile(os.path.join(fixed_dir(), "AVVIA.bat")) else fixed_dir()
    script = ("$ws=New-Object -ComObject WScript.Shell; $s=$ws.CreateShortcut($env:SD_LNK); $s.TargetPath=$env:SD_DIR+'\\AVVIA.bat'; "
              "$s.WorkingDirectory=$env:SD_DIR; $s.IconLocation=$env:SD_DIR+'\\simdash.ico,0'; $s.WindowStyle=7; "
              "$s.Description='SimDash'; $s.Save()")
    try:
        os.makedirs(os.path.dirname(lnk), exist_ok=True)
        subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command", script],
                       env=dict(os.environ, SD_LNK=lnk, SD_DIR=base), timeout=40, creationflags=0x08000000)
    except Exception as e:
        print("Avvio automatico non impostato:", e)


def diagnosi():
    """Riepilogo per capire problemi di installazione e aggiornamento."""
    import tempfile
    righe = ["SimDash " + version_label() + " (" + (APP_VERSION or "-") + ")",
             "Cartella: " + BASE_DIR, "Cartella fissa: " + fixed_dir(), "Nella cartella fissa: %s" % in_fixed_dir(),
             "Cartella temporanea di Windows: " + tempfile.gettempdir(), "Avviato dalla cartella temporanea: %s" % in_temp_folder(),
             "Python: " + sys.executable + " " + sys.version.split()[0], "Argomenti: " + " ".join(sys.argv[1:]),
             "Aggiornamento: %s %s" % (UPDATE.get("stato"), UPDATE.get("quando"))]
    if IS_WIN:
        import subprocess
        try:
            r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command",
                                "$ws=New-Object -ComObject WScript.Shell; foreach($p in @(([Environment]::GetFolderPath('Desktop')+'\\SimDash.lnk'),"
                                "([Environment]::GetFolderPath('Programs')+'\\SimDash.lnk'))){ if(Test-Path -LiteralPath $p){ $p + ' -> ' + $ws.CreateShortcut($p).TargetPath } else { $p + ' -> (manca)' } };"
                                "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*simdash.py*' } | ForEach-Object { 'processo: ' + $_.CommandLine }"],
                               capture_output=True, text=True, timeout=40, creationflags=0x08000000)
            righe += ["", r.stdout.strip()]
        except Exception as e:
            righe.append("collegamenti: errore " + str(e))
    return "\r\n".join(righe)


def restart_after_update():
    """Avvia la nuova versione e chiude questa. La nuova aspetta che la porta si liberi."""
    import subprocess
    args = [a for a in sys.argv[1:] if a not in ("--mostra", "--aggiornato")] + ["--aggiornato"]
    flags = 0x00000008 | 0x00000200 if IS_WIN else 0   # DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP
    srv = APP.get("server")
    if srv is not None:          # libero subito la porta per la versione nuova
        try:
            srv.shutdown()       # ferma il ciclo che accetta i collegamenti
            srv.server_close()   # e chiude la porta
        except Exception:
            pass
    subprocess.Popen([sys.executable, os.path.join(BASE_DIR, "simdash.py")] + args, cwd=BASE_DIR,
                     creationflags=flags, close_fds=True)
    if APP.get("request_quit"):
        APP["request_quit"]()       # la finestra chiude icona e registrazione e termina
        time.sleep(10)
    LOGGER.stop()
    os._exit(0)


def updater_loop():
    """Controlla gli aggiornamenti all'avvio e ogni 15 minuti; aggiorna senza chiedere (mai durante la guida)."""
    import aggiornamento
    if CONFIG.get("aggiornamentiAutomatici", True) is False:
        UPDATE["stato"] = "spento in config.json (aggiornamentiAutomatici)"
        return
    if DEMO["on"]:
        UPDATE["stato"] = "non attivo in modalità prova"
        return
    if aggiornamento.in_sviluppo(BASE_DIR) and "--prova-aggiornamento" not in sys.argv:
        UPDATE["stato"] = "copia di sviluppo: non si aggiorna"
        return
    if not IS_WIN and "--prova-aggiornamento" not in sys.argv:
        UPDATE["stato"] = "solo su Windows"
        return
    sito = os.environ.get("SIMDASH_SITO") or aggiornamento.SITO
    if in_temp_folder():
        UPDATE["stato"] = "SimDash è avviato da dentro lo zip: estrai lo zip e lancia INSTALLA.bat"
        return
    UPDATE_NOW.wait(15)
    tentativi = 0
    while True:
        UPDATE_NOW.clear()
        attesa = 15 * 60
        try:
            UPDATE["stato"] = "controllo in corso…"
            v = aggiornamento.nuova_versione(BASE_DIR, sito)
            if v:
                UPDATE["pending"] = True
                UPDATE["stato"] = "versione nuova trovata: la installo appena chiudi il gioco"
                while STATE.get("gameId") and STATE.get("gameId") != "demo":
                    time.sleep(60)          # mai durante la guida
                UPDATE["stato"] = "installo la versione nuova…"
                n, saltati = aggiornamento.installa(BASE_DIR, v, sito)
                print("Aggiornato alla versione", v, "-", n, "file", ("; non sostituiti: " + ", ".join(saltati)) if saltati else "")
                restart_after_update()
            else:
                UPDATE["stato"] = "aggiornato"
                tentativi = 0
        except aggiornamento.NonAncoraPronto as e:
            tentativi += 1                   # il sito non ha ancora lo zip nuovo: riprovo tra poco
            UPDATE["stato"] = "il sito si sta aggiornando, riprovo tra qualche minuto"
            print("Aggiornamento rimandato:", e)
            attesa = 300 if tentativi < 8 else 15 * 60
        except Exception as e:
            UPDATE["stato"] = "non riuscito: %s" % e
            print("Controllo aggiornamenti non riuscito:", repr(e))
            attesa = 1800
        UPDATE["quando"] = time.strftime("%H:%M")
        UPDATE_NOW.wait(attesa)


def wait_old_instance(port):
    """Dopo un aggiornamento: aspetta che la versione vecchia si chiuda."""
    import urllib.request
    for _ in range(60):
        try:
            urllib.request.urlopen("http://127.0.0.1:%d/indirizzi" % port, timeout=1).read()
        except Exception:
            return
        time.sleep(0.5)


# giochi in cui un dato "assente" vuol dire davvero che il veicolo non ha quel comando
_ABSENT_MEANS_NO = {"iracing", "r3e", "beamng", "acc"}


def _on(v):
    if v is None:
        return None
    if isinstance(v, str):
        return v.strip().upper() not in ("OFF", "0", "", "NO")
    return v > 0


def derive_states(f):
    """Stati acceso/spento ricavati dagli altri dati, per illuminare i tasti che li comandano."""
    if f.get("tcOn") is None:
        f["tcOn"] = _on(f.get("tc"))
    if f.get("absOn") is None:
        f["absOn"] = _on(f.get("abs"))


def capabilities(f):
    """Cosa ha il veicolo guidato: {"drs": False, "tc": True, ...}. Solo ciò che si sa con certezza;
    i tasti dei comandi che il veicolo non ha possono essere nascosti sui dispositivi."""
    g, has = f.get("gameId"), {}
    if g == "demo" and os.environ.get("SIMDASH_DEMO_HAS"):     # solo per le prove
        return json.loads(os.environ["SIMDASH_DEMO_HAS"])
    if g in _ABSENT_MEANS_NO:
        for k in ("tc", "abs", "engineMap", "brakeBias"):
            has[k] = f.get(k) is not None
        has["drs"] = f.get("drsAvail") is not None or f.get("drs") is not None
    if g in ("r3e", "iracing"):   # Overtake / Push to pass: lo dice il gioco
        has["boost"] = bool(f.get("p2pAvail")) or f.get("ers") is not None
    if g == "beamng":
        has["pitLimiter"] = f.get("pitLimiter") is not None
        has["drs"] = has["ers"] = has["boost"] = False
    if g in ("ac", "acc"):
        has["ers"] = has["boost"] = f.get("ers") is not None
    if g in ("ets2", "ats"):
        has["retarder"] = bool(f.get("retarderMax"))
        has["drs"] = has["ers"] = has["boost"] = has["tc"] = has["abs"] = has["engineMap"] = has["brakeBias"] = False
    return has


GAME_EXES_EXTRA = {"ac": {"acs.exe", "acs_x86.exe"}}


def game_running(g):
    exes = set(GAMES.get(g, ("", ()))[1]) if g in GAMES else set()
    exes |= GAME_EXES_EXTRA.get(g, set())
    return IS_WIN and bool(exes & running_processes())


def assign_missing_keys(game=None):
    """Dà un tasto della tastiera ai comandi utili che non ne hanno (uno per funzione), nei giochi
    installati (o in quello indicato) che sono chiusi. Prima di ogni modifica il file viene copiato."""
    from giochi import installati
    games = [game] if game else [g["id"] for g in installati.trova() if g["id"] in comandi.EDITABLE]
    out = {"ok": True, "giochi": []}
    for g in games:
        if g not in comandi.EDITABLE:
            out["giochi"].append({"game": g, "msg": "per questo gioco SimDash non modifica i comandi"})
            continue
        if game_running(g):
            out["giochi"].append({"game": g, "msg": "il gioco è aperto: chiudilo e riprova"})
            continue
        try:
            done = comandi.assign_missing(g)
            out["giochi"].append({"game": g, "assegnati": done,
                                  "msg": ("%d tasti assegnati" % len(done)) if done else "niente da assegnare"})
        except Exception as e:
            out["giochi"].append({"game": g, "msg": "non riuscito: %s" % e})
    return out


def _bindings_setup():
    """Prepara la lettura dei comandi: codici dei tasti, tasti predefiniti dei giochi
    (dalle schermate di quel gioco) e volanti collegati (per BeamNG)."""
    comandi.set_scancodes(SCANCODES)
    icon_role = lambda w: (w.get("icon") or "")[4:] if (w.get("icon") or "").startswith("lib:") else ""
    for game, m in (CONFIG.get("gameScreens") or {}).items():
        roles = {}
        for sid in m.values():
            for w in (CONFIG.get("screens", {}).get(sid) or {}).get("widgets", []):
                r = icon_role(w)
                lab = (w.get("label") or "").strip()
                if r in ("retarder", "engine-brake", "tc", "abs"):
                    r += "-up" if lab.endswith("+") else "-down" if lab.endswith(("−", "-")) else ""
                if r and w.get("type") == "button" and w.get("key") and r not in roles:
                    roles[r] = [w["key"], w.get("mods") or []]
        comandi.set_defaults(game, roles)
    auto_on = lambda: CONFIG.get("assegnaTastiAuto", True) is not False

    def auto_assign(game=None):
        try:
            r = assign_missing_keys(game)
            for g in r["giochi"]:
                if g.get("assegnati"):
                    print("Tasti assegnati in %s: %s" % (g["game"], ", ".join("%s=%s" % (n, k) for n, k in g["assegnati"])))
        except Exception as e:
            print("Assegnazione automatica dei tasti non riuscita:", e)
    if auto_on():
        auto_assign()           # all'avvio, nei giochi chiusi
    was, n = set(), 0
    while True:
        if n % 3 == 0:
            try:
                comandi.CONNECTED[:] = [(d["vid"], d["pid"]) for d in volanti.devices()]
            except Exception:
                pass
        n += 1
        # quando chiudi un gioco: aspetto che salvi i suoi comandi, poi do un tasto a quelli che non ce l'hanno
        try:
            now = {g for g in comandi.EDITABLE if game_running(g)}
        except Exception:
            now = was
        for g in was - now:
            if auto_on():
                time.sleep(6)
                auto_assign(g)
        was = now
        time.sleep(10)



def _keep_alive(fn, name):
    """Se un errore imprevisto ferma il ciclo, lo scrive nel registro e lo fa ripartire (prima il thread moriva
    e SimDash restava aperto ma senza dati dai giochi)."""
    import traceback
    while True:
        try:
            fn()
        except Exception:
            print("Errore in %s, riparto:" % name)
            traceback.print_exc()
            time.sleep(2)


SCS = {"esiti": {}, "t": 0.0, "busy": False}


def scs_install(log=print):
    """Plugin di telemetria per ETS2/ATS: lo mette da solo dove manca (vedi giochi/plugin_scs.py)."""
    if not IS_WIN and not os.environ.get("SIMDASH_STEAM"):
        return []
    if SCS["busy"]:
        return []
    SCS["busy"], SCS["t"] = True, time.time()
    try:
        from giochi import plugin_scs
        esiti = plugin_scs.installa(os.path.join(BASE_DIR, "plugin"), log)
        for name, e in esiti:
            SCS["esiti"][name] = e
        return esiti
    except Exception as e:
        print("Plugin di telemetria non installato:", e)
        return []
    finally:
        SCS["busy"] = False


BNG_MOD = {"esito": ""}
RF2 = {"esito": ""}


def rf2_install(log=print):
    try:
        from giochi import plugin_rf2
        esiti = plugin_rf2.installa(os.path.join(BASE_DIR, "plugin", "rf2"), lambda: game_running("rf2"), log)
        if esiti:
            RF2["esito"] = esiti[0][1]
        return esiti
    except Exception as e:
        print("Plugin per rFactor 2 non installato:", e)
        return []


def plugins_loop():
    """Ogni 2 minuti: plugin e mod dei giochi a posto (anche dopo un aggiornamento del gioco)."""
    while True:
        time.sleep(120)
        if "attivo quando" in RF2["esito"] or "installato" in RF2["esito"]:
            rf2_install()


def bng_mod_install(log=print):
    try:
        from giochi import mod_beamng
        esiti = mod_beamng.installa(os.path.join(BASE_DIR, "beamng_mod"), log)
        if esiti:
            BNG_MOD["esito"] = esiti[0][1]
        return esiti
    except Exception as e:
        print("Mod per BeamNG non installato:", e)
        return []


def scs_hint(gid, hint):
    if gid == "rf2":
        e = RF2["esito"]
        if "attivo quando" in e:
            return "SimDash ha installato il plugin di telemetria: chiudi rFactor 2, lo attivo e poi riaprilo."
        if "installato" in e or "attivato" in e:
            return "SimDash ha installato e attivato il plugin di telemetria: chiudi e riapri rFactor 2."
        return hint + (" (SimDash: " + e + ")" if e else "")
    if gid == "beamng":
        if BNG_LINK.alive():
            return "Il mod SimDash è collegato: guida un veicolo per vedere il cruscotto."
        e = BNG_MOD["esito"]
        if e.startswith("non riuscito"):
            return "SimDash non è riuscito a installare il suo mod in BeamNG (" + e + "). " + hint
        if "spento" in e:
            return "Il mod «simdash» è spento in BeamNG: accendilo nel menu Mod del gioco per avere i tasti di ogni veicolo."
        return ("SimDash ha messo il suo mod in BeamNG: se il gioco era già aperto chiudilo e riaprilo; "
                "nel menu Mod deve essere attivo «simdash».")
    if gid not in ("ets2", "ats"):
        return hint
    name = GAMES[gid][0]
    e = SCS["esiti"].get(name, "")
    if e == "installato":
        return ("SimDash ha appena installato il plugin di telemetria: chiudi e riapri il gioco "
                "(all'avvio il gioco avvisa dei plugin: premi OK).")
    if e == "già presente":
        return ("Il plugin c'è: se il gioco era già aperto quando è stato installato, chiudilo e riaprilo "
                "(all'avvio premi OK sul messaggio dei plugin).")
    if time.time() - SCS["t"] > 600:                    # riprova ogni 10 minuti finché il gioco è aperto
        threading.Thread(target=scs_install, daemon=True).start()
        return "SimDash sta installando il plugin di telemetria…"
    return hint + (" SimDash ha provato a installarlo: " + e + "." if e else "")


def reader_loop():
    _keep_alive(_reader_loop, "lettura dei giochi")


def bindings_setup():
    _keep_alive(_bindings_setup, "comandi dei giochi")

def main():
    if "--installa-plugin" in sys.argv:            # dall'installazione (come amministratore)
        scs_install(lambda m: print("      " + m))
        bng_mod_install(lambda m: print("      " + m))
        rf2_install(lambda m: print("      " + m))
        return
    port = int(CONFIG.get("port", 8800))
    if relocate():
        return                # riparte dalla cartella fissa
    stop_other_copies()
    if "--aggiornato" in sys.argv:
        wait_old_instance(port)
    elif already_running(port):
        return  # c'era già: abbiamo solo riaperto la sua finestra
    # dopo un aggiornamento la versione vecchia può tenere la porta ancora qualche secondo: riprovo
    server = None
    for k in range(180 if "--aggiornato" in sys.argv else 3):
        try:
            server = DualServer(("0.0.0.0", port), Handler)
            break
        except OSError:
            if k % 10 == 0:
                print("Porta %d ancora occupata, riprovo..." % port)
            time.sleep(1)
    if server is None and "--aggiornato" in sys.argv:
        DualServer.allow_reuse_address = True        # ultima possibilità: meglio che restare spento
        try:
            server = DualServer(("0.0.0.0", port), Handler)
        except OSError:
            server = None
    APP["server"] = server
    if server is None:
        message_box("La porta %d è usata da un altro programma, quindi SimDash non può partire.\n"
                    "Chiudi quel programma oppure cambia \"port\" nel file config.json." % port)
        return
    server.daemon_threads = True
    setup_tls()
    threading.Thread(target=reader_loop, daemon=True).start()
    threading.Thread(target=server.serve_forever, daemon=True).start()
    threading.Thread(target=updater_loop, daemon=True).start()
    threading.Thread(target=bindings_setup, daemon=True).start()
    threading.Thread(target=ensure_shortcuts, daemon=True).start()
    threading.Thread(target=scs_install, daemon=True).start()
    threading.Thread(target=bng_mod_install, daemon=True).start()
    threading.Thread(target=rf2_install, daemon=True).start()
    threading.Thread(target=plugins_loop, daemon=True).start()
    print("SimDash avviato -", ", ".join(local_urls()), "(DEMO)" if DEMO["on"] else "")

    use_window = (IS_WIN and "--console" not in sys.argv) or "--finestra" in sys.argv
    flag = os.path.join(BASE_DIR, "mostra-finestra.flag")       # lasciato da INSTALLA.bat
    # dopo un aggiornamento la finestra si apre da sola (gli aggiornamenti arrivano solo a gioco chiuso)
    show_first = "--mostra" in sys.argv or "--aggiornato" in sys.argv or os.path.isfile(flag)
    try:
        os.remove(flag)
    except OSError:
        pass
    if use_window:
        try:
            import finestra
            APP.update(base=BASE_DIR, port=port, urls=local_urls, log_dir=LOG_DIR,
                       state=lambda: dict(STATE), on_quit=LOGGER.stop,
                       installed=lambda: __import__("giochi.installati", fromlist=["x"]).trova(),
                       collect=lambda: __import__("giochi.installati", fromlist=["x"]).raccogli_comandi(
                           BASE_DIR, extra={"diagnosi-simdash.txt": diagnosi(), "simdash.log": os.path.join(BASE_DIR, "simdash.log")}),
                       update_info=lambda: dict(UPDATE, versione=version_label() + (" del " + APP_DATE if APP_NUMBER and APP_DATE else ""), cartella=BASE_DIR, temp=in_temp_folder()),
                       update_now=UPDATE_NOW.set,
                       assign_keys=assign_missing_keys,
                       conn_info=conn_summary,
                       show_at_start=show_first,
                       autostart_get=autostart_get, autostart_set=autostart_set)
            finestra.Window(APP).run()
            return
        except Exception as e:  # senza tkinter si torna alla finestra di testo
            print("Finestra non disponibile:", e)
    print("=" * 64)
    print("  SimDash avviato")
    print("  Sull'iPad o iPhone apri il browser e vai a uno di questi indirizzi:")
    for u in local_urls():
        print("     " + u)
    print("  (PC e dispositivi sulla stessa rete WiFi; puoi collegarne più di uno)")
    print("  Per chiudere: chiudi questa finestra o premi Ctrl+C")
    print("=" * 64)
    if IS_WIN and CONFIG.get("apriPaginaQR", True) and "--no-qr" not in sys.argv:
        import webbrowser
        threading.Timer(1.0, webbrowser.open, args=("http://localhost:%d/collega.html" % port,)).start()
    try:
        while True:
            time.sleep(3600)
    except KeyboardInterrupt:
        LOGGER.stop()


if __name__ == "__main__":
    main()

"""Lettura (e, su richiesta, piccola modifica) dei comandi assegnati nei giochi.

Giochi supportati:
  Euro Truck Simulator 2 / American Truck Simulator  profiles/<id>/controls.sii
  Assetto Corsa                                      Documents/Assetto Corsa/cfg/controls.ini
  Assetto Corsa Competizione                         Documents/Assetto Corsa Competizione/Config/controls.json
  BeamNG.drive                                       settings/inputmaps/*.diff (solo lettura)

Per ogni comando si ricava:
  keys   tasti della tastiera  [[nome tasto SimDash, [modificatori]], ...]
  other  altri dispositivi     ["Volante/controller 2: pulsante 12", ...]
  role   la funzione SimDash corrispondente (stesso nome delle icone: high-beam, wiper, ...)

La modifica aggiunge SOLO un tasto della tastiera in più a un comando: quello che
c'è già (per esempio il pulsante del volante) resta com'è. Prima si fa una copia
di sicurezza del file, e il gioco deve essere chiuso (altrimenti alla chiusura
riscriverebbe il file e la modifica andrebbe persa).
"""
import glob
import json
import os
import re
import shutil
import time

from .base import IS_WIN

# --------------------------------------------------------------------------
# Cartelle dell'utente
# --------------------------------------------------------------------------


def documents_dir():
    if os.environ.get("SIMDASH_DOCS"):
        return os.environ["SIMDASH_DOCS"]
    if IS_WIN:
        try:
            import ctypes
            from ctypes import wintypes

            class GUID(ctypes.Structure):
                _fields_ = [("a", wintypes.DWORD), ("b", wintypes.WORD), ("c", wintypes.WORD),
                            ("d", ctypes.c_ubyte * 8)]
            # FOLDERID_Documents {FDD39AD0-238F-46AF-ADB4-6C85480369C7}: segue anche OneDrive
            g = GUID(0xFDD39AD0, 0x238F, 0x46AF, (ctypes.c_ubyte * 8)(0xAD, 0xB4, 0x6C, 0x85, 0x48, 0x03, 0x69, 0xC7))
            p = ctypes.c_wchar_p()
            if ctypes.windll.shell32.SHGetKnownFolderPath(ctypes.byref(g), 0, None, ctypes.byref(p)) == 0:
                path = p.value
                ctypes.windll.ole32.CoTaskMemFree(p)
                return path
        except Exception:
            pass
    return os.path.join(os.path.expanduser("~"), "Documents")


def local_appdata():
    return os.environ.get("SIMDASH_LOCALAPPDATA") or os.environ.get("LOCALAPPDATA") or \
        os.path.join(os.path.expanduser("~"), "AppData", "Local")


def newest(paths):
    paths = [p for p in paths if os.path.isfile(p)]
    return max(paths, key=os.path.getmtime) if paths else None


# --------------------------------------------------------------------------
# Funzione SimDash di ogni comando (in base al nome del comando nel gioco)
# --------------------------------------------------------------------------
ROLE_RULES = [
    ("high-beam", r"hblight|highbeam|headlightshigh|abbagl"),
    ("hazard", r"hazard|flasher4way|4way|fourway"),
    ("flash", r"flash|lighthorn|passing|headlightspulse"),
    ("rain-light", r"rainlight"),
    ("signal-left", r"lblinker|leftindicator|indicatorleft|turnsignalleft|leftsignal|signalleft|blinkerleft"),
    ("signal-right", r"rblinker|rightindicator|indicatorright|turnsignalright|rightsignal|signalright|blinkerright"),
    ("low-beam", r"^light$|^lights$|headlight|lightcycle|carlight|lightstage|togglelights|^lighton$|lightswitch"),
    ("wiper", r"wiper"),
    ("horn", r"^horn$|^actionhorn$|^horn"),
    ("handbrake", r"handbrake"),
    ("parking", r"parkingbrake|parkbrake"),
    ("starter", r"starter|startengine|enginestart|ignitionstrt"),
    ("ignition", r"ignition|^elect$|engineelect"),
    ("engine", r"^engine$|enginetoggle"),
    ("limiter", r"pitlimit|speedlimit|pitspeed|^limiter$"),
    ("drs", r"drs"),
    ("tc-up", r"(^tc|tc$|tcstep|tcpreset|tclevel|tractioncontrol).*(up|inc|increase|plus|next)"),
    ("tc-down", r"(^tc|tc$|tcstep|tcpreset|tclevel|tractioncontrol).*(dn|down|dec|decrease|minus|prev)"),
    ("tc", r"^tc$|^tractioncontrol$|^actiontc$"),
    ("abs-up", r"(abs).*(up|inc|increase|plus|next)"),
    ("abs-down", r"(abs).*(dn|down|dec|decrease|minus|prev)"),
    ("abs", r"^abs$|^actionabs$"),
    ("bias-up", r"(balance|bias).*(up|inc|increase|front|fwd|forward|plus)"),
    ("bias-down", r"(balance|bias).*(dn|down|dec|decrease|rear|back|minus)"),
    ("map-up", r"(enginemap|engmap|^map|mix).*(up|inc|increase|plus|next)"),
    ("map-down", r"(enginemap|engmap|^map|mix).*(dn|down|dec|decrease|minus|prev)"),
    ("ers-up", r"(^ers|ers$|mguk|^kers|kers$|deploy).*(up|inc|increase|plus|next)"),
    ("ers-down", r"(^ers|ers$|mguk|^kers|kers$|deploy).*(dn|down|dec|decrease|minus|prev)"),
    ("boost", r"^(?!.*(inc|dec|up$|down$|map)).*(^kers$|overtake|pushtopass|^ptp$|boost)"),
    ("engine-brake-up", r"(motorbrake|enginebrake|engbrake).*(up|inc|increase|plus)"),
    ("engine-brake-down", r"(motorbrake|enginebrake|engbrake).*(dn|down|dec|decrease|minus)"),
    ("engine-brake", r"^motorbrake$|^enginebrake$|engbraketog"),
    ("retarder-up", r"(retarder).*(up|inc|increase|plus)"),
    ("retarder-down", r"(retarder).*(dn|down|dec|decrease|minus)"),
    ("cruise", r"^cruiectrl$|^cruisecontrol$|^cruise$"),
    ("trailer", r"^trailer$|coupl|attachtrailer"),
    ("diff-lock", r"diflock|difflock"),
    ("lift-axle", r"liftaxle"),
    ("beacon", r"beacon"),
    ("gearbox", r"shiftermode|gearboxmode"),
    ("reset", r"recover|resetcar|resetvehicle"),
    ("pit", r"pitrequest|requestpit|pitstop"),
    ("radio", r"radio"),
    ("camera", r"changecamera|cyclecamera|^camera$"),
]
_UP, _DN = r"(up|inc|increase|plus|next|front|fwd|forward)", r"(dn|down|dec|decrease|minus|prev|rear|back)"


def _both(pattern):
    """'(x).*(up)' vale anche al contrario: 'IncreaseBrakeBias' come 'BrakeBiasUp'."""
    m = re.fullmatch(r"(\(.*?\))\.\*(\(.*\))", pattern)
    return pattern if not m else "%s|%s.*%s" % (pattern, m.group(2), m.group(1))


ROLE_RULES = [(r, re.compile(_both(p))) for r, p in ROLE_RULES]


def role_of(action_id):
    n = re.sub(r"[^a-z0-9]", "", action_id.lower())
    for role, rx in ROLE_RULES:
        if rx.search(n):
            return role
    return ""


# nomi italiani dei comandi più comuni (per l'elenco nell'app)
NICE = {
    "high-beam": "Abbaglianti", "flash": "Lampeggio fari", "rain-light": "Luce pioggia",
    "signal-left": "Freccia sinistra", "signal-right": "Freccia destra", "hazard": "Quattro frecce",
    "low-beam": "Luci", "wiper": "Tergicristalli", "horn": "Clacson", "handbrake": "Freno a mano",
    "parking": "Freno di stazionamento", "starter": "Avviamento", "ignition": "Accensione",
    "engine": "Motore acceso/spento", "limiter": "Limitatore box", "drs": "DRS",
    "tc-up": "TC +", "tc-down": "TC −", "tc": "TC", "abs-up": "ABS +", "abs-down": "ABS −", "abs": "ABS",
    "bias-up": "Bias freni avanti", "bias-down": "Bias freni dietro", "map-up": "Mappa motore +",
    "map-down": "Mappa motore −", "ers-up": "ERS +", "ers-down": "ERS −", "boost": "Boost / KERS",
    "engine-brake-up": "Freno motore +", "engine-brake-down": "Freno motore −", "engine-brake": "Freno motore",
    "retarder-up": "Retarder +", "retarder-down": "Retarder −", "cruise": "Cruise control",
    "trailer": "Aggancia rimorchio", "diff-lock": "Blocco differenziale", "lift-axle": "Asse sollevabile",
    "beacon": "Lampeggianti", "gearbox": "Modalità cambio", "reset": "Recupera veicolo",
    "pit": "Richiesta box", "radio": "Radio box", "camera": "Cambia visuale",
}

# tasti proposti quando si aggiunge un tasto a un comando (prima i meno usati dai giochi)
FREE_POOL = ["Num/", "Num*", "Num-", "Num+", "Num.", "Num0", "Num1", "Num2", "Num3", "Num4", "Num5",
             "Num6", "Num7", "Num8", "Num9", "Ins", "Canc", "Home", "Fine", "PagSu", "PagGiu",
             "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "Y", "U", "I", "O", "J", "K", "M",
             "G", "H", "B", "N", "Z", "X", "V"]

# --------------------------------------------------------------------------
# Nomi dei tasti nei vari giochi -> nomi SimDash
# --------------------------------------------------------------------------
LETTERS = [chr(c) for c in range(ord("A"), ord("Z") + 1)]
DIGITS = list("1234567890")

# DirectInput (SCS): keyboard.<nome>
SCS_KEYS = {**{c.lower(): c for c in LETTERS}, **{d: d for d in DIGITS},
            **{"f%d" % i: "F%d" % i for i in range(1, 13)},
            **{"numpad%d" % i: "Num%d" % i for i in range(10)},
            "esc": "Esc", "escape": "Esc", "minus": "-", "equals": "=", "back": "Backspace", "backspace": "Backspace",
            "tab": "Tab", "lbracket": "[", "rbracket": "]", "enter": "Invio", "return": "Invio",
            "semicolon": ";", "apostrophe": "'", "grave": "`", "backslash": "\\", "comma": ",",
            "period": ".", "slash": "/", "space": "Spazio", "multiply": "Num*", "subtract": "Num-",
            "add": "Num+", "decimal": "Num.", "divide": "Num/", "numpadenter": "NumInvio",
            "home": "Home", "end": "Fine", "insert": "Ins", "delete": "Canc", "prior": "PagSu",
            "pgup": "PagSu", "pageup": "PagSu", "next": "PagGiu", "pgdn": "PagGiu", "pagedown": "PagGiu",
            "uarrow": "Su", "up": "Su", "darrow": "Giu", "down": "Giu", "larrow": "Sinistra",
            "left": "Sinistra", "rarrow": "Destra", "right": "Destra"}
SCS_MODS = {"lshift": "shift", "rshift": "shift", "lcontrol": "ctrl", "rcontrol": "ctrl",
            "lctrl": "ctrl", "rctrl": "ctrl", "lmenu": "alt", "rmenu": "alt", "lalt": "alt", "ralt": "alt"}
SCS_BACK = {}
for _k, _v in SCS_KEYS.items():
    SCS_BACK.setdefault(_v, _k)

# Windows virtual key (Assetto Corsa: KEY=<numero>)
VK = {**{c: ord(c) for c in LETTERS}, **{d: ord(d) for d in DIGITS},
      **{"F%d" % i: 111 + i for i in range(1, 13)}, **{"Num%d" % i: 96 + i for i in range(10)},
      "Num*": 106, "Num+": 107, "Num-": 109, "Num.": 110, "Num/": 111, "Spazio": 32, "Invio": 13,
      "Tab": 9, "Esc": 27, "Backspace": 8, "Sinistra": 37, "Su": 38, "Destra": 39, "Giu": 40,
      "PagSu": 33, "PagGiu": 34, "Fine": 35, "Home": 36, "Ins": 45, "Canc": 46,
      ";": 186, "=": 187, ",": 188, "-": 189, ".": 190, "/": 191, "`": 192, "[": 219, "\\": 220,
      "]": 221, "'": 222}
VK_BACK = {v: k for k, v in VK.items()}

# Unreal Engine (ACC): "key": "<nome>"
UE_DIGITS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"]
UE_KEYS = {**{c: c for c in LETTERS}, **{UE_DIGITS[i]: str(i) for i in range(10)},
           **{"F%d" % i: "F%d" % i for i in range(1, 13)},
           **{"NumPad" + UE_DIGITS[i]: "Num%d" % i for i in range(10)},
           "Multiply": "Num*", "Add": "Num+", "Subtract": "Num-", "Decimal": "Num.", "Divide": "Num/",
           "SpaceBar": "Spazio", "Enter": "Invio", "Tab": "Tab", "Escape": "Esc", "BackSpace": "Backspace",
           "Left": "Sinistra", "Right": "Destra", "Up": "Su", "Down": "Giu", "PageUp": "PagSu",
           "PageDown": "PagGiu", "Home": "Home", "End": "Fine", "Insert": "Ins", "Delete": "Canc",
           "Semicolon": ";", "Equals": "=", "Comma": ",", "Hyphen": "-", "Underscore": "-", "Period": ".",
           "Slash": "/", "Tilde": "`", "LeftBracket": "[", "Backslash": "\\", "RightBracket": "]",
           "Apostrophe": "'"}
UE_BACK = {v: k for k, v in UE_KEYS.items()}

# BeamNG: "control": "n", "shift n", "numpad8", ...
BNG_KEYS = {**{c.lower(): c for c in LETTERS}, **{d: d for d in DIGITS},
            **{"f%d" % i: "F%d" % i for i in range(1, 13)},
            **{"numpad%d" % i: "Num%d" % i for i in range(10)},
            "space": "Spazio", "return": "Invio", "enter": "Invio", "tab": "Tab", "escape": "Esc",
            "backspace": "Backspace", "left": "Sinistra", "right": "Destra", "up": "Su", "down": "Giu",
            "pageup": "PagSu", "pagedown": "PagGiu", "home": "Home", "end": "Fine", "insert": "Ins",
            "delete": "Canc", "semicolon": ";", "equals": "=", "comma": ",", "minus": "-", "period": ".",
            "slash": "/", "apostrophe": "'", "lbracket": "[", "rbracket": "]", "backslash": "\\",
            "tilde": "`", "numpadmult": "Num*", "multiply": "Num*", "numpadadd": "Num+", "add": "Num+",
            "numpadminus": "Num-", "subtract": "Num-", "numpaddecimal": "Num.", "decimal": "Num.",
            "numpaddivide": "Num/", "divide": "Num/", "numpadenter": "NumInvio", ",": ",", ".": ".", "/": "/"}
BNG_MODS = {"shift": "shift", "lshift": "shift", "rshift": "shift", "ctrl": "ctrl", "lctrl": "ctrl",
            "rctrl": "ctrl", "control": "ctrl", "alt": "alt", "lalt": "alt", "ralt": "alt"}


def pretty(action_id):
    """Nome leggibile di un comando: prima quello italiano, poi il nome del gioco ripulito."""
    r = role_of(action_id)
    raw = re.sub(r"^(ACTION_|__EXT_|__CM_)", "", action_id)
    raw = re.sub(r"(?<=[a-z])(?=[A-Z])", " ", raw).replace("_", " ").strip()
    raw = raw[:1].upper() + raw[1:].lower() if raw.isupper() or raw.islower() else raw
    return (NICE[r] + " · " + raw) if r else raw


def _action(aid, keys, other, writable=True, note="", joy=None):
    """joy: pulsanti di volanti/controller [{"vid","pid","btn"}] (btn da 1, come in Windows)"""
    return {"id": aid, "name": pretty(aid), "role": role_of(aid), "keys": keys, "other": other,
            "writable": writable, "note": note, "joy": joy or []}


_PGUID = re.compile(r"\{([0-9A-Fa-f]{4})([0-9A-Fa-f]{4})-0000-0000-0000-504944564944\}")


def _guid_dev(text):
    """Il GUID di prodotto di DirectInput contiene PID e VID del dispositivo."""
    m = _PGUID.search(text or "")
    return (m.group(2).lower(), m.group(1).lower()) if m else ("", "")


def _read_text(path):
    with open(path, "rb") as fh:
        raw = fh.read()
    if raw[:2] in (b"\xff\xfe", b"\xfe\xff"):
        return raw.decode("utf-16"), "utf-16"
    if len(raw) > 3 and raw[1:2] == b"\x00" and raw[3:4] == b"\x00":
        return raw.decode("utf-16-le"), "utf-16-le"
    if raw[:3] == b"\xef\xbb\xbf":
        return raw[3:].decode("utf-8", "replace"), "utf-8-sig"
    return raw.decode("utf-8", "replace"), "utf-8"


def _write_text(path, text, enc):
    stamp = time.strftime("%Y%m%d-%H%M%S")
    shutil.copy2(path, path + ".simdash-" + stamp + ".bak")
    tmp = path + ".simdash-tmp"
    with open(tmp, "wb") as fh:
        if enc == "utf-16":
            fh.write(text.encode("utf-16"))
        elif enc == "utf-16-le":
            fh.write(text.encode("utf-16-le"))
        elif enc == "utf-8-sig":
            fh.write(b"\xef\xbb\xbf" + text.encode("utf-8"))
        else:
            fh.write(text.encode("utf-8"))
    os.replace(tmp, path)


# --------------------------------------------------------------------------
# Euro Truck Simulator 2 / American Truck Simulator
# --------------------------------------------------------------------------
SCS_DIRS = {"ets2": "Euro Truck Simulator 2", "ats": "American Truck Simulator"}
SCS_LINE = re.compile(r'^(\s*config_lines\[\d+\]:\s*")mix (\w+) `(.*)`("\s*)$')


def scs_file(game):
    base = os.path.join(documents_dir(), SCS_DIRS[game])
    return newest(glob.glob(os.path.join(base, "profiles", "*", "controls.sii")) +
                  glob.glob(os.path.join(base, "steam_profiles", "*", "controls.sii")))


def _scs_parse_expr(expr, devs=None):
    keys, other, semantic, joy = [], [], False, []
    for alt in expr.split("|"):
        alt = alt.strip()
        if not alt:
            continue
        toks = re.findall(r"(!?\s*)(keyboard|joy\d*|mouse|semantical)\.([A-Za-z0-9_]+)", alt)
        if not toks:
            continue
        if any(neg.strip() for neg, _, _ in toks):
            other.append("combinazione speciale")
            continue
        kb = [n for _, d, n in toks if d == "keyboard"]
        if kb and len(kb) == len(toks):
            mods = sorted({SCS_MODS[n] for n in kb if n in SCS_MODS})
            main = [n for n in kb if n not in SCS_MODS]
            if len(main) == 1 and main[0] in SCS_KEYS:
                keys.append([SCS_KEYS[main[0]], mods])
            else:
                other.append("tastiera: " + " + ".join(kb))
            continue
        for _, dev, name in toks:
            if dev == "semantical":
                semantic = True
            elif dev.startswith("joy"):
                n = dev[3:] or "1"
                m = re.match(r"b(\d+)$", name)
                if m:
                    other.append("Volante/controller %s: pulsante %s" % (n, m.group(1)))
                    vid, pid = (devs or {}).get(dev, ("", ""))
                    joy.append({"vid": vid, "pid": pid, "btn": int(m.group(1)), "dev": dev})
                elif name.startswith("pov"):
                    other.append("Volante/controller %s: croce %s" % (n, name[3:].replace("_", " ")))
                else:
                    other.append("Volante/controller %s: %s" % (n, name))
            elif dev == "mouse":
                other.append("mouse: " + name)
    return keys, other, semantic, joy


def read_scs(game):
    path = scs_file(game)
    if not path:
        return None, "Non trovo il file dei comandi (controls.sii) nella cartella Documenti."
    text, _ = _read_text(path)
    if text.startswith("ScsC") or "config_lines" not in text:
        return None, "Il file dei comandi è cifrato: nel gioco apri Opzioni > Comandi e salva, oppure imposta g_save_format a 2 in config.cfg."
    actions, seen, devs = [], set(), {}
    for m in re.finditer(r'device (joy\d*) `([^`]*)`', text):
        devs[m.group(1)] = _guid_dev(m.group(2))
    for line in text.splitlines():
        m = SCS_LINE.match(line)
        if not m:
            continue
        aid, expr = m.group(2), m.group(3)
        if aid in seen:
            continue
        keys, other, semantic, joy = _scs_parse_expr(expr, devs)
        if not keys and not other and not semantic:
            continue
        seen.add(aid)
        a = _action(aid, keys, other, note="tasto predefinito del gioco" if semantic and not keys else "", joy=joy)
        actions.append(a)
    return {"file": path, "actions": actions}, ""


def add_key_scs(game, aid, key):
    path = scs_file(game)
    text, enc = _read_text(path)
    name = SCS_BACK.get(key)
    if not name:
        raise ValueError("tasto non utilizzabile in questo gioco")
    out, done = [], False
    for line in text.split("\n"):
        m = SCS_LINE.match(line.rstrip("\r"))
        if m and m.group(2) == aid and not done:
            expr = m.group(3).strip()
            new = ("%s | keyboard.%s?0" % (expr, name)) if expr else "keyboard.%s?0" % name
            line = m.group(1) + "mix " + aid + " `" + new + "`" + m.group(4) + ("\r" if line.endswith("\r") else "")
            done = True
        out.append(line)
    if not done:
        raise ValueError("comando non trovato nel file")
    _write_text(path, "\n".join(out), enc)
    return path


# --------------------------------------------------------------------------
# Assetto Corsa (controls.ini)
# --------------------------------------------------------------------------
AC_SKIP = {"HEADER", "X360", "STEER", "THROTTLE", "BRAKES", "CLUTCH", "HANDBRAKE_AXIS", "KEYBOARD",
           "MOUSE", "SHIFTER", "FF", "FF_SKIP_STEPS", "ADVANCED", "STEER_ASSIST"}


def ac_file():
    return newest([os.path.join(documents_dir(), "Assetto Corsa", "cfg", "controls.ini")])


def _ini_sections(text):
    secs, cur = {}, None
    for line in text.splitlines():
        s = line.strip()
        m = re.match(r"^\[([^\]]+)\]", s)
        if m:
            cur = m.group(1)
            secs[cur] = {}
        elif cur and "=" in s and not s.startswith(";"):
            k, v = s.split("=", 1)
            secs[cur][k.strip().upper()] = v.split(";")[0].strip()
    return secs


def read_ac():
    path = ac_file()
    if not path:
        return None, "Non trovo Documenti\\Assetto Corsa\\cfg\\controls.ini."
    text, _ = _read_text(path)
    actions = []
    secs = _ini_sections(text)
    ctl = secs.get("CONTROLLERS", {})
    for sec, kv in secs.items():
        if sec.upper() in AC_SKIP or ("KEY" not in kv and "BUTTON" not in kv):
            continue
        keys, other = [], []
        try:
            vk = int(kv.get("KEY", "-1").split(";")[0].strip() or "-1", 0)   # 0x4C oppure 76
        except ValueError:
            vk = -1
        if vk in VK_BACK:
            mods = []
            for mk in ("KEY_MODIFICATOR", "KEY_MODIFIER"):
                try:
                    mv = int(kv.get(mk, "-1").split(";")[0].strip() or "-1", 0)
                except ValueError:
                    mv = -1
                mods += {16: ["shift"], 160: ["shift"], 161: ["shift"], 17: ["ctrl"], 162: ["ctrl"],
                         163: ["ctrl"], 18: ["alt"], 164: ["alt"], 165: ["alt"]}.get(mv, [])
            keys.append([VK_BACK[vk], mods])
        try:
            btn, joy = int(kv.get("BUTTON", "-1") or -1), int(kv.get("JOY", "-1") or -1)
        except ValueError:
            btn, joy = -1, -1
        jl = []
        if btn >= 0:
            other.append("Volante/controller %d: pulsante %d" % (joy + 1 if joy >= 0 else 1, btn + 1))
            vid, pid = _ac_dev(path, ctl.get("PGUID%d" % max(joy, 0), ""))
            jl.append({"vid": vid, "pid": pid, "btn": btn + 1})
        if not keys and not other and not role_of(sec):
            continue
        actions.append(_action(sec, keys, other, writable=not keys, joy=jl))
    return {"file": path, "actions": actions}, ""


def _ac_dev(controls_path, guid):
    """AC: PGUIDn è il GUID del dispositivo; VID e PID sono in cfg/controllers/<guid>.ini (PRODUCT=)."""
    vid, pid = _guid_dev(guid)
    if vid or not guid:
        return vid, pid
    f = os.path.join(os.path.dirname(controls_path), "controllers", guid.strip("{}").lower() + ".ini")
    try:
        with open(f, encoding="utf-8", errors="replace") as fh:
            m = re.search(r"PRODUCT\s*=\s*([0-9a-fA-F]{4})([0-9a-fA-F]{4})-", fh.read())
        if m:
            return m.group(2).lower(), m.group(1).lower()
    except OSError:
        pass
    return "", ""


def add_key_ac(aid, key):
    path = ac_file()
    text, enc = _read_text(path)
    vk = VK.get(key)
    if vk is None:
        raise ValueError("tasto non utilizzabile in questo gioco")
    nl = "\r\n" if "\r\n" in text else "\n"
    lines, out, cur, done, has_key = text.split(nl), [], None, False, False
    for i, line in enumerate(lines):
        m = re.match(r"^\s*\[([^\]]+)\]", line)
        if m:
            if cur == aid and not done:      # sezione senza riga KEY: la aggiungo in fondo
                out.append("KEY=0x%02X ; %s" % (vk, key))
                done = True
            cur = m.group(1)
        elif cur == aid and re.match(r"^\s*KEY\s*=", line, re.I) and not done:
            line = "KEY=0x%02X ; %s" % (vk, key)
            done = has_key = True
        out.append(line)
    if cur == aid and not done:
        out.append("KEY=0x%02X ; %s" % (vk, key))
        done = True
    if not done:
        raise ValueError("comando non trovato nel file")
    _write_text(path, nl.join(out), enc)
    return path


# --------------------------------------------------------------------------
# Assetto Corsa Competizione (controls.json)
# --------------------------------------------------------------------------
def acc_file():
    return newest([os.path.join(documents_dir(), "Assetto Corsa Competizione", "Config", "controls.json")])


POV_DIR = {0: "su", 9000: "destra", 18000: "giù", 27000: "sinistra"}


def read_acc():
    """ACC: per ogni dispositivo (volante, cambio, ...) i pulsanti con l'azione a pressione breve
    (instantActionCode) e lunga (extendedActionCode). I tasti della tastiera, se non cambiati,
    sono quelli predefiniti del gioco (vedi DEFAULTS)."""
    path = acc_file()
    if not path:
        return None, "Non trovo Documenti\\Assetto Corsa Competizione\\Config\\controls.json."
    text, _ = _read_text(path)
    try:
        data = json.loads(text)
    except ValueError:
        return None, "Non riesco a leggere controls.json di ACC."
    by = {}

    def act(aid):
        return by.setdefault(aid, {"keys": [], "other": [], "joy": []})

    def add_list(entries, dev_name, vid, pid, keyboard=False):
        for e in entries or []:
            for code, long_press in ((e.get("instantActionCode"), False), (e.get("extendedActionCode"), True)):
                if not code or code == "None":
                    continue
                a = act(code)
                extra = " (pressione lunga)" if long_press else ""
                kn = e.get("keyName") or "None"
                if keyboard and kn != "None" and kn in UE_KEYS:
                    a["keys"].append([UE_KEYS[kn], [m for m, f in (("shift", "bShift"), ("ctrl", "bCtrl"), ("alt", "bAlt")) if e.get(f)]])
                elif int(e.get("buttonIndex", -1)) >= 0:
                    n = int(e["buttonIndex"]) + 1
                    a["other"].append("%s: pulsante %d%s" % (dev_name, n, extra))
                    if not long_press:
                        a["joy"].append({"vid": vid, "pid": pid, "btn": n})
                elif int(e.get("powIndex", -1)) >= 0:
                    a["other"].append("%s: croce %s%s" % (dev_name, POV_DIR.get(int(e.get("powValue", 0)), ""), extra))

    for dev in data.get("commandDevices") or []:
        vid = pid = ""
        try:
            n = int(str(dev.get("productId", "")).split("-")[0])
            pid, vid = "%04x" % (n >> 16 & 0xFFFF), "%04x" % (n & 0xFFFF)
        except ValueError:
            pass
        name = dev.get("productName") or "Volante/controller"
        add_list(dev.get("raceCommandButtonList"), name, vid, pid)
        add_list(dev.get("uICommandButtonList"), name, vid, pid)
    for k in ("keyboardSettings", "gamepadSettings"):
        sect = data.get(k) or {}
        add_list(sect.get("raceCommandButtonList"), "Tastiera" if k.startswith("key") else "Pad", "", "", keyboard=k.startswith("key"))
    actions = [_action(aid, v["keys"], v["other"], writable=False, joy=v["joy"]) for aid, v in by.items()]
    return {"file": path, "actions": actions}, ""


def add_key_acc(aid, key):
    path = acc_file()
    text, enc = _read_text(path)
    name = UE_BACK.get(key)
    if not name:
        raise ValueError("tasto non utilizzabile in questo gioco")
    data = json.loads(text)
    for lst in ("raceCommandButtonList", "uICommandButtonList"):
        for e in data.get(lst) or []:
            if e.get("actionType") == aid and (e.get("key") or {}).get("key", "None") == "None":
                e["key"] = {"key": name, "bShift": False, "bCtrl": False, "bAlt": False, "bCmd": False}
                _write_text(path, json.dumps(data, indent="\t"), enc)
                return path
    raise ValueError("questo comando ha già due assegnazioni in ACC: liberane una nel gioco")


# --------------------------------------------------------------------------
# rFactor 2 e Le Mans Ultimate: UserData/player/Controller.JSON
# "Input": {"Control - Headlights": [dispositivo, codice]}
#   dispositivo 0 = tastiera, codice = codice DirectInput del tasto (89 = nessuno)
#   dispositivo N = "Device Name N" in "Controllers"; codici 16-19 croce, da 32 in su pulsanti
# Ogni comando ha UNA sola assegnazione: se è sul volante non ha anche un tasto.
# --------------------------------------------------------------------------
RF_DIRS = {"rf2": "rFactor 2", "lmu": "Le Mans Ultimate"}
DIK_NAMES = {}


def set_scancodes(table):
    """Dal server: nome tasto SimDash -> scancode (0xE0xx per i tasti estesi)."""
    for name, sc in table.items():
        DIK_NAMES[(sc & 0xFF) | (0x80 if sc > 0xFF else 0)] = name


def rf_file(game):
    from .installati import steam_libraries
    return newest([os.path.join(lib, "steamapps", "common", RF_DIRS[game], "UserData", "player", "Controller.JSON")
                   for lib in steam_libraries()])


def read_rf(game):
    path = rf_file(game)
    if not path:
        return None, "Non trovo UserData\\player\\Controller.JSON di %s." % RF_DIRS[game]
    text, _ = _read_text(path)
    try:
        data = json.loads(text)
    except ValueError:
        return None, "Non riesco a leggere Controller.JSON."
    devs = {}
    for k, v in (data.get("Controllers") or {}).items():
        m = re.match(r"Device Name (\d+)$", k)
        if m and v:
            name, _, rest = str(v).partition("=#")
            ids = rest.split("#")[0]
            vid, pid = (ids[:4].lower(), ids[4:8].lower()) if len(ids) >= 8 else ("", "")
            devs[int(m.group(1))] = (name.strip(), vid, pid)
    actions = []
    for k, v in (data.get("Input") or {}).items():
        if not k.strip().startswith("Control - ") or not isinstance(v, list) or len(v) < 2:
            continue
        aid = k.strip()[len("Control - "):]
        dev, code = int(v[0]), int(v[1])
        keys, other, joy = [], [], []
        if dev == 0:
            if code != 89 and code in DIK_NAMES:
                keys.append([DIK_NAMES[code], []])
            elif code == 89 and role_of(aid):
                actions.append(_action(aid, [], [], writable=True, note="libero: SimDash può assegnargli un tasto"))
                continue
        else:
            name, vid, pid = devs.get(dev, ("Volante/controller %d" % dev, "", ""))
            if code >= 32:
                other.append("%s: pulsante %d" % (name, code - 31))
                joy.append({"vid": vid, "pid": pid, "btn": code - 31})
            elif 16 <= code <= 19:
                other.append("%s: croce %s" % (name, ["su", "destra", "giù", "sinistra"][code - 16]))
            else:
                continue          # assi (sterzo, pedali)
        if not keys and not other:
            continue
        actions.append(_action(aid, keys, other, writable=False, joy=joy,
                               note="" if keys else "in questo gioco ogni comando ha una sola assegnazione"))
    return {"file": path, "actions": actions}, ""


# --------------------------------------------------------------------------
# RaceRoom: Documenti\My Games\SimBin\RaceRoom Racing Experience\UserData\ControlSet\*.rcs
# Control - Headlights="(tipo, codice, dispositivo, genere)"
#   tipo 0 = tastiera (codice DirectInput, 89 = nessuno), tipo 1 = volante/controller
#   pulsanti dal codice 13 (13 = pulsante 1), croce 141-144; genere 8 = pulsante
# --------------------------------------------------------------------------
def r3e_file():
    base = os.path.join(documents_dir(), "My Games", "SimBin", "RaceRoom Racing Experience", "UserData", "ControlSet")
    return newest(glob.glob(os.path.join(base, "*.rcs")))


def read_r3e():
    path = r3e_file()
    if not path:
        return None, "Non trovo i comandi di RaceRoom (UserData\\ControlSet)."
    text, _ = _read_text(path)
    devs = {}
    for m in re.finditer(r'DeviceName\[(\d+)\]="([^"]*)"', text):
        devs.setdefault(int(m.group(1)), [m.group(2), "", ""])[0] = m.group(2)
    for m in re.finditer(r'DeviceId\[(\d+)\]="\((\d+)', text):
        n = int(m.group(2))
        d = devs.setdefault(int(m.group(1)), ["Volante/controller", "", ""])
        d[1], d[2] = "%04x" % (n & 0xFFFF), "%04x" % (n >> 16 & 0xFFFF)
    actions = []
    for m in re.finditer(r'^Control - ([^=]+)="\((-?\d+),\s*(-?\d+),\s*(-?\d+),\s*(-?\d+)\)"', text, re.M):
        aid, typ, code, dev, kind = m.group(1).strip(), int(m.group(2)), int(m.group(3)), int(m.group(4)), int(m.group(5))
        keys, other, joy = [], [], []
        if typ == 0:
            if code != 89 and code in DIK_NAMES:
                keys.append([DIK_NAMES[code], []])
            elif code == 89 and role_of(aid):
                actions.append(_action(aid, [], [], writable=True, note="libero: SimDash può assegnargli un tasto"))
                continue
        elif typ == 1 and kind == 8:
            name, vid, pid = devs.get(dev, ["Volante/controller %d" % (dev + 1), "", ""])
            if 141 <= code <= 144:
                other.append("%s: croce %s" % (name, ["su", "destra", "giù", "sinistra"][code - 141]))
            elif code >= 13:
                other.append("%s: pulsante %d" % (name, code - 12))
                joy.append({"vid": vid, "pid": pid, "btn": code - 12})
        if not keys and not other:
            continue
        actions.append(_action(aid, keys, other, writable=False, joy=joy,
                               note="" if keys else "in questo gioco ogni comando ha una sola assegnazione"))
    return {"file": path, "actions": actions}, ""


# --------------------------------------------------------------------------
# BeamNG.drive (solo lettura: le modifiche si fanno dal gioco)
# --------------------------------------------------------------------------
def bng_files():
    """Modifiche dell'utente (*.diff) della versione più recente."""
    la = local_appdata()
    pats = [os.path.join(la, "BeamNG.drive", "*", "settings", "inputmaps", "*.diff"),
            os.path.join(la, "BeamNG", "BeamNG.drive", "current", "settings", "inputmaps", "*.diff"),
            os.path.join(la, "BeamNG", "BeamNG.drive", "*", "settings", "inputmaps", "*.diff")]
    files = [f for p in pats for f in glob.glob(p)]
    if not files:
        return []
    newest_dir = os.path.dirname(max(files, key=os.path.getmtime))
    return [f for f in files if os.path.dirname(f) == newest_dir]


def bng_base_dir():
    from .installati import steam_libraries
    for lib in steam_libraries():
        p = os.path.join(lib, "steamapps", "common", "BeamNG.drive", "settings", "inputmaps")
        if os.path.isdir(p):
            return p
    return None


def _bng_load(path):
    text, _ = _read_text(path)
    text = re.sub(r"^\s*//.*$", "", text, flags=re.M)
    try:
        return json.loads(text)
    except ValueError:
        return {}


# BeamNG con il mod SimDash: funzione e nome italiano dei comandi comuni;
# "need" = controller che il veicolo deve avere perché il comando serva a qualcosa
BNG_MOD = {
    "toggle_headlights": ("low-beam", "Luci"), "highbeam": ("flash", "Lampeggio"),
    "toggle_foglights": ("", "Fendinebbia"), "toggle_left_signal": ("signal-left", "Freccia sx"),
    "toggle_right_signal": ("signal-right", "Freccia dx"), "toggle_hazard_signal": ("hazard", "Quattro frecce"),
    "toggle_lightbar_signal": ("beacon", "Lampeggianti"), "toggleLightbarMode": ("", "Modalità lampeggianti"),
    "toggle_underglow": ("", "Luci sotto la scocca"), "horn": ("horn", "Clacson"),
    "parkingbrake_toggle": ("parking", "Freno stazionamento"), "parkingbrake": ("handbrake", "Freno a mano"),
    "activateStarterMotor": ("engine", "Motore start/stop"), "setIgnitionLevel0": ("", "Spegni quadro"),
    "toggleShifterMode": ("gearbox", "Modalità cambio"), "shiftUp": ("", "Marcia +"), "shiftDown": ("", "Marcia −"),
    "gearN": ("", "Folle"), "gearR": ("", "Retromarcia"),
    "toggleESCMode": ("tc", "ESC / modalità di guida"), "previousESCMode": ("", "Modalità di guida −"),
    "toggleDiffMode": ("diff-lock", "Blocco differenziale"), "toggle4WDStatus": ("", "Trazione 4x4"),
    "toggleRangeStatus": ("", "Marce ridotte"), "toggleTransbrake": ("", "Transbrake"),
    "toggleLineLock": ("", "Line lock"), "toggleNitrousOxide": ("boost", "Nitro (attiva)"),
    "overrideNitrousOxide": ("", "Nitro (spara)"), "toggleTwoStep": ("limiter", "Launch control (2-step)"),
    "increaseTwoStepRPM": ("", "2-step giri +"), "decreaseTwoStepRPM": ("", "2-step giri −"),
    "set_cc_speed": ("cruise", "Cruise control"), "disable_cc": ("", "Cruise control off"),
    "increase_cc_speed": ("", "Cruise +"), "decrease_cc_speed": ("", "Cruise −"),
    "recover_vehicle": ("reset", "Rimetti in strada"), "reset_physics": ("", "Ripristina veicolo"),
    "switch_camera_next": ("camera", "Telecamera"), "look_back": ("", "Guarda dietro"),
    "couplersToggle": ("trailer", "Aggancia / sgancia"), "toggleWalkingMode": ("", "Scendi / sali"),
}
BNG_NEED = {"toggle4WDStatus": "4wd", "toggleRangeStatus": "4wd",
            "toggleESCMode": ("esc", "driveModes"), "previousESCMode": ("esc", "driveModes"),
            "toggleTransbrake": "braking/transbrake", "toggleLineLock": "lineLock",
            "toggleNitrousOxide": "nitrousOxideInjection", "overrideNitrousOxide": "nitrousOxideInjection",
            "toggleTwoStep": "twoStepLaunch", "increaseTwoStepRPM": "twoStepLaunch",
            "decreaseTwoStepRPM": "twoStepLaunch", "toggle_lightbar_signal": "lightbar",
            "toggleLightbarMode": "lightbar"}
# luci che il comando accende: il tasto si mette solo se il veicolo le monta
BNG_LIGHT = {"toggle_underglow": "underglow", "toggle_foglights": "fog"}
BNG_SKIP = {"accelerate", "brake", "accelerate_brake", "steer_left", "steer_right", "steering", "clutch",
            "parkingbrake_temporary", "setIgnitionLevel1Momentary", "setIgnitionLevel2Momentary",
            "setIgnitionLevel3Momentary", "setIgnitionLevel1", "setIgnitionLevel2", "setIgnitionLevel3",
            "nextESCMode", "reset_cc_speed", "increase_cc_speed_large", "decrease_cc_speed_large",
            "gear1", "gear2", "gear3", "gear4", "gear5", "gear6", "gear7", "gear8"}
BNG_LINK = None       # il collegamento con il mod (giochi.beamng.LINK), impostato dal server


def read_beamng_mod():
    """Comandi del veicolo guidato, presi dal mod SimDash dentro BeamNG."""
    link = BNG_LINK
    if not link or not link.alive():
        return None
    acts, veh = link.current_actions(), link.vehicle()
    if not acts:
        return None
    ctrl = (link.status.get("c") or {}) if isinstance(link.status.get("c"), dict) else {}
    lt = link.status.get("l") if isinstance(link.status.get("l"), dict) else {}
    dev = link.status.get("m")
    if dev == []:
        dev = {}
    out = []
    if int(link.status.get("v") or 1) >= 2:      # abbaglianti sì/no: comando del mod SimDash
        act = _action("simdash_highbeams", [["@bng:simdash_highbeams", []]], [], writable=False)
        act.update(role="high-beam", name="Abbaglianti", vehicle=False, desc="", hold=False)
        out.append(act)
    for a in acts:
        aid = a.get("id") or ""
        if aid in BNG_SKIP or a.get("kind") == "change" and not a.get("veh") and aid not in BNG_MOD:
            continue
        need = BNG_NEED.get(aid)
        need = (need,) if isinstance(need, str) else need
        if need and ctrl and not any(k == n or k.endswith("/" + n) for k in ctrl for n in need):
            continue
        if aid in BNG_LIGHT and lt.get("ok") and not lt.get(BNG_LIGHT[aid]):
            continue
        if aid == "toggleDiffMode" and isinstance(dev, dict) and not any(v[0] == "differential" for v in dev.values() if v):
            continue          # nessun differenziale bloccabile
        if a.get("veh"):
            if a.get("kind") == "change" and a.get("centered"):
                continue          # comandi analogici (sterzo, ecc.): non da un tasto
            short = aid.split("__", 1)[-1]
            title = (a.get("title") or "").strip()
            name = title if title and not title.startswith("ui.") else pretty(short)
            role = ""
        elif aid in BNG_MOD:
            role, name = BNG_MOD[aid]
        else:
            continue
        act = _action(aid, [["@bng:" + aid, []]], [], writable=False)
        act["role"], act["name"] = role, name
        act["vehicle"] = bool(a.get("veh"))
        act["desc"] = (a.get("desc") or "")[:160]
        act["hold"] = a.get("kind") == "change" or aid in ("horn", "highbeam", "look_back")
        out.append(act)
    return {"file": "BeamNG (mod SimDash) · " + veh, "actions": out, "mod": True}


def read_beamng(connected=None):
    """connected: [(vid, pid)] dei volanti collegati, per leggere solo i loro comandi di base."""
    res = read_beamng_mod()
    if res:
        return res, ""
    base = bng_base_dir()
    diffs = bng_files()
    if not base and not diffs:
        return None, "Non trovo i comandi di BeamNG."
    maps = {}     # nome file senza estensione -> lista bindings
    if base:
        names = ["keyboard"] + ["%s%s" % (p, v) for v, p in (connected or [])]
        for n in names:
            f = os.path.join(base, n + ".json")
            if os.path.isfile(f):
                maps[n] = list(_bng_load(f).get("bindings") or [])
    for f in diffs:
        n = os.path.splitext(os.path.basename(f))[0].lower()
        d = _bng_load(f)
        cur = maps.setdefault(n, [])
        rem = {(r.get("control"), r.get("action")) for r in d.get("removed") or [] if isinstance(r, dict)}
        cur[:] = [b for b in cur if (b.get("control"), b.get("action")) not in rem] + list(d.get("bindings") or [])
    by = {}
    for n, bindings in maps.items():
        kb = n.startswith("keyboard")
        if kb and n != "keyboard":
            continue        # mappe dell'editor, ecc.
        fm = re.match(r"([0-9a-f]{4})([0-9a-f]{4})$", n)
        fvid, fpid = (fm.group(2), fm.group(1)) if fm else ("", "")
        for b in bindings:
            aid, ctl = b.get("action"), str(b.get("control") or "")
            if not aid or not ctl:
                continue
            a = by.setdefault(aid, {"keys": [], "other": [], "joy": []})
            if kb:
                parts = re.split(r"[\s\-+]+", ctl.lower().strip())
                mods = sorted({BNG_MODS[p] for p in parts if p in BNG_MODS})
                main = [p for p in parts if p not in BNG_MODS]
                if len(main) == 1 and main[0] in BNG_KEYS:
                    a["keys"].append([BNG_KEYS[main[0]], mods])
            else:
                m = re.match(r"button(\d+)$", ctl)
                if m:
                    a["other"].append("Volante/controller: pulsante %d" % (int(m.group(1)) + 1))
                    a["joy"].append({"vid": fvid, "pid": fpid, "btn": int(m.group(1)) + 1})
    actions = [_action(aid, v["keys"], v["other"], writable=False, joy=v["joy"])
               for aid, v in by.items() if v["keys"] or v["other"]]
    return {"file": base or os.path.dirname(diffs[0]), "actions": actions}, ""


# --------------------------------------------------------------------------
# Interfaccia per il server
# --------------------------------------------------------------------------
SUPPORTED = {"ets2": "Euro Truck Simulator 2", "ats": "American Truck Simulator", "ac": "Assetto Corsa",
             "acc": "Assetto Corsa Competizione", "beamng": "BeamNG.drive", "rf2": "rFactor 2",
             "lmu": "Le Mans Ultimate", "r3e": "RaceRoom"}
EDITABLE = {"ets2", "ats", "ac", "r3e", "rf2", "lmu"}   # in r3e/rf2/lmu solo i comandi liberi
DEFAULTS = {}         # gioco -> {funzione: [tasto, mod]}: tasti predefiniti del gioco (dalle schermate SimDash)
CONNECTED = []        # [(vid, pid)] volanti collegati (dal server)


def set_defaults(game, roles):
    DEFAULTS[game] = dict(roles)
    _cache.pop(game, None)
_cache = {}


def _source_mtime(game):
    try:
        if game in SCS_DIRS:
            p = scs_file(game)
            return p, os.path.getmtime(p) if p else 0
        if game == "ac":
            p = ac_file()
        elif game == "acc":
            p = acc_file()
        elif game in RF_DIRS:
            p = rf_file(game)
        elif game == "r3e":
            p = r3e_file()
        elif game == "beamng":
            fs = bng_files()
            b = bng_base_dir()
            mod = (BNG_LINK.vehicle() + ":" + str(BNG_LINK.version) + ":" + str(sorted((BNG_LINK.status.get("c") or {}))) + str(BNG_LINK.status.get("l")) + str(sorted(BNG_LINK.status.get("m") or {})))\
                if BNG_LINK and BNG_LINK.alive() else ""
            return ("|".join(fs) + "|" + str(b) + str(CONNECTED) + "|" + mod, max([os.path.getmtime(f) for f in fs] + [1]))
        else:
            return None, 0
        return p, os.path.getmtime(p) if p else 0
    except OSError:
        return None, 0


def read(game):
    """Comandi del gioco: {"game", "name", "ok", "msg", "file", "actions", "roles", "used"}"""
    if game not in SUPPORTED:
        return {"game": game, "ok": False, "actions": [], "roles": {}, "used": [],
                "msg": "Per questo gioco non leggo ancora il file dei comandi: valgono i tasti predefiniti."}
    src, mt = _source_mtime(game)
    hit = _cache.get(game)
    if hit and hit[0] == (src, mt):
        return hit[1]
    try:
        if game in SCS_DIRS:
            res, msg = read_scs(game)
        elif game == "ac":
            res, msg = read_ac()
        elif game == "acc":
            res, msg = read_acc()
        elif game in RF_DIRS:
            res, msg = read_rf(game)
        elif game == "r3e":
            res, msg = read_r3e()
        else:
            res, msg = read_beamng(CONNECTED)
    except Exception as e:  # un file strano non deve fermare SimDash
        res, msg = None, "Errore leggendo i comandi: %s" % e
    out = {"game": game, "name": SUPPORTED[game], "ok": bool(res), "msg": msg,
           "file": (res or {}).get("file", ""), "actions": (res or {}).get("actions", []),
           "editable": game in EDITABLE, "mod": bool((res or {}).get("mod"))}
    # comandi senza tasto della tastiera nel file: se il gioco ha un tasto predefinito noto, lo uso
    dflt = DEFAULTS.get(game) or {}
    if game == "acc":
        for a in out["actions"]:
            if not a["keys"] and a["role"] in dflt:
                a["keys"] = [list(dflt[a["role"]])]
                a["note"] = "tasto predefinito del gioco"
    out["actions"].sort(key=lambda a: (not a["role"], a["name"].lower()))
    roles, used = {}, set()
    for a in out["actions"]:
        for k in a["keys"]:
            used.add(k[0])
        if a["role"] and a["keys"] and a["role"] not in roles:
            roles[a["role"]] = a["keys"][0]
    out["roles"], out["used"] = roles, sorted(used)
    out["version"] = int(mt)
    _cache[game] = ((src, mt), out)
    return out


def free_key(game):
    used = set(read(game).get("used", []))
    for k in FREE_POOL:
        if k not in used:
            return k
    return None


def _dik_of(key):
    for code, name in DIK_NAMES.items():
        if name == key:
            return code
    raise ValueError("tasto non utilizzabile in questo gioco")


def add_key_rf(game, aid, key):
    """rFactor 2 / LMU: solo per un comando libero ([0, 89]), che diventa [0, <tasto>]."""
    path = rf_file(game)
    text, enc = _read_text(path)
    rx = re.compile(r'("Control - ' + re.escape(aid) + r'"\s*:\s*\[\s*)0(\s*,\s*)89(\s*\])')
    if not rx.search(text):
        raise ValueError("in questo gioco il comando ha già un'assegnazione (una sola per comando)")
    _write_text(path, rx.sub(lambda m: m.group(1) + "0" + m.group(2) + str(_dik_of(key)) + m.group(3), text, count=1), enc)
    return path


def add_key_r3e(aid, key):
    """RaceRoom: solo per un comando libero "(0, 89, ...)", che diventa "(0, <tasto>, 0, 8)"."""
    path = r3e_file()
    text, enc = _read_text(path)
    rx = re.compile(r'^(Control - ' + re.escape(aid) + r'=")\(0,\s*89,\s*-?\d+,\s*-?\d+\)', re.M)
    if not rx.search(text):
        raise ValueError("in questo gioco il comando ha già un'assegnazione (una sola per comando)")
    _write_text(path, rx.sub(lambda m: m.group(1) + "(0, %d, 0, 8)" % _dik_of(key), text, count=1), enc)
    return path


def assign_missing(game):
    """Dà un tasto libero a tutti i comandi con una funzione nota che non ne hanno uno
    (e che il gioco permette di modificare). Ritorna [(nome comando, tasto)]."""
    done = []
    for _ in range(80):
        r = read(game)
        if not r.get("ok") or not r.get("editable"):
            break
        # una sola per funzione: quelle che non hanno ancora nessun comando con un tasto
        todo = [a for a in r["actions"] if a["role"] and not a["keys"] and a["writable"] and a["role"] not in r["roles"]]
        if not todo:
            break
        a = min(todo, key=lambda x: (len(x["id"]), x["id"]))   # il comando principale, non le varianti
        try:
            k = add_key(game, a["id"])
        except Exception:
            # non modificabile: lo segno per non riprovarlo in questo giro
            a["writable"] = False
            continue
        done.append((a["name"], k))
    return done


def add_key(game, aid, key=None):
    """Aggiunge un tasto della tastiera al comando aid. Ritorna il tasto usato."""
    key = key or free_key(game)
    if not key:
        raise ValueError("non trovo un tasto libero")
    if game in SCS_DIRS:
        add_key_scs(game, aid, key)
    elif game == "ac":
        add_key_ac(aid, key)
    elif game == "acc":
        add_key_acc(aid, key)
    elif game in RF_DIRS:
        add_key_rf(game, aid, key)
    elif game == "r3e":
        add_key_r3e(aid, key)
    else:
        raise ValueError("per questo gioco l'aggiunta si fa dalle opzioni del gioco")
    _cache.pop(game, None)
    return key

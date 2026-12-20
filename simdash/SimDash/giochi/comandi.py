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
    ("flash", r"flash|lighthorn|passing"),
    ("rain-light", r"rainlight"),
    ("signal-left", r"lblinker|leftindicator|indicatorleft|turnsignalleft|turnleft|leftsignal|signalleft|blinkerleft|leftturn"),
    ("signal-right", r"rblinker|rightindicator|indicatorright|turnsignalright|turnright|rightsignal|signalright|blinkerright|rightturn"),
    ("hazard", r"hazard"),
    ("low-beam", r"^light$|^lights$|headlight|lightcycle|togglelights|^lighton$|lightswitch"),
    ("wiper", r"wiper"),
    ("horn", r"^horn$|^actionhorn$|^horn"),
    ("handbrake", r"handbrake"),
    ("parking", r"parkingbrake|parkbrake"),
    ("starter", r"starter|startengine|enginestart|ignitionstrt"),
    ("ignition", r"ignition|^elect$|engineelect"),
    ("engine", r"^engine$|enginetoggle"),
    ("limiter", r"limiter|pitlimit|speedlimit"),
    ("drs", r"drs"),
    ("tc-up", r"(^tc|tc$|tractioncontrol).*(up|inc|increase|plus|next)"),
    ("tc-down", r"(^tc|tc$|tractioncontrol).*(dn|down|dec|decrease|minus|prev)"),
    ("tc", r"^tc$|^tractioncontrol$|^actiontc$"),
    ("abs-up", r"(abs).*(up|inc|increase|plus|next)"),
    ("abs-down", r"(abs).*(dn|down|dec|decrease|minus|prev)"),
    ("abs", r"^abs$|^actionabs$"),
    ("bias-up", r"(balance|bias).*(up|inc|increase|front|fwd|forward|plus)"),
    ("bias-down", r"(balance|bias).*(dn|down|dec|decrease|rear|back|minus)"),
    ("map-up", r"(enginemap|engmap|^map|mix).*(up|inc|increase|plus|next)"),
    ("map-down", r"(enginemap|engmap|^map|mix).*(dn|down|dec|decrease|minus|prev)"),
    ("ers-up", r"(ers|mguk|kers).*(up|inc|increase|plus|next)"),
    ("ers-down", r"(ers|mguk|kers).*(dn|down|dec|decrease|minus|prev)"),
    ("boost", r"^kers$|overtake|pushtopass|boost"),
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
            vk = int(kv.get("KEY", "-1") or -1)
        except ValueError:
            vk = -1
        if vk in VK_BACK:
            mods = []
            for mk in ("KEY_MODIFICATOR", "KEY_MODIFIER"):
                try:
                    mv = int(kv.get(mk, "-1") or -1)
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
            vid, pid = _guid_dev(ctl.get("PGUID%d" % max(joy, 0), ""))
            jl.append({"vid": vid, "pid": pid, "btn": btn + 1})
        if not keys and not other and not role_of(sec):
            continue
        actions.append(_action(sec, keys, other, writable=not keys, joy=jl))
    return {"file": path, "actions": actions}, ""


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
                out.append("KEY=%d" % vk)
                done = True
            cur = m.group(1)
        elif cur == aid and re.match(r"^\s*KEY\s*=", line, re.I) and not done:
            line = "KEY=%d" % vk
            done = has_key = True
        out.append(line)
    if cur == aid and not done:
        out.append("KEY=%d" % vk)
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


def read_acc():
    path = acc_file()
    if not path:
        return None, "Non trovo Documenti\\Assetto Corsa Competizione\\Config\\controls.json."
    text, _ = _read_text(path)
    try:
        data = json.loads(text)
    except ValueError:
        return None, "Non riesco a leggere controls.json di ACC."
    by = {}
    for lst in ("raceCommandButtonList", "uICommandButtonList"):
        for e in data.get(lst) or []:
            aid = e.get("actionType")
            if not aid:
                continue
            a = by.setdefault(aid, {"keys": [], "other": [], "free": False, "joy": []})
            k = (e.get("key") or {})
            name = k.get("key") or "None"
            if name == "None":
                a["free"] = True
            elif name in UE_KEYS:
                a["keys"].append([UE_KEYS[name], [m for m, f in (("shift", "bShift"), ("ctrl", "bCtrl"), ("alt", "bAlt")) if k.get(f)]])
            else:
                a["other"].append(("Volante/controller: " + name.replace("_", " ")))
                m = re.search(r"Button_?(\d+)$", name)
                if m:
                    a["joy"].append({"vid": "", "pid": "", "btn": int(m.group(1)) + 1})
    actions = [_action(aid, v["keys"], v["other"], writable=v["free"] and not v["keys"],
                       note="" if v["free"] or v["keys"] else "entrambe le assegnazioni sono già usate", joy=v["joy"])
               for aid, v in by.items()]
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
# BeamNG.drive (solo lettura: le modifiche si fanno dal gioco)
# --------------------------------------------------------------------------
def bng_files():
    la = local_appdata()
    pats = [os.path.join(la, "BeamNG.drive", "*", "settings", "inputmaps", "*.diff"),
            os.path.join(la, "BeamNG", "BeamNG.drive", "current", "settings", "inputmaps", "*.diff")]
    files = [f for p in pats for f in glob.glob(p)]
    if not files:
        return []
    # solo la versione più recente
    newest_dir = os.path.dirname(max(files, key=os.path.getmtime))
    return [f for f in files if os.path.dirname(f) == newest_dir]


def read_beamng():
    files = bng_files()
    if not files:
        return None, "Non trovo i comandi personalizzati di BeamNG (valgono quelli predefiniti)."
    by = {}
    for path in files:
        fm = re.match(r"([0-9a-f]{4})([0-9a-f]{4})", os.path.basename(path).lower())
        fvid, fpid = (fm.group(2), fm.group(1)) if fm else ("", "")
        text, _ = _read_text(path)
        text = re.sub(r"^\s*//.*$", "", text, flags=re.M)
        try:
            data = json.loads(text)
        except ValueError:
            continue
        kb = os.path.basename(path).lower().startswith("keyboard")
        for b in data.get("bindings") or []:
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
                    a["other"].append("tastiera: " + ctl)
            else:
                m = re.match(r"button(\d+)$", ctl)
                a["other"].append("Volante/controller: " + ("pulsante %d" % (int(m.group(1)) + 1) if m else ctl))
                if m:
                    a["joy"].append({"vid": fvid, "pid": fpid, "btn": int(m.group(1)) + 1})
    actions = [_action(aid, v["keys"], v["other"], writable=False, joy=v["joy"]) for aid, v in by.items()]
    return {"file": os.path.dirname(files[0]), "actions": actions}, ""


# --------------------------------------------------------------------------
# Interfaccia per il server
# --------------------------------------------------------------------------
SUPPORTED = {"ets2": "Euro Truck Simulator 2", "ats": "American Truck Simulator", "ac": "Assetto Corsa",
             "acc": "Assetto Corsa Competizione", "beamng": "BeamNG.drive"}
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
        elif game == "beamng":
            fs = bng_files()
            return ("|".join(fs), max(map(os.path.getmtime, fs)) if fs else 0)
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
        else:
            res, msg = read_beamng()
    except Exception as e:  # un file strano non deve fermare SimDash
        res, msg = None, "Errore leggendo i comandi: %s" % e
    out = {"game": game, "name": SUPPORTED[game], "ok": bool(res), "msg": msg,
           "file": (res or {}).get("file", ""), "actions": (res or {}).get("actions", []),
           "editable": game in ("ets2", "ats", "ac", "acc")}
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
    else:
        raise ValueError("per questo gioco l'aggiunta si fa dalle opzioni del gioco")
    _cache.pop(game, None)
    return key

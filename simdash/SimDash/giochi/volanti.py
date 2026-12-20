"""Volanti, pulsantiere e controller collegati al PC (Thrustmaster, Logitech, Fanatec, Moza, ...).

Usa l'interfaccia joystick di Windows (winmm), che vede tutti i dispositivi di gioco
senza installare niente. Serve a riconoscere quale pulsante premi sul volante, così
SimDash trova nel file del gioco il comando collegato a quel pulsante.

I pulsanti sono numerati come in Windows (Pannello di controllo > Periferiche di gioco):
il primo è il pulsante 1.
"""
import ctypes

from .base import IS_WIN

KNOWN_VID = {0x044F: "Thrustmaster", 0x046D: "Logitech", 0x0EB7: "Fanatec", 0x346E: "Moza",
             0x16D0: "Simucube", 0x3416: "Cammus", 0x0483: "Simagic / pulsantiera", 0x1209: "Pulsantiera",
             0x045E: "Xbox", 0x054C: "PlayStation", 0x2341: "Arduino", 0x1DD2: "Leo Bodnar",
             0x30B7: "Heusinkveld", 0x1FC9: "VRS", 0x10C4: "Asetek", 0x2433: "Asetek"}

if IS_WIN:
    from ctypes import wintypes

    class JOYCAPSW(ctypes.Structure):
        _fields_ = [("wMid", wintypes.WORD), ("wPid", wintypes.WORD), ("szPname", wintypes.WCHAR * 32),
                    ("wXmin", wintypes.UINT), ("wXmax", wintypes.UINT), ("wYmin", wintypes.UINT),
                    ("wYmax", wintypes.UINT), ("wZmin", wintypes.UINT), ("wZmax", wintypes.UINT),
                    ("wNumButtons", wintypes.UINT), ("wPeriodMin", wintypes.UINT), ("wPeriodMax", wintypes.UINT),
                    ("wRmin", wintypes.UINT), ("wRmax", wintypes.UINT), ("wUmin", wintypes.UINT),
                    ("wUmax", wintypes.UINT), ("wVmin", wintypes.UINT), ("wVmax", wintypes.UINT),
                    ("wCaps", wintypes.UINT), ("wMaxAxes", wintypes.UINT), ("wNumAxes", wintypes.UINT),
                    ("wMaxButtons", wintypes.UINT), ("szRegKey", wintypes.WCHAR * 32),
                    ("szOEMVxD", wintypes.WCHAR * 260)]

    class JOYINFOEX(ctypes.Structure):
        _fields_ = [(n, wintypes.DWORD) for n in ("dwSize", "dwFlags", "dwXpos", "dwYpos", "dwZpos", "dwRpos",
                                                  "dwUpos", "dwVpos", "dwButtons", "dwButtonNumber", "dwPOV",
                                                  "dwReserved1", "dwReserved2")]

    JOY_RETURNBUTTONS, JOY_RETURNPOV, JOY_RETURNPOVCTS = 0x80, 0x40, 0x200
    _winmm = ctypes.WinDLL("winmm")


def _oem_name(vid, pid):
    try:
        import winreg
        key = r"System\CurrentControlSet\Control\MediaProperties\PrivateProperties\Joystick\OEM\VID_%04X&PID_%04X" % (vid, pid)
        for root in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
            try:
                with winreg.OpenKey(root, key) as k:
                    name = winreg.QueryValueEx(k, "OEMName")[0]
                    if name:
                        return name
            except OSError:
                pass
    except Exception:
        pass
    return ""


_names = {}


def _pov_dir(pov):
    if pov == 0xFFFF or pov > 36000:
        return ""
    a = pov / 100.0
    return "su" if a >= 315 or a < 45 else "destra" if a < 135 else "giù" if a < 225 else "sinistra"


def devices():
    """[{id, name, vid, pid, buttons, pressed:[numeri da 1], pov:"su"|...|""}]"""
    if not IS_WIN:
        import os
        import time
        if os.environ.get("SIMDASH_FINTO_VOLANTE"):   # solo per le prove senza Windows
            t = time.time() % 6
            return [{"id": 0, "name": "Thrustmaster T300RS Racing wheel", "vid": "044f", "pid": "b66e",
                     "buttons": 13, "pressed": [7] if 3 < t < 4.5 else [], "pov": ""}]
        return []
    out = []
    for i in range(16):
        info = JOYINFOEX()
        info.dwSize = ctypes.sizeof(JOYINFOEX)
        info.dwFlags = JOY_RETURNBUTTONS | JOY_RETURNPOV | JOY_RETURNPOVCTS
        if _winmm.joyGetPosEx(i, ctypes.byref(info)) != 0:
            continue
        if i not in _names:
            caps = JOYCAPSW()
            if _winmm.joyGetDevCapsW(i, ctypes.byref(caps), ctypes.sizeof(caps)) != 0:
                continue
            vid, pid = caps.wMid, caps.wPid
            name = _oem_name(vid, pid) or caps.szPname or "Controller"
            if KNOWN_VID.get(vid) and KNOWN_VID[vid].split()[0].lower() not in name.lower():
                name = KNOWN_VID[vid] + " " + name
            _names[i] = (name, vid, pid, int(caps.wNumButtons))
        name, vid, pid, nb = _names[i]
        b = int(info.dwButtons)
        out.append({"id": i, "name": name, "vid": "%04x" % vid, "pid": "%04x" % pid, "buttons": nb,
                    "pressed": [n + 1 for n in range(32) if b >> n & 1], "pov": _pov_dir(int(info.dwPOV))})
    return out


def forget():
    """Da chiamare se si collega/scollega un volante (i nomi vengono riletti)."""
    _names.clear()

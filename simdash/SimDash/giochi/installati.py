"""Quali simulatori sono installati su questo PC, e raccolta dei loro file dei comandi.

Cerca nelle librerie di Steam (anche su altri dischi) e nella cartella Documenti.
La raccolta crea uno zip con i soli file dei comandi (tasti, volante, controller)
dei giochi installati: serve per insegnare a SimDash a leggerli anche per i giochi
che ancora non sa leggere. Non raccoglie salvataggi, password o altro.
"""
import os
import re
import time
import zipfile

from .base import IS_WIN
from . import comandi

# id gioco -> (nome, cartelle in steamapps/common, cartelle in Documenti, altre cartelle)
GIOCHI = {
    "ac": ("Assetto Corsa", ["assettocorsa"], ["Assetto Corsa"], []),
    "acc": ("Assetto Corsa Competizione", ["Assetto Corsa Competizione"], ["Assetto Corsa Competizione"], []),
    "acevo": ("Assetto Corsa EVO", ["Assetto Corsa EVO", "AssettoCorsaEVO"], ["ACEvo", "Assetto Corsa EVO"], []),
    "acr": ("Assetto Corsa Rally", ["Assetto Corsa Rally", "AssettoCorsaRally"], ["Assetto Corsa Rally", "ACRally"], []),
    "iracing": ("iRacing", [], ["iRacing"], [r"C:\Program Files (x86)\iRacing"]),
    "lmu": ("Le Mans Ultimate", ["Le Mans Ultimate"], [], []),
    "rf2": ("rFactor 2", ["rFactor 2"], [], []),
    "ams2": ("Automobilista 2", ["Automobilista 2"], ["Automobilista 2"], []),
    "r3e": ("RaceRoom", ["raceroom racing experience"], [os.path.join("My Games", "SimBin")], []),
    "beamng": ("BeamNG.drive", ["BeamNG.drive"], [], []),
    "ets2": ("Euro Truck Simulator 2", ["Euro Truck Simulator 2"], ["Euro Truck Simulator 2"], []),
    "ats": ("American Truck Simulator", ["American Truck Simulator"], ["American Truck Simulator"], []),
    "ccd": ("City Car Driving", ["City Car Driving"], ["City Car Driving"],
            [r"C:\Program Files\Forward Development\City Car Driving",
             r"C:\Program Files (x86)\Forward Development\City Car Driving"]),
}


def steam_libraries():
    roots = []
    if IS_WIN:
        try:
            import winreg
            for root, key, val in ((winreg.HKEY_CURRENT_USER, r"Software\Valve\Steam", "SteamPath"),
                                   (winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\WOW6432Node\Valve\Steam", "InstallPath")):
                try:
                    with winreg.OpenKey(root, key) as k:
                        roots.append(winreg.QueryValueEx(k, val)[0])
                except OSError:
                    pass
        except Exception:
            pass
        roots += [r"C:\Program Files (x86)\Steam", r"C:\Program Files\Steam"]
    if os.environ.get("SIMDASH_STEAM"):
        roots.insert(0, os.environ["SIMDASH_STEAM"])
    libs = []
    for r in roots:
        r = os.path.normpath(r)
        if os.path.isdir(os.path.join(r, "steamapps")) and r not in libs:
            libs.append(r)
        vdf = os.path.join(r, "steamapps", "libraryfolders.vdf")
        try:
            with open(vdf, encoding="utf-8", errors="replace") as fh:
                for p in re.findall(r'"path"\s+"([^"]+)"', fh.read()):
                    p = os.path.normpath(p.replace("\\\\", "\\"))
                    if os.path.isdir(os.path.join(p, "steamapps")) and p not in libs:
                        libs.append(p)
        except OSError:
            pass
    return libs


_cache = {"t": 0, "v": None}


def trova(max_eta=600):
    """[{id, name, dirs:[cartelle trovate], comandi: True se SimDash legge i suoi comandi}]"""
    if _cache["v"] is not None and time.time() - _cache["t"] < max_eta:
        return _cache["v"]
    docs = comandi.documents_dir()
    libs = steam_libraries()
    out = []
    for gid, (name, steam_dirs, doc_dirs, other) in GIOCHI.items():
        found = []
        for lib in libs:
            for d in steam_dirs:
                p = os.path.join(lib, "steamapps", "common", d)
                if os.path.isdir(p):
                    found.append(p)
        for d in doc_dirs:
            p = os.path.join(docs, d)
            if os.path.isdir(p):
                found.append(p)
        found += [p for p in other if os.path.isdir(p)]
        if gid == "beamng":
            p = os.path.join(comandi.local_appdata(), "BeamNG.drive")
            if os.path.isdir(p):
                found.append(p)
        if found:
            out.append({"id": gid, "name": name, "dirs": found, "comandi": gid in comandi.SUPPORTED})
    _cache.update(t=time.time(), v=out)
    return out


NOME_OK = re.compile(r"control|input|bind|keymap|mapping|joy|wheel|button|ffb|keyboard", re.I)
EST_OK = {".json", ".ini", ".xml", ".cfg", ".sii", ".diff", ".txt", ".yaml", ".yml", ".csv", ".dat", ".bin", ".con"}
SALTA = re.compile(r"replay|screenshot|cache|shader|log|crash|telemetry|setup|livery|skin|track|car[s]?$|content|mods?$|music|video",
                   re.I)


def raccogli_comandi(dest_dir):
    """Crea uno zip con i file dei comandi dei giochi installati. Ritorna (percorso, numero file)."""
    giochi = trova(0)
    stamp = time.strftime("%Y%m%d-%H%M")
    path = os.path.join(dest_dir, "comandi-giochi-%s.zip" % stamp)
    n, seen, total = 0, set(), 0
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        info = ["File dei comandi raccolti da SimDash il %s" % time.strftime("%d/%m/%Y %H:%M"), ""]
        for g in giochi:
            info.append("%s (%s): %s" % (g["name"], g["id"], " | ".join(g["dirs"])))
            for root_dir in g["dirs"]:
                base_depth = root_dir.rstrip("\\/").count(os.sep)
                for root, dirs, files in os.walk(root_dir):
                    depth = root.count(os.sep) - base_depth
                    # nelle cartelle del gioco su Steam guardo solo i dati dell'utente
                    dirs[:] = [d for d in dirs if not SALTA.search(d) and depth < 5 and
                               (depth > 0 or "steamapps" not in root_dir.lower() or
                                d.lower() in ("userdata", "player", "config", "cfg", "settings", "controls"))]
                    for f in files:
                        full = os.path.join(root, f)
                        ext = os.path.splitext(f)[1].lower()
                        if ext not in EST_OK or not (NOME_OK.search(f) or NOME_OK.search(root)):
                            continue
                        try:
                            size = os.path.getsize(full)
                        except OSError:
                            continue
                        if size > 3 * 1024 * 1024 or full in seen or total + size > 60 * 1024 * 1024:
                            continue
                        seen.add(full)
                        rel = os.path.relpath(full, root_dir)
                        z.write(full, os.path.join(g["id"], os.path.basename(root_dir.rstrip("\\/")), rel))
                        n += 1
                        total += size
                        if n >= 400:
                            break
        if not giochi:
            info.append("Nessun simulatore trovato.")
        z.writestr("LEGGIMI.txt", "\r\n".join(info))
    return path, n

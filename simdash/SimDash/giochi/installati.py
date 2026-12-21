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
    libs, seen = [], set()

    def add(p):
        k = os.path.normcase(os.path.normpath(p))
        if k not in seen:
            seen.add(k)
            libs.append(os.path.normpath(p))
    for r in roots:
        r = os.path.normpath(r)
        if os.path.isdir(os.path.join(r, "steamapps")):
            add(r)
        vdf = os.path.join(r, "steamapps", "libraryfolders.vdf")
        try:
            with open(vdf, encoding="utf-8", errors="replace") as fh:
                for p in re.findall(r'"path"\s+"([^"]+)"', fh.read()):
                    p = os.path.normpath(p.replace("\\\\", "\\"))
                    if os.path.isdir(os.path.join(p, "steamapps")):
                        add(p)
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
            for p in (os.path.join(comandi.local_appdata(), "BeamNG.drive"),
                      os.path.join(comandi.local_appdata(), "BeamNG", "BeamNG.drive")):
                if os.path.isdir(p):
                    found.append(p)
        uniq, keys = [], set()
        for p in found:                       # la stessa cartella scritta con maiuscole diverse
            k = os.path.normcase(os.path.normpath(p))
            if k not in keys:
                keys.add(k)
                uniq.append(p)
        found = uniq
        if found:
            out.append({"id": gid, "name": name, "dirs": found, "comandi": gid in comandi.SUPPORTED})
    _cache.update(t=time.time(), v=out)
    return out


NOME_OK = re.compile(r"control|input|bind|keymap|mapping|joy|wheel|button|ffb|keyboard|controller", re.I)
EST_OK = {".json", ".ini", ".xml", ".cfg", ".sii", ".diff", ".txt", ".yaml", ".yml", ".csv", ".dat", ".bin", ".con", ".rcs", ".sav"}
SALTA = re.compile(r"replay|screenshot|cache|shader|log|crash|telemetry|setup|livery|skin|track|car[s]?$|content|mods?$|music|video",
                   re.I)


def raccogli_comandi(dest_dir, extra=None):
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
                        in_ctrl_dir = re.search(r"control|input|bind", os.path.relpath(root, root_dir), re.I)
                        if not in_ctrl_dir and (ext not in EST_OK or not (NOME_OK.search(f) or NOME_OK.search(root))):
                            continue
                        if g["id"] == "beamng" and "steamapps" in root_dir.lower() and not re.match(
                                r"keyboard\.json$|[0-9a-f]{8}\.json$", f, re.I):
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
        # per i giochi di cui SimDash non legge ancora i comandi: elenco delle cartelle (solo nomi)
        for g in giochi:
            if g["comandi"]:
                continue
            lines = []
            for root_dir in g["dirs"]:
                steam = "steamapps" in root_dir.lower()
                base_depth = root_dir.rstrip("\\/").count(os.sep)
                for root, dirs, files in os.walk(root_dir):
                    depth = root.count(os.sep) - base_depth
                    if depth >= (3 if steam else 5):
                        dirs[:] = []
                    dirs[:] = [d for d in dirs if not re.search(r"cache|shader|replay|screenshot|movie|music|sound|audio|vehicles|tracks?$|cars?$|content", d, re.I)]
                    rel = os.path.relpath(root, root_dir)
                    for f in files:
                        try:
                            size = os.path.getsize(os.path.join(root, f))
                        except OSError:
                            size = -1
                        lines.append("%s\\%s  (%d)" % (rel, f, size))
                        if len(lines) > 4000:
                            break
                    if len(lines) > 4000:
                        break
                lines.insert(0, "== " + root_dir)
            z.writestr("elenco-cartelle-%s.txt" % g["id"], "\r\n".join(lines))
        if not giochi:
            info.append("Nessun simulatore trovato.")
        z.writestr("LEGGIMI.txt", "\r\n".join(info))
        for name, val in (extra or {}).items():     # diagnosi di SimDash (testo o percorso di un file)
            try:
                if isinstance(val, str) and os.path.isfile(val):
                    z.write(val, "simdash/" + name)
                elif isinstance(val, str):
                    z.writestr("simdash/" + name, val)
            except Exception:
                pass
    return path, n

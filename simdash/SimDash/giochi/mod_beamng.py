# -*- coding: utf-8 -*-
"""Installa (e aggiorna) il mod "simdash" di BeamNG.drive nella cartella utente del gioco:
<cartella utente>\\mods\\simdash.zip. Il mod manda a SimDash veicolo, comandi e cruscotto
ed esegue i tasti premuti nell'app (vedi beamng_mod/lua/ge/extensions/simdash.lua)."""
import glob
import io
import json
import os
import shutil
import zipfile



def user_dirs():
    """Cartelle utente di BeamNG.drive (quella in uso per prima)."""
    la = os.environ.get("LOCALAPPDATA") or os.path.expanduser(r"~\AppData\Local")
    if os.environ.get("SIMDASH_BNG_USER"):
        return [os.environ["SIMDASH_BNG_USER"]]
    out = []
    cur = os.path.join(la, "BeamNG", "BeamNG.drive", "current")
    if os.path.isdir(cur):
        out.append(cur)
    old = [d for d in glob.glob(os.path.join(la, "BeamNG.drive", "*")) if os.path.isdir(os.path.join(d, "settings"))]
    old.sort(key=os.path.getmtime, reverse=True)
    out += old[:1]
    return out


def _files(root):
    for dp, _dn, fn in os.walk(root):
        for f in fn:
            p = os.path.join(dp, f)
            yield os.path.relpath(p, root), p


def _zip_bytes(src):
    """Il mod come archivio .zip, sempre uguale a parità di file (per capire se è già aggiornato)."""
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for rel, p in sorted(_files(src)):
            info = zipfile.ZipInfo(rel.replace(os.sep, "/"), date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            with open(p, "rb") as fh:
                z.writestr(info, fh.read())
    return buf.getvalue()


def stato_db(ud):
    """Cosa sa BeamNG del mod: None (non ancora visto), True (attivo), False (spento dall'utente)."""
    try:
        with open(os.path.join(ud, "mods", "db.json"), "r", encoding="utf-8") as fh:
            m = (json.load(fh).get("mods") or {}).get("simdash")
        return None if not m else bool(m.get("active"))
    except Exception:
        return None


def installa(src, log=print):
    """src = cartella beamng_mod di SimDash. Mette il mod come <cartella utente>\\mods\\simdash.zip
    (il formato che BeamNG carica sempre; la vecchia cartella mods\\unpacked\\simdash non veniva caricata).
    Restituisce un elenco di (file, esito)."""
    if not os.path.isdir(src):
        return []
    esiti = []
    data = _zip_bytes(src)
    for ud in user_dirs():
        dest = os.path.join(ud, "mods", "simdash.zip")
        try:
            try:
                with open(dest, "rb") as fh:
                    same = fh.read() == data
            except OSError:
                same = False
            if not same:
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                with open(dest + ".tmp", "wb") as fh:
                    fh.write(data)
                os.replace(dest + ".tmp", dest)
            old = os.path.join(ud, "mods", "unpacked", "simdash")
            if os.path.isdir(old):
                shutil.rmtree(old, ignore_errors=True)
            act = stato_db(ud)
            e = "già aggiornato" if same else "installato"
            if act is False:
                e += " (spento nel menu Mod di BeamNG)"
            esiti.append((dest, e))
        except Exception as e:
            esiti.append((dest, "non riuscito (" + str(e)[:120] + ")"))
    for d, e in esiti:
        if e != "già aggiornato":
            log("Mod SimDash per BeamNG.drive: " + e)
    return esiti


def rimuovi():
    for ud in user_dirs():
        shutil.rmtree(os.path.join(ud, "mods", "unpacked", "simdash"), ignore_errors=True)
        try:
            os.remove(os.path.join(ud, "mods", "simdash.zip"))
        except OSError:
            pass

# -*- coding: utf-8 -*-
"""Installa (e aggiorna) il mod "simdash" di BeamNG.drive nella cartella utente del gioco:
<cartella utente>\\mods\\unpacked\\simdash. Il mod manda a SimDash veicolo, comandi e cruscotto
ed esegue i tasti premuti nell'app (vedi beamng_mod/lua/ge/extensions/simdash.lua)."""
import glob
import os
import shutil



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


def installa(src, log=print):
    """src = cartella beamng_mod di SimDash. Restituisce un elenco di (cartella, esito)."""
    if not os.path.isdir(src):
        return []
    esiti = []
    for ud in user_dirs():
        dest = os.path.join(ud, "mods", "unpacked", "simdash")
        try:
            changed = False
            for rel, p in _files(src):
                d = os.path.join(dest, rel)
                with open(p, "rb") as fh:
                    new = fh.read()
                try:
                    with open(d, "rb") as fh:
                        same = fh.read() == new
                except OSError:
                    same = False
                if not same:
                    os.makedirs(os.path.dirname(d), exist_ok=True)
                    with open(d + ".tmp", "wb") as fh:
                        fh.write(new)
                    os.replace(d + ".tmp", d)
                    changed = True
            esiti.append((dest, "installato" if changed else "già aggiornato"))
        except Exception as e:
            esiti.append((dest, "non riuscito (" + str(e)[:120] + ")"))
    for d, e in esiti:
        if e != "già aggiornato":
            log("Mod SimDash per BeamNG.drive: " + e)
    return esiti


def rimuovi():
    for ud in user_dirs():
        shutil.rmtree(os.path.join(ud, "mods", "unpacked", "simdash"), ignore_errors=True)

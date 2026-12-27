# -*- coding: utf-8 -*-
"""Installa da solo il plugin di telemetria scs-telemetry.dll (RenCloud/scs-sdk-plugin, licenza MIT)
in Euro Truck Simulator 2 e American Truck Simulator: senza, quei giochi non mandano dati.

Cerca i giochi nelle librerie di Steam; se in <gioco>\\bin\\win_x64\\plugins il plugin manca,
scarica l'ultima versione da GitHub (una volta sola, poi la tiene in <SimDash>\\plugin) e la copia.
Un plugin già presente non viene mai toccato.
"""
import io
import json
import os
import struct
import urllib.request
import zipfile

from .installati import steam_libraries

API = "https://api.github.com/repos/RenCloud/scs-sdk-plugin/releases/latest"
NOME = "scs-telemetry.dll"
GIOCHI = (("ets2", "Euro Truck Simulator 2"), ("ats", "American Truck Simulator"))


def _x64(data):
    """True se i byte sono una DLL di Windows a 64 bit (controllo dell'intestazione PE)."""
    try:
        if data[:2] != b"MZ":
            return False
        pe = struct.unpack_from("<I", data, 0x3C)[0]
        return data[pe:pe + 4] == b"PE\0\0" and struct.unpack_from("<H", data, pe + 4)[0] == 0x8664
    except Exception:
        return False


def giochi_trovati():
    out = []
    for lib in steam_libraries():
        for gid, name in GIOCHI:
            p = os.path.join(lib, "steamapps", "common", name)
            if os.path.isdir(os.path.join(p, "bin", "win_x64")):
                out.append((gid, name, p))
    return out


def _get(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": "SimDash", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def _dll_da_zip(raw):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        cand = [n for n in z.namelist() if n.lower().endswith(NOME)]
        cand.sort(key=lambda n: (("64" not in n), len(n)))
        for n in cand:
            d = z.read(n)
            if _x64(d):
                return d
    return None


def scarica(cache_dir):
    """Restituisce i byte della DLL a 64 bit (dalla copia già scaricata o da GitHub)."""
    cache = os.path.join(cache_dir, NOME)
    try:
        with open(cache, "rb") as fh:
            d = fh.read()
        if _x64(d):
            return d
    except OSError:
        pass
    if os.environ.get("SIMDASH_SCS_ZIP"):           # per le prove senza internet
        with open(os.environ["SIMDASH_SCS_ZIP"], "rb") as fh:
            d = _dll_da_zip(fh.read())
    else:
        rel = json.loads(_get(API).decode("utf-8"))
        d = None
        for a in rel.get("assets", []):
            n = a.get("name", "").lower()
            if n.endswith(".dll") and "telemetry" in n:
                d = _get(a["browser_download_url"], 120)
            elif n.endswith(".zip"):
                d = _dll_da_zip(_get(a["browser_download_url"], 120))
            if d and _x64(d):
                break
            d = None
    if not d:
        raise RuntimeError("nella versione su GitHub non c'è " + NOME + " a 64 bit")
    os.makedirs(cache_dir, exist_ok=True)
    with open(cache, "wb") as fh:
        fh.write(d)
    return d


def stato():
    """{gid: True/False} = plugin presente o no, per i giochi trovati."""
    return {gid: os.path.isfile(os.path.join(p, "bin", "win_x64", "plugins", NOME))
            for gid, _n, p in giochi_trovati()}


def installa(cache_dir, log=print):
    """Mette il plugin dove manca. Restituisce un elenco di (gioco, esito)."""
    esiti, data = [], None
    for gid, name, p in giochi_trovati():
        dest_dir = os.path.join(p, "bin", "win_x64", "plugins")
        dest = os.path.join(dest_dir, NOME)
        if os.path.isfile(dest):
            esiti.append((name, "già presente"))
            continue
        try:
            if data is None:
                data = scarica(cache_dir)
            os.makedirs(dest_dir, exist_ok=True)
            tmp = dest + ".tmp"
            with open(tmp, "wb") as fh:
                fh.write(data)
            os.replace(tmp, dest)
            esiti.append((name, "installato"))
        except PermissionError:
            esiti.append((name, "cartella protetta: serve l'installazione come amministratore"))
        except Exception as e:
            esiti.append((name, "non riuscito (" + str(e)[:120] + ")"))
    for name, e in esiti:
        log("Plugin di telemetria per " + name + ": " + e)
    return esiti

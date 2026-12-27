# -*- coding: utf-8 -*-
"""Installa e attiva da solo il plugin di telemetria di rFactor 2 (rF2SharedMemoryMapPlugin,
licenza GPL-3.0, codice: github.com/TheIronWolfModding/rF2SharedMemoryMapPlugin).

La DLL è compilata dal codice ufficiale (workflow .github/workflows/rf2-plugin.yml) e sta in
<SimDash>\\plugin\\rf2. Va in <rFactor 2>\\Bin64\\Plugins e si attiva in
UserData\\player\\CustomPluginVariables.JSON (" Enabled": 1). Un plugin già presente non si tocca.
"""
import json
import os
import shutil

from .installati import steam_libraries

DLL = "rFactor2SharedMemoryMapPlugin64.dll"
# impostazioni consigliate dall'autore del plugin (README)
VARS = {" Enabled": 1, "DebugISIInternals": 0, "DebugOutputLevel": 0, "DebugOutputSource": 1,
        "DedicatedServerMapGlobally": 0, "EnableDirectMemoryAccess": 0, "EnableHWControlInput": 1,
        "EnableRulesControlInput": 0, "EnableWeatherControlInput": 0, "UnsubscribedBuffersMask": 160}


def giochi_trovati():
    out = []
    for lib in steam_libraries():
        p = os.path.join(lib, "steamapps", "common", "rFactor 2")
        if os.path.isdir(os.path.join(p, "Bin64")):
            out.append(p)
    return out


def _attiva(game_dir):
    """Mette " Enabled": 1 nel file dei plugin. True se il file è cambiato."""
    f = os.path.join(game_dir, "UserData", "player", "CustomPluginVariables.JSON")
    try:
        with open(f, "r", encoding="utf-8-sig") as fh:
            data = json.load(fh)
    except FileNotFoundError:
        data = {}
    except ValueError:
        return False                    # file strano: meglio non toccarlo
    cur = data.get(DLL)
    if isinstance(cur, dict) and cur.get(" Enabled") == 1:
        return False
    new = dict(VARS)
    if isinstance(cur, dict):
        new.update({k: v for k, v in cur.items() if k != " Enabled"})
    data[DLL] = new
    os.makedirs(os.path.dirname(f), exist_ok=True)
    if os.path.isfile(f):
        shutil.copy2(f, f + ".simdash.bak")
    with open(f + ".tmp", "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=2)
    os.replace(f + ".tmp", f)
    return True


def installa(src_dir, game_running=lambda: False, log=print):
    """src_dir = <SimDash>\\plugin\\rf2. Restituisce un elenco di (cartella gioco, esito)."""
    src = os.path.join(src_dir, DLL)
    esiti = []
    for g in giochi_trovati():
        dest = os.path.join(g, "Bin64", "Plugins", DLL)
        parts = []
        try:
            if os.path.isfile(dest):
                parts.append("plugin già presente")
            elif os.path.isfile(src):
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                shutil.copy2(src, dest + ".tmp")
                os.replace(dest + ".tmp", dest)
                parts.append("plugin installato")
            else:
                esiti.append((g, "manca il plugin nel pacchetto di SimDash"))
                continue
            if game_running():
                parts.append("lo attivo quando chiudi il gioco")
            elif _attiva(g):
                parts.append("attivato")
            esiti.append((g, ", ".join(parts)))
        except PermissionError:
            esiti.append((g, "cartella protetta: serve l'installazione come amministratore"))
        except Exception as e:
            esiti.append((g, "non riuscito (" + str(e)[:120] + ")"))
    for g, e in esiti:
        if e != "plugin già presente":
            log("Plugin di telemetria per rFactor 2: " + e)
    return esiti

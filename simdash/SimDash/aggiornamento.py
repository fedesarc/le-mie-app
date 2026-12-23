"""Aggiornamento automatico di SimDash dalla pagina GitHub.

All'avvio e poi ogni qualche ora SimDash guarda versione.json sul sito.
Se la versione è diversa da quella installata (VERSIONE.txt) scarica SimDash.zip,
copia i file nuovi nella cartella e si riavvia. Restano com'erano: config.json
(le tue schermate), le registrazioni, il certificato https e il registro.
Una copia dei file sostituiti va nella cartella _versione_precedente.

Non aggiorna mentre un gioco è aperto, per non interrompere la guida.
Si spegne con "aggiornamentiAutomatici": false in config.json.
"""
import json
import os
import shutil
import tempfile
import urllib.request
import zipfile

SITO = "https://fedesarc.github.io/le-mie-app/simdash/"
TIENI_FILE = {"config.json", "simdash.log", "simdash-cert.pem", "simdash-key.pem", "simdash-cert.ip"}
TIENI_CARTELLE = {"registrazioni", "_versione_precedente", "__pycache__"}


class NonAncoraPronto(Exception):
    """Il sito annuncia una versione ma lo zip scaricato è ancora quello vecchio."""


# file che possono restare vecchi senza danni se Windows li tiene bloccati
NON_ESSENZIALI = {".ico", ".png", ".jpg", ".jpeg", ".webp", ".mp4", ".txt", ".md", ".webmanifest"}


def _sostituisci(src, dst):
    import time
    tmpdst = dst + ".nuovo"
    for i in range(4):
        try:
            shutil.copy2(src, tmpdst)
            os.replace(tmpdst, dst)
            return
        except PermissionError:
            if i == 3:
                try:
                    os.remove(tmpdst)
                except OSError:
                    pass
                raise
            time.sleep(1.5)


def versione_locale(base):
    try:
        with open(os.path.join(base, "VERSIONE.txt"), encoding="utf-8") as fh:
            return (fh.read().strip().split("\n") or [""])[0].strip()
    except OSError:
        return ""


def in_sviluppo(base):
    """Copia di lavoro (da git): non ha VERSIONE.txt, che c'è solo nello zip pubblicato.
    (Prima cercava una cartella .git anche sopra la cartella di SimDash, e la trovava
    nella cartella utente di chi ne ha una: così l'aggiornamento non partiva mai.)"""
    return not os.path.isfile(os.path.join(base, "VERSIONE.txt"))


def _get(url, timeout=20):
    req = urllib.request.Request(url, headers={"User-Agent": "SimDash", "Cache-Control": "no-cache"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def nuova_versione(base, sito=SITO):
    """Ritorna la versione disponibile se è diversa da quella installata, altrimenti None."""
    info = json.loads(_get(sito + "versione.json?x=%d" % os.getpid()).decode("utf-8"))
    remota = str(info.get("version") or "").strip()
    if remota and remota != versione_locale(base):
        return remota
    return None


def _da_tenere(rel):
    parts = rel.replace("\\", "/").split("/")
    if parts[0] in TIENI_CARTELLE or "__pycache__" in parts:
        return True
    name = parts[-1]
    return len(parts) == 1 and (name in TIENI_FILE or (name.startswith("icona") and name.endswith(".ok")))


def installa(base, versione, sito=SITO):
    """Scarica e copia la nuova versione. Ritorna il numero di file aggiornati."""
    tmp = tempfile.mkdtemp(prefix="simdash-agg-")
    try:
        zpath = os.path.join(tmp, "SimDash.zip")
        data = _get(sito + "SimDash.zip?v=" + versione, timeout=120)
        if len(data) > 80 * 1024 * 1024:
            raise ValueError("file troppo grande")
        with open(zpath, "wb") as fh:
            fh.write(data)
        out = os.path.join(tmp, "x")
        with zipfile.ZipFile(zpath) as z:
            for m in z.namelist():   # niente percorsi strani fuori dalla cartella
                if m.startswith("/") or ".." in m.replace("\\", "/").split("/"):
                    raise ValueError("zip non valido")
            z.extractall(out)
        src = None
        for root, _dirs, files in os.walk(out):
            if "simdash.py" in files:
                src = root
                break
        if not src:
            raise ValueError("lo zip scaricato non contiene SimDash")
        if versione_locale(src) != versione:
            raise NonAncoraPronto("lo zip sul sito è ancora quello vecchio")
        prev = os.path.join(base, "_versione_precedente")
        n, saltati, errori = 0, [], []
        for root, _dirs, files in os.walk(src):
            for f in files:
                full = os.path.join(root, f)
                rel = os.path.relpath(full, src)
                if _da_tenere(rel):
                    continue
                dst = os.path.join(base, rel)
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                if os.path.isfile(dst):
                    with open(dst, "rb") as a, open(full, "rb") as b:
                        if a.read() == b.read():
                            continue
                    bk = os.path.join(prev, rel)
                    os.makedirs(os.path.dirname(bk), exist_ok=True)
                    shutil.copy2(dst, bk)
                try:
                    _sostituisci(full, dst)
                    n += 1
                except OSError as e:
                    (saltati if os.path.splitext(f)[1].lower() in NON_ESSENZIALI else errori).append(rel)
        if errori:   # non segno la versione nuova: al prossimo giro riprova
            raise ValueError("Windows tiene bloccati alcuni file: " + ", ".join(errori[:5]))
        # VERSIONE.txt per ultimo: se qualcosa va storto, al prossimo giro si riprova
        shutil.copy2(os.path.join(src, "VERSIONE.txt"), os.path.join(base, "VERSIONE.txt"))
        return n, saltati
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

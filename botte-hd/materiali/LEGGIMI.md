# Materiale di Botte! HD (dicembre 2026)

Originali generati con Higgsfield (piano Plus) e script per ricavarne i file del gioco.

- `originali/battute_italiano`, `battute_inglese`, `versi`: un file per lottatore (m1-m4 e f1-f4 sono le voci dei lottatori creati), con tutte le righe di seguito. Voci: ElevenLabs v4.
- `originali/effetti`: i numeri sono quelli usati in `monta.py`. Mirelo SFX 2.0.
- `originali/immagini`: 34 materiali e 12 cieli, a piena risoluzione. Nano Banana.
- `copioni.py`, `inglese.py`, `altro.py`: testi, voci scelte e richieste scritte ai generatori.
- `allinea.py`: taglia i file riga per riga e controlla la trascrizione (cartella `tagli`).
- `monta.py`: da `tagli` a `versi/`, `parole/`, `suoni.mp3` e `js/tagli.js` (volumi, tono dei personaggi, varianti).
- `trame.py`: rende ripetibili i materiali e ne misura la tinta (`img/tr`).

Per cambiare una battuta: si modifica l'inizio e la fine in `tagli/<numero>.json` e si rilancia `monta.py`.

Non usati nel gioco (scorta): cuoio, lana, kimono, tartan, oro, ruggine, piume, squame, osso, gomma, hawaii, barocco, pizzo, cartone.
## Lottatori ancora da creare
`nuovi.py` ha i copioni di quattro personaggi. Con le voci già registrate: Otto Sifone (idraulico) e Nina Turbina (pilota acrobatica): originali in `originali/scorta`, file pronti in `scorta/` con le posizioni in `scorta/tagli.json`. Solo copione: Pino Semaforo (vigile) e Preside Bacchetta.

I lottatori creati nell'editor usano solo versi: le battute comuni (m1-m4, f1-f4) restano negli originali e `monta.py` le salta.

## Versione 1.1.40
- Otto Sifone, Pino Semaforo, Preside Bacchetta, Nina Turbina e Gran Colombella sono lottatori fissi: voci in `versi/` e `parole/`, copioni in `nuovi.py`. La cartella scorta non serve più.
- `lingue/`: testi del gioco (`L.json` italiano, `T.json` e `extra.json` traduzioni en, es, fr, de, zh, ja). `fai.py` riscrive `web/lingue/*.json`.
- `pubblico/`: come si fa il pubblico in 3D (`folla1.js` fotografa dodici abitanti e registra i movimenti, `pack.mjs` li alleggerisce in `img/folla.bin`, `atl.py` fa `img/folla.webp`).

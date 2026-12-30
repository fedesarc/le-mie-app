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
## Cronista e voci anziane (1.1.43)
`originali/cronista`: voce del cronista in italiano e inglese e nonna Teresa rifatta con voce molto anziana (ElevenLabs v4 su Higgsfield). `cronista_it.json` e `anziana.json` dicono dove comincia ogni frase; `ascolta.py` le ritrascrive.
Nonna Teresa in inglese (1.1.44): 7 battute con la voce scelta dall'utente (`anziana_en.json`), le altre avvicinate a quel timbro (`somiglia` in `vecchi.py`).
`vecchi.py` invecchia le battute già registrate (tremolio, fiato, parlata più lenta): i valori di ogni personaggio sono in `VECCHI`.
## Pubblico
`pubblico/gente.js`: chi c'è in ogni ambiente e come è vestito. `folla2.js` costruisce le persone, `pack.mjs` le alleggerisce, `atl.py` impagina i colori.
## Oggetti 3D (1.1.46)
Edifici, montagne, animali e oggetti di Polvere Gulch: immagine con Z-Image Turbo (Apache 2.0), poi modello con TRELLIS.2 (MIT) in ComfyUI sul PC dell'utente, cartella `output\botte3d`. `oggetti3d/conv.py` trasforma il GLB nel formato del gioco (`img/ogg`), `lod.mjs` lo alleggerisce in due livelli, `mesa.py` ricolora la montagna, `erbe.py` ritaglia le piante, `front.py` serve a trovare insegne e finestre. Nel gioco: `js/tre-ogg.js`.

## Ripartire da zero (30 dicembre 2026)
`bash botte-hd/materiali/prepara.sh` ricrea in `/home/claude` le cartelle che gli strumenti si aspettano (`t`, `c3`, `glbv`, `folla4`, `amb`, `lott`, `ling`); con `pesanti` scarica anche il ramo `botte-hd-sorgenti` (modelli delle arene con la foto proiettata, persone del pubblico, campioni dei suoni, riprese dei movimenti). Provato il 30 dicembre: foto delle arene, conversione di un oggetto, `moti4.py` e `persone4.py` danno gli stessi file di prima.
- `prove/`: prove, foto e misure (`shot.js` apre il gioco in un browser vero; `q.sh` lo lancia con un tempo massimo). `prove/visore/`: fogli di controllo dei modelli GLB.
- `prove/apri-pacchi.py`: rimette in `t/pz` gli oggetti gia' nel gioco. Va lanciato prima di `pacchi3d.py`, che altrimenti rifa' i pacchi vuoti (lo fa gia' `prepara.sh`).
- `three/fai.sh`: ricostruisce `web/vendor/three.js`, identico; le classi usate sono in `classi.txt`.
- `artefatto/`: `index.html` e `chars.js` dell'artefatto su claude.ai, diversi da quelli del sito.
- `comfy/`: flussi e funzioni usate nella pagina di Comfy. `ambienti/campioni/`: descrizioni e montaggio dei campioni dei suoni.
- `archivio-ritocchi/`: script usati una volta sola per cambiare il codice. Gia' applicati: non rilanciarli, servono solo da memoria.

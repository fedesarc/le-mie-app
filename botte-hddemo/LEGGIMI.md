# Botte! HDdemo

Copia di Botte! HD con i 45 lottatori 3D fotorealistici. Tutto il gioco, stessi menu e stesse regole.
Indirizzo: https://fedesarc.github.io/le-mie-app/botte-hddemo/

**Botte! HD (`botte-hd/`) non si tocca** finché l'utente non approva i lottatori.

## Com'è fatta
- `index.html` usa `<base href="../botte-hd/">`: prende da Botte! HD tutto ciò che non è diverso. Se cambia Botte! HD, cambia anche la demo.
- `js/`: solo i file diversi. Nuovi `moto3.js` (movimenti), `umano3.js` (corpo di Bruno, pelle, capelli, borsello, bocca), `prova3.js` (caricamento dei lottatori, materiali), `fisica3.js` (cadute, stoffe). Modificati `scorta`, `tre-corpo`, `tre-gara`, `tre-scena`, `urti`.
- `lott/`: i lottatori. `img3/`: ritratti e figure dei menu.
- `ogg/`: oggetti 3D solo della demo (forno, impastatrice, affettatrice, cineprese, yacht, barca a vela, piccione...). Elenco e finiture in `OG3.DEMO` dentro `tre-ogg.js`; si rifanno con `materiali/prove/oggetti-fai.sh` dai GLB di Comfy. Non scrivere mai in `botte-hd/`.
- Si installa come app: `manifest.webmanifest`, `icons/`, `sw.js`. Il service worker non ha elenchi da aggiornare: legge gli script da `index.html` e conserva il resto quando il gioco lo carica. I file con `?v=` li tiene finché il numero non cambia.
- Il pannello delle prove si apre solo aggiungendo `#prova` all'indirizzo.
- Quando cambia un file di `lott/`, alzare il numero `?v=` in `umano3.js` o `prova3.js`, altrimenti il browser usa quello vecchio.

## Ripartire da zero
```
bash botte-hddemo/materiali/prepara.sh        # crea la cartella di lavoro in /home/claude
cd /home/claude/base && python3 umano.py      # rigenera Bruno (1-2 minuti)
python3 riporta.py .85                        # rimette sul viso il dettaglio delle foto di Comfy (servono /tmp/viste e le foto hdl*)
bash /home/claude/t/gf.sh foglio.jpg '[{"st":"idle","n":60,"z":1.35,"y":155,"x":5,"gira":15}]' 500 600
```
Servono Playwright con Chromium (percorso scritto in `prove/shot.js`), gcc e Python.

- `umano/fisico.py`: misure del corpo in centimetri (MHR; serve `pip install mhr` e `mhr-download-assets --lod 1`). Il risultato è già in `dati/fisico.npz`.
- `umano/umano.py`: monta Bruno. Usa `testa.py`, `fondi.py`, `corpo.py`, `pezzi.py`, `peli.py` (capelli e baffi), `fine.py` (vestiti, borsello, scrittura dei file).
- `umano/altri.py id...`: gli altri 44. Legge `/home/claude/tutti/`, cioè `versione-per-il-gioco.zip` scompattato. Lo zip (58 MB) sta solo sul PC dell'utente: `Documents\FS APP\Botte! COMFY\lottatori-3d\`.
- `lottatori/ripara.py id...`: ripara i 44 modelli unici (toglie le membrane sotto le braccia, chiude i buchi, rifa' i pesi). Parte sempre dagli originali in `/home/claude/lott_orig/` (i file di `lott/` nel commit prima del 1 gennaio sera) e dalle pose di `lottatori/pose.js`. galassia e tex restano originali.
- `dritto.py`: raddrizza i modelli nati storti da Comfy e mette un telo intero ai banchi; lo chiama `fai.sh`, che porta un modello di Comfy in `ogg/`.
- `prove/ogg.js`: oggetti nuovi da quattro lati. `prove/testa.js`: teste del pubblico da vicino. `prove/albumg.js n`: ritratti dei menu, cinque lottatori per volta.
- `prove/gf.sh`: foglio di pose. Campi: `c` lottatore, `st` stato, `mv` mossa, `n` fotogramma, `z` ingrandimento, `x` `y` centro, `gira` gradi, `vx` velocità, `d` -1 girato a sinistra.
- `prove/menu.js`: prova vera di menu, selezione e partita. `gioca.js`: tre partite. `album.js` (con `ROOT=/home/claude/prova3d`): rifà ritratti e figure, da copiare in `img3/`; lento, da lanciare da solo.

- `prove/scivola.js arene secondi`: piedi che scivolano, scatti e doppioni nel pubblico. `tremo.js`: tremolio dei lottatori. `scatti.js arena a b`: cosa si carica durante il combattimento. `tinte.js`: vestiti ricolorati. `tel.js`: primi piani dei gesti. `viste.js`: testa da cinque lati. Tutte con `ROOT=/home/claude/prova3d GRADO=5`, altrimenti provano Botte! HD.

## Licenze
ICT-FaceKit Light (MIT), MHR (Apache 2.0), dati MakeHuman (CC0). I testi sono in `materiali/umano/`.

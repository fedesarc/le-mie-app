# Versioni installabili

Due strade: **Presa diretta** ha la web app (PWA) e l'app desktop vera; **Botte in Prima Pagina** solo la web app.

| Piattaforma | Come |
|---|---|
| Windows, macOS, Linux, ChromeOS | PWA da Chrome/Edge, **oppure** (solo Presa diretta) app desktop vera (.exe / .dmg / .AppImage) |
| Android | PWA ("Installa app"); per il Play Store vedi sotto |
| iPhone / iPad | PWA (Safari → Condividi → Aggiungi alla schermata Home) |

```
Versioni installabili/
├── prepara.py                 ← rigenera tutto dagli HTML originali
├── index.html                 ← pagina iniziale con le due app (per il sito)
├── .github/workflows/         ← compilazione automatica su GitHub
├── botte-in-prima-pagina/
│   └── web/                   ← PWA: index.html, manifest, service worker, icone (solo web app)
└── presa-diretta/
    ├── web/
    └── desktop/
```

## Quando aggiorni un'app

Sostituisci l'HTML nella cartella `Documenti/FS APP` sul Mac, accanto alla cartella `ia` (se cambia il nome del file, aggiornalo in `APPS` dentro `prepara.py`) e lancia:

```bash
python3 prepara.py
```

Le icone stanno in `*/web/icons/`: puoi sostituirle con le tue, stessi nomi e misure (`icon-1024.png` serve per le app desktop).

## 1. PWA (tutte le piattaforme)

Una PWA si installa solo da un indirizzo **https**. Il modo più semplice, gratis:

- **GitHub Pages**: crea un repository con il contenuto di questa cartella, in *Settings → Pages* scegli *Source: GitHub Actions*. Il workflow `web.yml` pubblica il sito a ogni push su `main`: `https://<utente>.github.io/<repo>/botte/` e `.../presa-diretta/`.
- In alternativa **Netlify Drop** o **Cloudflare Pages**: trascini la cartella `web` di un'app e ottieni l'indirizzo.

Poi dal dispositivo apri l'indirizzo e installa (le istruzioni sono anche nella pagina iniziale). Dopo la prima apertura le app funzionano offline; il gioco online e le prove online richiedono la rete.

Prova in locale (solo su questo Mac, l'installazione funziona anche da `localhost`):

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

e apri http://127.0.0.1:8080 in Chrome.

### Store degli smartphone

Con l'indirizzo https pubblicato, [PWABuilder](https://www.pwabuilder.com) crea dal manifest i pacchetti per Google Play (Android), Microsoft Store e App Store (quest'ultimo richiede Xcode e un account Apple Developer).

## 2. App desktop (Electron)

Ogni cartella `desktop/` è un progetto Electron pronto. Il microfono, la fotocamera, il MIDI (Presa diretta) e la condivisione schermo sono già abilitati.

**Motore audio nativo (Presa diretta):** l'app desktop apre le schede audio direttamente (Core Audio su Mac, ASIO e WASAPI su Windows, PulseAudio/ALSA su Linux) con la libreria `audify`, così si vedono **tutti gli ingressi**; il browser ne passa al massimo 2. Il motore gira in un processo separato (`motore-audio.js`), collegato alla pagina da `audio-nativo.js` e `preload.js`: se un driver si blocca, l'app resta aperta e riapre le schede. Questi tre file stanno in `presa-diretta/desktop/` e `prepara.py` non li tocca. Per provarlo senza scheda: `MOTORE_FINTO=16 npm start` simula una scheda con 16 ingressi.

**Nuova versione con gli installer:** aumenta `version` in `presa-diretta/desktop/package.json` fai push e poi un tag uguale, per esempio `git tag v2.1.0 && git push origin v2.1.0`: GitHub crea la *Release* con i file .dmg (Mac Apple Silicon e Intel), .exe e .AppImage.

**Su GitHub (consigliato, crea tutte e tre le piattaforme):** nel repository vai su *Actions → App desktop → Run workflow*. Alla fine scarichi da quella pagina i file `.dmg` (Mac, Intel e Apple Silicon), `.exe` (Windows: installer e versione portable) e `.AppImage` (Linux). Se fai push di un tag `v1.0.0` crea anche una *Release* con i file allegati.

**Sul tuo computer:** serve [Node.js](https://nodejs.org) (versione LTS). Poi, nella cartella `desktop` di un'app:

```bash
npm install
npm start          # prova l'app
npm run dist       # crea l'installabile per il sistema su cui sei, in dist/
```

Per aggiornare il numero di versione cambia `"version"` in `desktop/package.json` (`prepara.py` lo conserva).

### Avvisi alla prima apertura

Le app non sono firmate digitalmente (la firma costa: Apple Developer 99 $/anno, certificato per Windows a parte), quindi:

- **macOS**: clic destro sull'app → *Apri* → *Apri*. Se dice che è "danneggiata", nel Terminale: `xattr -cr "/Applications/Presa diretta.app"`.
- **Windows**: SmartScreen → *Ulteriori informazioni* → *Esegui comunque*.
- **Linux**: rendi eseguibile l'AppImage (`chmod +x`) e aprila.

## Botte! (BetaTest)

`botte-beta/web/` è la versione di prova di Botte in Prima Pagina, pubblicata in `.../botte-beta/`. Non passa da `prepara.py`: i file si modificano direttamente. `window.BPP_CANALE = 'beta'` in `index.html` tiene separati i lottatori salvati e le stanze online dalla versione normale.

## Botte! HD

`botte-hd/web/` è la versione con la grafica rifatta, pubblicata in `.../botte-hd/`. Come la beta non passa da `prepara.py`. Usa `window.BPP_CANALE = 'hd'`: alla prima apertura copia i lottatori salvati nella beta e nel gioco normale.

## Back Life

`back-life/` è il creatore di avatar 3D da foto, pubblicato in `.../back-life/`. Non passa da `prepara.py`. La foto resta nel browser. `materiali/` contiene gli script che preparano `umano.bin`, e non viene pubblicata. Le licenze dei modelli sono in `licenze/`.

## SimDash (programma per Windows)

`simdash/` contiene **SimDash**, il cruscotto e pulsantiera per simulatori di guida:

```
simdash/
├── SimDash/      ← il programma (Python per Windows + pagina web per tablet e telefono)
└── pagina/       ← pagina di presentazione su https://fedesarc.github.io/le-mie-app/simdash/
```

Non è una PWA da installare dal sito: gira sul PC dove c'è il gioco e i dispositivi si collegano al PC via WiFi. Il workflow `web.yml` crea a ogni push `SimDash.zip` dalla cartella `simdash/SimDash` e lo mette sulla pagina da scaricare. Le istruzioni d'uso sono in `simdash/SimDash/LEGGIMI.txt`.

## Cosa cambia rispetto all'anteprima in Claude

Le funzioni che usano l'IA di Claude (generare un lottatore con l'IA, far suonare all'IA uno strumento) e le stanze di Claude esistono solo dentro Claude: nelle versioni installate le app usano già da sole il loro ripiego, come nella versione in file. Il gioco online passa dal collegamento diretto PeerJS.

## Travel Safely

Nella pagina iniziale c'è solo la scheda: l'app sta in un repository a parte, [fedesarc/travel-safely](https://github.com/fedesarc/travel-safely), pubblicata su https://fedesarc.github.io/travel-safely/.

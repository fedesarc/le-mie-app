# Lottatori 3D fotorealistici (45), non ancora nel gioco
I modelli finiti (GLB, 80.000 facce, colore 4096, circa 6 MB l'uno) stanno sul PC in `Botte! COMFY\lottatori-3d\<id>.glb`; `lottatori-3d.jpg` e' il foglio con tutti.
1. `flusso-1-foto.json`: foto a figura intera, braccia aperte (Z-Image, 1280x1536). Testi e semi in `descrizioni.json`.
2. `flusso-2-modello.json`: Pixal3D con fase di ingrandimento a 1024, 80.000 facce, texture 4096. Se il retro viene male si cambia seme (`scelta.json`).
3. `fase1.sh id...`: `dipingi.py` proietta la foto davanti, accorda i colori del resto, disegna 7 viste; `mosaico.py` le unisce.
4. `flusso-3-viste.json`: Comfy rifinisce le 7 viste (retro, fianchi, testa da vicino).
5. `fase2.sh id...`: riporta le viste sul modello, scrive `fin/<id>.glb` e il foglio di controllo.
Per metterli nel gioco servono: scheletro e pesi (come `../pubblico/persone4.py`), versione leggera con margini piu' larghi tra i pezzi di texture, oggetti in mano separati (le ali di Fulvia e Lola non sono nel modello).

## Lottatori animabili (29 dicembre, notte): provati in una copia, non nel gioco
`tutto.sh id...` fa, dopo `giunti.py` e `mani.py` (riconoscono giunture, viso e dita): `ossa.py` (scheletro e pesi, eccezioni in `aggiusta.json`), `dita.py`, `leggero.py` (28.000 facce, texture 2048, circa 1,4 MB a lottatore).
In `prova-nel-gioco/`: `nuovi3d.js` (da caricare dopo `avvio.js`; i file stanno in `lott/`) e le modifiche a `tre-corpo.js` e `urti.js`. `pose.js`, `visi.js`, `film.js` fanno i fogli e il video di prova.

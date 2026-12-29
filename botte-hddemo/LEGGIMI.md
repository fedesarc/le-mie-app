# Prova dei lottatori 3D (29 dicembre 2026)
Copia separata di Botte! HD 1.1.87 con Bruno, Nives e Olaf in tre versioni: 1 attuale, 2 nuovo, 3 nuovo misto (toglie solo una parte della luce stampata). Botte! HD non cambia.
- Pagina: https://fedesarc.github.io/le-mie-app/botte-hddemo/ . Codice proprio in `js/`; immagini, suoni e voci si leggono da `../botte-hd/`. Nessun service worker, dati salvati a parte (`BPP_CANALE = 'prova3d'`).
- `js/prova3.js`: `LN3` (i lottatori nuovi) e `Prova3` (tasti, pannello, materiale della versione 3). `lott/<id>_c2, _m2, _k2.webp`: colore ripulito, occlusione/ruvidezza/metallo, maschera pelle/capelli/stoffa.
- `materiali/`: `uno.py` legge il lottatore del gioco, `pulisci.py` toglie la luce stampata e divide i materiali. Le regole in `classi()` sono scritte per ogni lottatore.
- Per togliere la prova: cancellare questa cartella e la riga `botte-hddemo` in `.github/workflows/web.yml`.

## Seconda versione (29 dicembre, mattina)
- `materiali/rifai.py` rifa' il corpo dal modello pieno (80.000 facce, colore 4096, testa piu' fitta), senza buchi; separa cappotto e mantello dal corpo, rifa' le gambe nascoste di Nives. Prima servono `uno.py`, `pulisci.py`, `classek.py`; `pieno.py` contiene la lettura.
- `js/fisica3.js`: `Caduta` (corpo a giunture per lancio, terra, KO e rialzo), `Stoffa3` (rete di nodi, ossa in piu'), `Ritardo` (capelli e pantaloni). Le stoffe di ognuno stanno in `STOFFE`.
- In `tre-gara.js`: `st:f.st` passato a `posa`, meno schiacciamento per i corpi nuovi. In `prova3.js`: `guardia` smorza le pose da cartone, viso con poca deformazione.
- `materiali/cad.js`: fogli di prova di cadute, mosse, camminata e primi piani, senza arena.

## Demo di allenamento (29 dicembre, pomeriggio)
- Solo tre lottatori, allenamento senza tempo, tasti 4 (butta giu'), 5 (super), 6 (rallentatore). Il livello di grafica non scende mai sotto il 3D; un errore di disegno si mostra in alto invece di spegnere il 3D. Causa del passaggio al 2D non riprodotta.

## Bruno su corpo umano (29 dicembre, sera)
- Base MakeHuman/MPFB (CC0) adattata al viso e al corpo di Bruno: `materiali/umano/` nell'ordine `scrivi.py` (usa `corpo.py`, `fondi.py`), `moc.py`, `esporta.py`. Movimenti: Carnegie Mellon (soggetti 13 e 14, pugilato) in `lott/mosse.json`.
- `js/umano3.js`: pelle con 12 forme del viso, occhi, denti, baffi e capelli a ciocche, guardia, passi e pugni registrati. I vestiti vengono dal modello di prima. Calci, salti e speciali usano ancora le pose vecchie.
- Per un altro lottatore: aggiungerlo a `Umano.ID` e adattare in `fondi.py`/`scrivi.py` materiali, peli e vestiti (oggi scritti per Bruno).

## Bruno, terza versione (29 dicembre 2026)
- Viso: volto da scansioni **ICT-FaceKit Light** (USC ICT, licenza MIT, testo in `materiali/umano/LICENZA-ICT-FaceKit.txt`), adattato ai 468 punti del viso di Bruno. 25 muscoli del viso.
- Corpo e mani: base MakeHuman/MPFB2 (CC0) con muscoli e misure corretti, intera anche sotto i vestiti.
- Canotta, guanti, fascia e cinta: tagliati sul corpo e orlati (`pezzi.py`, `umano.py`, `peli.py`, `fine.py`).
- Movimenti: `js/moto3.js` (piedi piantati, passi, guardia, colpi, salto, vittoria). Non usa piu' le registrazioni CMU.
- Per rigenerare: `python3 umano.py` con il modello di partenza di Bruno (`git show 03e9aed:botte-hddemo/lott/bruno.bin`).

## Bruno, quarta versione (29 dicembre 2026, sera)
- Corpo: **MHR, Momentum Human Rig** (Meta, licenza Apache 2.0, testo in `materiali/umano/LICENZA-MHR-Apache2.txt`), ricavato da scansioni. `fisico.py` cerca il fisico da militare partendo da misure in centimetri (petto, vita, bicipite, collo...). Sostituisce MakeHuman. Il corpo e' completo anche sotto i vestiti.
- `testa.py`: tratti piu' virili. `peli.py`: capelli pettinati all'indietro, a ciocche, nati dalla cute.
- Per rigenerare: `pip install mhr`, `mhr-download-assets --lod 1`, poi `python3 fisico.py` e `python3 umano.py`.

## Botte! HDdemo (30 dicembre 2026)
- Tutti e 45 i lottatori. Bruno e' rifatto da zero (`umano.py`); gli altri 44 partono dal loro modello generato e passano da `altri.py`: il volto ICT si adatta ai 468 punti, occhi e bocca si aprono davvero, dentro ci sono bulbi, denti e lingua, e i 25 muscoli muovono la pelle. Robot, animali e creature restano senza viso mobile.
- Tutti usano `js/moto3.js`. I file si caricano quando servono; in memoria ne restano otto (`Prova3.prendi`, `libera`).
- `img3/`: ritratti e figure dei nuovi lottatori.
- `botte-prova3d/` ora rimanda qui.

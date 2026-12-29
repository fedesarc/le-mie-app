# Prova dei lottatori 3D (29 dicembre 2026)
Copia separata di Botte! HD 1.1.87 con Bruno, Nives e Olaf in tre versioni: 1 attuale, 2 nuovo, 3 nuovo corretto. Botte! HD non cambia.
- Pagina: https://fedesarc.github.io/le-mie-app/botte-prova3d/ . Codice proprio in `js/`; immagini, suoni e voci si leggono da `../botte-hd/`. Nessun service worker, dati salvati a parte (`BPP_CANALE = 'prova3d'`).
- `js/prova3.js`: `LN3` (i lottatori nuovi) e `Prova3` (tasti, pannello, materiale della versione 3). `lott/<id>_c2, _m2, _k2.webp`: colore ripulito, occlusione/ruvidezza/metallo, maschera pelle/capelli/stoffa.
- `materiali/`: `uno.py` legge il lottatore del gioco, `pulisci.py` toglie la luce stampata e divide i materiali. Le regole in `classi()` sono scritte per ogni lottatore.
- Per togliere la prova: cancellare questa cartella e la riga `botte-prova3d` in `.github/workflows/web.yml`.

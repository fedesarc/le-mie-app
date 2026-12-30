# Botte! HD: sorgenti pesanti (30 dicembre 2026)
Ramo a parte, solo archivio: non contiene il gioco e non va unito a `main`. Istruzioni complete nel progetto, `claude/consegna-chat-principale.md`, e in `botte-hd/materiali/LEGGIMI.md` su `main`.
- `oggetti-3d/`: 66 modelli delle arene con la fotografia proiettata sopra (fatti con `proietta.py`). Il nome e' quello usato nel gioco. `conv.sh` li cerca in `output/botte3d` col suffisso `_00009_`: tenere i nomi cosi'.
- `persone/`: 54 persone del pubblico, stesso trattamento. Le usa `materiali/pubblico/fai.sh`.
- `suoni/campioni/`: i 72 campioni fatti ascoltare all'utente (attuale, A, B); `suoni/diversi/`: suoni di partenza che sul PC hanno lo stesso nome ma un contenuto diverso.
- `riprese-cmu/riprese.tar.xz`: le 110 riprese Carnegie Mellon usate da `moti4.py` (origine: github.com/una-dinosauria/cmu-mocap); si apre in `/home/claude/mocap`.
Gli altri modelli di partenza (prima della proiezione) sono sul PC dell'utente, in `ComfyUI-Shared/output/botte3d`.

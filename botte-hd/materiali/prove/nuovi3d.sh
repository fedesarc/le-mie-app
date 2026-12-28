#!/bin/bash
# nuovi3d.sh nome[:lato[:triangoli]] ... : converte i modelli arrivati da Comfy, li mette nei pacchi e li fotografa da quattro lati
cd /home/claude/le-mie-app/botte-hd; N=""
for a in "$@"; do IFS=: read n l t <<< "$a"; bash materiali/prove/conv.sh $n ${l:-1024} ${t:-12000} 3000 2>&1 | grep -v "^$n \$" | tail -1 | cut -c1-160; N="$N $n"; done
python3 -W ignore /home/claude/t/pacchi3d.py | tr '\n' ' '; python3 -W ignore /home/claude/t/sw.py >/dev/null; cd /home/claude/t; T=250 ./q.sh node gira.js ar/gira.jpg $N | grep -v "KHR\|roxy\|google" | head -5

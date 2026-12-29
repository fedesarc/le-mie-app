#!/bin/bash
# fase1.sh id... : testa + colori + viste, in un solo mosaico per lottatore (outputs/v/lott_<id>.png)
cd /home/claude/lott; for i in "$@"; do python3 dipingi.py t $i && python3 -W ignore dipingi.py a $i; done; python3 mosaico.py fai "$@"

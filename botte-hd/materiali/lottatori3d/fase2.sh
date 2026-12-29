#!/bin/bash
# fase2.sh id... : divide il mosaico rifinito, cottura finale e foglio di controllo ctrl.jpg
cd /home/claude/lott; python3 mosaico.py apri "$@"; F=; for i in "$@"; do python3 -W ignore dipingi.py b $i; F="$F /home/claude/lott/fin/$i.glb"; done; node /home/claude/glbv/testa.js ctrl.jpg 320 $F | head -3

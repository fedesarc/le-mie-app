#!/bin/bash
# prendi.sh id... : viste rifinite da Comfy -> rif/
cd /home/claude/lott; for i in "$@"; do for v in testa dietro sx dx tsx tdx tdietro; do f=$(ls -t /mnt/user-data/uploads/output/botte/lr${i}_${v}_*.png 2>/dev/null | head -1); [ -n "$f" ] && cp $f rif/${i}_$v.png; done; done

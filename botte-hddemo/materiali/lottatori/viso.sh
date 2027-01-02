#!/bin/bash
# viso.sh id... : rifa' solo il viso mobile (bocca, muscoli) senza toccare il corpo
cd /home/claude/base; mkdir -p /tmp/uu; SOLO_VISO=/tmp/uu/ python3 altri.py "$@" 2>&1 | grep scala\\\|KO
for i in "$@";do [ -f /tmp/uu/${i}_u.gz ] && cp /tmp/uu/${i}_u.gz /home/claude/lott_orig/;done
python3 - "$@" <<'P'
import sys;a=sys.argv[1:];sys.argv=['x']
import vesti
for i in a:vesti.viso_uv(i)
P
mkdir -p /tmp/ug;rm -f /tmp/ug/*;for i in "$@";do cp /home/claude/prova3d/lott/${i}_u.gz /tmp/ug/;done;python3 ../le-mie-app/botte-hddemo/materiali/lottatori/gengive.py /tmp/ug/;cp /tmp/ug/*_u.gz /home/claude/prova3d/lott/

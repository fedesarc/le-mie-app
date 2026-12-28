#!/bin/bash
# pro.sh modello:nome ... : proietta la foto sul modello <modello>1_px e lo mette col nome di gioco
U=/mnt/user-data/uploads/output; cd /home/claude/glbv
for a in "$@"; do IFS=: read m n <<< "$a"; python3 -W ignore proietta.py $U/botte3d/${m}1_px_00001_.glb $U/botte/${m}1_px_rit_00001_.png $U/botte3d/${n}_00009_.glb 2>&1 | tail -1 | cut -c1-150; touch $U/botte3d/${n}_00009_.glb; done

#!/bin/bash
# convp.sh oggetto [lato] [triPieni] [triLeggeri] [rosa|vivo] : oggetto di un personaggio, piccolo e leggero
cd /mnt/user-data/uploads/output/botte3d; f=$(ls -t p_$1_0000*_.glb | head -1); mkdir -p /home/claude/t/glb; cp -f $f /home/claude/t/glb/p_$1.glb; cd /home/claude/t/glb; python3 -W ignore /home/claude/le-mie-app/botte-hd/materiali/oggetti3d/conv.py p_$1 ${2:-384} 1.1 $5 && cd /home/claude/c3 && node lod.mjs p_$1 ${3:-1600} ${4:-800} && python3 /home/claude/le-mie-app/botte-hd/materiali/oggetti3d/unisci.py

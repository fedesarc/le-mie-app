#!/bin/bash
# conv.sh nome lato triPieni triLeggeri [luce]
cd /mnt/user-data/uploads/output/botte3d; f=$(ls -t $1_0000*_.glb | head -1); mkdir -p /home/claude/t/glb; cp -f $f /home/claude/t/glb/$1.glb; cd /home/claude/t/glb; python3 -W ignore /home/claude/le-mie-app/botte-hd/materiali/oggetti3d/conv.py $1 $2 $5 $6 && cd /home/claude/c3 && node lod.mjs $1 $3 $4 && python3 /home/claude/le-mie-app/botte-hd/materiali/oggetti3d/unisci.py

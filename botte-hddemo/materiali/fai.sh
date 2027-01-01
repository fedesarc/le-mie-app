#!/bin/bash
# fai.sh nome[:lato[:tri]] ... : foto proiettata, raddrizzato, alleggerito -> botte-hddemo/ogg/<nome>.pz.bin
U=/mnt/user-data/uploads/output
for a in "$@"; do IFS=: read n l t <<< "$a"; cd /home/claude/glbv; python3 -W ignore proietta.py $U/botte3d/${n}1_px_00001_.glb $U/botte/${n}1_px_rit_00001_.png /home/claude/od/$n.glb 2>&1 | tail -1 | cut -c1-120; cd /home/claude/od; (grep -q "$n.:" dritto.py && python3 -W ignore dritto.py $n); python3 -W ignore m/oggetti3d/conv.py $n ${l:-1024} && (cd /home/claude/c3 && node lod_d.mjs $n ${t:-14000} 3000 | tail -1); done
python3 m/oggetti3d/unisci.py; mkdir -p /home/claude/le-mie-app/botte-hddemo/ogg; mv web/img/ogg/*.pz.bin /home/claude/le-mie-app/botte-hddemo/ogg/; python3 - <<'P'
import struct,glob,os
o=[]
for f in sorted(glob.glob('/home/claude/le-mie-app/botte-hddemo/ogg/*.pz.bin')):
    b=open(f,'rb').read(80);lo=struct.unpack('<3f',b[28:40]);hi=struct.unpack('<3f',b[40:52]);h=hi[1]-lo[1];o.append(f"{os.path.basename(f)[:-7]}:[{(hi[0]-lo[0])/h:.3f},{(hi[2]-lo[2])/h:.3f}]")
print(','.join(o))
P

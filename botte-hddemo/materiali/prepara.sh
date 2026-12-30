#!/bin/bash
# Ricrea la cartella di lavoro dei lottatori 3D da zero.
# Uso (dalla radice del repository): bash botte-hddemo/materiali/prepara.sh [cartella]   (di norma /home/claude)
set -e
D=${1:-/home/claude}; R=$(cd "$(dirname "$0")/../.." && pwd); M=$R/botte-hddemo/materiali
mkdir -p $D/{base/orig,base/mp,lav,prova3d,t,sito,tutti}
pip install --break-system-packages -q numpy scipy pillow opencv-python-headless trimesh rtree matplotlib ai-edge-litert
cp $M/umano/*.py $D/base/; cp $M/umano/dati/*.npz $D/base/; cp $M/umano/dati/bruno-origine.bin $D/base/orig/bruno.bin; cp $M/umano/dati/r1.tflite $D/base/mp/
tar xzf $M/umano/dati/makehuman.tgz -C $D/base
gcc -O3 -shared -fPIC -o $D/lav/ras.so $M/umano/ras.c -lm
# copia del gioco: Botte! HD con sopra i file della demo
cp -r $R/botte-hd/web/. $D/prova3d/; cp -r $R/botte-hddemo/{js,lott,img3} $D/prova3d/; cp $M/prove/index-prova.html $D/prova3d/index.html
cp $M/umano/dati/vecchio_*.bin $D/prova3d/lott/
cp $M/prove/* $D/t/; ln -sfn $R/botte-hddemo $D/sito/botte-hddemo; ln -sfn $R/botte-hd/web $D/sito/botte-hd
[ "$D" = /home/claude ] || sed -i "s#/home/claude#$D#g" $D/base/*.py $D/t/*.js $D/t/*.sh
echo "Pronto in $D. Bruno: cd $D/base && python3 umano.py . Prove: bash $D/t/gf.sh foglio.jpg '[...]' 500 500"

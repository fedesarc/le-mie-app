#!/bin/bash
# prepara.sh [pesanti] : ricrea in /home/claude le cartelle di lavoro che gli strumenti si aspettano, partendo solo da GitHub.
# L'archivio deve stare in /home/claude/le-mie-app. Con "pesanti" scarica anche il ramo botte-hd-sorgenti (circa 1,1 GB: modelli, persone, riprese).
# Servono gia': node con playwright globale, google-chrome, python3, gcc, ffmpeg.
set -e; H=/home/claude; M=$H/le-mie-app/botte-hd/materiali; U=/mnt/user-data/uploads/output
[ -d $M ] || { echo "manca $M: clonare prima fedesarc/le-mie-app in $H"; exit 1; }
[ -e $H/.npm-global/lib/node_modules/playwright ] || { mkdir -p $H/.npm-global/lib; ln -sfn "$(npm root -g)" $H/.npm-global/lib/node_modules; }
pip install --break-system-packages -q trimesh pillow scipy scikit-image opencv-python-headless numpy xatlas embreex ai-edge-litert 2>&1 | grep -v WARN || true
# prove e oggetti
mkdir -p $H/t/{ar,glb,pz,scarti,qpronti} $U/{botte,botte3d,ambienti}; cp -r $M/prove/* $H/t/; cp $M/oggetti3d/qpronti/* $H/t/qpronti/; python3 $M/prove/apri-pacchi.py $H/t/pz/
mkdir -p $H/c3; cp $M/oggetti3d/{conv,rocce,testa}.py $M/oggetti3d/lod.mjs $H/c3/; (cd $H/c3; [ -d node_modules/meshoptimizer ] || { npm init -y >/dev/null; npm i --silent meshoptimizer@1.3.0; })
# visore dei modelli
mkdir -p $H/glbv; cp $M/prove/visore/* $H/glbv/; (cd $H/glbv; [ -d node_modules/three ] || npm i --silent; npx esbuild t.js --bundle --outfile=tb.js --log-level=error; npx esbuild v.js --bundle --outfile=vb.js --log-level=error)
# pubblico, suoni, lottatori
mkdir -p $H/folla4 $H/folla $H/amb/{flac,attuali,base,nuovi,mp3,pagina}; cp $M/pubblico/{aggiusta.json,tutti.sh,fai.sh,fogli.py} $H/folla4/; cp $M/ambienti/campioni/* $H/amb/; mv $H/amb/pagina.html $H/amb/pagina/index.html
mkdir -p $H/lott/{fin,rif,tmp,viste,ossa,gioco}; cp -r $M/lottatori3d/* $H/lott/; gcc -O3 -march=native -ffast-math -shared -fPIC $H/lott/ras.c -o $H/lott/ras.so -lm
mkdir -p $H/ling; cp $M/lingue/* $H/ling/
# reti che riconoscono giunture, viso e mani (MediaPipe, Apache 2.0): servono solo a giunti.py e mani.py
[ -d $H/lott/mpw/mediapipe ] || (mkdir -p $H/lott/mpw && cd $H/lott/mpw && pip download -q --python-version 3.12 --only-binary=:all: --no-deps mediapipe==0.10.21 -d . && unzip -qo *.whl 'mediapipe/modules/*' && rm -f *.whl) || echo "MediaPipe non scaricato (serve solo per i lottatori)"
if [ "$1" = pesanti ]; then
  T=$H/sorgenti; [ -d $T ] || git clone -q --depth 1 --single-branch -b botte-hd-sorgenti "$(git -C $H/le-mie-app remote get-url origin)" $T
  cp $T/oggetti-3d/* $T/persone/* $U/botte3d/; mkdir -p $H/mocap; tar xJf $T/riprese-cmu/riprese.tar.xz -C $H/mocap
fi
echo "pronto. Prova: cd $H/t && python3 -W ignore sw.py && G=5 ./foto4.sh western"

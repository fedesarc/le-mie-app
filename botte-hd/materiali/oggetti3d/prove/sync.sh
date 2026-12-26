set -e
P=/home/claude/p; G=/home/claude/g; R=/home/claude/le-mie-app; W=$R/botte-hd/web
rm -f $G/img/folla.* $G/img/gente.webp $G/js/tre-luoghi2.js; cp -r $P/. $G/
cd $R; rm -f $W/img/folla.* $W/js/tre-luoghi2.js
mkdir -p $W/ambienti $W/img/gente; cp $W/js/chars.js /tmp/chars_w.js; cp $P/js/*.js $W/js/; cp /tmp/chars_w.js $W/js/chars.js; cp -r $P/img/. $W/img/; cp -r $P/versi $P/parole $P/lingue $P/ambienti $W/; cp $P/suoni.mp3 $W/; cp -r $P/vendor/. $W/vendor/
cd /home/claude/t; python3 -W ignore rep.py; grep -c . $W/sw.js
M=$R/botte-hd/materiali; cd /home/claude/mat; cp monta.py vecchi.py ascolta.py anziana.json anziana_en.json cronista_it.json LEGGIMI.md $M/; mkdir -p $M/originali/cronista; cp originali/cronista/*.mp3 $M/originali/cronista/; cp originali/battute_italiano/teresa_anziana.mp3 $M/originali/cronista/; cp originali/battute_inglese/teresa_anziana.mp3 $M/originali/cronista/teresa_anziana_inglese.mp3; cp /home/claude/ling/extra.json $M/lingue/ 2>/dev/null || true

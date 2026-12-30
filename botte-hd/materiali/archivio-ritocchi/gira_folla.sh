cd /home/claude/t; rm -f /home/claude/folla/s/*
export OUT=/home/claude/folla/s
(for s in citta gala ufficio; do node ../le-mie-app/botte-hd/materiali/pubblico/folla3.js $s; done; echo FINE1) > /home/claude/folla/l1.txt 2>&1 &
(for s in stadio mare neve operai spazio pirati western disco dj cuochi; do node ../le-mie-app/botte-hd/materiali/pubblico/folla3.js $s; done; echo FINE2) > /home/claude/folla/l2.txt 2>&1 &
wait

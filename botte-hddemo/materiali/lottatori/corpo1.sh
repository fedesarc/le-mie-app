#!/bin/bash
# corpo1.sh id... : catena intera di un lottatore (vestiti, viso, collo, gonna)
cd /home/claude/base;python3 vesti.py "$@" 2>&1 | grep -v INFO;mkdir -p /tmp/ug;rm -f /tmp/ug/*;for i in "$@";do cp /home/claude/prova3d/lott/${i}_u.gz /tmp/ug/;done;python3 gengive.py /tmp/ug/;cp /tmp/ug/*_u.gz /home/claude/prova3d/lott/;python3 ../le-mie-app/botte-hddemo/materiali/lottatori/colli.py "$@"
for i in "$@";do case " fulvia ada lola teresa gelida bacchetta wanda galassia ciro cerotti " in *" $i "*) python3 gonne.py $i;;esac;case " bislacco colombella mascella brace " in *" $i "*) python3 mantelli.py $i;;esac;done

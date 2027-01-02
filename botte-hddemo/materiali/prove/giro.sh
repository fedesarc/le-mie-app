#!/bin/bash
# giro.sh cartella : esame di tutti in due file paralleli
export ROOT=/home/claude/prova3d GRADO=5; cd /home/claude/t; D=$1; mkdir -p $D; shift
L=(${@:-ada bacchetta bislacco brace bruno cavillo cerotti ciro colombella costola direttore ercole fulvia furio galassia gelida gino greta katia kevin lavastov lola mannaggia mascella mattonella max nevio nina nives olaf otto pino piumino pixel poltroni remo ringo rombo tentacoli teresa tex tonino wanda zoe zorp})
uno(){ for((i=$1;i<${#L[@]};i+=2));do timeout 300 node esame.js ${L[i]} $D/${L[i]}.jpg 2>&1 | grep -v KHR > $D/${L[i]}.txt;done; }
uno 0 & uno 1 & wait; touch $D/fine

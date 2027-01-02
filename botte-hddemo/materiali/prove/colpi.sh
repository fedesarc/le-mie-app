#!/bin/bash
# colpi.sh cartella ids... : foglio dei colpi in piedi (impatto)
export ROOT=/home/claude/prova3d GRADO=5; cd /home/claude/t; D=$1; mkdir -p $D; shift; L=($@)
uno(){ for((i=$1;i<${#L[@]};i+=2));do timeout 300 node colpi.js ${L[i]} $D/${L[i]}.jpg '[172,176,205,209,249,287,292]' 2>&1 | grep -v KHR > $D/${L[i]}.txt;done; }
uno 0 & uno 1 & wait

#!/bin/bash
# tutto.sh id... : ossa, dita, versione leggera
cd /home/claude/lott; python3 -W ignore ossa.py "$@" 2>&1 | grep -v INFO; python3 -W ignore dita.py "$@" >/dev/null; python3 -W ignore leggero.py "$@" 2>&1 | grep -v INFO

P=${1}; cd /home/claude/t; ROOT=/home/claude/prova3d GRADO=5 timeout 400 node fg.js "$@" 2>&1 | head -8

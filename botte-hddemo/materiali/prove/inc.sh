cd /home/claude/t; ROOT=/home/claude/prova3d GRADO=${G:-5} timeout ${T:-280} node inc.js "$@" 2>&1 | head -25

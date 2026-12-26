cd /home/claude/t; R=/home/claude/le-mie-app/botte-hd/web
for x in beta intera quattro flusso fermi op joy suono passa; do echo "=== $x"; ROOT=$R T=560 ./q.sh node $x.js 2>&1 | grep -v "proxy\|google\|KHR\|^If a\|^Allowed\|^Use the\|Canvas2D" | tail -22 | cut -c1-230; done > /tmp/prove.txt 2>&1; echo FINE >> /tmp/prove.txt

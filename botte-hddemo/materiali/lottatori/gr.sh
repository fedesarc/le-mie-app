# gr.sh out.jpg posa gira alt y id,id,... (a gruppi di 5)
export ROOT=/home/claude/prova3d GRADO=5;o=$1;shift;IFS=, read -ra I <<< "$5";rm -f /tmp/_g*.jpg;n=0
for((i=0;i<${#I[@]};i+=5));do L=$(IFS=,;echo "${I[*]:i:5}");timeout 200 node /home/claude/t/gr44.js /tmp/_g$(printf %02d $n).jpg $1 $2 $3 $4 $L 2>&1 | grep -v "KHR\|fatto" | head -3 | cut -c1-200;n=$((n+1));done
python3 - $o <<'P'
import glob,sys;from PIL import Image
T=[]
for f in sorted(glob.glob('/tmp/_g*.jpg')):
    i=Image.open(f);T+=[i.crop((x,0,x+320,400)) for x in range(0,i.width,320)]
nc=8;m=Image.new('RGB',(nc*320,400*-(-len(T)//nc)))
for k,t in enumerate(T):m.paste(t,(k%nc*320,k//nc*400))
m.save(sys.argv[1],quality=88)
P

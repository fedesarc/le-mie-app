exec(open('/home/claude/c3/due1.py').read().split("ed('rilievo.js'")[0])
ed('rilievo.js',[
("function materia(col){return MATF??(col===PELLE&&PELLE?PELLEM:","// La pelle resta pelle anche negli arti dietro, che sono un po' più scuri\nlet _pk='',_pa='',_pb='';function ePelle(col){if(!PELLE)return false;if(_pk!==PELLE){_pk=PELLE;_pa=shade(PELLE,-.2);_pb=shade(PELLE,-.22)}return col===PELLE||col===_pa||col===_pb}\nfunction materia(col){return MATF??(ePelle(col)?PELLEM:"),
("(sub>.5&&sub<2.5?.46:.26)","(sub>.5&&sub<2.5?.42:.13)"),
])
ed('figura.js',[
("MATF=MATF??(col===PELLE&&!o.fold?PELLEM:MAT.stoffa);const lo=","MATF=MATF??(ePelle(col)&&!o.fold?PELLEM:MAT.stoffa);const lo="),
("if(col!==PELLE)MATF=MAT.cuoio;g.save();g.translate(x,y);g.rotate(a);","if(!ePelle(col))MATF=MAT.cuoio;g.save();g.translate(x,y);g.rotate(a);"),
("return{x:p[0]+ux*k,y:p[1]+uy*k,ux,uy,g:b}})","const vx=(b[0]-a[0])/d,vy=(b[1]-a[1])/d;return{x:p[0]+ux*k,y:p[1]+uy*k,ux,uy,g:b,vx,vy,gin:l>d*.9&&b[1]>l*.2}})"),
("return{R,R2,Q,Q2,gy:","return{K:B.gin?[Math.max(B.g[0]+(B.vy+B.uy)*.5*w,H+2),B.g[1]-(B.vx+B.ux)*.5*w]:null,J:A.gin?[Math.min(A.g[0]-(A.vy+A.uy)*.5*w,-H-2),A.g[1]+(A.vx+A.ux)*.5*w]:null,R,R2,Q,Q2,gy:"),
("path(g,[[x0,y0],[x1,y0],[o.gx,o.gy,...o.R],","path(g,[[x0,y0],[x1,y0],...(o.K?[[lerp(x1,o.K[0],.72),lerp(y0,o.K[1],.42),...o.K],[lerp(o.K[0],o.R[0],.3)+2,lerp(o.K[1],o.R[1],.5),...o.R]]:[[o.gx,o.gy,...o.R]]),"),
("...(o.pa?[]:[o.Q]),[o.qx,o.qy,x0,y0]]);","...(o.pa?[]:[o.Q]),...(o.J?[[lerp(o.J[0],o.Q[0],.3)-2,lerp(o.J[1],o.Q[1],.5),...o.J],[lerp(x0,o.J[0],.72),lerp(y0,o.J[1],.42),x0,y0]]:[[o.qx,o.qy,x0,y0]])]);"),
("X.p?.(g,M);A3.t?.(g,M,accK);","X.p?.(g,M);if(A3.t){/* fasce e tracolle finiscono sul bordo del busto */const cl=['bandoliera','fascia','zaino','chitarra'].includes(c.acc?.[0]);if(cl){g.save();torso();CP.clip.call(g)}A3.t(g,M,accK);if(cl)g.restore()}"),
("shoe(g,f[0]+3,f[1]+19,q(O.shoes)","if(T==='pelo'){/* piede nudo con le dita */g.save();g.translate(f[0]+3,f[1]+10);g.rotate(fa(f,k,x));const pc=q(O.shoes);path(g,[[-20,-12],[-24,4,-18,9],[34,9],[42,2,30,-5],[14,-8,10,-16]]);ink(g,pc);for(let i=0;i<4;i++)ell(g,30+i*4.4-(i>1?(i-1)*3:0),4-i*.4,6-i*.5,5.4-i*.5,pc,0,1);g.restore()}else shoe(g,f[0]+3,f[1]+19,q(O.shoes)"),
(" if(c.spec&&!PH(c)||c.out.t==='tv'){vecchia(g,c,ex,time);return}"," if(c.spec&&!PH(c)||c.out.t==='tv'){vecchia(g,c,ex,time);if(c.id==='piumino')mascheraSci(g);return}"),
("if(c.id==='piumino'){/* maschera da sci sulla fronte */path(g,","/*!*/path(g,"),
])
s=open(D+'figura.js',encoding='utf8').read()
a=s.index("/*!*/");b=s.index("MATF=null}PELLE=v;return}",a);corpo=s[a+5:b]
s=s[:a]+s[b+len("MATF=null}"):]
s=s.replace("// Testa: stesso ordine di prima","function mascheraSci(g){"+corpo+"MATF=null}\n// Testa: stesso ordine di prima",1)
s=s.replace("[20-V.ne[1]*1.0","").replace("20-V.ne[1]*1.0","20-V.ne[1]*.72")
open(D+'figura.js','w',encoding='utf8').write(s)

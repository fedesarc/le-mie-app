exec(open('/home/claude/c3/due1.py').read().split("ed('rilievo.js'")[0])
ed('rilievo.js',[
("let PIATTO=0;const TRAMA=new Map(),LUCIDI=new Set();","let PIATTO=0,TRAMA=new Map(),LUCIDI=new Set();const _senza=[TRAMA,LUCIDI],_stoffe=new WeakMap();"),
("function stoffe(c){TRAMA.clear();LUCIDI.clear();const O=c.out,T=O.t,m=","function stoffe(c){if(!c){[TRAMA,LUCIDI]=_senza;return}const O=c.out,s0=_stoffe.get(O);if(s0){[TRAMA,LUCIDI]=s0;return}TRAMA=new Map();LUCIDI=new Set();_stoffe.set(O,[TRAMA,LUCIDI]);const T=O.t,m="),
("a*=.74+st*.34+s2*.24;mb=(vec2(st,s2)-.5)*.9;spc=.10;","a*=.82+st*.24+s2*.16;mb=(vec2(st,s2)-.5)*.7;spc=.08;"),
("busto(q,c);drawHead(q,c,ex)}};","stoffe(c);busto(q,c);stoffe();drawHead(q,c,ex)}};"),
])
ed('figura.js',[
# contorno del viso con i tratti di ognuno
("{const fs0=faceShape;faceShape=function(g,c){if(PH(c)){fs0(g,c);return}const j=c.jaw||1,f=sexOf(c)==='f'?.93:1;path(g,[[-47,-14],[-48,-72,4,-74],[52,-72,51,-16],[52,-4,49,8],[49,24,40*j*f,40],[33*j*f,55,24,62],[17,66,8,62],[-10,56,-30*j*f,38],[-45,18,-47,-14]])}}",
"""// J quanto scende la mandibola. I tratti sono gli stessi del modello 3D (VISI): guance, mandibola, mento, cranio
const trattiDi=c=>typeof visoDi==='function'?visoDi(c):null,mentoDi=V=>62+(V?V.mH*1.6:0);
function contornoViso(g,c,J=0){const V=trattiDi(c),j=(c.jaw||1)*(V?.mL??1)*(sexOf(c)==='f'?.93:1),G=clamp(V?.gu??0,-1,2.2),q=Math.max(0,G),w=clamp(V?.cl??1,.94,1.06),m=V?.ml??1,z=mentoDi(V)+J;
 path(g,[[-47*w,-14],[-48*w,-72,4,-74],[52*w,-72,51*w,-16],[52*w,-4,49*w+G*1.6,8],[49+G*2.5+q*5,24+J*.4,40*j+G*5.5,40+J*.75],[33*j+G*4,56+J,8+16*m,z],[8+9*m,z+4,8,z],[-10-q*3,z-6,-30*j-G*5.5,38+J*.7],[-45-G*2-q*5,18+J*.3,-47*w,-14]])}
{const fs0=faceShape;faceShape=function(g,c){if(PH(c)){fs0(g,c);return}contornoViso(g,c)}}"""),
(" volto(g,c,ex,time,{x0:-47,x1:52,top:-46,ch:62,eyes:[[-3,-7,10.6],[32,-7,9.4]],brows:[[[7,-19],[1,-22.5],[-6,-23.5],[-12,-21.5],[-17,-18]],[[23,-19],[28,-22.5],[34,-23.5],[39,-21.5],[43.5,-18]]],naso:[17,-8,20.5,17],bocca:[17.5,41,fem?12.5:14.5],iris:",
""" const V=c.spec?null:trattiDi(c),z=mentoDi(V),oE=V?clamp(V.oE,.86,1.2):1,sh=V?clamp(V.sH,-1,2)*1.3:0,sA=V?V.sA*2.6:0,G=V?V.gu:0;if(V&&(V.nW!==1||V.sW!==1))c=Object.create(c,{nose:{value:(c.nose||1)*clamp(.55+V.nW*.45,.82,1.26)},brow:{value:(c.brow||1)*clamp(.4+V.sW*.6,.72,1.2)}});
 const B=(l)=>l.map(([x,y],i)=>[x,y-sh-sA*(1-i/2)*-1]);
 volto(g,c,ex,time,{x0:-47,x1:52,top:-46,ch:z,eyes:[[-3,-7,10.6*oE],[32,-7,9.4*oE]],brows:[B([[7,-19],[1,-22.5],[-6,-23.5],[-12,-21.5],[-17,-18]]),B([[23,-19],[28,-22.5],[34,-23.5],[39,-21.5],[43.5,-18]])],naso:[17,-8,20.5+(V?clamp(V.nS,-1.5,2.8)*.9:0),17+(V?clamp(V.nL,-1.2,2.4)*1.5:0)],bocca:[17.5,41+(z-62)*.45,(fem?12.5:14.5)*(V?clamp(V.bW,.8,1.3):1)],iris:"""),
("old:grigi(c)})};\n{const lf=lineFace;","""old:grigi(c)});
 // guance piene, lentiggini, nei
 if(V){const dk=shade(c.skin,-.45);if(G>.5){for(const s of[-1,1])gobba(g,s<0?-24:43,27,12+G*4,13+G*3,.9);sfuma(g,-20,25,15+G*3,11,'#c8503c',.10+.05*G);sfuma(g,41,25,11+G*2,10,'#c8503c',.10+.05*G)}
  if(!g._n){if(V.le>.3){g.fillStyle=dk;g.globalAlpha=.42*Math.min(1,V.le+.2);g.beginPath();for(const[x,y]of[[-16,10],[-9,14],[-3,9],[-21,17],[-12,20],[3,15],[31,14],[37,10],[42,16],[34,20],[27,10]]){g.moveTo(x+1.1,y);g.arc(x,y,1.1,0,TAU)}CP.fill.call(g);g.globalAlpha=1}if(V.ne){g.fillStyle='#3a1e16';g.beginPath();g.arc(17+V.ne[0]*1.5,20-V.ne[1]*1.0,1.9,0,TAU);CP.fill.call(g)}}}};
{const lf=lineFace;"""),
(" faceShape(g,c);if(!g._n){g.strokeStyle=shade(c.skin,-.55)"," if(!ph){const V=trattiDi(c);if(V?.dm>.2){const z=mentoDi(V);ell(g,5,z-6,32+V.gu*5,19+V.dm*5,shade(c.skin,-.06),0,1)}}\n faceShape(g,c);if(!g._n){g.strokeStyle=shade(c.skin,-.55)"),
# mano: dita e pugno un pezzo solo
("const dk=esa(col)?shade(col,-.5):INK,C=(p,q,r1,r2)=>{if(!g._n){g.fillStyle=dk;cap(g,p,q,r1+.8,r2+.8)}g.fillStyle=col;cap(g,p,q,r1,r2)};","const dk=esa(col)?shade(col,-.42):INK,C=(p,q,r1,r2)=>{if(!g._n){g.fillStyle=dk;cap(g,p,q,r1+.6,r2+.6)}g._same=1;g.fillStyle=col;cap(g,p,q,r1,r2);g._same=0;if(g._n)gobba(g,(p[0]+q[0])/2,(p[1]+q[1])/2,Math.hypot(q[0]-p[0],q[1]-p[1])*.5+r1*.9,r1*.9,.55,Math.atan2(q[1]-p[1],q[0]-p[0]))};pezzo();"),
("g.beginPath();g.roundRect(-r*.62,-r*.8,r*1.12,r*1.6,r*.42);ink(g,col);const N","g.beginPath();g.roundRect(-r*.62,-r*.8,r*1.12,r*1.6,r*.42);if(g._n)solido(g,col,1);else ink(g,col);const N"),
("const p0=p;p=reale(p);PELLE=c.skin;","if(c.out.t3==='pelo')c=Object.create(c,{out:{value:{...c.out,t:'pelo',glove:'#7fa8cc',shoes:'#7fa8cc',pants:c.skin,c1:c.skin,c2:c.skin}}});else stoffe(c);const p0=p;p=reale(p);PELLE=c.skin;"),
(",'gi'].includes(T)||!!X.l,",",'gi'].includes(T)||!!X.l&&T!=='armatura',"),
("shorts=O.shorts||T==='boxer',bare=skirt||shorts","shorts=O.shorts||T==='boxer',bare=skirt||shorts||T==='pelo'"),
# orlo che segue le gambe
(" if(T==='coat'){const s=Math.sin(time*.1)*3-SWAY*34;path(g,[[-S,-tl+10],[S,-tl+10],[H*.96+4,-tl*.3,H+4,-6],[H+24+s,84],[2+s,92,-H-24+s,86],[-H-4,-4]]);ink(g,O.c1)}",
""" // Orlo di gonne e cappotti: a distanza l dal fianco segue le due gambe, così nessuna gamba buca la stoffa
 const cL=Math.cos(-L),sL=Math.sin(-L),loc=q=>{const x=q[0]-hip[0],y=q[1]-hip[1];return[x*cL-y*sL,x*sL+y*cL]},orlo=(l,fl,s)=>{const G=[[lF,kF,fF],[lB,kB,fB]].map(q=>{const[a,b,e]=q.map(loc),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,p=l<=d?a:b,t=l<=d?b:e,k=l<=d?l:l-d,m=Math.hypot(t[0]-p[0],t[1]-p[1])||1,ux=(t[0]-p[0])/m,uy=(t[1]-p[1])/m;return{x:p[0]+ux*k,y:p[1]+uy*k,ux,uy,g:b}}).sort((a,b)=>a.x-b.x),w=lw[0]*.86+5,[A,B]=G,pb=B.uy>.55,pa=A.uy>.55;
  const R=[B.x+B.uy*w,B.y-B.ux*w],R2=[B.x-B.uy*w*.7,B.y+B.ux*w*.7],Q=[A.x-A.uy*w,A.y+A.ux*w],Q2=[A.x+A.uy*w*.7,A.y-A.ux*w*.7];if(pb){R[0]=Math.max(R[0],H+fl+s);R[1]=Math.max(R[1],l*.82)}if(pa){Q[0]=Math.min(Q[0],-H-fl+s);Q[1]=Math.max(Q[1],l*.82)}
  const gx=Math.max(B.g[0]*.55+w*.9,H+fl*.45),qx=Math.min(A.g[0]*.55-w*.9,-H-fl*.45);return{R,R2,Q,Q2,gy:pb?l*.42:Math.min(B.g[1]-w*.7,l*.3),gx,qx,qy:pa?l*.42:Math.min(A.g[1]-w*.7,l*.3),pa,pb,my:Math.max(R2[1],Q2[1],pa&&pb?l:0)+7}},
  veste=(o,x0,x1,y0)=>path(g,[[x0,y0],[x1,y0],[o.gx,o.gy,...o.R],...(o.pb?[]:[o.R2]),[(o.R2[0]+o.Q2[0])/2,o.my+(o.pa&&o.pb?0:10),...(o.pa?o.Q:o.Q2)],...(o.pa?[]:[o.Q]),[o.qx,o.qy,x0,y0]]);
 if(T==='coat'){const s=Math.sin(time*.1)*3-SWAY*34,o=orlo(88,20,s);veste(o,-H-4,H+4,-8);ink(g,O.c1);g.save();CP.clip.call(g);const dkc=shade(O.c1,-.6);sfuma(g,(o.R[0]+o.Q[0])/2,o.my*.7,9,o.my*.6,dkc,.55);for(const u of[.18,.8])gobba(g,lerp(o.Q[0],o.R[0],u),46,8,44,.8);g.restore();path(g,[[-S,-tl+10],[S,-tl+10],[H*.96+4,-tl*.3,H+4,-6],[H+5,2],[-H-5,2],[-H-4,-4]]);ink(g,O.c1)}"""),
("path(g,[[-H-1,-4],[H+be*.6+2,-4],[H+fl,l*.5,H+fl+6+s,l],[0,l+12,-H-fl+s,l],[-H-fl*.6,l*.4,-H-1,-4]]);ink(g,sc);g.save();g.clip();","const o=orlo(l,fl+3,s);veste(o,-H-1,H+be*.6+2,-4);ink(g,sc);g.save();CP.clip.call(g);"),
("for(const x of[-.75,-.35,.05,.42,.78])gobba(g,H*x*1.25+s*.5,l*.62,5.5,l*.62,.85,-x*.16);g.restore();","for(const u of[.12,.32,.52,.7,.88]){const x=lerp(o.Q[0],o.R[0],u);gobba(g,lerp(H*(u*2-1),x,.62),lerp(0,lerp(o.Q[1],o.R[1],u),.62),6,l*.6,.85,-(x-H*(u*2-1))/l*.8)}"),
("for(const x of[-22,-9,5,17,28]){g.moveTo(x*.8,8);g.quadraticCurveTo(x*1.1,l*.5,x*1.5+s,l-3)}g.stroke()}}","for(const u of[.2,.36,.52,.68,.84]){const x=H*(u*2-1)*.9,X=lerp(o.Q[0],o.R[0],u),Y=lerp(o.Q[1],o.R[1],u);g.moveTo(x,8);g.quadraticCurveTo(lerp(x,X,.4),lerp(8,Y,.55),X,Y)}g.stroke()}g.restore()}"),
(" g.restore()}\n g.restore();\n};\n// Testa:"," g.restore()}\n g.restore();stoffe();\n};\nT2.pelo={n:1,b:1};\n// Testa:"),
("if(c.spec){const v=c.skin;vecchia(g,c,ex,time);PELLE=v;return}","if(c.spec){const v=c.skin;vecchia(g,c,ex,time);if(c.id==='piumino'){/* maschera da sci sulla fronte */path(g,[[-60,-46],[4,-66,62,-46],[62,-34],[4,-54,-60,-34]]);ink(g,'#1d6fb8');path(g,[[-22,-52],[8,-66,44,-52],[50,-40,42,-32],[10,-42,-18,-32],[-28,-40,-22,-52]]);ink(g,'#e0182d');MATF=MAT.vetro;path(g,[[-15,-50],[9,-60,38,-50],[42,-42,37,-37],[10,-46,-13,-37],[-20,-43,-15,-50]]);ink(g,'#ff9a2e');MATF=null}PELLE=v;return}"),
])
ed('espressioni.js',[
("const j=c.jaw||1,f=sexOf(c)==='f'?.93:1;path(g,[[-47,-14],[-48,-72,4,-74],[52,-72,51,-16],[52,-4,49,8],[49,24+J*.4,39*j*f,40+J*.75],[32*j*f,55+J,24,62+J],[17,66+J,8,62+J],[-10,56+J,-29*j*f,38+J*.7],[-45,18+J*.3,-47,-14]])};","contornoViso(g,c,J)};"),
("...(ex==='n'||ex==='b'?INDOLE[indole(c)]:{})","...(ex==='n'||ex==='b'?!c.spec&&!c.photo&&typeof indoleDi==='function'?indoleDi(c):INDOLE[indole(c)]:{})"),
])

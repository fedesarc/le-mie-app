import re,subprocess
p='/home/claude/le-mie-app/botte-hd/web/js/tre-luoghi5.js';s=open(p).read()
a=s.index(' *castello(A){');b=s.index(' *disco(A){');c=s[a:b].replace('yield;','')
def r(x,y,n=1):
    global c
    assert c.count(x)==n,(c.count(x),x[:70]);c=c.replace(x,y)
r("A.L.cielo=['#6a78b8','#4a2a1a',.72];A.L.neb=['#12101e',1100,4000];","A.L.cielo=['#4a5690','#3a2216',.50];A.L.neb=['#0c0a16',1150,3300];")
r("pi=TX.m('pietra','#8a8690',null,{s:300,r:.85,b:5}),pl=TX.m('lastre','#a49eaa',null,{s:120,r:.7})","ZM=-1010,pi=TX.m('pietra','#4c4854',null,{s:300,r:.88,b:6}),pl=TX.m('lastre','#6e6874',null,{s:120,r:.7}),ba=TX.m('roccia','#4a4550',null,{s:210,r:.42,b:4,env:1.1}),gr=TX.m('lastre','#59535f',null,{s:170,r:.55,b:4})")
r("A.parete(pi,-664,1300);","A.parete(pi,ZM,1500);for(const s of[-1,1])A.m(G3.pia(900,1500),pi,900+s*1500,750,ZM+430,0,-s*Math.PI/2);")
# vetrate più grandi, sul muro lontano
r("const W=150,H=372,","const Z=ZM,W=190,H=470,")
r("[W/2+b,235],[-W/2-b,235,0,H+90+b*2.4]","[W/2+b,300],[-W/2-b,300,0,H+118+b*2.4]")
r("[-W/2,235],[W/2,235,0,H+90],[W/2,0]","[-W/2,300],[W/2,300,0,H+118],[W/2,0]")
r("A.m(G3.sag(o,26,4,16),pl,x,246,-664);A.box(W+80,16,52,pl,x,228,-650,0,0,0,5);","A.m(G3.sag(o,34,5,16),gr,x,300,Z);A.box(W+90,18,60,gr,x,280,Z+14,0,0,0,5);")
r("x,246+H/2,-652);","x,300+H/2,Z+13);")
r("[[-105,3,-430],[105,3,-430],[-190,3,90],[190,3,90]]","[[-115,3,-470],[115,3,-470],[-205,3,70],[205,3,70]]")
r("A.raggio(x+d,560,-640,c,18,70,880,d*.0006,.13,-.66)};vet(150,0);vet(900,1);vet(1650,2);","A.raggio(x+d*1.3,690,Z+24,c,20,80,1180,d*.0006,.12,-.70)};vet(10,0);vet(900,1);vet(1790,2);")
i=c.index("  for(const x of[-140,525,1275,1940]){A.colonna");j=c.index("  const torcia=")
c=c[:i]+"""  // pilastri possenti di basalto: fusto a fascio (otto colonne incassate), base a gradoni, anelli, capitello a foglie. Quelli in seconda fila reggono la crociera
  const pil=(x,z,R,h=1180)=>{const P=A.posto(x,0,z);P.m(G3.cil(R*1.62,R*1.72,34,8),gr,0,17,0,0,Math.PI/8);P.m(G3.cil(R*1.44,R*1.60,26,8),gr,0,47,0,0,Math.PI/8);P.m(G3.giro([[R*1.40,0],[R*1.46,10],[R*1.36,20],[R*1.22,26],[R*1.26,36],[R*1.14,46]],48,3),ba,0,58,0);
   P.m(G3.cil(R*.90,R*.93,h,40),ba,0,h/2,0);for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,q=R*(i%2?.26:.31),X=Math.cos(a)*R*.90,Y=Math.sin(a)*R*.90;P.m(G3.cil(q,q*1.04,h-120,20),ba,X,100+(h-120)/2,Y);P.m(G3.giro([[q*1.3,0],[q*1.42,6],[q*1.2,13],[q*1.28,20],[q,27]],22,3),gr,X,96,Y);P.m(G3.tor(q*1.06,4.5,22,8),or,X,430,Y,Math.PI/2)}
   P.m(G3.giro([[R*1.18,0],[R*1.30,9],[R*1.30,22],[R*1.18,31]],48,3),gr,0,414,0);
   for(const y of[h-190]){P.m(G3.giro([[R*1.1,0],[R*1.2,8],[R*1.12,16],[R*1.18,60],[R*1.62,128],[R*1.7,140]],40,4),ba,0,y,0);for(let i=0;i<16;i++){const a=i*TAU/16;P.m(sasso(R*.17,R*.36,R*.10,{s:i,d:2,f:0}),gr,Math.sin(a)*R*(i%2?1.24:1.40),y+(i%2?46:92),Math.cos(a)*R*(i%2?1.24:1.40),(i%2?.25:.5),a,0)}P.m(G3.cil(R*1.8,R*1.72,34,8),gr,0,y+156,0,0,Math.PI/8)}};
  for(const x of[-190,455,1345,1990])pil(x,-640,x<0||x>1900?84:76);if(QUAL.tre>1)for(const x of[455,1345])pil(x,-930,58);
  for(const[x,w]of[[132,322],[900,445],[1668,322]])for(const z of[-640])for(const[k,t]of[[0,34],[34,20]])A.m(G3.sag((()=>{const f=forma([[-w-k,0],[-w-k,30],[-w*.2,w*.62+k,-w*.82,w*.36+k],[0,w*.78+k],[w*.2,w*.62+k],[w+k,30,w*.82,w*.36+k],[w+k,0],[w+k-t,0],[w+k-t,26,w+k-t,28],[0,w*.78+k-t*1.2,w*.62,w*.44+k-t],[-w-k+t,26,-w*.62,w*.44+k-t],[-w-k+t,0]]);return f})(),k?60:96,3,8),k?gr:ba,x,1010,z-40);
"""+c[j:]
r("for(const x of[-140,525,1275,1940])torcia(x,330,-536);","for(const x of[-190,455,1345,1990])torcia(x,352,x<0||x>1900?-532:-540);")
i=c.index("arm(330,-530,.2,0)");j=c.index("  // stendardi di stoffa")
c=c[:i]+"""arm(286,-560,.2,0);arm(1514,-560,-.2,3);
  // --- la scalinata: otto gradini larghi che si stringono, bordo sporgente, guida rossa coi fermi d'ottone, due muretti a gradoni coi leoni, il trono in cima sotto il baldacchino ---
  {const N=8,AL=21,PR=44,Z0=-420,Y1=N*AL,tp=TX.m('tappeto','#7a1428','#d0a24a',{s:110}),P=A.posto(900,0,0);for(let i=0;i<N;i++){const w=720-i*26,z=Z0-i*PR,d=PR*(N-i)+150;P.box(w,AL-5,d,gr,0,i*AL,z-d/2,0,0,0,2);P.box(w+12,6,PR+14,ba,0,(i+1)*AL-6,z-PR/2+3,0,0,0,2.4);/* guida: alzata e pedata */P.box(236,2.6,PR+7,tp,0,(i+1)*AL-.6,z-PR/2+6,0,0,0,1);P.box(236,AL-1,2.6,tp,0,i*AL+1,z+10.4,0,0,0,.8);P.m(G3.cil(2.6,2.6,262,12),or,0,(i+1)*AL-AL+4,z+13.6,0,0,Math.PI/2);for(const s of[-1,1])P.m(G3.sfe(5,14,10),or,s*133,i*AL+4,z+13.6)}
   P.box(236,2.6,150,tp,0,Y1-.6,Z0-N*PR-66,0,0,0,1);
   for(const s of[-1,1])for(let i=0;i<3;i++){const h=62+i*56,z=Z0-26-i*118,x=s*(412-i*30);P.box(74,h,118,gr,x,0,z-46,0,0,0,3);P.box(90,13,132,ba,x,h,z-46,0,0,0,4)}
   A.ogg('leone',900-412,75,-472,176,.35,{sost:'forziere'});A.ogg('leone',900+412,75,-472,176,-.35,{sost:'forziere'});
   A.ogg('trono',900,Y1,-838,520,0);
   // baldacchino: cielo di velluto con mantovana, due teli raccolti ai lati
   const vl=TX.m('velluto','#6a1024',null,{s:120,b:1,due:1}),yb=Y1+640;P.box(470,20,210,le,0,yb,-880,0,0,0,5);P.box(490,12,226,or,0,yb+20,-880,0,0,0,4);A.tenda(900,yb-92,-778,470,96,'',{mt:vl,passo:30,p:6});for(const s of[-1,1])A.tenda(900+s*196,Y1+20,-930,84,yb-Y1-20,'',{mt:vl,passo:21,p:9});A.m(G3.giro([[0,0],[40,0,1],[46,10],[34,26],[16,34],[20,48],[8,60],[0,78]],24),or,900,yb+32,-800);
   A.scena(900,430,-560,'#ffc27a',1.15,720);A.punto(900,300,-640,'#ff9a4a',.6,620);A.lume(900,Y1+330,-900,'#ffb860',330,.22,0);
   for(const s of[-1,1])A.ogg('candelabro',900+s*225,Y1,-800,215,s*.4,{sost:'faroled'});for(const s of[-1,1])A.lume(900+s*225,Y1+205,-796,'#ffc070',120,.5,0)}
"""+c[j:]
r("[[338,'#9a1030'],[1462,'#1b3a86']]","[[132,'#9a1030'],[1668,'#1b3a86']]")
r("A.stendardo(x,742,-585,178,372,c,{asta:or});","A.stendardo(x,850,-600,214,450,c,{asta:or});")
r("A.fune([x+s*96,750,-585],[x+s*30,860,-640],2.6,or,-4);A.scena(x,560,-250,'#ffb870',.5,460)","A.fune([x+s*116,858,-600],[x+s*36,1010,-660],2.6,or,-4);A.scena(x,620,-260,'#ffb870',.7,520)")
r("A.barile([-230,-140,-185,1950,2040,1995][i],i%3===2?96:0,-430,1)","A.barile([-262,-150,-300,1962,2070,2100][i],0,[-404,-450,-520,-404,-450,-520][i],[1.35,1.2,1.5][i%3],'botte2')")
c2=c.split('\n')
# rimette le pause: a ogni istruzione di primo livello ci pensa fette.cjs
s=s[:a]+c+s[b:];open(p,'w').write(s)

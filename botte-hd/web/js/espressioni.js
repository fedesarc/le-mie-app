// ---------- Espressioni: il volto si muove con dei "muscoli" e passa in modo graduale da un'espressione all'altra ----------
// bI/bO sopracciglia dentro/fuori, bC corrugate, bA un sopracciglio alzato; eU palpebra di sopra (0 chiusa, 1 normale, 1.7 sgranata), eL palpebra di sotto, wk occhiolino;
// gx/gy sguardo, pu pupilla; nS naso arricciato; mO bocca aperta, mW larga, mS angoli su/giù, mU/mL denti sopra/sotto scoperti, mA storta, qu squadrata, cl denti stretti, to lingua;
// sw sudore, te lacrime, re rossore, fe lividi
const M0_={bI:0,bO:0,bC:0,bA:0,eU:1,eL:0,wk:0,gx:.14,gy:0,pu:1,nS:0,mO:0,mW:0,mS:0,mU:0,mL:0,mA:0,qu:0,cl:0,to:0,sw:0,te:0,re:0,fe:0};
const ESPR={
 n:{bI:-.25,bC:.25,eL:.14},
 j:{bI:-.6,bC:.65,eU:.92,eL:.38,mS:-.12,mW:-.06},                                   // concentrato: corsa, salto
 c:{bI:-.85,bC:.9,eU:.72,eL:.55,nS:.35,mS:-.25,mW:.1,cl:1,mO:.08,mU:.5,mL:.4},        // carica il colpo
 a:{bI:-.85,bC:.95,bO:.15,eU:.95,eL:.45,nS:.7,mO:.17,mU:.85,mL:.8,mW:.28,mS:-.12,cl:1,re:.25}, // colpo: denti stretti
 A:{bI:-1,bC:1,bO:.4,eU:1.2,eL:.35,nS:1,mO:.95,mW:.16,mU:.95,mL:.8,qu:.85,to:.5,re:.5,pu:.8},   // colpo forte: urlo
 S:{bI:-.95,bC:.8,bO:.9,eU:1.6,eL:.05,nS:.85,mO:1.2,mW:.12,mU:1,mL:1,qu:1,to:.6,re:.8,pu:.55},  // super: urlo a occhi sgranati
 p:{bI:-.25,bC:1,eU:.5,eL:.75,wk:1,nS:.75,mO:.13,mU:.6,mL:.7,mW:.32,mS:-.35,cl:1},   // parata: un occhio chiuso
 h:{bI:.45,bC:1,eU:0,eL:1,nS:.8,mO:.22,mU:.95,mL:.9,mW:.22,mS:-.4,cl:1,re:.2},        // colpito: smorfia
 H:{bI:.85,bO:1,eU:1.75,pu:.5,gx:-.5,gy:-.1,mO:1,mW:-.4,mS:-.25,qu:.15,to:.6,mA:.5,mL:.2},  // colpito forte: sbalordito
 k:{bI:.7,bC:.2,bO:-.1,eU:.62,gy:-1.35,gx:.3,mO:.5,mW:-.12,mS:-.25,to:1.35,mA:.7},    // al tappeto: occhi rovesciati, lingua fuori
 d:{bI:.8,bC:.7,eU:.45,eL:.5,wk:.5,gy:-.5,mO:.3,mS:-.45,mU:.3,mA:.5,cl:1},            // a terra, dolorante
 r:{bI:-.5,bC:.85,eU:.7,eL:.6,mO:.1,mU:.5,mL:.5,mW:.15,mS:-.2,cl:1,sw:.6},            // si rialza
 t:{bI:.55,bC:.45,bO:-.15,eU:.72,eL:.3,mO:.42,mS:-.12,mW:-.08,mL:.35,to:.35,sw:1,re:.35}, // stanco, col fiatone
 f:{bI:1,bO:.7,bC:.55,eU:1.7,pu:.5,mO:.2,mW:.3,mS:-.65,mL:1,mU:.35,cl:1,sw:1},         // spaventato
 w:{bI:.2,bO:.45,eU:.85,eL:.55,mS:1,mW:.42,mO:.36,mU:.75},                         // sorriso pieno
 W:{bI:.45,bO:.7,eU:0,eL:1,mS:1,mW:.32,mO:.85,mU:.6,to:.9,re:.2},                     // risata
 m:{bI:-.2,bA:1,bO:.1,eU:.8,eL:.38,mS:.5,mA:1,mW:.1},                                  // ghigno di sfida
 l:{bI:1.1,bO:-.4,bC:.6,eU:.75,eL:.3,gy:.55,mS:-.72,mW:.02,te:1},                 // sconfitto
 b:{bI:-.25,bC:.25,eU:0,eL:.14}};
const BASE_EX={j:'n',c:'a',A:'a',S:'a',p:'h',H:'h',d:'h',r:'a',t:'n',f:'h',W:'w',m:'n',l:'h'}; // per i volti fotografici, che hanno sei espressioni
const base=ex=>BASE_EX[ex]||ex,musoAp=(y,y0)=>lerp(y0,y,clamp(.4+M_mO()*.62,.4,1.12)),M_mO=()=>MASC.mO; // muso di lupo e drago: si apre quanto serve
let SPECIE='';
// Ogni lottatore ha la sua faccia a riposo
const INDOLE=[{},{bA:.75,mS:.32,mA:.8,eU:.85,eL:.25},{bI:-.65,bC:.65,eU:.82,eL:.38,mS:-.35},{bI:.12,bO:.3,bC:0,mS:.42,eU:.98},{bO:.35,bI:-.35,eU:.68,mS:-.1,gy:.15},{bI:-.45,bC:.5,eU:.72,eL:.6,mA:-.5,mS:.1}];
const indole=c=>{let h=7;for(const q of String(c.id||c.name))h=(h*33+q.charCodeAt(0))>>>0;return h%INDOLE.length};
let VIVA=null,MASC=M0_; // volto animato dal gioco; volto in disegno
function muscoli(c,ex){const e=ESPR[ex]||ESPR.n;return{...M0_,...ESPR.n&&ex==='n'?ESPR.n:{},...e,...(ex==='n'||ex==='b'?INDOLE[indole(c)]:{}),...(ex==='b'?{eU:0}:{})}}
// Piccoli moti continui: battito di ciglia, sguardo che si sposta, fiatone, risata, tremito dell'urlo
function vivo(M,ex,t){if(!(t>0))return M;const m={...M},q=t/70|0;if(ex==='n'||ex==='j'||ex==='t'||ex==='m'){const b=(t+(q%3)*31)%171;if(b<9)m.eU*=Math.abs(b-4.5)/4.5;if(ex!=='m'){m.gx+=(caso(q)-.5)*.5;m.gy+=(caso(q+7)-.5)*.3}}if(ex==='t')m.mO*=.62+.38*Math.sin(t*.2);if(ex==='W'){m.mO*=.68+.32*Math.sin(t*.55);m.bO+=.15*Math.sin(t*.55)}if(ex==='A'||ex==='S'){m.mO+=.06*Math.sin(t*1.9);m.mW+=.04*Math.sin(t*2.3)}if(ex==='f'||ex==='h')m.mW+=.05*Math.sin(t*1.7);return m}
// Che faccia fa in questo momento
exprOf=function(f,m){const mv=f.mv||'',sp=/^s[pu]/.test(mv);switch(f.st){
 case'launch':return'H';case'hit':return f.hs>17||f.hp<150?'H':'h';case'ko':return'k';case'down':return f.hp<=0?'k':'d';case'rise':return'r';case'lose':return'l';
 case'block':case'cblock':return'p';case'win':return f.t%210>95?'W':'w';case'pre':return'm';case'dash':case'bdash':case'air':return'j';
 case'atk':return mv==='sup'?(f.t<8?'c':'S'):sp?(f.t<7?'c':'A'):/h[pk]/.test(mv)?(f.t<5?'c':'A'):'a'}
 if(f.hp<=0)return'k';if(m){if(m.phase==='intro')return m.pt>30?'m':'n';if(m.phase==='ko')return'n';if(m.fs.some(o=>o.team!==f.team&&o.st==='atk'&&o.mv==='sup'&&o.t<74))return'f'}return f.hp<270?'t':'n'};
function animaVolto(f,A,m,T,adv){const ex=exprOf(f,m),g=muscoli(f.c,ex),d=1-clamp(f.hp/1000,0,1);g.fe=clamp((d-.35)*1.6,0,1);g.sw=Math.max(g.sw,clamp((d-.6)*1.8,0,.8));const v=A.vo||(A.vo={...g}),k=1-(({h:.35,H:.35,a:.45,A:.45,S:.5,p:.4}[ex]||.78)**adv);for(const q in g)v[q]=lerp(v[q],g[q],k);A.ex=ex;return vivo(v,ex,T)}
// ---------- Volto ----------
volto=function(g,c,ex,time,F){const M=MASC,sk=c.skin,dk=shade(sk,-.45),dk2=shade(sk,-.68),li=shade(sk,.42),fem=sexOf(c)==='f',gray=F.old,B=c.brow||1,red='#b8402c',scura=lumOf(sk)<110,ru=(scura?.10:.2)+M.re*(scura?.14:.26),n=!!g._n,J=F.J||0,ch=F.ch+J,[mx0,my,mw0]=F.bocca,E=F.eyes,cxe=(E[0][0]+E[1][0])/2,T=time||0;
 const riga=(f,a,w=1.5,k=.62)=>{if(a<=.04)return;g.lineCap='round';g.beginPath();f();if(n)solco(g,w*1.7,1-(1-k)*Math.min(1,a));else{g.strokeStyle=dk2;g.globalAlpha=Math.min(.75,a*.7);g.lineWidth=w;CP.stroke.call(g);g.globalAlpha=1}};
 // bocca: misure
 const w=mw0*(1+M.mW*.5)*(1-Math.max(0,M.mO-.5)*.12),mx=mx0+M.mA*1.6,ap=M.mO*21+Math.max(M.mU,M.mL)*M.cl*3.2,cy=s=>my-M.mS*7.5-M.mA*s*3.6+M.mO*4,su=my-M.mU*3.4-M.mO*4.5+Math.max(0,M.mS)*1.5,giu=su+ap,chiusa=ap<1.7;
 // piani del viso
 const lift=Math.max(0,M.mS)*4+M.eL*2.5+M.nS*1.5;
 sfuma(g,F.x0+4,8,34,78,dk2,.42);sfuma(g,F.x1-2,34,20,40,dk,.34);sfuma(g,cxe,F.top+14,34,20,li,.3);
 for(const[i,e]of E.entries()){const s=i?1:-1;sfuma(g,e[0]+s*3,e[1]+25-lift,18,12,red,ru);sfuma(g,e[0]+s*5,e[1]+17-lift,13,7,li,.34+lift*.025,s*-.2);sfuma(g,e[0]+s*8,my-3+J*.5,12,17+J*.5,dk,(fem?.24:.42)+M.mO*.2,s*.35);gobba(g,e[0]+s*4,e[1]+19-lift,17+lift*.5,10+lift*.5,.72+lift*.03,s*-.25)}
 if(M.re>.05){sfuma(g,cxe,F.top+16,40,18,red,M.re*(scura?.14:.24));sfuma(g,F.naso[2],F.naso[3],14,11,red,M.re*.3)}
 sfuma(g,mx0,ch-1,26,11,dk,.3);sfuma(g,mx0,ch-10,11,8,li,.28);gobba(g,mx0,ch-9,13,10,.7+M.cl*.2);sfuma(g,mx,giu+9,13+M.mO*3,4.5,dk2,.38);if(M.mS<-.4){sfuma(g,mx0,ch-12,10,7,dk,.3);for(const s of[-1,1])gobba(g,mx0+s*6,ch-11,5,5,.6)}
 if(!fem&&c.hair?.s!=='bald'&&(!c.beard?.s||c.beard.s==='none')&&!c.spec)sfuma(g,mx0-6,my+10+J*.5,38,24+J*.4,'#3c4048',.17);
 // occhi
 for(const[i,e]of E.entries()){const s=i?1:-1,x=e[0],y=e[1],W=e[2]*1.1*(.86+.14*(c.eye||1)),chiudi=i?1:1-M.wk,op=W*.5*(.75+.25*(c.eye||1)),U=op*1.3*Math.max(0,M.eU)*chiudi,D=op*1.02*(1-M.eL*.72)*(chiudi<.3?.5:1),rab=Math.max(0,-M.bI)*M.bC,tri=Math.max(0,M.bI);
  sfuma(g,x-s*W*.5,y-5,W*1.1,8,dk2,.5+rab*.15);sfuma(g,x,y-2,W*1.55,12.5,dk2,.34);sfuma(g,x,y+D+4,W*1.1,4,dk,.42);
  if(U<op*.2){const felice=M.mS>.45,a=felice?-6:M.eL>.7?1.5:4.5,y0=y+(felice?3:1);if(!n){g.strokeStyle='#22130e';g.lineCap='round';g.lineWidth=fem?3.3:2.8;g.beginPath();g.moveTo(x-W,y0+(felice||M.eL<=.7?0:-s*1.5));g.quadraticCurveTo(x,y0+a,x+W,y0+(felice||M.eL<=.7?0:s*1.5));CP.stroke.call(g)}gobba(g,x,y-4,W*1.05,6.5,.85);gobba(g,x,y+6,W,4.5,.7);
   riga(()=>{for(const q of[-1,0,1]){g.moveTo(x+s*(W+2.5),y+q*2.2);g.lineTo(x+s*(W+9),y+q*5.6-(felice?2:0))}g.moveTo(x-W*.8,y+6.5);g.quadraticCurveTo(x,y+(felice?5:10),x+W*.8,y+6)},M.eL,1.3);if(lashOf(c)&&!n)lashes(g,[x,y0+a*.4],W,op*.7,s,lashOf(c),'b',.72);continue}
  // palpebre: dentro (verso il naso) si abbassano con la rabbia, si alzano con la tristezza
  const Ui=U*(1-rab*.42+tri*.12),Uo=U*(1+rab*.02-tri*.2),lid=()=>{g.beginPath();g.moveTo(x-s*W,y+1.8+rab*.6);g.bezierCurveTo(x-s*W*.55,y-Ui*1.02+1,x+s*W*.35,y-Uo*1.18,x+s*W,y-.6+tri*1.6);g.bezierCurveTo(x+s*W*.5,y+D*1.05,x-s*W*.4,y+D*1.12,x-s*W,y+1.8+rab*.6);g.closePath()};
  if(n){lid();const m0=MATF;MATF=MAT.vetro;solido(g,'#ffffff');MATF=m0}
  else{lid();g.save();g.fillStyle='#ece4da';CP.fill.call(g);CP.clip.call(g);sfuma(g,x-s*W,y+1,5,5,'#c25a4a',.55);if(M.re>.3||M.fe>.4){g.strokeStyle='#b8483c';g.globalAlpha=.35;g.lineWidth=.6;g.beginPath();for(const q of[-1,1,2]){g.moveTo(x-W,y+q*2);g.lineTo(x-W*.45,y+q)}CP.stroke.call(g);g.globalAlpha=1}
   const ix=x+1.2+M.gx*W*.42,iy=y-.6+M.gy*op*.78,ir=W*.44;g.fillStyle='#120c0a';g.beginPath();g.arc(ix,iy,ir+.7,0,TAU);CP.fill.call(g);g.fillStyle=F.iris;g.beginPath();g.arc(ix,iy,ir,0,TAU);CP.fill.call(g);sfuma(g,ix,iy+ir*.5,ir*.8,ir*.6,shade(F.iris,.6),.75);g.fillStyle='#070504';g.beginPath();g.arc(ix,iy,ir*.48*M.pu,0,TAU);CP.fill.call(g);
   sfuma(g,x,y-U*1.05,W*1.3,Math.max(2,U*.7),'#1a0c0a',.72);g.fillStyle='rgba(255,255,255,.96)';g.beginPath();g.arc(ix+ir*.42,iy-ir*.42,1.7,0,TAU);g.arc(ix-ir*.4,iy+ir*.4,.8,0,TAU);CP.fill.call(g);if(M.te>.2){g.globalAlpha=M.te*.8;g.fillStyle='#e8f6ff';g.beginPath();g.ellipse(x,y+D*.85,W*.75,2,0,0,TAU);CP.fill.call(g)}g.restore();
   g.lineCap='round';g.strokeStyle='#1c0f0b';g.lineWidth=(fem?3:2.4)+rab*.6;g.beginPath();g.moveTo(x-s*W,y+1.8+rab*.6);g.bezierCurveTo(x-s*W*.55,y-Ui*1.02+1,x+s*W*.35,y-Uo*1.18,x+s*W*1.05,y-1+tri*1.6);CP.stroke.call(g);g.globalAlpha=.5;g.strokeStyle=dk2;g.lineWidth=1.1;g.beginPath();g.moveTo(x-s*W*.7,y+D*.8);g.quadraticCurveTo(x+s*W*.2,y+D*1.3,x+s*W,y-.4);CP.stroke.call(g);g.globalAlpha=1}
  riga(()=>{g.moveTo(x-s*W*.85,y-Ui*.95-1.5);g.quadraticCurveTo(x+s*W*.1,y-U*1.15-3.6,x+s*W*1.1,y-Uo*.75-1.6)},.75,1.2);riga(()=>{for(const q of[-.4,.8]){g.moveTo(x+s*(W+3),y+q*3);g.lineTo(x+s*(W+8),y+q*6)}g.moveTo(x-W*.7,y+D+3.5);g.quadraticCurveTo(x,y+D+6.5,x+W*.7,y+D+3)},M.eL-.25,1.1);
  gobba(g,x,y-U-3,W*1.1,4.5,.75);gobba(g,x,y+D+4,W,3.5+M.eL*2,.45+M.eL*.4);const q=lashOf(c);if(q&&!n)lashes(g,[x,y],W,op*(.7+.85*Math.min(1.3,M.eU)),s,q,ex,.72)}
 // sopracciglia a peli
 const bq=F.brows.map((b,i)=>{const s=i?1:-1,z=b.length-1;return b.map((p,j)=>{const u=j/z,inn=1-u,arc=Math.sin(u*Math.PI);let y=p[1]-M.bI*8.5*inn*(M.bI<0?1.05:1)-M.bO*7.5*(u*.75+arc*.45)+(s>0?-M.bA*7*(arc*.7+.35):M.bA*2.2*inn);return[p[0]-s*M.bC*3.4*inn,Math.min(y,E[i][1]-7.5+u*1.5)]})});
 if(!n)for(const[i,q]of bq.entries()){const s=i?1:-1,H=(fem?2.3:3.8)*B*(1+M.bC*.12),z=q.length;const A=q.map((p,j)=>[p[0],p[1]-H*[.8,1,.95,.7,.15][Math.round(j/(z-1)*4)]]),U=q.map((p,j)=>[p[0],p[1]+H*[.9,.9,.7,.4,.1][Math.round(j/(z-1)*4)]]).reverse();g.globalAlpha=.88;smooth(g,[...A,...U],true);g.fillStyle=F.brow;CP.fill.call(g);g.globalAlpha=.75;g.strokeStyle=shade(F.brow,-.35);g.lineWidth=.9;g.beginPath();for(let t=0;t<13;t++){const u=t/12*(z-1),j=Math.min(z-2,u|0),f=u-j,X=lerp(q[j][0],q[j+1][0],f),Y=lerp(q[j][1],q[j+1][1],f),h=H*(1-.75*t/12);g.moveTo(X-s*2.2,Y+h*.6);g.lineTo(X+s*2.6,Y-h*.5)}CP.stroke.call(g);g.globalAlpha=1}
 for(const[i,e]of E.entries())gobba(g,e[0]-(i?1:-1)*M.bC*3,(bq[i][1]?.[1]??e[1]-14)+4,e[2]*1.35,6.5,.75+M.bC*.25);
 {const y=(bq[0][0][1]+bq[1][0][1])/2+1;riga(()=>{for(const s of[-1,1]){g.moveTo(cxe+s*2.6,y-8);g.quadraticCurveTo(cxe+s*3.8,y-1,cxe+s*2,y+5)}},Math.max(0,M.bC-.3)*1.5+(gray?.35:0),1.6,.5);if(M.bC>.4){gobba(g,cxe,y-2,3,8,M.bC*.8);sfuma(g,cxe,y,9,10,dk2,M.bC*.3)}
  const fr=Math.max(0,M.bO*.6+Math.max(0,M.bI)*.8-.15)+(gray?.45:0);riga(()=>{for(const q of[0,7,13]){const Y=F.top+13+q,b=Math.max(0,M.bI)*3;g.moveTo(cxe-23,Y+2);g.quadraticCurveTo(cxe-9,Y-3+b,cxe,Y+b);g.quadraticCurveTo(cxe+9,Y-3+b,cxe+23,Y+2)}},fr,1.3)}
 // naso
 {let[bx,by,tx,ty,,]=F.naso;const nk=(c.nose||1)*(1+M.nS*.07+M.mO*.03),na=nk*(1+M.nS*.13);ty-=M.nS*2.2;sfuma(g,bx-7,(by+ty)/2,7,(ty-by)*.62,dk2,.36,.06);sfuma(g,bx+6,(by+ty)/2-2,4,(ty-by)*.45,dk,.2);sfuma(g,(bx+tx)/2+.5,(by+ty)/2-1,2.8,(ty-by)*.55,li,.6,-.04);sfuma(g,tx,ty-3,5*nk,4.5*nk,li,.55);sfuma(g,tx,ty+4,11*nk,5,red,ru*.8);sfuma(g,tx-1,ty+8*nk,11*na,4.5,dk2,.55);
  if(n){gobba(g,(bx+tx)/2,(by+ty)/2,5.5*nk,(ty-by)*.7,1,-.03);gobba(g,(bx+tx)/2,(by+ty)/2+6,5*nk,(ty-by)*.55,.9);gobba(g,tx,ty-1,9*nk,8.5*nk,1);gobba(g,tx-8*na,ty+2-M.nS*1.5,5*na,5*na,.9);gobba(g,tx+7*na,ty+2-M.nS*1.5,4.5*na,5*na,.9)}
  else{g.fillStyle=dk2;g.globalAlpha=.92;g.beginPath();g.ellipse(tx-4.6*na,ty+5.4*nk,(2.9+M.nS*.7)*nk,(1.6+M.nS*.7+M.mO*.4)*nk,-.25,0,TAU);g.ellipse(tx+4.6*na,ty+5.2*nk,(2.3+M.nS*.6)*nk,(1.4+M.nS*.6+M.mO*.4)*nk,.25,0,TAU);CP.fill.call(g);g.globalAlpha=1}
  riga(()=>{g.moveTo(tx-9*na,ty-3*nk);g.quadraticCurveTo(tx-13*na,ty+3*nk,tx-8*na,ty+6*nk);g.moveTo(tx+8*na,ty-3*nk);g.quadraticCurveTo(tx+11*na,ty+2*nk,tx+7.4*na,ty+5.6*nk)},.85,1.4);
  riga(()=>{for(const q of[0,4.5]){g.moveTo(bx-6,by+3+q);g.quadraticCurveTo(bx+.5,by+6+q,bx+7,by+2.5+q)}for(const s of[-1,1]){g.moveTo(tx+s*5*nk,ty-10);g.quadraticCurveTo(tx+s*7*nk,ty-9,tx+s*8.5*nk,ty-6)}},M.nS-.2,1.3,.5);
  // pieghe tra naso e bocca
  const nl=Math.max(Math.max(0,M.mS)*.75,M.nS*.8,M.mO*.45,gray?.5:.12);riga(()=>{for(const s of[-1,1]){const X=mx+s*(w+6+Math.max(0,M.mS)*3),Y=cy(s)+2;g.moveTo(tx+s*11*na,ty+3);g.quadraticCurveTo(X+s*(1+M.mS*3),(ty+Y)/2-M.nS*2,X,Y)}},nl,1.6);if(nl>.4)for(const s of[-1,1])gobba(g,mx+s*(w+11),(ty+cy(s))/2-1,7,9,nl*.8)}
 // bocca
 {const lip=c.lips||F.lip,up=shade(lip,-.22),tl=(fem?4.4:2.9)*(1-M.cl*.25-Math.max(0,M.mS)*.15),bl=(fem?5.4:4)*(1-M.cl*.2),L=cy(-1),R=cy(1),a=c.lips?.95:.72;
  if(chiusa){const m=(L+R)/2,yc=lerp(m,my,.72)-Math.min(0,M.mS)*-2.2+Math.max(0,M.mS)*2.4,q=(yc*2-m);if(n){gobba(g,mx,yc-2,w,3.4,.7);gobba(g,mx,yc+4,w*.8,4,.95);for(const s of[-1,1])gobba(g,mx+s*(w+4),cy(s)-1,4.5,5,Math.abs(M.mS)*.9)}else{g.fillStyle=up;g.globalAlpha=a*.9;path(g,[[mx-w,L],[mx-w*.4,q-tl-1,mx-2.4,yc-tl],[mx,yc-tl+1.6],[mx+2.4,yc-tl],[mx+w*.4,q-tl-1,mx+w,R],[mx,q+1,mx-w,L]]);CP.fill.call(g);g.fillStyle=lip;path(g,[[mx-w*.94,L+.4],[mx,q+1,mx+w*.94,R+.4],[mx+w*.5,yc+bl+2,mx,yc+bl+1],[mx-w*.5,yc+bl+2,mx-w*.94,L+.4]]);CP.fill.call(g);g.globalAlpha=1;sfuma(g,mx+1,yc+bl*.6,w*.5,1.9,'#ffffff',c.lips?.4:.2)}
   g.strokeStyle=shade(up,-.55);g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(mx-w-1,L);g.quadraticCurveTo(mx,q+.6,mx+w+1,R);n?solco(g,2.2,.45):CP.stroke.call(g)}
  else{const Q=M.qu,O=o=>{const u=su-o*tl,d=giu+o*bl,x0=mx-w-o*1.6,x1=mx+w+o*1.6;g.beginPath();g.moveTo(x0,L);g.bezierCurveTo(mx-w*.72,lerp(L,u,.75+Q*.3),mx-w*.36,u-(o?.8:0),mx,u+(o?1:0));g.bezierCurveTo(mx+w*.36,u-(o?.8:0),mx+w*.72,lerp(R,u,.75+Q*.3),x1,R);g.bezierCurveTo(mx+w*(.98-.04*Q),lerp(R,d,.62+Q*.3),mx+w*(.5+Q*.24),d+.6,mx,d+.4);g.bezierCurveTo(mx-w*(.5+Q*.24),d+.6,mx-w*(.98-.04*Q),lerp(L,d,.62+Q*.3),x0,L);g.closePath()};
   if(n){const m0=MATF;O(1);MATF=MAT.pelle;solido(g,lip);O(0);MATF=MAT.cuoio;solido(g,lip);if(M.to>1){g.beginPath();g.ellipse(mx+w*.2,giu+3,w*.42,7+M.to*3,-.12,0,TAU);MATF=MAT.pelle;solido(g,'#c04a5a')}MATF=m0}
   else{O(1);g.globalAlpha=c.lips?1:.9;g.fillStyle=c.lips?lip:mix2(lip,sk,.25);CP.fill.call(g);g.globalAlpha=1;O(0);g.save();g.fillStyle='#23070a';CP.fill.call(g);CP.clip.call(g);if(M.to>.15&&M.to<=1){sfuma(g,mx,giu+1,w*.72,Math.min(ap*.5,5+M.to*6),'#c04a58',1);sfuma(g,mx,giu-1,w*.5,Math.min(ap*.4,5),'#e07a84',.6)}
    // denti
    const m=Math.min(L,R,su),th=M.cl>.6?(su+giu)/2+.4:su+Math.min(ap*.42,2.4+M.mU*4.6+Math.max(0,M.mS)*2),lh=M.cl>.6?(su+giu)/2+.4:giu-Math.min(ap*.3,M.mL*5);g.fillStyle='#efe8da';const arco=(y,k)=>{g.moveTo(mx-w-3,y+(L-su)*.5);g.quadraticCurveTo(mx,y+k,mx+w+3,y+(R-su)*.5)};g.beginPath();arco(th,(th-su)*.35);g.lineTo(mx+w+3,m-9);g.lineTo(mx-w-3,m-9);CP.fill.call(g);if(M.mL>.1||M.cl>.6){g.fillStyle='#ddd4c4';g.beginPath();arco(lh,M.cl>.6?(th-su)*.35:-1.5);g.lineTo(mx+w+3,giu+10);g.lineTo(mx-w-3,giu+10);CP.fill.call(g)}
    g.strokeStyle='rgba(74,44,34,.5)';g.lineWidth=.8;g.beginPath();for(let i=-5;i<=5;i++){const X=mx+Math.sin(i*.29)*w*1.02;g.moveTo(X,m-9);g.lineTo(X,th+(1-Math.abs(i)/6)*(th-su)*.2);if(M.mL>.1||M.cl>.6){g.moveTo(X*.97+mx*.03,lh+.5);g.lineTo(X*.95+mx*.05,giu+4)}}CP.stroke.call(g);if(M.cl>.6){g.strokeStyle='rgba(50,22,18,.85)';g.lineWidth=1.3;g.beginPath();arco(th,(th-su)*.35);CP.stroke.call(g)}
    sfuma(g,mx,su-1,w*1.1,4,'#200a08',.6);sfuma(g,mx-w,L+1,6,9,'#1a0606',.9);sfuma(g,mx+w,R+1,6,9,'#1a0606',.9);g.restore();
    if(M.to>1){const h=7+M.to*3;g.fillStyle='#7a2030';g.beginPath();g.ellipse(mx+w*.2,giu+3,w*.42+.8,h+.8,-.12,0,TAU);CP.fill.call(g);g.fillStyle='#d0586a';g.beginPath();g.ellipse(mx+w*.2,giu+3,w*.42,h,-.12,0,TAU);CP.fill.call(g);sfuma(g,mx+w*.12,giu+5,w*.16,h*.6,'#f0a0a8',.7);g.strokeStyle='#8a2a3a';g.lineWidth=1.1;g.beginPath();g.moveTo(mx+w*.18,giu-1);g.lineTo(mx+w*.24,giu+h*.7);CP.stroke.call(g)}
    sfuma(g,mx+1,giu+bl*.55,w*.42,1.7,'#ffffff',c.lips?.45:.22)}}
  if(!n)for(const s of[-1,1])sfuma(g,mx+s*(w+1.5),cy(s)+.5,3.6,3.2,dk2,.6);
  riga(()=>{for(const s of[-1,1]){g.moveTo(mx+s*(w+3),cy(s)+2);g.quadraticCurveTo(mx+s*(w+6),cy(s)+7,mx+s*(w+3),cy(s)+12)}},Math.max(0,-M.mS-.3)*1.2,1.5)}
 // segni della rissa
 if(M.fe>.05&&!n){const e=E[1];sfuma(g,e[0]+3,e[1]+11,15,8,'#5a2a6a',.55*M.fe);sfuma(g,e[0]+6,e[1]+4,9,9,'#7a2a4a',.4*M.fe);sfuma(g,E[0][0]-6,E[0][1]+22,12,8,'#a8303a',.4*M.fe);if(M.fe>.5){const x=E[0][0]-9,y=bq[0][3][1]-6;g.strokeStyle='#7a1218';g.globalAlpha=(M.fe-.5)*2;g.lineWidth=2;g.beginPath();g.moveTo(x-5,y+2);g.lineTo(x+4,y-2);CP.stroke.call(g);g.globalAlpha=1}}
 if(M.sw>.15||M.te>.2){const gocce=[];if(M.sw>.15)for(const[x,y,v]of[[F.x0+15,F.top+22,0],[cxe+13,F.top+15,.35],[F.x1-7,F.top+34,.7],[F.x0+10,4,.55]]){const u=(T*.008+v)%1;gocce.push([x,y+u*26,2.3,M.sw*Math.sin(u*Math.PI)])}if(M.te>.2)for(const[i,e]of E.entries())for(const v of[0,.5]){const u=(T*.012+v+i*.27+(T?0:.3))%1;gocce.push([e[0]+(i?4:-3),e[1]+8+u*34,2.6,M.te*(1-u*.5)])}for(const[x,y,r,a]of gocce){if(n){gobba(g,x,y,r*1.6,r*2.2,a);continue}g.globalAlpha=clamp(a,0,1)*.85;g.fillStyle='#d4ecfa';g.beginPath();g.moveTo(x,y-r*2.1);g.quadraticCurveTo(x+r*1.3,y,x,y+r);g.quadraticCurveTo(x-r*1.3,y,x,y-r*2.1);CP.fill.call(g);g.fillStyle='#fff';g.beginPath();g.arc(x-r*.25,y,r*.35,0,TAU);CP.fill.call(g)}g.globalAlpha=1}
};
const mix2=(a,b,k)=>{const x=hex2rgb(a),y=hex2rgb(b);return rgb2hex(...x.map((v,i)=>lerp(v,y[i],k)))};
// La mandibola scende davvero: si allungano il mento e la barba
const mandibola=()=>MASC.mO*11+MASC.mU*MASC.cl*1;
{const v0=volto;volto=(g,c,ex,time,F)=>v0(g,c,ex,time,{...F,J:mandibola()});
 const f0=faceShape;faceShape=function(g,c){const J=c.photo?0:mandibola(),ph=PH(c);if(J<.5){f0(g,c);return}if(ph?.jaw){const o=ph.jaw,q=o.map(p=>[p[0]*(p[1]>20?1-J*.002:1),p[1]+J*clamp((p[1]-8)/40,0,1)]),z=ph.chin;ph.jaw=q;ph.chin=z+J;try{f0(g,c)}finally{ph.jaw=o;ph.chin=z}return}
  const j=c.jaw||1,f=sexOf(c)==='f'?.93:1;path(g,[[-47,-14],[-48,-72,4,-74],[52,-72,51,-16],[52,-4,49,8],[49,24+J*.4,39*j*f,40+J*.75],[32*j*f,55+J,24,62+J],[17,66+J,8,62+J],[-10,56+J,-29*j*f,38+J*.7],[-45,18+J*.3,-47,-14]])};
 const b0=beard;beard=function(g,c){const J=c.photo?0:mandibola(),s=c.beard?.s;if(J<.5||!s||s==='none'){b0(g,c);return}const alta=['moustache','handlebar','tricheco'].includes(s);g.save();g.translate(0,alta?-MASC.mU*2.4-MASC.mO*3.5:J*.62);b0(g,c);g.restore()};
 const d0=drawHead;drawHead=function(g,c,ex='n',time=0){const o=MASC;MASC=VIVA||muscoli(c,ex);SPECIE=c.spec||'';try{d0(g,c,c.spec&&!c.photo&&ex==='l'?'n':c.photo||c.spec||c.out.t==='tv'?base(ex):ex,time)}finally{MASC=o;SPECIE=''}}}
// ---------- Specie: occhi e bocche con gli stessi muscoli ----------
eyeS=function(g,x,y,rx,ry,ex,o={}){const M=MASC,n=!!g._n,s=(o.in||1)>0?-1:1,ch=s>0?1:1-M.wk,U=clamp(M.eU,0,1.7)*ch*(ex==='b'?0:1),rab=Math.max(0,-M.bI)*M.bC,tri=Math.max(0,M.bI),pelle=o.s||shade(PELLE||'#888888',-.1),K=U>1?1+(U-1)*.28:1;rx*=K;ry*=K;g.lineCap='round';
 if(SPECIE==='alieno'||SPECIE==='scheletro'){const al=SPECIE==='alieno',a=al?(x<15?.42:-.42):0,X=al?17:15.5,Y=al?24:16.5,h=al?U<.18?.16:clamp(U,.45,1.18):1,u=(al?U:1);ell(g,x,y,X*(.9+K*.1),Y*h,'#14100f',a*h,1);if(!n){if(al){if(h>.3){g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(x+4+M.gx*4,y-9*h+M.gy*4,4.4,6.2*h,a,0,TAU);CP.fill.call(g);g.fillStyle='#9be8ff';g.beginPath();g.ellipse(x-4,y+11*h,2.4,3*h,a,0,TAU);CP.fill.call(g)}}else{const r=ex==='k'?1.8:U<.18?2.4:4.6*clamp(U,.6,1.6),q=ex==='k'?'#5a6a70':ex==='h'?'#ffd04a':'#5af0ff';luceT(g,x+3+M.gx*5,y+1+M.gy*4,r*2.6,q,.6);g.globalAlpha=1;g.fillStyle=q;g.beginPath();g.arc(x+3+M.gx*5,y+1+M.gy*4,r,0,TAU);CP.fill.call(g)}}return}
 if(U<.18){const fel=M.mS>.45;gobba(g,x,y,rx*1.1,ry,.9);if(n)return;ell(g,x,y,rx,ry,shade(esa(pelle)?pelle:'#888888',-.12));g.strokeStyle='#1a100e';g.lineWidth=4;g.beginPath();g.moveTo(x-rx*.95,y+(fel?4:-s*2));g.quadraticCurveTo(x,y+(fel?-ry*.7:M.eL>.7?1:ry*.6),x+rx*.95,y+(fel?4:s*2));CP.stroke.call(g);if(M.eL>.6){g.lineWidth=2;g.beginPath();for(const q of[-1,1]){g.moveTo(x+s*(rx+3),y+q*3);g.lineTo(x+s*(rx+10),y+q*7)}CP.stroke.call(g)}return}
 sfuma(g,x,y,rx*1.7,ry*1.6,'#0a0606',.5);g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);if(n){const m=MATF;MATF=MAT.vetro;solido(g,'#ffffff');MATF=m}
 g.save();if(!n){g.fillStyle=o.w||'#f0eadf';CP.fill.call(g);g.lineWidth=2;g.strokeStyle='#1a100e';CP.stroke.call(g);CP.clip.call(g);const ix=x+2+M.gx*rx*.4,iy=y+M.gy*ry*.6,r=o.slit?.68:.56,ic=o.i||'#4a3020';g.fillStyle=shade(ic,-.55);g.beginPath();g.ellipse(ix,iy,rx*r+1,Math.min(ry,rx*1.1)*r+1,0,0,TAU);CP.fill.call(g);g.fillStyle=ic;g.beginPath();g.ellipse(ix,iy,rx*r,Math.min(ry,rx*1.1)*r,0,0,TAU);CP.fill.call(g);sfuma(g,ix,iy+ry*.3,rx*r,ry*r*.6,shade(ic,.6),.7);g.fillStyle='#070504';g.beginPath();o.slit?g.ellipse(ix,iy,Math.max(1.4,rx*.17*(2-M.pu)*1.0),ry*.56,0,0,TAU):g.arc(ix,iy,rx*r*.5*M.pu,0,TAU);CP.fill.call(g);sfuma(g,x,y-ry,rx*1.3,ry*.8,'#140a08',.6);g.fillStyle='#fff';g.beginPath();g.arc(ix+rx*.24,iy-ry*.26,2.3,0,TAU);CP.fill.call(g)}else CP.clip.call(g);
 // palpebre
 const y1=y-ry*(clamp(U,0,1.05)*1.9-.92),yi=y1+rab*ry*.75-tri*2,yo=y1-rab*1+tri*ry*.4,xi=x-s*(rx+2),xo=x+s*(rx+2);g.beginPath();g.moveTo(xi,yi);g.quadraticCurveTo(x,(yi+yo)/2-ry*.3,xo,yo);g.lineTo(xo,y-ry*2);g.lineTo(xi,y-ry*2);g.closePath();solido(g,esa(pelle)?pelle:'#777777');if(!n){g.strokeStyle='#1a100e';g.lineWidth=3;g.beginPath();g.moveTo(xi,yi);g.quadraticCurveTo(x,(yi+yo)/2-ry*.3,xo,yo);CP.stroke.call(g)}if(M.eL>.2){const l=y+ry*(1.05-M.eL*.75);g.beginPath();g.moveTo(x-rx-2,l+2);g.quadraticCurveTo(x,l-3,x+rx+2,l+2);g.lineTo(x+rx+2,y+ry*2);g.lineTo(x-rx-2,y+ry*2);g.closePath();solido(g,esa(pelle)?shade(pelle,-.06):'#777777')}g.restore();
 // arcata
 const a=y-ry-5-M.bO*4;g.lineWidth=5+M.bC*2;g.strokeStyle=esa(pelle)?shade(pelle,-.5):'#222222';g.beginPath();g.moveTo(xi+s*2,a+rab*8-tri*6);g.quadraticCurveTo(x,a-4+(s>0?-M.bA*5:0),xo,a+2+tri*4-rab*3-(s>0?M.bA*5:0));if(n)gobba(g,x,a+2,rx*1.2,6,.9);else{g.globalAlpha=.8;CP.stroke.call(g);g.globalAlpha=1}};
mouthS=function(g,x,y,w,ex,o={}){const M=MASC,n=!!g._n,f=o.f,W=w*(1+M.mW*.22),ap=M.mO*21+Math.max(M.mU,M.mL)*M.cl*5,L=y-M.mS*7-M.mA*-3,R=y-2-M.mS*7-M.mA*3,zanna=(X,Y,k)=>{path(g,[[X-4.5,Y],[X+4.5,Y],[X,Y+11*k]]);ink(g,'#f4eee0',2.6)};g.lineCap=g.lineJoin='round';
 if(ap<2.5){const q=y+(o.d||6)+M.mS*6;for(const[k,c]of[[5.4,'#1a0c0a']]){g.strokeStyle=c;g.lineWidth=k*.7;g.beginPath();g.moveTo(x-W,L);g.quadraticCurveTo(x,q,x+W,R);n?solco(g,4,.4):CP.stroke.call(g)}for(const s of[-1,1])gobba(g,x+s*W,(s<0?L:R),6,6,.7);if(f)for(const s of f===2?[-.55,.55]:[.55])zanna(x+s*W,y+1.5+M.mS*2,1);return}
 const u=y-4-M.mU*4-M.mO*3,d=u+ap+3,P=()=>path(g,[[x-W,L],[x-W*.6,u-1,x,u],[x+W*.6,u-1,x+W,R],[x+W*(.9+M.qu*.1),d+1,x,d+1],[x-W*(.9+M.qu*.1),d+1,x-W,L]]);P();const m=MATF;MATF=MAT.cuoio;ink(g,'#3a0a10',3);MATF=m;g.save();P();CP.clip.call(g);if(M.cl<.6||M.to>0)ell(g,x,d+3,W*.6,4+M.to*7,'#c04a5a');const st=M.cl>.6;g.fillStyle='#f2ebdc';if(f){const k=ap*(st?.62:.5)+3;for(let i=0;i<8;i++){const a=x-W+i*W/4;path(g,[[a,u-9],[a+W/4,u-9],[a+W/8,u+k]]);if(!n)CP.fill.call(g);if(M.mL>.3||st){path(g,[[a-W/8,d+9],[a+W/8,d+9],[a,d-k*.8]]);if(!n)CP.fill.call(g)}}}else if(!n){g.fillRect(x-W,u-9,W*2,9+(st?ap/2+1.5:Math.min(8,ap*.45)));if(st||M.mL>.5)g.fillRect(x-W,st?u+ap/2+3:d-4,W*2,20);g.strokeStyle='rgba(60,34,28,.5)';g.lineWidth=1;g.beginPath();for(let i=-4;i<5;i++){g.moveTo(x+i*W*.22,u-9);g.lineTo(x+i*W*.22,st?d+4:u+Math.min(8,ap*.45))}CP.stroke.call(g)}sfuma(g,x,u-1,W*1.1,5,'#100404',.7);g.restore()};
// ---------- Il gioco anima i volti ----------
{const V=View.prototype,r0=V.ritrai;V.ritrai=function(f,A,p,o){VIVA=animaVolto(f,A,this.m,this.time,Math.min(3,this._adv||1));o.ex=A.ex;try{return r0.call(this,f,A,p,o)}finally{VIVA=null}};
 const p0=V.paint;V.paint=function(g,adv){this._adv=adv;return p0.call(this,g,adv)}}

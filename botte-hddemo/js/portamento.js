// ---------- Portamento: ognuno dei 40 ha guardia, passo, vezzo, elasticità e gesti che nessun altro usa ----------
// Solo disegno: tempi, danni e aree dei colpi restano in sim.js.
const _=null;
// Guardie nuove per chi ne divideva una con un altro
Object.assign(GUARDIE,{
 sigaro:[.045,[-2,-104,-.14,-4,0,-.08,42,-194,-36,-122,34,0,-30,0,0],[2,1.5,.02,2,1,.03,3,3,1,1],0,'ff'],
 cartella:[.06,[-2,-104,.05,3,2,.12,52,-158,30,-150,30,0,-30,0,0],[2,2,.02,2,1,.03,1,1,5,3],[0,0,0,0,0,0,0,0,2,-3],'of'],
 liscio:[.1,[0,-102,-.06,-2,0,-.06,72,-204,-2,-150,30,0,-32,0,0],[14,3,.08,5,2,.07,9,8,2,2,3,-7],[0,4],'oo'],
 console:[.16,[-2,-99,.14,6,4,.08,64,-146,36,-140,34,0,-34,0,0],[4,4,.03,4,5,.08,7,9,-7,-9,0,0,0,-6],[0,3,0,0,3],'oo'],
 pensiero:[.05,[-2,-105,-.06,2,2,.1,32,-200,20,-150,26,0,-28,0,0],[3,1,.02,2,1,.05,1,3,1,1],0,'pf'],
 antenne:[.075,[0,-126,-.02,0,0,0,58,-208,-52,-202,16,-28,-24,-34,0],[3,10,.06,3,2,.08,6,10,-6,-10,5,8,-5,8],[0,0,0,0,0,0,0,7,0,-7],'oo'],
 artigli:[.085,[-8,-94,.24,12,5,-.12,74,-164,-40,-136,44,0,-46,0,0],[4,5,.04,3,3,.05,6,8,6,-7],[0,3],'oo'],
 abbraccio:[.05,[0,-98,.12,6,3,-.02,84,-152,-66,-148,46,0,-44,0,0],[11,4,.08,6,2,.07,6,12,-6,12],[0,3],'oo'],
 grigliata:[.12,[0,-100,-.08,0,0,-.04,64,-176,-44,-140,40,0,-36,0,0],[5,5,.05,3,2,.05,7,12,5,-7],[0,3,0,0,0,0,6],'ff'],
 yetione:[.055,[0,-94,.2,10,3,-.12,68,-112,-60,-108,50,0,-48,0,0],[15,6,.11,9,4,.14,14,16,-14,16],[0,3,.03,3,1,.05,7,6,5,-6],'oo'],
 meteo:[.085,[0,-101,-.07,-3,1,-.05,62,-198,-26,-136,30,0,-32,0,0],[10,4,.07,6,3,.1,17,20,4,4],[0,3,.025,2,1,.05,8,5,2,2],'oo'],
 cattedra:[.07,[-2,-103,-.05,1,0,-.02,56,-212,-38,-126,30,0,-32,0,0],[5,3,.05,4,2,.08,10,9,5,8],[0,0,0,0,0,0,5,6],'po']
});
Object.assign(BRACCIA,{
 lupo:(s,c)=>[42-s*40,-126-Math.max(0,-s)*22,-12+s*40,-126-Math.max(0,s)*22],yeti:(s,c)=>[60-s*26,-118-Math.abs(s)*9,-58+s*26,-116-Math.abs(s)*9],
 petto:(s,c)=>[62-s*20,-150-Math.abs(c)*6,-44+s*18,-146-Math.abs(c)*6],tasca:(s,c)=>[32,-118+c*2,-34,-118-c*2],telefono:(s,c)=>[50+c*2,-186+s*2,-36+s*26,-122],pancia:(s,c)=>[36+s*6,-138,18+s*6,-134],
 comizio:(s,c)=>[60+s*6,-194+c*14,-36,-120],dietro:(s,c)=>[20,-114,-40,-120+c*2],valigia:(s,c)=>[36-s*8,-104,-30+s*34,-118],rema:(s,c)=>[58+c*20,-156+s*16,38+c*20,-138+s*16],
 ali:(s,c)=>[62,-170+s*24,-54,-170+s*24],console:(s,c)=>[60,-150+s*14,36,-146-s*14],gonna:(s,c)=>[46,-110+c*4,-42,-110-c*4],coda:(s,c)=>[54-s*16,-142,-32+s*16,-150]});
// braccia diverse a destra e a sinistra: «davanti+dietro»
const bracciaDi=n=>{if(!BRACCIA[n]){const[a,b]=n.split('+').map(q=>BRACCIA[q]);BRACCIA[n]=(s,c)=>{const A=a(s,c),B=b(s,c);return[A[0],A[1],B[2],B[3]]}}return n};
const APERTE=/anca|zampe|zombi|onda|papera|swag|alto|funambolo|nuoto|belva|chele|saluta|ali|gonna|pancia|console|comizio/;
const passoNuovo=(k,[s,l,y,b,le,sw,a,fl])=>{PASSI[k]={s,l,y,b,le,sw,a:bracciaDi(a),o:APERTE.test(a)?1:0,...(fl?{fl}:{})};return k};
// passo: ampiezza, alzata del piede, altezza, sobbalzo, inclinazione, dondolio, braccia · elasticità: prontezza e molleggio
// vezzo: durata, mani, poi le tappe [mano avanti x y, mano dietro x y, inclinazione, testa, anca, piede avanti x y]
const PORT={
 bruno:{p:[1.08,28,0,6,.05,.06,'petto'],e:[.95,.8],v:[90,'ff',[74,-236,-70,-236,.02,.25],[66,-226,-74,-232,.04,.34]]},
 poltroni:{p:[.64,18,6,4,-.1,.2,'comizio+pancia'],e:[.75,.95],v:[84,'oo',[22,-176,8,-170,-.06,.1],[28,-184,4,-166,-.06,-.05],[22,-174,10,-170,-.06,.08]]},
 fulvia:{p:[1.14,24,0,4,-.13,.1,'anca'],e:[.8,.85],v:[80,'oo',[34,-226,_,_,-.04],[34,-226,_,_,-.06],[88,-204,_,_,.08,.05]]},
 kevin:{p:[1,26,0,10,-.06,.08,'telefono'],e:[1.2,.65],v:[96,'tf',[42,-184,28,-178,.1,.3],[42,-188,32,-182,.1,.3],[42,-184,28,-178,.12,.3],[70,-226,_,_,-.1,-.05]]},
 furio:{p:[1.04,22,4,8,.14,.05,'valigia+petto'],e:[.9,.7],v:[78,'of',[32,-226],[34,-230,_,_,_,-.1],[72,-240,_,_,-.1,-.15]]},
 nives:{p:[.98,28,0,9,-.03,.22,'saluta+anca'],e:[1.05,.6],v:[90,'oo',[68,-170,_,_,-.04,-.3],[72,-168,_,_,-.05,-.34],[30,-262,_,_,-.02,-.1]]},
 rombo:{p:[1.16,22,0,12,-.16,.12,'swag'],e:[.9,.6],v:[76,'oo',[36,-258,_,_,.06,.1],[32,-262,-22,-258,.04,-.08]]},
 ada:{p:[1.1,42,0,5,-.08,0,'marcia'],e:[1.3,1.1],v:[76,'fp',[38,-176,18,-190,.02,.25],[38,-178,16,-178,.02,.3],[38,-176,18,-190,.02,.25]]},
 tonino:{p:[1.42,48,3,10,.3,0,'corsa'],e:[1.3,.75],v:[84,'oo',[60,-150,-50,-150,-.06,.15,_,44,-64],[62,-156,-52,-156,-.02,.2,_,24,-6],[60,-150,-50,-150,-.08,.15,_,40,-76],[62,-156,-52,-156,-.02,.2,_,24,-6]]},
 cavillo:{p:[.96,20,0,3,-.04,.04,'valigia'],e:[1.1,1],v:[78,'pf',[34,-238,_,_,_,-.06],[32,-240,_,_,_,-.02],[70,-212,_,_,.05,.02]]},
 lola:{p:[.8,24,0,8,-.02,.22,'ali'],e:[1,.65],v:[66,'oo',[_,_,-28,-252,-.08,-.25],[_,_,-58,-232,.02,.15]]},
 teresa:{p:[.56,10,5,3,.38,0,'schiena'],e:[.7,1],v:[84,'pf',[58,-204],[70,-194],[56,-206],[70,-194]]},
 ercole:{p:[1.24,26,8,9,.16,.1,'gorilla+petto'],e:[.8,.9],v:[96,'ff',[46,-196,-38,-196,_,.25],[46,-196,-38,-196,_,-.25],[62,-222,-54,-222,-.02,0]]},
 max:{p:[.94,28,0,7,-.1,.1,'saluta+swag'],e:[1.1,.7],v:[78,'pf',[86,-188],[60,-216],[88,-186,_,_,.06]]},
 pixel:{p:[.7,18,2,7,.16,.03,'tasca'],e:[1.15,.7],v:[72,'oo',[24,-242,-18,-242,-.02,-.12],[24,-244,-18,-242,.02,.14]]},
 bislacco:{p:[1.06,4,0,1,-.1,0,'alto'],e:[.9,.8],v:[84,'oo',[42,-160,30,-156,.06,.2],[42,-158,26,-158,.06,.2],[78,-212,_,_,-.06,-.06]]},
 ringo:{p:[.66,5,0,4,.18,.14,'petto+tasca'],e:[.85,.55],v:[100,'ff',[72,-184,16,-128,-.12,.1],[72,-186,22,-116,-.12,.3],[72,-184,14,-132,-.14,.05],[72,-186,22,-116,-.12,.3],[72,-184,14,-132,-.14,.05]]},
 galassia:{p:[1,0,0,0,.24,0,'nuoto',1],e:[.6,1],v:[120,'oo',[50,-256,-46,-256,-.1,-.25],[84,-224,-76,-224,-.06,-.15]]},
 gelida:{p:[1,14,-2,2,-.12,.04,'gonna+anca'],e:[.7,1.1],v:[92,'of',[46,-204,_,_,-.1,.22],[48,-210,_,_,-.12,.2],[58,-190,_,_,-.14,-.15]]},
 gino:{p:[.72,20,0,9,.14,0,'pugile'],e:[1.1,.75],v:[64,'ff',[92,-192],[56,-196],[94,-190],[56,-196]]},
 mattonella:{p:[1.06,6,18,1,.02,0,'karate'],e:[1.3,1.1],v:[96,'oo',[32,-176,24,-172,.1,.1,-104,26,0],[32,-174,24,-170,.34,.3,-102,26,0],[32,-176,24,-172,.06,0,-104,26,0]]},
 olaf:{p:[1.3,30,2,12,.1,.16,'gorilla'],e:[.75,.7],v:[84,'ff',[26,-166,-58,-160,-.1,-.1],[64,-160,16,-166,-.1,-.1],[26,-166,-58,-160,-.1,-.15],[64,-160,16,-166,-.1,-.15]]},
 katia:{p:[1.06,30,2,7,.1,.06,'guardia'],e:[1,.85],v:[84,'ff',[38,-166,30,-160,.06,.2],[46,-166,22,-160,.06,.2],[78,-204,_,_,-.02,-.05]]},
 nevio:{p:[1.2,8,22,3,.36,.16,'rema'],e:[1.1,.65],v:[72,'oo',[34,-238,_,_,.2,.05],[34,-242,22,-236,.18,-.05]]},
 cerotti:{p:[1,22,0,4,.04,.02,'pancia+petto'],e:[1,1],v:[80,'pf',[46,-220,_,_,-.04,.05],[52,-230,_,_,-.06,-.12]]},
 tex:{p:[1.2,36,3,9,-.06,.1,'anca+tasca'],e:[.8,.85],v:[84,'po',[70,-178,_,_,-.08,-.04],[66,-206,_,_,-.12,-.08],[70,-178,_,_,-.08,.02],[56,-122,_,_,-.1,.05]]},
 wanda:{p:[.84,30,0,6,-.04,.2,'onda+gonna'],e:[.9,.65],v:[76,'oo',[40,-204],[48,-216],[40,-202],[48,-216],[40,-204]]},
 ciro:{p:[1.24,34,6,6,.3,0,'telefono+corsa'],e:[1.35,.8],v:[84,'fp',[44,-168,30,-160,.14,.25],[44,-168,36,-164,.14,.25],[44,-168,28,-162,.14,.25],[44,-168,36,-162,.12,.2]]},
 greta:{p:[.9,14,0,2,-.1,.05,'comizio+dietro'],e:[.8,1.1],v:[84,'of',[32,-226,_,_,-.1,-.1],[32,-226,_,_,-.16,-.22]]},
 remo:{p:[.74,20,6,5,0,.26,'papera'],e:[.75,.65],v:[90,'of',[36,-248,_,_,.12,.04],[36,-248,_,_,.16,-.04]]},
 zoe:{p:[.86,24,0,11,0,.1,'console'],e:[1.1,.6],v:[84,'fo',[28,-258,_,_,-.04],[30,-232],[28,-260,_,_,-.04],[30,-234]]},
 lavastov:{p:[.86,24,0,1,0,0,'robot'],e:[1.6,1.3],v:[90,'oo',[66,-186,-56,-186,0,.3],[66,-132,-56,-186,0,-.3],[66,-186,-56,-132,0,.3]]},
 zorp:{p:[.8,0,0,0,.02,0,'ali',1],e:[.65,.6],v:[90,'pp',[28,-246,-14,-248,.04,.1],[28,-246,-14,-248,-.04,-.14]]},
 mascella:{p:[.92,40,24,3,.44,0,'zampe'],e:[1.2,.8],v:[96,'oo',[34,-196,_,_,.34,.25],[38,-206,_,_,.32,.2],[34,-194,_,_,.34,.28],[40,-216,_,_,.3,.1]]},
 mannaggia:{p:[1.22,34,8,7,.26,.06,'lupo'],e:[1.1,.75],v:[110,'oo',[66,-122,-56,-120,-.04,-.42],[72,-126,-62,-124,-.12,-.52]]},
 costola:{p:[.7,12,0,5,.1,.2,'zombi'],e:[1.25,.5],v:[84,'oo',[30,-240,-10,-242,_,.32],[30,-244,-10,-246,_,-.32],[30,-240,-10,-242,_,.1]]},
 piumino:{p:[.96,34,6,13,.22,.26,'gorilla'],e:[.75,.5],v:[110,'ff',[34,-172,-30,-150,-.08,-.12],[30,-150,-34,-174,-.1,-.16],[34,-172,-30,-150,-.08,-.12],[92,-206,-86,-204,-.16,-.3]]},
 brace:{p:[.9,26,2,7,-.04,.14,'coda'],e:[1,.7],v:[80,'oo',[38,-220,_,_,-.02,.1],[46,-220,_,_,.06,.04],[78,-204,_,_,.02,-.05]]},
 tentacoli:{p:[.8,22,24,5,.02,.1,'chele'],e:[.8,.5],v:[84,'po',[32,-236,_,_,.02,.05],[54,-238,_,_,-.06,-.1],[58,-226,_,_,-.04,0]]},
 direttore:{p:[.92,16,0,3,-.12,.04,'telefono+dietro'],e:[.85,1.1],v:[96,'ff',[34,-224,_,_,-.06,-.05],[34,-224,_,_,-.08,-.08],[62,-206,_,_,-.16,-.2]]}};
Object.assign(PORT,PORT_NUOVI);
{const nuove={otto:'idraulico',pino:'vigile',bacchetta:'preside',nina:'pilota',colombella:'illusione',direttore:'sigaro',cerotti:'cartella',wanda:'liscio',zoe:'console',greta:'pensiero',zorp:'antenne',mannaggia:'artigli',piumino:'yetione',nives:'meteo',brace:'grigliata',tentacoli:'cattedra'};
for(const id in nuove)CASA[id].idle=nuove[id];for(const id in PORT)if(CASA[id])CASA[id].walk=passoNuovo('p_'+id,PORT[id].p)}
// Secondo gesto di ogni mossa: ognuno fonde la mossa principale con un'altra dello stesso tipo, e la coppia è solo sua
const CAMPI=['crouch','jump','block','hit','cast','lob','rush','upper','spin','dive','low','air','dash','back','rise','lose'],COLPI_=['slp','shp','slk','shk'];
const artoDi=p=>{let b=6,m=-1;for(const k of[6,8,10,12]){const v=k<10?p[k]:p[k]+(p[k+1]<-30?20:-10);if(v>m){m=v;b=k}}return b};
const simili=(a,b)=>{const p=HITS[a][1],q=HITS[b][1],k=artoDi(p);return a!==b&&k===artoDi(q)&&Math.abs(p[k+1]-q[k+1])<72};
const sorte=(k,n)=>{let h=2166136261;for(const q of k)h=Math.imul(h^q.charCodeAt(0),16777619)>>>0;return(h>>>5)%n};
{const usate={},scegli=(cat,primo,lista,id)=>{const U=usate[cat]||(usate[cat]={});let b=null,m=1e9;const z=sorte(id+cat,Math.max(1,lista.length));for(let i=0;i<lista.length;i++){const x=lista[(i+z)%lista.length],n=U[primo+'>'+x]||0;if(n<m){m=n;b=x}}if(b!==null)U[primo+'>'+b]=(U[primo+'>'+b]||0)+1;return[b??primo,.3+.12*(m%2)]};
 for(const id in CASA){const m=CASA[id],a=m.altro={h:{},k:{}};for(const c of CAMPI){const l=Object.keys(TAB[c]).filter(x=>x!==String(m[c]));[a[c],a.k[c]]=scegli(c,m[c],l,id)}
  for(const c of COLPI_){const l=Object.keys(HITS).filter(x=>simili(m.h[c],x));[a.h[c],a.k[c]]=scegli(c,m.h[c],l,id)}[a.win]=scegli('win',m.win,Object.keys(WINS).filter(w=>w!==m.win),id)}
 // entrate in scena: chi ha la stessa la accorcia e la chiude con il proprio vezzo
 const E={};for(const id in CASA){const m=CASA[id],e=m.intro;if(!E[e]){E[e]=1;continue}const f0=ENTRATE[e],k='e_'+id;ENTRATE[k]=(t,q)=>{if(t<46)return f0(t*1.8,q);return vezzoSu(q,PORT[id].v,(t-46)/42)};m.intro=k}}
// il vezzo sopra la posa di guardia; u va da 0 a 1
function vezzoSu(q,v,u){if(u<=0||u>=1)return q;const K=v.slice(2),n=K.length,x=u*(n+1)-.5,i=clamp(Math.floor(x),0,n-1),k=clamp(ease(clamp(x-i,0,1)),0,1),A=K[i],B=K[Math.min(n-1,i+1)],a=ease(clamp(Math.min(u,1-u)*v[0]/20,0,1)),o=q.slice(),I=[6,7,8,9,2,5,1,10,11];
 for(let j=0;j<9;j++){const y=A[j]??_,z=B[j]??_;if(y===_&&z===_)continue;const h=I[j],p=y??q[h],r=z??q[h];o[h]=lerp(q[h],lerp(p,r,k),a)}o._r=undefined;delete o._r;return o}
for(const id in PORT)PORT[id].v[0]=Math.round(PORT[id].v[0]*1.3);
// Personaggi creati: stessa ricchezza, ricavata da nome e identità
const GESTI=Object.keys(PORT).filter(k=>!['costola','zorp','mannaggia','lavastov','mattonella'].includes(k)),PASSI_B=Object.keys(PASSI).filter(k=>!k.startsWith('p_')&&!PASSI[k].fl),ARTI=['guardia','petto','tasca','telefono','pancia','comizio','dietro','valigia','rema','swag','papera','gorilla','corsa','coda','saluta','anca'];
const _pc=new Map();
function portDi(c){const casa=PORT[c.id];if(casa&&CASA[c.id])return casa;const key=(c.style||'')+'|'+(c.name||'')+'|'+(c.id||'');let r=_pc.get(key);if(r)return r;if(_pc.size>200){_pc.clear();for(const T of[GUARDIE,PASSI])for(const k in T)if(k[0]==='§')delete T[k]}const z=(n,q)=>sorte(key+n,q);r={v:PORT[GESTI[z('vezzo',GESTI.length)]].v,e:[.75+z('e',60)/100,.6+z('z',50)/100]};_pc.set(key,r);return r}
{const m0=movOf;movOf=function(c){const m=m0(c);if(CASA[c.id]===m||m.altro&&GUARDIE[m.idle]&&PASSI[m.walk])return m;const key=(c.style||'')+'|'+(c.name||'')+'|'+(c.id||''),z=(n,q)=>sorte(key+n,q),S=STILE[c.style]||STILE.velocita;portDi(c);
  const i1=m.i0||(m.i0=m.idle),w1=m.w0||(m.w0=m.walk),G=S.idle.split('/'),A=GUARDIE[i1],B=GUARDIE[G[(G.indexOf(i1)+1+z('g',Math.max(1,G.length-1)))%G.length]]||A,k=.22+z('gk',26)/100;
  GUARDIE['§'+key]=[lerp(A[0],B[0],k),mix(A[1],B[1],k),A[2],A[3],A[4],A[5]];m.idle='§'+key;
  const P1=PASSI[w1],P2=PASSI[PASSI_B[z('p',PASSI_B.length)]],q=.3,L=n=>lerp(P1[n]||0,P2[n]||0,q),n=P1.fl?P1.a:ARTI[z('a1',ARTI.length)]+'+'+ARTI[z('a2',ARTI.length)];m.walk=passoNuovo('§'+key,[Math.max(.6,L('s')),L('l'),L('y'),L('b'),clamp(L('le'),-.16,.6),L('sw')+z('sw',8)/100,n,P1.fl]);
  const a=m.altro={h:{},k:{}};for(const c2 of CAMPI){const l=Object.keys(TAB[c2]).filter(x=>x!==String(m[c2]));a[c2]=l[z('x'+c2,l.length)];a.k[c2]=.25+z('k'+c2,20)/100}
  const h=schoolOf(c);m.h2={};for(const c2 of COLPI_){const l=Object.keys(HITS).filter(x=>HITS[x]===h[c2]||0),b0=l[0];const s=b0?Object.keys(HITS).filter(x=>simili(b0,x)):[];a.h[c2]=s.length?s[z('h'+c2,s.length)]:_;a.k[c2]=.2+z('kh'+c2,28)/100}
  a.win=Object.keys(WINS)[z('win',Object.keys(WINS).length)];return m}}
// Fusione: la stessa posa calcolata con il secondo gesto, senza toccare rotazioni e allunghi
let ALTRO=0;
{const m1=movOf,cache=new WeakMap();movOf=function(c){const m=m1(c);if(!ALTRO||!m.altro)return m;let r=cache.get(m);if(!r){r={...m,...m.altro,h:{...(m.h||{}),...m.altro.h}};cache.set(m,r)}return r};
 const h0=hitDi,v0=vinceDi;hitDi=function(c,mv){if(ALTRO){const a=m1(c).altro?.h[mv];if(a)return HITS[a]}return h0(c,mv)};
 vinceDi=function(c){const A=v0(c);if(!ALTRO)return A;return WINS[m1(c).altro?.win]||A};
 const p1=poseOf,lim=new Map();
 // due mosse si fondono solo se colpiscono con lo stesso arto e a un'altezza vicina
 const vicine=(c,mv,A,B)=>{const k=(c.id||'')+(c.name||'')+(c.style||'')+mv;let r=lim.get(k);if(r===undefined){if(lim.size>4000)lim.clear();const f={c,mv,st:'atk',i:0,y:mv[0]==='j'||/^sp/.test(mv)?-60:0,dir:1,hp:1},M=MV[mv],t=M?.s?M.s+1:18;f.t=t;let a,b;ALTRO=0;a=p1(f,0);ALTRO=1;b=p1(f,0);ALTRO=0;const q=artoDi(a);r=q===artoDi(b)&&Math.abs(a[q+1]-b[q+1])<80&&a[q]>70===b[q]>70;lim.set(k,r)}return r};
 // firma: inclinazione, testa e mani leggermente proprie in ogni gesto; l'arto che colpisce non si sposta
 const FI=new Map(),firma=(c,p,atk)=>{const k=(c.id||'')+(c.name||'')+(c.style||'');let r=FI.get(k);if(!r){const v=(n,a)=>(sorte(k+n+'f',1001)/500-1)*a;r=[v(1,.09),v(2,5),v(3,.13),v(4,14),v(5,16),v(6,14),v(7,16),v(8,7)];if(FI.size>400)FI.clear();FI.set(k,r)}const o=p.slice(),q=atk?artoDi(p):-1;if(p.fa)o.fa=p.fa;o[2]+=r[0]*(atk?.6:1);o[1]=Math.min(-18,o[1]+r[1]);o[5]+=r[2];o[3]+=r[7]*.6;if(q!==6){o[6]+=r[3];o[7]=Math.min(-4,o[7]+r[4])}if(q!==8){o[8]+=r[5];o[9]=Math.min(-4,o[9]+r[6])}/* il pugno arriva a braccio disteso */if(q===6||q===8)o[q]+=22*clamp((o[q]-92)/22,0,1);return o};
 const ritmo=c=>.82+sorte((c.id||'')+(c.name||'')+'r',46)/100;
 poseOf=function(f,time,ph=0){if(f.st==='win')time*=ritmo(f.c);const p=corpo(f,time,ph),st=f.st;return f.c.dummy||f.c.out?.t==='tv'||p._r||!['crouch','air','block','cblock','hit','dash','bdash','rise','lose','win','atk'].includes(st)||f.mv==='thr'&&st==='atk'?p:firma(f.c,p,st==='atk')};
 const corpo=function(f,time,ph=0){const A=p1(f,time,ph),c=f.c;if(c.dummy||c.out?.t==='tv'||A._r)return A;const st=f.st;if(st==='idle'||st==='walk'||st==='back'||st==='down'||st==='ko'||st==='grab')return A;const a=movOf(c).altro;if(!a)return A;
  if(st==='win'){const w=Math.floor(time/130)%2;f._wf=w;if(!w)return A;ALTRO=1;try{return p1(f,time,ph)}finally{ALTRO=0}}
  const cat={crouch:'crouch',air:'jump',block:'block',cblock:'block',hit:'hit',dash:'dash',bdash:'back',rise:'rise',lose:'lose'}[st];let k;
  if(st==='atk'){if(f.mv==='thr')return A;if(!vicine(c,f.mv))k=0;else{const s=f.mv==='sup'?'rush':/^sp/.test(f.mv)?{proj:'cast',lob:'lob',rush:'rush',upper:'upper',spin:'spin',dive:'dive'}[c.sp[+f.mv[2]]?.k]:f.mv[0]==='s'?f.mv:f.mv[0]==='c'?'low':'air';k=a.k[s]??.3}}else if(!cat)return A;else k=a.k[cat];
  let o=A;if(k){ALTRO=1;let B;try{B=p1(f,time,ph)}finally{ALTRO=0}if(Math.abs(A[14])<.05&&Math.abs(B[14])<.05){o=mix(A,B,k);if(A.fa)o.fa=A.fa}}
  // la mano che non colpisce torna verso la guardia di casa: si riconosce chi è anche dal colpo
  if(st==='atk'&&Math.abs(A[14])<.05){if(o===A)o=A.slice();const G=GUARDIE[movOf(c).idle][1],q=artoDi(o);for(const h of[6,8])if(h!==q&&o[h]<84){o[h]=lerp(o[h],G[h],.38);o[h+1]=lerp(o[h+1],G[h+1],.38)}o[2]+=(G[2]||0)*.16;o[5]+=(G[5]||0)*.3}
  o[11]=Math.min(0,o[11]);o[13]=Math.min(0,o[13]);return o};
 // guardia con vezzo ogni pochi secondi, solo da fermi
 const i1=idlePose;idlePose=function(f,time){const q=i1(f,time);f._vz='';if(ALTRO||f.c.dummy)return q;const v=portDi(f.c).v,per=300+sorte((f.c.id||'')+(f.c.name||'')+'t',170),x=((time%per)+per)%per-(per-v[0]);if(x<=0||f.st==='idle'&&f.hp!==undefined&&f.t<x+8||f.st&&f.st!=='idle')return q;f._vz=x>5&&x<v[0]-6?v[1]:'';return vezzoSu(q,v,x/v[0])};
 const h1=handsOf;handsOf=function(f){const h=h1(f);if(GLOVED(f.c))return h;if(f.st==='idle'&&f._vz){return[f._vz[0],f._vz[1]]}if((f.st==='walk'||f.st==='back')&&PASSI[movOf(f.c).walk]?.o){h[0]=h[1]='o'}if(f.st==='win'&&f._wf){ALTRO=1;const w=vinceDi(f.c)(0);ALTRO=0;h[0]=w[1];h[1]=w[2]}return h}}
// prontezza e molleggio: li legge view.js
const elastico=f=>f.c.out?.t==='tv'?[1,1]:portDi(f.c).e;

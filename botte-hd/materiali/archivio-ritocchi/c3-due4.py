exec(open('/home/claude/c3/due1.py').read().split("ed('rilievo.js'")[0])
ed('espressioni.js',[("Math.max(Math.max(0,M.mS)*.75,M.nS*.8,M.mO*.45,gray?.5:.12)","Math.max(Math.max(0,M.mS)*.36,M.nS*.8,M.mO*.34,gray?.5:.12)")])
ed('figura.js',[
("const gx=Math.max(B.g[0]*.55+w*.9,H+fl*.45),qx=Math.min(A.g[0]*.55-w*.9,-H-fl*.45);","const gx=Math.max(B.g[0]*.62+w*1.1,H+fl*.45),qx=Math.min(A.g[0]*.62-w*1.1,-H-fl*.45);"),
("return{K:B.gin?[","const KJ=(q,b,f)=>q&&(q[0]-lerp(f,b[0],clamp(q[1]/(b[1]||1),0,1)))*Math.sign(f)>2?q:null;return{K:KJ(B.gin?["),
("B.g[1]-(B.vx+B.ux)*.5*w]:null,J:A.gin?[","B.g[1]-(B.vx+B.ux)*.5*w]:null,R,H),J:KJ(A.gin?["),
("A.g[1]+(A.vx+A.ux)*.5*w]:null,R,","A.g[1]+(A.vx+A.ux)*.5*w]:null,Q,-H),R,"),
])
ed('scene.js',[
("// --- cottura degli strati ---\n","""// --- superfici fotografiche delle arene 2D: si applicano una volta sola mentre si prepara la scena, in partita non costano nulla ---
// m muri e oggetti [materiale, grandezza, forza], s pavimento [materiale, grandezza, forza], c cielo dipinto [orizzonte nell'immagine, dove cade nella scena], v togli il disco piatto del sole
const SUPERFICI={salotto:{m:['velluto',220,.28],s:['parquet',150,.55]},aula:{m:['legno',230,.5],s:['tappeto',110,.5]},tappeto:{m:['pietra',330,.22],s:['tappeto',110,.5]},lido:{m:['assi',240,.32],s:['sabbia',190,.75]},piazza:{m:['intonaco',300,.75]},
 tetti:{m:['intonaco',300,.7],c:[.93,470]},metro:{m:['piastrelle',150,.5],s:['lastre',170,.5]},ring:{m:['intonaco',280,.3],s:['moquette',200,.35]},cucina:{m:['piastrelle',150,.4]},castello:{m:['roccia',260,.55],s:['pietra',240,.4]},
 luna:{m:['roccia',260,.4],s:['roccia',240,.55]},neve:{m:['assi',230,.4],s:['neve',220,.8],c:[.9,520]},giungla:{m:['roccia',260,.5],s:['erba',170,.8]},galeone:{m:['assi',230,.6],s:['assi',190,.55],c:[.86,392]},disco:{m:['metallo',260,.3],s:['marmo',260,.4]},
 lunapark:{m:['velluto',240,.3],s:['terra',220,.75],c:[.9,520]},cantiere:{m:['metallo',260,.3],s:['terra',200,.8],c:[.9,500],v:1},fondale:{m:['roccia',250,.45],s:['sabbia',200,.75]},cimitero:{m:['roccia',240,.6],s:['terra',210,.75],c:[.9,540]},
 ufficio:{m:['intonaco',300,.4],s:['moquette',190,.5]},vulcano:{m:['roccia',240,.6],s:['lava',230,.55],c:[.9,540]},western:{m:['assi',210,.62],s:['terra',200,.85],c:[.92,560],v:1},stadio:{m:['metallo',260,.25],s:['erba',160,.7],c:[.93,430]},super:{m:['intonaco',300,.3],s:['piastrelle',170,.45]}};
const Trame2={im:{},att:{},
 carica(k,u,grigio){return this.att[k]||(this.att[k]=new Promise(ok=>{const i=new Image();i.onload=()=>{try{this.im[k]=grigio?this.grigia(i):i}catch(e){console.warn('superficie',k,e.message)}ok()};i.onerror=()=>{delete this.att[k];ok()};i.src=u}))},
 // solo il disegno del materiale, senza colore e a luminosità media: il colore resta quello dell'arena
 grigia(i){const n=512,c=mk(n,n),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,n,n);const d=g.getImageData(0,0,n,n),D=d.data;let s=0;for(let k=0;k<D.length;k+=4)s+=D[k]=D[k]*.35+D[k+1]*.5+D[k+2]*.15;const m=s/(D.length/4)||1;for(let k=0;k<D.length;k+=4)D[k]=D[k+1]=D[k+2]=clamp(D[k]/m*128,0,255);g.putImageData(d,0,0);return c},
 per(id){const S=SUPERFICI[id];if(!S)return Promise.resolve();const L=[];for(const q of[S.m,S.s])if(q)L.push(this.carica(q[0],'img/tr/'+q[0]+'.webp',1));if(S.c)L.push(this.carica('cielo:'+id,'img/cieli/'+id+'.webp'));for(const k in this.im)if(k.startsWith('cielo:')&&k!=='cielo:'+id){delete this.im[k];delete this.att[k]}return Promise.all(L)},
 pronte(id){const S=SUPERFICI[id];return!S||[S.m?.[0],S.s?.[0],S.c&&'cielo:'+id].every(k=>!k||this.im[k])},
 // pavimento in prospettiva: righe sempre più larghe verso chi guarda
 suolo(g,id,w,h){const s=SUPERFICI[id]?.s,im=s&&this.im[s[0]];if(!im)return;const u=h/VH,y0=562*u,oz=440*u,P=g.createPattern(im,'repeat'),st=Math.max(1,Math.round(u*1.5));g.save();g.globalCompositeOperation='hard-light';g.fillStyle=P;for(let y=y0;y<h;y+=st){const d=(y-oz)/(h-oz),k=s[1]*u*1.5/512*d;P.setTransform(new DOMMatrix([k,0,0,k*.5,w/2,y-(900*u/d%(512*k*.5))]));g.globalAlpha=s[2]*clamp((y-y0)/(24*u),0,1);g.fillRect(0,y,w,st)}g.restore()}};
// --- cottura degli strati ---
"""),
("function cuoci(id,R){const A=aria(id),strati=[],luce=Rilievo.pronto();gente();","function cuoci(id,R){const A=aria(id),strati=[],luce=Rilievo.pronto(),SU=SUPERFICI[id]||{},cl=SU.c&&Trame2.im['cielo:'+id],fm=SU.m&&Trame2.im[SU.m[0]];let fatto=0;gente();"),
("fine(g);for(const m of['fill','fillRect','stroke','strokeRect']){const f=g[m]||CP[m];g[m]=function(...q){this._sp=1;return f.apply(this,q)}}",
 "fine(g);for(const m of['fill','fillRect','stroke','strokeRect']){const f=g[m]||CP[m];g[m]=function(...q){this._sp=1;return f.apply(this,q)}}if(!strati.length&&cl){const f=g.fillRect;g._c0=1;g.fillRect=function(...q){if(!fatto&&typeof this.fillStyle==='object'&&q[2]>=VW){fatto=1;this._sp=1;const iw=cl.width,ih=cl.height,s=Math.max(W/iw,SU.c[1]/(SU.c[0]*ih)),y=SU.c[1]-SU.c[0]*ih*s;f.apply(this,q);CP.drawImage.call(this,cl,(W-iw*s)/2,y,iw*s,ih*s);return}return f.apply(this,q)}}"),
("ell=function(g,...q){if(g._sp===0)g._sp=1;ell0(g,...q)};","ell=function(g,...q){if(cl&&SU.v&&(kind0==='c'?g._c0:g._n)&&q[2]===q[3]&&q[2]>60)return;if(g._sp===0)g._sp=1;ell0(g,...q)};"),
("try{passa('c',sp);if(luce)passa('n',sp)}finally","let kind0='c';try{passa('c',sp);kind0='n';if(luce)passa('n',sp)}finally"),
("{bg:1,luce:A.l,seed:li*13+si}","{bg:1,luce:A.l,seed:li*13+si,foto:fm&&{img:fm,s:SU.m[1]*(.6+.4*st.k),k:SU.m[2]}}"),
("g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);S.c.width=1;","g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);if(st.k===1)Trame2.suolo(g,id,w,h);S.c.width=1;"),
("const cielo=(g,A,cam,t)=>{if(!A.nubi)return;","const cielo=(g,A,cam,t,id)=>{if(!A.nubi||SUPERFICI[id]?.c&&Trame2.im['cielo:'+id])return;"),
("if(!i&&QUAL.aria)cielo(g,A,cam,t);","if(!i&&QUAL.aria)cielo(g,A,cam,t,id);"),
])
ed('rilievo.js',[("a*=mix(vec3(1.),te*vec3(1.),ph);","a*=mix(vec3(1.),te*2.,ph);")])
ed('avvio.js',[("V.paint=function(g,adv){if(!TRE.attivo()||this.no3||this.pre===2)return p3.call(this,g,adv);",
"""V.paint=function(g,adv){
 // 2D: si aspettano le superfici dell'arena, al massimo tre secondi, poi si parte comunque
 if(!TRE.attivo()&&!this.no3&&this.pre!==2){const t=performance.now();if(!this.t2){this.t2=t;Trame2.per(this.stage).then(()=>{this.t2=-1e9;const s=_scena[this.stage];if(s&&!s.foto)delete _scena[this.stage]})}if(t-this.t2>3000){this.pre=2}else{Grafica.quiete?.(1500);schermataCarico(g,this,clamp((t-this.t2)/900,.1,.9));if(this.m.phase==='intro')this.m.pt=0;this.seen=this.m.evs.at(-1)?.[0]??this.seen;return}}
 if(!TRE.attivo()||this.no3||this.pre===2)return p3.call(this,g,adv);""")])
s=open(D+'scene.js',encoding='utf8').read()
s=s.replace("_scena[id]=cuoci(id,scalaScena())}","(_scena[id]=cuoci(id,scalaScena()),_scena[id].foto=Trame2.pronte(id),_scena[id])}",1);open(D+'scene.js','w',encoding='utf8').write(s)

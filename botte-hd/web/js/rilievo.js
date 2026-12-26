// ---------- Motore di luce: trasforma i disegni piatti in figure con volume ----------
// Ogni figura si disegna due volte: una a colori e una in una "mappa dei pezzi" (numero del pezzo, materiale, rilievo fine).
// Uno shader WebGL ricava da questa mappa la curvatura di ogni pezzo e calcola luce, ombre, riflessi e bordo luminoso.
const MAT={stoffa:0,pelle:1,capelli:2,cuoio:3,metallo:4,vetro:5,pelo:6,muro:7};
const CP=CanvasRenderingContext2D.prototype;
let MATF=null,PELLE='',PELLEM=1,_nid=0; // materiale forzato, colore della pelle di chi si sta disegnando, ultimo pezzo
const METALLI=new Set(['#f0b92c','#ffcf1f','#9aa3ad','#9aa3b5','#c9a24a','#d8d8d8','#cfd8e6']);
const esa=c=>typeof c==='string'&&c.length===7&&c[0]==='#';
// La pelle resta pelle anche negli arti dietro, che sono un po' più scuri
let _pk='',_pa='',_pb='';function ePelle(col){if(!PELLE)return false;if(_pk!==PELLE){_pk=PELLE;_pa=shade(PELLE,-.2);_pb=shade(PELLE,-.22)}return col===PELLE||col===_pa||col===_pb}
function materia(col){return MATF??(ePelle(col)?PELLEM:METALLI.has(col)?MAT.metallo:MAT.stoffa)}
function pezzo(){return _nid=(_nid+1)%4096}
// Trama della stoffa, nei bit liberi del materiale: 0 tela, 1 jeans, 2 maglia, 3 fascia piatta (senza rigonfiamento)
let PIATTO=0,TRAMA=new Map(),LUCIDI=new Set();const _senza=[TRAMA,LUCIDI],_stoffe=new WeakMap();
function tinta(m,s=0){return`rgb(${(_nid*67)%247+8},${m*32+4+8*s},96)`}
function tintaDi(col){let m=materia(col);if(m===0&&LUCIDI.has(col))m=MAT.cuoio;return tinta(m,PIATTO?3:m===0?TRAMA.get(col)||0:0)}
// Prima di disegnare un lottatore: di che stoffa sono i suoi colori
function stoffe(c){if(!c){[TRAMA,LUCIDI]=_senza;return}const O=c.out,s0=_stoffe.get(O);if(s0){[TRAMA,LUCIDI]=s0;return}TRAMA=new Map();LUCIDI=new Set();_stoffe.set(O,[TRAMA,LUCIDI]);const T=O.t,m=(k,s)=>{if(esa(k))for(const d of[0,-.2,-.22,-.12,.12,-.1,.1,-.14,.14,-.16])TRAMA.set(d?shade(k,d):k,s)};
 if(esa(O.pants)&&!['suit','tailleur','dress','cardigan','boxer','gi','armatura'].includes(T)){const[r,v,b]=hex2rgb(O.pants);if(b>r+8&&b>=v)m(O.pants,1)}
 if(['sweater','cardigan','hoodie','poncho'].includes(T))m(O.c1,2);if(T==='salopette')m(O.c2,1);
 if(T==='jacket')for(const d of[0,-.2,-.22,-.12,.12,-.14,.14])LUCIDI.add(d?shade(O.c1,d):O.c1)}
// Riempie il tracciato corrente come pezzo solido
function solido(g,col,stesso){if(g._n){if(!stesso)pezzo();const a=g.globalAlpha;g.globalAlpha=1;g.fillStyle=tintaDi(col);CP.fill.call(g);g.globalAlpha=a}else{g.fillStyle=col;CP.fill.call(g)}}
function solco(g,w,k=.72){const v=Math.round(255*k);const o=g.globalCompositeOperation,s=g.strokeStyle,l=g.lineWidth,a=g.globalAlpha;g.globalAlpha=1;g.globalCompositeOperation='multiply';g.strokeStyle=`rgb(255,255,${v})`;g.lineWidth=w;CP.stroke.call(g);g.globalCompositeOperation=o;g.strokeStyle=s;g.lineWidth=l;g.globalAlpha=a}
// Contesto a colori con contorni sottili / contesto della mappa
function fine(g){if(g._c)return g;g._c=1;
 g.stroke=function(p){const w=this.lineWidth,s=this.strokeStyle,a=this.globalAlpha;if(MATF===MAT.capelli&&w>=5&&w<=6)return;if(s===INK){this.lineWidth=w>7.5?Math.max(.8,w-6.2):Math.max(.8,w*.5);this.globalAlpha=a*(w>7.5?1:.72)}p?CP.stroke.call(this,p):CP.stroke.call(this);this.lineWidth=w;this.globalAlpha=a};
 g.strokeRect=function(...q){const w=this.lineWidth,a=this.globalAlpha;if(this.strokeStyle===INK){this.lineWidth=Math.max(.8,w*.4);this.globalAlpha=a*.7}CP.strokeRect.apply(this,q);this.lineWidth=w;this.globalAlpha=a};return g}
function mappa(g,sfondo){if(g._n)return g;g._n=1;g._bg=!!sfondo;const no=()=>{};
 const raso=(c,f,...q)=>{const s=c.fillStyle;if(typeof s==='string'&&s[0]==='#'){if(c.globalAlpha<.6)return;pezzo();c.fillStyle=tinta(materia(s));f.apply(c,q);c.fillStyle=s}else if(typeof s==='object'){c.fillStyle='rgb(4,240,96)';f.apply(c,q);c.fillStyle=s}};
 g.fill=function(p){if(this._bg)raso(this,CP.fill,...(p?[p]:[]));else if(this.fillStyle===PELLE&&!p&&this.globalAlpha>.6){solido(this,PELLE);this.fillStyle=PELLE}};
 g.fillRect=function(...q){if(this._bg)raso(this,CP.fillRect,...q)};
 g.fillText=function(...q){if(this._bg)raso(this,CP.fillText,...q)};g.strokeText=no;g.drawImage=no;
 g.strokeRect=function(...q){this.beginPath();this.rect(...q);solco(this,2,.6)};
 g.stroke=function(){const s=this.strokeStyle,w=this.lineWidth;if(MATF===MAT.capelli&&w>=5&&w<=6)return;if(s===INK){if(w<7.5)solco(this,Math.max(1.2,w*.55),.62);return}if(w>=5.5&&esa(s)&&this.globalAlpha>.5){pezzo();{const p=PIATTO;if(MATF==null)PIATTO=1;this.strokeStyle=tintaDi(s);PIATTO=p}CP.stroke.call(this);this.strokeStyle=s}else if(this.globalAlpha>.3)solco(this,Math.max(1.2,w*.8),.78)};return g}
// --- primitive riscritte: stesso nome e stessi argomenti di prima, senza contorno a fumetto ---
ink=function(g,col,w=OL){const pelo=col&&MATF===MAT.capelli&&w>=OL&&esa(col);if(g._n){if(col)solido(g,col);solco(g,1.4,.7);if(pelo)ciocche(g,col);return}if(col){g.fillStyle=col;CP.fill.call(g)}
 g.strokeStyle=esa(col)?shade(col,-.55):'rgba(24,14,12,.5)';g.lineWidth=col?Math.min(w,1.1):Math.min(w*.3,1.2);g.lineJoin=g.lineCap='round';CP.stroke.call(g);g.strokeStyle=INK;if(pelo)ciocche(g,col)};
ell=function(g,x,y,rx,ry,col,rot=0,ol=0){rx=Math.max(0,rx);ry=Math.max(0,ry);if(g._n){if(g.globalAlpha>.55&&(esa(col))&&(rx>2.2||ol)){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);solido(g,col)}g.fillStyle=col;return}
 if(ol){const e=Math.min(1,ol*.3);g.fillStyle=esa(col)?shade(col,-.55):INK;g.beginPath();g.ellipse(x,y,rx+e,ry+e,rot,0,TAU);CP.fill.call(g)}g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);CP.fill.call(g)};
cap=function(g,a,b,r1,r2){const d=Math.atan2(b[1]-a[1],b[0]-a[0]);g.beginPath();g.arc(a[0],a[1],Math.max(0,r1),d+Math.PI/2,d-Math.PI/2);g.arc(b[0],b[1],Math.max(0,r2),d-Math.PI/2,d+Math.PI/2);g.closePath();if(g._n){const s=g.fillStyle;if(s===INK&&!g._bg)return;solido(g,s,g._same);g.fillStyle=s}else CP.fill.call(g)};
// Ciocche: linee fini che seguono la caduta dei capelli (o della barba), dentro la forma appena riempita
let BARBA=null;
function ciocche(g,col){g.save();CP.clip.call(g);g.lineCap='round';const L=(o,n)=>{g.beginPath();for(let i=0;i<n;i++){const u=(i+o)/n,j=Math.sin(i*12.9+o*7)*3;if(BARBA){const[x,y]=BARBA,q=(u*2-1);g.moveTo(x+q*52+j,y-34+Math.abs(q)*-14);g.quadraticCurveTo(x+q*50+j,y+18,x+q*26+j*1.6,y+110)}else{const a=u*2-1,x=a*62;g.moveTo(a*14,-92+Math.abs(a)*8);g.bezierCurveTo(x*1.15+j,-84,x*1.32+j,-34,x*1.12+j*1.5,96)}}};
 if(g._n){L(.5,17);solco(g,2.2,.8)}else{g.strokeStyle=shade(col,-.55);g.globalAlpha*=.42;g.lineWidth=1.1;L(.2,30);CP.stroke.call(g);g.strokeStyle=shade(col,.42);g.globalAlpha*=.8;g.lineWidth=.9;L(.65,26);CP.stroke.call(g)}g.restore()}
// Macchia morbida (solo colore) e gobba morbida (solo rilievo)
const _blob={};
function blob(col){if(_blob[col])return _blob[col];const c=mk(64,64),g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32),[r,v,b]=hex2rgb(col);for(let i=0;i<=8;i++){const t=i/8;q.addColorStop(t,`rgba(${r},${v},${b},${((1-t*t)**2).toFixed(3)})`)}g.fillStyle=q;g.fillRect(0,0,64,64);return _blob[col]=c}
function sfuma(g,x,y,rx,ry,col,a=1,rot=0){if(g._n)return;const o=g.globalAlpha;g.globalAlpha=o*a;if(rot){g.save();g.translate(x,y);g.rotate(rot);CP.drawImage.call(g,blob(col),-rx,-ry,rx*2,ry*2);g.restore()}else CP.drawImage.call(g,blob(col),x-rx,y-ry,rx*2,ry*2);g.globalAlpha=o}
function gobba(g,x,y,rx,ry,a=1,rot=0){if(!g._n)return;const o=g.globalAlpha,m=g.globalCompositeOperation;g.save();g.globalAlpha=Math.min(1,Math.abs(a));g.globalCompositeOperation='lighter';g.translate(x,y);if(rot)g.rotate(rot);CP.drawImage.call(g,blob('#000070'),-rx,-ry,rx*2,ry*2);g.restore();g.globalAlpha=o;g.globalCompositeOperation=m}
// ---------- Shader ----------
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS1=`precision highp float;varying vec2 v;uniform sampler2D N;uniform vec2 px;uniform float sc,bg;
void main(){vec4 q=texture2D(N,v);if(q.a<.5){gl_FragColor=vec4(.5,.5,0.,1.);return;}
 vec2 n=vec2(0.);float occ=0.,wt=0.;
 for(int j=0;j<5;j++){float r=j==0?1.8:j==1?4.5:j==2?9.:j==3?16.:27.;if(bg>.5)r*=.62;float w=j==0?.55:j==1?1.1:j==2?1.25:j==3?1.:.62;
  for(int i=0;i<9;i++){float a=(float(i)+float(j)*.37)*.69813;vec2 d=vec2(cos(a),sin(a));vec4 s=texture2D(N,v+d*r*sc*px);
   float df=s.a<.5?1.:step(.022,abs(s.r-q.r)+abs(s.g-q.g));n+=d*df*w;if(j<3&&s.a>.5)occ+=df;wt+=w;}}
 n/=wt*.36;float l=length(n);if(l>.98)n*=.98/l;gl_FragColor=vec4(n*.5+.5,occ/27.,1.);}`;
const FS2=`precision highp float;varying vec2 v;uniform sampler2D C,N,M,T,K;uniform vec2 px;uniform float sc,bg,fl,seed,tk;uniform vec2 ts;uniform vec3 kd,kc,ac,gc,rc,flc;uniform vec3 lp[4];uniform vec4 lc[4];
float vn(vec2 p){return texture2D(K,p/64.).a;}
void main(){vec4 c=texture2D(C,v);if(c.a<.01){gl_FragColor=vec4(0.);return;}vec3 a=c.rgb/c.a;vec2 vv=v;vec4 q=texture2D(N,v);if(q.a<.5&&bg<.5){for(int i=0;i<8;i++){float an=float(i)*.7854;vec2 t=v+vec2(cos(an),sin(an))*2.*px;vec4 z=texture2D(N,t);if(z.a>.5&&q.a<.5){q=z;vv=t;}}}
 vec2 u=v/px/sc; // unita' di disegno
 vec3 s=vec3(0.);float w=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y))*2.4*sc*px;vec4 z=texture2D(N,vv+o);float k=abs(z.r-q.r)+abs(z.g-q.g)<.022&&z.a>.5?1.:.03;s+=texture2D(M,vv+o).rgb*k;w+=k;}s/=w;
 float m=floor(q.g*7.97);if(q.a<.5)m=0.;
 vec2 e=vec2(1.6*sc*px.x,0.),e2=vec2(0.,1.6*sc*px.y);vec4 b1=texture2D(N,v-e),b2=texture2D(N,v+e),b3=texture2D(N,v-e2),b4=texture2D(N,v+e2);
 vec2 b=vec2((b1.b-b2.b)*step(.9,min(b1.a,b2.a)),(b3.b-b4.b)*step(.9,min(b3.a,b4.a)));b=clamp(b,-.22,.22);
 vec2 n2=s.xy*2.-1.;float sub=floor(fract(q.g*7.97)*4.);if(q.a<.5)sub=0.;if(bg<.5&&sub>2.5)n2*=.22;vec3 te=bg>.5?texture2D(T,u/ts).rgb:texture2D(K,u/64.).rgb;
 if(bg>.5&&q.r<.02&&q.g>.9){gl_FragColor=c;return;}
 float rough=vn(u*.9+seed)-.5,big=vn(u*.045+seed)-.5;vec2 mb=vec2(0.);float spc=.06,sh=10.;
 if(bg>.5){float mac=vn(u*.012+seed*3.)*.6+vn(u*.11+5.)*.4-.5;float vg=step(a.r*1.06,a.g)*step(a.b*1.1,a.g);float ph=tk*(1.-vg*.75);float mx=max(a.r,max(a.g,a.b));ph*=1.-.7*step(a.g*1.35,a.b)*step(.5*mx,mx-min(a.r,min(a.g,a.b)));a*=1.+mac*mix(.42,.20,ph)+rough*mix(.16,.05,ph);a*=mix(vec3(1.),te*2.,ph);a=mix(a,vec3(dot(a,vec3(.3,.59,.11))),.12);mb=vec2(vn(u*.35),vn(u*.35+9.))-.5;mb*=.16;spc=m==4.?.7:.08;sh=m==4.?28.:12.;}
 else if(m==0.){float we=(sub<.5?te.r:sub<1.5?te.g:sub<2.5?te.b:te.r)-.5;a*=1.+we*(sub>.5&&sub<2.5?.42:.13)+big*.07;mb=vec2(vn(u*.09+3.),vn(u*.09+17.))-.5;mb*=.24;spc=.05;sh=8.;}
 else if(m==1.){a*=1.+big*.07+rough*.05;a+=vec3(.03,-.008,-.012)*big*2.;mb=(vec2(vn(u*1.3),vn(u*1.3+7.))-.5)*.10;spc=.26;sh=16.;}
 else if(m==2.){a*=1.+rough*.12;spc=.34;sh=14.;}
 else if(m==3.){a*=1.+big*.12+rough*.10;mb=(vec2(vn(u*.7),vn(u*.7+5.))-.5)*.16;spc=.42;sh=22.;}
 else if(m==4.){a*=1.+rough*.06;spc=1.1;sh=34.;}
 else if(m==5.){spc=1.2;sh=60.;}
 else if(m==6.){float st=vn(vec2(u.x*.9+u.y*.35,u.y*.16));float s2=vn(vec2(u.x*1.9-u.y*.5,u.y*.3+4.));a*=.82+st*.24+s2*.16;mb=(vec2(st,s2)-.5)*.7;spc=.08;}
 vec3 n=normalize(vec3(n2*1.18+b*3.4+mb,.72-.18*dot(n2,n2)));
 float nl=dot(n,normalize(kd));vec3 df;
 if(m==1.&&bg<.5)df=clamp((vec3(nl)+vec3(.42,.24,.18))/vec3(1.42,1.24,1.18),0.,1.);else df=vec3(clamp((nl+.14)/1.14,0.,1.));
 vec3 amb=mix(gc,ac,n.y*.5+.5);float ao=1.-s.z*(bg>.5?.62:.5);
 vec3 col=a*(amb*ao+kc*df*mix(1.,ao,.55));
 vec3 hv=normalize(normalize(kd)+vec3(0.,0.,1.));float sp=pow(max(dot(n,hv),0.),sh)*spc;
 if(m==2.&&bg<.5){float tt=n.y*.9+n2.y*.3;sp=(exp(-pow((tt-.42)*5.,2.))*.5+exp(-pow((tt-.1)*7.,2.))*.18)*spc*1.6*(.6+vn(vec2(u.x*1.5,u.y*.2))*.8);}
 if(m==4.){float r=n.y*.5+.5;col*=.62;col+=a*(smoothstep(.52,.6,r)*.75+smoothstep(.2,.1,r)*.25);}
 col+=kc*sp*(m==4.?a+.3:vec3(1.));
 float fr=pow(1.-clamp(n.z,0.,1.),2.1);
 if(bg<.5){float bk=clamp(.35+.65*n.y,0.,1.)*(.55+.45*abs(n.x));col+=rc*fr*bk*(m==1.?.75:m==2.?.7:.8)*(1.-s.z*.7);col+=ac*fr*.10;}
 if(m==5.&&bg<.5)col=mix(col,a*1.04+kc*sp*.6,.72);
 for(int i=0;i<4;i++){if(lc[i].a>0.){vec3 L=vec3(lp[i].xy-u,lp[i].z);float d=length(L);L/=d;float at=lc[i].a/(1.+d*d*.00004);col+=lc[i].rgb*at*(a*.85+.15)*(max(dot(n,L),0.)+pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),20.)*spc*1.5);}}
 col=mix(col,flc,fl);col=max(col,0.);col=col/(1.+max(max(col.r,max(col.g,col.b))-.82,0.)*.75);
 gl_FragColor=vec4(min(col,1.)*c.a,c.a);}`;
function prog(gl,fs,vs=VS){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const u={};return{p,u:n=>u[n]===undefined?u[n]=gl.getUniformLocation(p,n):u[n]}}
function tela(gl,lin=true){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const f=lin?gl.LINEAR:gl.NEAREST;for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t}
function schermoGL(){const cv=mk(4,4),gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)return null;const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);return{cv,gl}}
const LUCE_BASE={kd:[.42,.74,.62],kc:[.95,.88,.78],ac:[.50,.53,.62],gc:[.30,.25,.24],rc:[.95,.85,.7]};
const Rilievo={ok:null,
 init(){this.ok=false;try{const s=schermoGL();if(!s)return;const{cv,gl}=s;this.cv=cv;this.gl=gl;this.a=prog(gl,FS1);this.b=prog(gl,FS2);this.C=tela(gl);this.N=tela(gl,false);this.M=tela(gl);this.F=gl.createFramebuffer();this.max=gl.getParameter(gl.MAX_TEXTURE_SIZE);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.ok=false});cv.addEventListener('webglcontextrestored',()=>{this.ok=null});this.ok=true}catch(e){console.warn('luce',e.message);this.ok=false}},
 pronto(){if(this.ok===null)this.init();return this.ok},
 // C colori, N mappa, sc pixel per unità di disegno; o: luce, luci puntiformi, sfondo
 rendi(C,N,sc,o={}){const gl=this.gl,W=C.width,H=C.height,L={...LUCE_BASE,...o.luce},d=o.dir||1;if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}
  const w2=Math.ceil(W/2),h2=Math.ceil(H/2);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.N);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,N);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.M);if(this.mw!==w2||this.mh!==h2){this.mw=w2;this.mh=h2;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w2,h2,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,this.F);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.M,0)}
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,this.F);gl.viewport(0,0,w2,h2);let p=this.a;gl.useProgram(p.p);gl.uniform1i(p.u('N'),1);gl.uniform2f(p.u('px'),1/W,1/H);gl.uniform1f(p.u('sc'),sc);gl.uniform1f(p.u('bg'),o.bg?1:0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.M);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.C);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,C);p=this.b;gl.useProgram(p.p);gl.uniform1i(p.u('C'),0);gl.uniform1i(p.u('N'),1);gl.uniform1i(p.u('M'),2);gl.activeTexture(gl.TEXTURE3);const ft=o.bg&&o.foto?.img;gl.bindTexture(gl.TEXTURE_2D,this.tess());gl.uniform1i(p.u('K'),3);if(ft){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.foto(ft))}gl.uniform1i(p.u('T'),ft?4:3);gl.uniform1f(p.u('tk'),ft?o.foto.k:0);gl.uniform2f(p.u('ts'),...(ft?[o.foto.s,o.foto.s]:[64,64]));gl.uniform2f(p.u('px'),1/W,1/H);gl.uniform1f(p.u('sc'),sc);gl.uniform1f(p.u('bg'),o.bg?1:0);gl.uniform1f(p.u('fl'),o.fl||0);gl.uniform1f(p.u('seed'),o.seed||0);
  gl.uniform3f(p.u('kd'),L.kd[0]*d,L.kd[1],L.kd[2]);for(const k of['kc','ac','gc','rc'])gl.uniform3fv(p.u(k),L[k]);gl.uniform3fv(p.u('flc'),o.flc||[1,1,1]);const P=new Float32Array(12),Q=new Float32Array(16);(o.punti||[]).slice(0,4).forEach((l,i)=>{P.set([l.x,H/sc-l.y,l.z||60],i*3);Q.set([...l.c,l.a],i*4)});gl.uniform3fv(p.u('lp[0]'),P);gl.uniform4fv(p.u('lc[0]'),Q);gl.drawArrays(gl.TRIANGLES,0,3);return this.cv},
 // Trame dei tessuti, calcolate qui una volta sola: rosso tela, verde jeans, blu maglia. Trasparenza: rumore morbido. Si ripetono senza giunture
 tess(){const gl=this.gl;if(this._t&&this._tg===gl&&gl.isTexture(this._t))return this._t;const n=256,D=new Uint8Array(n*n*4),r=rng(91),R=new Float32Array(n*n).map(()=>r()),S=(x,y)=>R[(y&255)*n+(x&255)],fr=v=>v-Math.floor(v);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,z=S(x,y)*.5+S(x+1,y)*.25+S(x,y+1)*.25-.5;
   const a=x/16,b=y/16,ov=(Math.floor(a)+Math.floor(b))&1,fa=Math.abs(fr(a)-.5)*2,fb=Math.abs(fr(b)-.5)*2;D[i]=clamp(128+(ov?1-fa*fa*1.5:1-fb*fb*1.5)*62-30+z*34,0,255);
   const t=fr((x+y*1)/16),k=S(x>>2,y>>4)-.5;D[i+1]=clamp(128+(Math.sin(t*TAU)*46)+k*46+z*40,0,255);
   const c=fr(x/32)*2-1,w=Math.abs(c),h=fr(y/21.3333-w*.62),v=Math.sin(h*Math.PI)*(1-Math.pow(Math.abs(w*2-1),2.4));D[i+2]=clamp(70+v*118+z*26,0,255);{const X=x>>2,Y=y>>2,q=t=>t*t*(3-2*t),a=q((x&3)/4),b=q((y&3)/4),V=(p,q)=>R[((q&63)*n)+(p&63)+n*70];D[i+3]=255*lerp(lerp(V(X,Y),V(X+1,Y),a),lerp(V(X,Y+1),V(X+1,Y+1),a),b)}}
  const t=this._t=gl.createTexture();this._tg=gl;gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);this.ripeti(t);return t},
 ripeti(t){const gl=this.gl;gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v)},
 // Superficie fotografica di un'arena: una sola alla volta, serve solo mentre si prepara la scena
 foto(im){const gl=this.gl;if(this._f?.im===im&&this._f.gl===gl)return this._f.t;if(this._f?.gl===gl)gl.deleteTexture(this._f.t);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);this.ripeti(t);this._f={im,gl,t};return t},
 // Disegna qualunque cosa con la luce: f(g) riceve un contesto già centrato
 tele:{},due(W,H,bg){const k=W+'x'+H+(bg?'b':'');let t=this.tele[k];if(!t){const q=bg?Object.keys(this.tele).filter(z=>z.endsWith('b')):Object.keys(this.tele).filter(z=>!z.endsWith('b')&&!this.tele[z].fisso);if(q.length>3)delete this.tele[q[0]];const c=mk(W,H),n=mk(W,H);t=this.tele[k]={c,n,gc:fine(c.getContext('2d')),gn:mappa(n.getContext('2d'),bg)}}return t},
 figura(W,H,sc,ox,oy,f,o={}){const w=Math.round(W*sc),h=Math.round(H*sc),t=this.due(w,h,o.bg);for(const g of[t.gc,t.gn]){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.save();g.scale(sc,sc);g.translate(ox,oy);_nid=0;try{f(g)}finally{g.restore();MATF=null}}return this.rendi(t.c,t.n,sc,o)}};
// Lottatore illuminato, pronto da posare sul palco
let QUAL={r:1,sc:1,post:1,rifl:1,n:2,aria:2,folla:1,ombra:1,eco:1};
drawLit=function(g,c,p,o={}){const L=LIT;if(!L.on||!Rilievo.pronto()){drawFighter(fine(g),c,p,o);return null}
 const sc=QUAL.sc,cv=Rilievo.figura(L.w,L.h,sc,L.x,L.y,q=>drawFighter(q,c,p,o),{dir:Math.sign(o.flip||1),luce:o.luce,punti:o.punti,fl:o.fl,flc:o.flc});g.drawImage(cv,-L.x,-L.y,L.w,L.h);return cv};
Object.assign(LIT,{w:840,h:720,x:420,y:600});
// Ritratti: stessi argomenti di prima
portrait=function(cv,c,mode='bust',ex='n',time=0,luce){const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);
 const f=q=>{if(mode==='full'){const s=h/(({toque:402,tophat:404,party:398,viking:384}[c.hat?.s]||({quiff:386,bun:380,spiky:384,afro:384,mohawk:392}[c.hair?.s]||368))+8)/(c.size||1);q.translate(w*.44,h*.975);q.scale(s,s);drawFighter(q,c,idlePose({c,i:0},time),{ex,time})}
  else{const tall=c.hat?.s==='toque'||c.hair?.s==='bun'||c.hair?.s==='afro',s=h/(tall?212:182);q.translate(w*.47,h*(tall?.63:.56));q.scale(s,s);stoffe(c);busto(q,c);stoffe();drawHead(q,c,ex)}};
 if(Rilievo.pronto()){const m=Rilievo.gl.drawingBufferWidth;const out=Rilievo.figura(w,h,1,0,0,q=>f(q),{luce});g.drawImage(out,0,0)}else{fine(g);g.save();f(g);g.restore()}
 if(c.photo){const i=photoImg(c);if(!i.complete)i.addEventListener('load',()=>portrait(cv,c,mode,ex,time,luce),{once:true})}};

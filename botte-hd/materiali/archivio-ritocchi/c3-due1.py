import re
D='/home/claude/le-mie-app/botte-hd/web/js/'
def ed(f,L):
    s=open(D+f,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(D+f,'w',encoding='utf8').write(s)
ed('rilievo.js',[
("function tinta(m){return`rgb(${(_nid*67)%247+8},${m*32+16},96)`}",
"""// Trama della stoffa, nei bit liberi del materiale: 0 tela, 1 jeans, 2 maglia, 3 fascia piatta (senza rigonfiamento)
let PIATTO=0;const TRAMA=new Map(),LUCIDI=new Set();
function tinta(m,s=0){return`rgb(${(_nid*67)%247+8},${m*32+4+8*s},96)`}
function tintaDi(col){let m=materia(col);if(m===0&&LUCIDI.has(col))m=MAT.cuoio;return tinta(m,PIATTO?3:m===0?TRAMA.get(col)||0:0)}
// Prima di disegnare un lottatore: di che stoffa sono i suoi colori
function stoffe(c){TRAMA.clear();LUCIDI.clear();const O=c.out,T=O.t,m=(k,s)=>{if(esa(k))for(const d of[0,-.2,-.22,-.12,.12,-.1,.1,-.14,.14,-.16])TRAMA.set(d?shade(k,d):k,s)};
 if(esa(O.pants)&&!['suit','tailleur','dress','cardigan','boxer','gi','armatura'].includes(T)){const[r,v,b]=hex2rgb(O.pants);if(b>r+8&&b>=v)m(O.pants,1)}
 if(['sweater','cardigan','hoodie','poncho'].includes(T))m(O.c1,2);if(T==='salopette')m(O.c2,1);
 if(T==='jacket')for(const d of[0,-.2,-.22,-.12,.12,-.14,.14])LUCIDI.add(d?shade(O.c1,d):O.c1)}"""),
("g.fillStyle=tinta(materia(col));CP.fill.call(g);g.globalAlpha=a}else","g.fillStyle=tintaDi(col);CP.fill.call(g);g.globalAlpha=a}else"),
("pezzo();this.strokeStyle=tinta(materia(s));CP.stroke.call(this);this.strokeStyle=s}","pezzo();{const p=PIATTO;if(MATF==null)PIATTO=1;this.strokeStyle=tintaDi(s);PIATTO=p}CP.stroke.call(this);this.strokeStyle=s}"),
("uniform sampler2D C,N,M;uniform vec2 px;uniform float sc,bg,fl,seed;","uniform sampler2D C,N,M,T;uniform vec2 px;uniform float sc,bg,fl,seed,tk;uniform vec2 ts;"),
(" vec2 n2=s.xy*2.-1.;"," vec2 n2=s.xy*2.-1.;float sub=floor(fract(q.g*7.97)*4.);if(q.a<.5)sub=0.;if(bg<.5&&sub>2.5)n2*=.22;vec3 te=texture2D(T,bg>.5?u/ts:u/64.).rgb;"),
("a*=1.+mac*.42+rough*.16+(vn(u*vec2(.02,.5))-.5)*.14;a=mix(a,vec3(dot(a,vec3(.3,.59,.11))),.16);",
 "float vg=step(a.r*1.06,a.g)*step(a.b*1.1,a.g);float ph=tk*(1.-vg*.75);a*=1.+mac*mix(.42,.20,ph)+rough*mix(.16,.05,ph);a*=mix(vec3(1.),te*vec3(1.),ph);a=mix(a,vec3(dot(a,vec3(.3,.59,.11))),.12);"),
("float we=sin(u.x*4.3+u.y*1.7)*sin(u.y*4.3-u.x*1.7);a*=1.+we*.02*clamp(1.6/sc,0.,1.)+big*.06+rough*.03;",
 "float we=(sub<.5?te.r:sub<1.5?te.g:sub<2.5?te.b:te.r)-.5;a*=1.+we*(sub>.5&&sub<2.5?.46:.26)+big*.07;"),
("gl.uniform1i(p.u('M'),2);","gl.uniform1i(p.u('M'),2);gl.activeTexture(gl.TEXTURE3);const ft=o.bg&&o.foto?.img;gl.bindTexture(gl.TEXTURE_2D,ft?this.foto(ft):this.tess());gl.uniform1i(p.u('T'),3);gl.uniform1f(p.u('tk'),ft?o.foto.k:0);gl.uniform2f(p.u('ts'),...(ft?[o.foto.s,o.foto.s]:[64,64]));"),
(" // Disegna qualunque cosa con la luce:",""" // Trame dei tessuti, calcolate qui una volta sola: rosso tela, verde jeans, blu maglia. Si ripetono senza giunture
 tess(){const gl=this.gl;if(this._t&&this._tg===gl&&gl.isTexture(this._t))return this._t;const n=256,D=new Uint8Array(n*n*4),r=rng(91),R=new Float32Array(n*n).map(()=>r()),S=(x,y)=>R[(y&255)*n+(x&255)],fr=v=>v-Math.floor(v);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,z=S(x,y)*.5+S(x+1,y)*.25+S(x,y+1)*.25-.5;
   const a=x/16,b=y/16,ov=(Math.floor(a)+Math.floor(b))&1,fa=Math.abs(fr(a)-.5)*2,fb=Math.abs(fr(b)-.5)*2;D[i]=clamp(128+(ov?1-fa*fa*1.5:1-fb*fb*1.5)*62-30+z*34,0,255);
   const t=fr((x+y*1)/16),k=S(x>>2,y>>4)-.5;D[i+1]=clamp(128+(Math.sin(t*TAU)*46)+k*46+z*40,0,255);
   const c=fr(x/32)*2-1,w=Math.abs(c),h=fr(y/21.3333-w*.62),v=Math.sin(h*Math.PI)*(1-Math.pow(Math.abs(w*2-1),2.4));D[i+2]=clamp(70+v*118+z*26,0,255);D[i+3]=255}
  const t=this._t=gl.createTexture();this._tg=gl;gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);this.ripeti(t);return t},
 ripeti(t){const gl=this.gl;gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v)},
 // Superficie fotografica di un'arena: una sola alla volta, serve solo mentre si prepara la scena
 foto(im){const gl=this.gl;if(this._f?.im===im&&this._f.gl===gl)return this._f.t;if(this._f?.gl===gl)gl.deleteTexture(this._f.t);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);this.ripeti(t);this._f={im,gl,t};return t},
 // Disegna qualunque cosa con la luce:"""),
])
# anche i colori pieni dello sfondo
s=open(D+'rilievo.js',encoding='utf8').read();s=s.replace("pezzo();c.fillStyle=tinta(materia(s));f.apply(c,q)","pezzo();c.fillStyle=tinta(materia(s));f.apply(c,q)");open(D+'rilievo.js','w',encoding='utf8').write(s)

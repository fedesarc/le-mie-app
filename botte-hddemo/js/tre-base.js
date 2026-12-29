// ---------- Tre dimensioni: scultura delle forme, materiali e luce ----------
// Le figure sono scolpite da formule (sfere, capsule, ellissoidi fuse tra loro) e trasformate in superfici: nessun modello esterno.
const v3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z),DEG=Math.PI/180;
const TRE={ok:null,on:1,liv:4,
 attivo(){return this.on&&this.ok!==false&&QUAL.tre!==0&&this.pronto()},
 pronto(){if(this.ok===null)this.init();return this.ok},
 init(){this.ok=false;try{if(typeof T3==='undefined')return;const cv=mk(8,8),R=new T3.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:false});this.cv=cv;this.R=R;R.outputColorSpace=T3.SRGBColorSpace;R.toneMapping=T3.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFShadowMap;R.shadowMap.autoUpdate=false;R.autoClear=false;
   this.aniso=Math.min(8,R.capabilities.getMaxAnisotropy());cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.ok=false});cv.addEventListener('webglcontextrestored',()=>{this.ok=true;if(typeof OG3!=='undefined')OG3.rifai()});this.ok=true}catch(e){console.warn('3D non disponibile:',e.message);this.ok=false}return this.ok},
 misura(w,h){if(this.cv.width!==w||this.cv.height!==h)this.R.setSize(w,h,false)}};
// --- rumore ripetibile ---
const _rn=(()=>{const r=rng(77),p=new Float32Array(4096);for(let i=0;i<4096;i++)p[i]=r();return p})();
const rum=(x,y,z=0,per=0)=>{const w=q=>per?((q%per)+per)%per:q,X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=x-X,g=y-Y,h=z-Z,a=f*f*(3-2*f),b=g*g*(3-2*g),c=h*h*(3-2*h),q=(i,j,k)=>_rn[(w(i)*157+w(j)*1117+k*2311)&4095];return lerp(lerp(lerp(q(X,Y,Z),q(X+1,Y,Z),a),lerp(q(X,Y+1,Z),q(X+1,Y+1,Z),a),b),lerp(lerp(q(X,Y,Z+1),q(X+1,Y,Z+1),a),lerp(q(X,Y+1,Z+1),q(X+1,Y+1,Z+1),a),b),c)};
const fbm=(x,y,o=4,per=0)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*rum(x*f,y*f,i,per*f);a*=.5;f*=2}return s};
// ---------- Scultura ----------
class Scultura{
 constructor(){this.P=[]}
 cap(o,a,b,r1,r2=r1,k=6,q={}){this.P.push({t:0,o,a,b,r1,r2,k,L:((b[0]-a[0])**2+(b[1]-a[1])**2+(b[2]-a[2])**2)||1e-6,...q});return this}
 ell(o,c,r,k=6,q={}){const p={t:1,o,c,r,k,...q};if(q.rot){const e=new T3.Matrix4().makeRotationFromEuler(new T3.Euler(...q.rot)).invert().elements;p.m=[e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]]}this.P.push(p);return this}
 box(o,c,r,rd=2,k=3,q={}){this.ell(o,c,r,k,q);const p=this.P[this.P.length-1];p.t=2;p.rd=rd;return this}
 // catena di capsule lungo una curva
 filo(o,pts,r0,r1,k=2,q={}){const n=pts.length-1;for(let i=0;i<n;i++)this.cap(o,pts[i],pts[i+1],lerp(r0,r1,i/n),lerp(r0,r1,(i+1)/n),k,q);return this}
 static di(p,x,y,z){if(p.t===0){const a=p.a,b=p.b,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];let t=(px*ux+py*uy+pz*uz)/p.L;t=t<0?0:t>1?1:t;const dx=px-ux*t,dy=py-uy*t,dz=pz-uz*t;return Math.sqrt(dx*dx+dy*dy+dz*dz)-(p.r1+(p.r2-p.r1)*t)}
  let dx=x-p.c[0],dy=y-p.c[1],dz=z-p.c[2];if(p.m){const m=p.m,a=dx,b=dy,c=dz;dx=m[0]*a+m[1]*b+m[2]*c;dy=m[3]*a+m[4]*b+m[5]*c;dz=m[6]*a+m[7]*b+m[8]*c}const r=p.r;
  if(p.t===2){const q=p.rd,ax=Math.abs(dx)-r[0]+q,ay=Math.abs(dy)-r[1]+q,az=Math.abs(dz)-r[2]+q,mx=Math.max(ax,0),my=Math.max(ay,0),mz=Math.max(az,0);return Math.sqrt(mx*mx+my*my+mz*mz)+Math.min(Math.max(ax,ay,az),0)-q}
  const a=dx/r[0],b=dy/r[1],c=dz/r[2],k0=Math.sqrt(a*a+b*b+c*c),e=a/r[0],f=b/r[1],g=c/r[2],k1=Math.sqrt(e*e+f*f+g*g);return k1<1e-6?-Math.min(r[0],r[1],r[2]):k0*(k0-1)/k1}
 static val(P,x,y,z){let d=1e9;for(let i=0;i<P.length;i++){const p=P[i],e=Scultura.di(p,x,y,z),k=p.k;if(p.sub){const h=Math.max(k-Math.abs(-e-d),0)/k;d=Math.max(d,-e)+h*h*k*.25}else{const h=Math.max(k-Math.abs(e-d),0)/k;d=Math.min(d,e)-h*h*k*.25}}return d}
 // Superficie: griglia rada + reti di superficie. f(d,x,y,z) ritocca il campo (tagli, pieghe, spessore)
 superficie(res,o={}){const P=o.P||this.P,f=o.f,off=o.off||0;if(!P.length)return null;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of P){if(p.sub)continue;const pts=p.t===0?[[p.a,p.r1],[p.b,p.r2]]:[[p.c,p.m?Math.max(...p.r):0]];for(const[c,r]of pts)for(let i=0;i<3;i++){const q=p.t&&!p.m?p.r[i]:r;lo[i]=Math.min(lo[i],c[i]-q);hi[i]=Math.max(hi[i],c[i]+q)}}
  if(o.lim)for(let i=0;i<3;i++){lo[i]=Math.max(lo[i],o.lim[0][i]);hi[i]=Math.min(hi[i],o.lim[1][i])}const m=off+res*2+(o.agio||0)+(f?5:2);/* aria attorno: una forma che si gonfia non deve toccare il bordo, o resta un buco */for(let i=0;i<3;i++){lo[i]-=m;hi[i]+=m}
  const B=6,n=[0,1,2].map(i=>Math.max(1,Math.ceil((hi[i]-lo[i])/res/B))*B+1),[nx,ny,nz]=n;if(!(nx*ny*nz<9e6)){console.warn('scultura troppo grande',nx,ny,nz);return null}const G=new Float32Array(nx*ny*nz).fill(1e3),br=B*res*.87;const act=[];
  for(let bz=0;bz<nz-1;bz+=B)for(let by=0;by<ny-1;by+=B)for(let bx=0;bx<nx-1;bx+=B){const cx=lo[0]+(bx+B/2)*res,cy=lo[1]+(by+B/2)*res,cz=lo[2]+(bz+B/2)*res;let dm=1e9;const ds=[];for(let i=0;i<P.length;i++){const e=Scultura.di(P[i],cx,cy,cz);ds.push(e);if(!P[i].sub&&e<dm)dm=e}
   if(dm-off>br*1.5+4){continue}const Q=[];for(let i=0;i<P.length;i++)if(P[i].sub?ds[i]<br*2+P[i].k:ds[i]<dm+br*2.4+P[i].k)Q.push(P[i]);const all=Scultura.val(Q,cx,cy,cz)-off,inn=all<-br*1.7-6&&!f;
   for(let k=bz;k<=bz+B;k++)for(let j=by;j<=by+B;j++)for(let i=bx;i<=bx+B;i++){const id=i+nx*(j+ny*k);if(G[id]!==1e3)continue;if(inn){G[id]=all;continue}const X=lo[0]+i*res,Y=lo[1]+j*res,Z=lo[2]+k*res;let d=Scultura.val(Q,X,Y,Z)-off;if(f)d=f(d,X,Y,Z);G[id]=d>900?900:d}act.push(bx,by,bz)}
  const pos=[],nor=[],idx=[],oc=[],map=new Map(),sx=1,sy=nx,sz=nx*ny,V=(i,j,k)=>{const id=i+nx*(j+ny*k);const g=map.get(id);if(g!==undefined)return g;let x=0,y=0,z=0,c=0;const v=[G[id],G[id+sx],G[id+sy],G[id+sx+sy],G[id+sz],G[id+sx+sz],G[id+sy+sz],G[id+sx+sy+sz]];const E=(a,b,ax,ay,az,ux,uy,uz)=>{const p=v[a],q=v[b];if(p<0!==q<0){const t=p/(p-q);x+=ax+ux*t;y+=ay+uy*t;z+=az+uz*t;c++}};
   E(0,1,0,0,0,1,0,0);E(2,3,0,1,0,1,0,0);E(4,5,0,0,1,1,0,0);E(6,7,0,1,1,1,0,0);E(0,2,0,0,0,0,1,0);E(1,3,1,0,0,0,1,0);E(4,6,0,0,1,0,1,0);E(5,7,1,0,1,0,1,0);E(0,4,0,0,0,0,0,1);E(1,5,1,0,0,0,0,1);E(2,6,0,1,0,0,0,1);E(3,7,1,1,0,0,0,1);
   x/=c;y/=c;z/=c;const l=(a,b,t)=>a+(b-a)*t,cl=q=>q>60?60:q;const w=v.map(cl);let gx=l(l(w[1]-w[0],w[3]-w[2],y),l(w[5]-w[4],w[7]-w[6],y),z),gy=l(l(w[2]-w[0],w[3]-w[1],x),l(w[6]-w[4],w[7]-w[5],x),z),gz=l(l(w[4]-w[0],w[5]-w[1],x),l(w[6]-w[2],w[7]-w[3],x),y);const q=Math.hypot(gx,gy,gz)||1,r=pos.length/3;pos.push(lo[0]+(i+x)*res,lo[1]+(j+y)*res,lo[2]+(k+z)*res);nor.push(gx/q,gy/q,gz/q);
   // quanto il punto è chiuso tra altre superfici: pieghe, ascelle, sotto il mento restano più scuri
   {let s=0;for(let u=1;u<4;u++){const h=u*res*1.35,a=Math.round(i+x+gx/q*h/res),b=Math.round(j+y+gy/q*h/res),e=Math.round(k+z+gz/q*h/res);if(a<0||b<0||e<0||a>=nx||b>=ny||e>=nz)continue;const w=G[a+nx*(b+ny*e)];if(w<900)s+=clamp(1-w/h,0,1)*(1.3-u*.25)}oc.push(clamp(s*.62-.06,0,1)*255|0)}
   map.set(id,r);return r};
  for(let a=0;a<act.length;a+=3)for(let k=act[a+2];k<act[a+2]+B;k++)for(let j=act[a+1];j<act[a+1]+B;j++)for(let i=act[a];i<act[a]+B;i++){const id=i+nx*(j+ny*k),s=G[id]<0;if(i<1||j<1||k<1)continue;
   if(j&&k&&s!==G[id+sx]<0){const A=V(i,j-1,k-1),b=V(i,j,k-1),c=V(i,j,k),d=V(i,j-1,k);s?idx.push(A,b,c,A,c,d):idx.push(A,c,b,A,d,c)}
   if(i&&k&&s!==G[id+sy]<0){const A=V(i-1,j,k-1),b=V(i,j,k-1),c=V(i,j,k),d=V(i-1,j,k);s?idx.push(A,c,b,A,d,c):idx.push(A,b,c,A,c,d)}
   if(i&&j&&s!==G[id+sz]<0){const A=V(i-1,j-1,k),b=V(i,j-1,k),c=V(i,j,k),d=V(i-1,j,k);s?idx.push(A,b,c,A,c,d):idx.push(A,c,b,A,d,c)}}
  if(!idx.length)return null;
  // due passate di levigatura leggera della normale
  const N=new Float32Array(nor),M=new Float32Array(nor);for(let i=0;i<idx.length;i+=3)for(let a=0;a<3;a++){const p=idx[i+a]*3,q=idx[i+(a+1)%3]*3;for(let c=0;c<3;c++){M[p+c]+=N[q+c]*.35;M[q+c]+=N[p+c]*.35}}for(let i=0;i<M.length;i+=3){const l=Math.hypot(M[i],M[i+1],M[i+2])||1;M[i]/=l;M[i+1]/=l;M[i+2]/=l}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new T3.BufferAttribute(M,3));g.setAttribute('aO',new T3.BufferAttribute(new Uint8Array(oc),1,true));g.setIndex(pos.length/3>65535?new T3.Uint32BufferAttribute(idx,1):new T3.Uint16BufferAttribute(idx,1));return g}
 // pesi dello scheletro dalle ossa più vicine
 static pesi(g,P,s=5){const p=g.attributes.position.array,n=p.length/3,I=new Uint16Array(n*4),W=new Float32Array(n*4),d=new Float32Array(20);for(let i=0;i<n;i++){d.fill(1e9);const x=p[i*3],y=p[i*3+1],z=p[i*3+2];for(const q of P){if(q.sub||q.o<0||q.nw)continue;const e=Math.max(0,Scultura.di(q,x,y,z)+(q.pw||0));if(e<d[q.o])d[q.o]=e}let m=1e9;for(let b=0;b<20;b++)if(d[b]<m)m=d[b];const c=[];for(let b=0;b<20;b++)if(d[b]<1e8)c.push([b,1/(d[b]-m+s)**4]);c.sort((a,b)=>b[1]-a[1]);let t=0;for(let k=0;k<4&&k<c.length;k++)t+=c[k][1];for(let k=0;k<4&&k<c.length;k++){I[i*4+k]=c[k][0];W[i*4+k]=c[k][1]/t}}g.setAttribute('skinIndex',new T3.BufferAttribute(I,4));g.setAttribute('skinWeight',new T3.BufferAttribute(W,4));return g}
 static tinge(g,f){const p=g.attributes.position.array,n=p.length/3,C=new Float32Array(n*3),q=new T3.Color(),m={};for(let i=0;i<n;i++){const h=f(p[i*3],p[i*3+1],p[i*3+2]);const c=m[h]||(m[h]=q.set(h).toArray());C[i*3]=c[0];C[i*3+1]=c[1];C[i*3+2]=c[2]}g.setAttribute('color',new T3.BufferAttribute(C,3));return g}
}
// ---------- Trame dei materiali (altezze, ripetibili) ----------
const Trama={c:{},fa:{
 stoffa:(x,y)=>{const u=x*56,v=y*56,a=Math.floor(u),b=Math.floor(v),f=Math.sin((u-a)*Math.PI),g=Math.sin((v-b)*Math.PI),k=(a+b)%2;return .28+.5*(k?f*(.6+.4*g):g*(.6+.4*f))+.22*(fbm(x*16,y*16,3,16)-.5)+.12*(rum(k?a:a*3.1,k?b*3.1:b)-.5)},
 saia:(x,y)=>{const t=((x*40+y*40)%1+1)%1;return .3+.5*Math.sin(t*Math.PI)+.2*(fbm(x*32,y*32,3,32)-.5)+.12*Math.sin(y*TAU*80)},
 raso:(x,y)=>.5+.10*Math.sin(x*TAU*64)*(.5+.5*Math.sin(y*TAU*16+Math.floor(x*64)*2.4))+.12*(fbm(x*5,y*5,3,5)-.5),
 pieghe:(x,y)=>{const n=fbm(x*3+fbm(x*4,y*4,2,4)*1.2,y*5,4,0),r=1-Math.abs(n-.47)*5;return clamp(.42+(fbm(x*4,y*4,2,4)-.5)*.9+.16*Math.max(0,r)*Math.max(0,r),0,1)},
 maglia:(x,y)=>{const u=x*24,v=y*24,a=Math.abs((u%1)-.5)*2,s=((v+a*.55)%1);return .25+.75*Math.sin(s*Math.PI)*(.45+.55*Math.sqrt(1-Math.min(1,a*a)))},
 jeans:(x,y)=>{const t=((x*36+y*18)%1+1)%1,f=rum(Math.floor(x*72),y*9,0,72);return .24+.5*Math.sin(t*Math.PI)+.32*(f-.5)+.3*(fbm(x*10,y*10,3,10)-.5)},
 pelle:(x,y)=>{/* pori e solchi finissimi */const u=x*46,v=y*46,a=Math.floor(u),b=Math.floor(v);let m=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=((a+i)%46+46)%46,d=((b+j)%46+46)%46,p=a+i+_rn[(c*157+d*31)&4095],q=b+j+_rn[(c*57+d*997)&4095];m=Math.min(m,Math.hypot(u-p,v-q))}return .62-.34*Math.exp(-m*m*9)+.22*(fbm(x*24,y*24,3,24)-.5)+.12*(fbm(x*5,y*5,3,5)-.5)},
 cuoio:(x,y)=>{const u=x*30,v=y*30,a=Math.floor(u),b=Math.floor(v);let m=9,n=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=((a+i)%30+30)%30,d=((b+j)%30+30)%30,p=a+i+_rn[(c*157+d*31)&4095],q=b+j+_rn[(c*57+d*997)&4095],e=Math.hypot(u-p,v-q);if(e<m){n=m;m=e}else if(e<n)n=e}return .28+.62*clamp((n-m)*2.6,0,1)+.18*(fbm(x*8,y*8,3,8)-.5)},
 capelli:(x,y)=>.5+.5*(fbm(x*70,y*2,2,0)-.5)+.45*(fbm(x*22,y*2+7,2,0)-.5),
 pelo:(x,y)=>.5+.9*(fbm(x*26,y*6,4,0)-.5),
 metallo:(x,y)=>.5+.12*(fbm(x*60,y*4,2,0)-.5)+.1*(fbm(x*5,y*5,3,5)-.5),
 liscio:(x,y)=>.5+.08*(fbm(x*6,y*6,2,6)-.5),
 squame:(x,y)=>{/* scaglie rotonde sovrapposte, ognuna un poco diversa */const N=10,u=x*N,v=y*N;let h=0;for(let k=1;k>=-1;k--){const r=Math.floor(v)+k,of=(((r%2)+2)%2)*.5,c=Math.round(u-of),cu=c+of,q=u-cu,w=v-r,d=Math.hypot(q*1.08,w*.86-.12),z=_rn[((((c%N)+N)%N)*157+(((r%N)+N)%N)*31)&4095];if(d<.74)h=Math.max(h,(.55+.45*(1-w*.5))*Math.sqrt(1-(d/.74)**2)*(.86+.14*z))}return .16+.8*h},
 rugoso:(x,y)=>fbm(x*10,y*10,5,10)},
 di(k){if(this.c[k])return this.c[k];const n=['pelle','stoffa','saia','jeans','maglia','cuoio','capelli','pelo'].includes(k)?512:256,d=new Uint8Array(n*n*4),f0=this.fa[k]||this.fa.stoffa,/* i bordi si fondono: la trama si ripete senza giunte */ft=u=>{const t=clamp((u-.82)/.18,0,1);return t*t*(3-2*t)},f=['capelli','pelo','pieghe','metallo'].includes(k)?(x,y)=>{const a=ft(x),b=ft(y),L=y1=>a?lerp(f0(x,y1),f0(x-1,y1),a):f0(x,y1);return b?lerp(L(y),L(y-1),b):L(y)}:f0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=clamp(f(i/n,j/n),0,1)*255,q=(j*n+i)*4;d[q]=d[q+1]=d[q+2]=v;d[q+3]=255}const t=new T3.DataTexture(d,n,n,T3.RGBAFormat);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=TRE.aniso;t.needsUpdate=true;return this.c[k]=t}};
// tipo: [ruvidità, metallo, scala della trama, forza del rilievo, variazione di colore, bordo di luce]
const TIPI={stoffa:[.88,0,34,.42,.13,.35],saia:[.8,0,30,.34,.12,.35],seta:[.36,0,40,.14,.06,.7],maglia:[.95,0,26,.7,.3,.4],jeans:[.86,0,26,.5,.34,.35],pelle:[.56,0,30,.20,.07,.45],cuoio:[.44,0,30,.38,.12,.45],capelli:[.5,0,30,.7,.5,.5],pelo:[.92,0,30,.85,.6,.9],metallo:[.2,.96,60,.12,.08,.35],oro:[.2,1,60,.08,.05,.4],gomma:[.5,0,40,.16,.05,.35],vernice:[.2,.05,70,.06,.03,.5],squame:[.46,0,46,.95,.22,.6],osso:[.62,0,40,.7,.22,.4],legno:[.7,0,60,.6,.3,.3],vetro:[.05,0,80,0,0,1]};
// strato in più per le macchine capaci: [vernice trasparente, sua ruvidità, peluria della stoffa, sua ruvidità, forza dei riflessi]
const STRATI={stoffa:[0,0,.3,.6,.65],saia:[0,0,.4,.45,.75],seta:[.22,.28,.8,.3,1.25],maglia:[0,0,.55,.75,.55],jeans:[0,0,.2,.7,.65],pelle:[.20,.42,0,0,.85],cuoio:[.6,.24,0,0,1.15],gomma:[.4,.3,0,0,1],vernice:[1,.05,0,0,1.3],squame:[.55,.22,0,0,1.1],metallo:[.25,.12,0,0,1.55],oro:[.2,.1,0,0,1.5],osso:[.15,.4,0,0,.8],legno:[.3,.3,0,0,.9]};
const CREASE={stoffa:.34,saia:.28,seta:.5,maglia:.2,jeans:.34,cuoio:.22};
let _luciPelle=null;const luciPelle=()=>_luciPelle||(_luciPelle=T3.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`/* la luce entra nella pelle e ne esce più rossa dove la superficie volta */
 float nl0=dot(geometryNormal,directLight.direction);vec3 wr=vec3(.42,.15,.08);vec3 irradiance=max((vec3(nl0)+wr)/(1.+wr),0.);irradiance*=irradiance*(1.+wr*.4);irradiance=mix(irradiance,vec3(dotNL),.35)*directLight.color;`));
/* stoffe, capelli, cappelli e oggetti cedono: dove passa un braccio o una coscia si scostano loro, il corpo si muove libero */
const NCED=8,CEDI_GLSL=`attribute vec4 aC;uniform vec4 uCa[${NCED}];uniform vec4 uCb[${NCED}];uniform float uCs;
vec3 cedi(vec3 p){for(int i=0;i<${NCED};i++){float k=i<3?aC.x:i<6?aC.y:i==6?aC.z:aC.w,st=step(.8,k)*2.6*uCs;/* lo strato sotto rientra di più */k=min(1.,k/.6);if(k<.02||uCa[i].w<=0.)continue;vec3 a=uCa[i].xyz,b=uCb[i].xyz-a,q=p-a;float t=clamp(dot(q,b)/max(dot(b,b),.01),0.,1.);vec3 d=q-b*t;float l=length(d),r=mix(uCa[i].w,uCb[i].w,t)+st,m=2.*uCs;if(l<r+m)p+=d/max(l,.01)*(r+m*l/(r+m)-l)*k;}return p;}
`;
const LAMPO={value:0},ORLO={value:null};
function tinto(sh,m){Object.assign(sh.uniforms,m.userData.u);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aO;varying float vO;varying vec3 vB;varying vec3 vBN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vBN=normal;vO=aO;');
 if(m.userData.u.uCa)sh.vertexShader=CEDI_GLSL+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 if(aC.x+aC.y>.02){/* chi non ha l'attributo riceve (0,0,0,1) */vec3 w0=(modelMatrix*vec4(transformed,1.)).xyz,w1=cedi(w0);if(w1!=w0){mvPosition=viewMatrix*vec4(w1,1.);gl_Position=projectionMatrix*mvPosition;}}`);
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying float vO;varying vec3 vB;varying vec3 vBN;uniform sampler2D uTr;
#ifdef PIEGHE
uniform sampler2D uPg;uniform float uPk;
#endif
uniform vec4 uT;uniform float uSf;uniform vec3 uFl;uniform vec3 uOr;
#ifdef TELA
uniform sampler2D uTe;uniform vec4 uTb;
#endif
float trH(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;
#ifdef FILI
#ifdef RICCI
 return texture2D(uTr,p.zy/uT.x*2.2).r*w.x+texture2D(uTr,p.xz/uT.x*2.2).r*w.y+texture2D(uTr,p.xy/uT.x*2.2).r*w.z;
#endif
#ifdef PELO
 vec2 s=vec2(1.,.45)/uT.x;return texture2D(uTr,p.zy*s).r*w.x+texture2D(uTr,p.xz*s).r*w.y+texture2D(uTr,p.xy*s).r*w.z;
#else
 /* le ciocche girano attorno alla testa: niente cerchi da legno sulla nuca */
 float N=max(1.,floor(150./uT.x+.5))/6.2831853,a1=atan(p.x,p.z),a2=atan(-p.x,-p.z);float u=fwidth(a1)<fwidth(a2)+1e-4?a1:a2+3.1415927;return texture2D(uTr,vec2(u*N+p.y*.004,p.y*.22/uT.x)).r;
#endif
#endif
 return texture2D(uTr,p.zy/uT.x).r*w.x+texture2D(uTr,p.xz/uT.x).r*w.y+texture2D(uTr,p.xy/uT.x).r*w.z;}
#ifdef PIEGHE
float pgH(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(3.));w/=w.x+w.y+w.z;return texture2D(uPg,p.zy/62.).r*w.x+texture2D(uPg,p.xz/62.).r*w.y+texture2D(uPg,p.xy/62.+.37).r*w.z;}
#endif
vec3 bmp(vec3 P,vec3 N,float h,float fd){vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,N),r2=cross(N,sx);float dt=dot(sx,r1)*fd;vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(dt)*N-g);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 float tH=trH(vB,normalize(vBN));/* da lontano la trama svanisce invece di sfarfallare */float sfu=1./(1.+pow(length(fwidth(vB))*uSf/uT.x,2.));tH=mix(.5,tH,sfu);float tV=tH;
#ifdef PIEGHE
 float pH=pgH(vB,normalize(vBN));tV+=(pH-.5)*.22;
#endif
#ifdef TELA
 {vec2 q=(vB.xy-uTb.xy)/uTb.zw;if(q.x>.012&&q.x<.988&&q.y>.01&&q.y<.99){float bk=step(vBN.z,0.);
#ifdef TELAF
  float fz=smoothstep(.02,.3,vBN.z);
#else
  float fz=1.;
#endif
  
#ifdef TELAU
  vec4 t=textureGrad(uTe,q,dFdx(q),dFdy(q));t*=1.-bk;t.a*=fz;
#else
  vec2 gx=dFdx(q)*vec2(.5,1.),gy=dFdy(q)*vec2(.5,1.);vec4 t=textureGrad(uTe,vec2(bk>.5?1.-q.x*.5:q.x*.5,q.y),gx,gy);t.a*=fz;
#endif
  diffuseColor.rgb=mix(diffuseColor.rgb,t.rgb/max(t.a,.001)*step(.001,t.a),clamp(t.a,0.,1.));}}
#endif
 diffuseColor.rgb*=1.+(tV-.5)*uT.z*2.;`)
 .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(1.15-(tH-.5)*.5),.03,1.);')
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 P=-vViewPosition;float fd=faceDirection;normal=bmp(P,normal,tH*uT.y
#ifdef PIEGHE
+pH*uPk*3.2
#endif
,fd);}
 /* sul contorno la normale non guarda mai dall'altra parte: niente righe bianche lungo braccia e gomiti */
 {vec3 Vb=normalize(vViewPosition);float nv=dot(normal,Vb);normal=normalize(normal+Vb*max(0.,.20-nv));nonPerturbedNormal=normalize(nonPerturbedNormal+Vb*max(0.,.30-dot(nonPerturbedNormal,Vb)));}`)
 .replace('#include <aomap_fragment>',`#include <aomap_fragment>
 {vec3 ao=mix(vec3(1.),AOC,vO);reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(vec3(1.),ao,.55);reflectedLight.indirectSpecular*=1.-vO*.8;reflectedLight.directSpecular*=1.-vO*.5;}`)
 .replace('#include <opaque_fragment>',`
 {float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);float su=normal.y*.5+.5;outgoingLight+=uOr*uT.w*fr*(.25+su*.75)*(diffuseColor.rgb*.6+.4);
#ifdef PELLEV
 outgoingLight+=diffuseColor.rgb*vec3(.13,.03,.014)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),1.5);
#endif
 outgoingLight=mix(outgoingLight,uFl,uFl.r*.55);}
#include <opaque_fragment>`);
 if(m.defines.PELLEV)sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',luciPelle());
 // capelli: due strisce di luce lungo la ciocca, una chiara e una del colore del capello
 if(m.defines.FILI&&m.defines.CIOCCA)sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`#if NUM_DIR_LIGHTS > 0
 {vec3 V=normalize(vViewPosition),T=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);T=normalize(T-normal*dot(T,normal)+normal*(tH-.5)*.28);for(int i=0;i<2;i++){if(i>=NUM_DIR_LIGHTS)break;vec3 L=i==0?directionalLights[0].direction:directionalLights[NUM_DIR_LIGHTS-1].direction,C=i==0?directionalLights[0].color:directionalLights[NUM_DIR_LIGHTS-1].color;vec3 H=normalize(L+V);float a=dot(normalize(T+normal*.12),H),b=dot(normalize(T-normal*.16),H),nl=smoothstep(-.1,.5,dot(normal,L));outgoingLight+=C*nl*(1.-vO*.8)*(pow(max(0.,1.-a*a),60.)*.055*mix(vec3(1.),diffuseColor.rgb,.4)+pow(max(0.,1.-b*b),14.)*.17*diffuseColor.rgb);}}
#endif
#include <opaque_fragment>`)}
const NERO_=()=>new T3.Color(0,0,0);
// materiale: tipo, colore, opzioni {tela, lim, luce(uniform condivisi), v: colori per vertice}
function mat3(tipo,col,o={}){const q=TIPI[tipo]||TIPI.stoffa,W=QUAL.tre>1&&!o.povero&&STRATI[tipo],m=new T3[W?'MeshPhysicalMaterial':'MeshStandardMaterial']({color:o.v?'#ffffff':col,roughness:o.r??q[0],metalness:o.m??q[1],vertexColors:!!o.v,side:o.due?T3.DoubleSide:T3.FrontSide,transparent:!!o.tr,opacity:o.a??1,envMapIntensity:o.env??(W?W[4]:q[1]?1.25:.75)});if(W){if(W[0]){m.clearcoat=o.cc??W[0];m.clearcoatRoughness=W[1]}if(W[2]&&!o.tr){m.sheen=W[2];m.sheenRoughness=W[3];m.sheenColor=new T3.Color(col).lerp(new T3.Color('#ffffff'),.14)}}m.userData.u={uSf:{value:tipo==='stoffa'?190:tipo==='saia'||tipo==='jeans'?150:tipo==='pelle'||tipo==='cuoio'?80:tipo==='maglia'?62:36},uTr:{value:Trama.di({seta:'raso',vernice:'liscio',oro:'liscio',gomma:'liscio',vetro:'liscio',osso:'rugoso',legno:'capelli'}[tipo]||tipo)},uT:{value:new T3.Vector4(o.sc||q[2],o.b??q[3],q[4],q[5])},uFl:o.fl||{value:NERO_()},uOr:o.or||{value:new T3.Color(.5,.45,.4)},...(o.ce||{})};m.defines={AOC:tipo==='pelle'?'vec3(.50,.27,.22)':'vec3(.30,.30,.34)'};if(tipo==='capelli'||tipo==='pelo')m.defines.FILI=1;if(tipo==='pelo')m.defines.PELO=1;if(o.ricci){m.defines.RICCI=1;m.userData.u.uTr={value:Trama.di('cuoio')}}/* ai livelli più leggeri niente ciocche, pieghe e luce nella pelle: costano a ogni pixel */const ricco=QUAL.tre>1;if(ricco&&tipo==='capelli'&&!o.ricci)m.defines.CIOCCA=1;if(CREASE[tipo]&&!o.liscio&&ricco){m.defines.PIEGHE=1;m.userData.u.uPg={value:Trama.di('pieghe')};m.userData.u.uPk={value:o.pk??CREASE[tipo]}}if(ricco&&tipo==='pelle')m.defines.PELLEV=1;
 if(o.tela){m.defines.TELA=1;if(o.fronte)m.defines.TELAF=1;if(o.solo)m.defines.TELAU=1;m.userData.u.uTe={value:o.tela};m.userData.u.uTb={value:new T3.Vector4(...o.lim)}}if(o.em){m.emissive.set(o.em);m.emissiveIntensity=o.ei??1}m.onBeforeCompile=s=>tinto(s,m);m.customProgramCacheKey=()=>'tinto'+(m.userData.u.uCa?'c':'')+JSON.stringify(m.defines);m._rifai=()=>mat3(tipo,col,o);return m}
function tela3(w,h,f){const c=mk(w,h),g=c.getContext('2d');f(g,w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=TRE.aniso;t.premultiplyAlpha=true;t.needsUpdate=true;return t}
const G3={box:(w,h,d)=>new T3.BoxGeometry(w,h,d),cil:(r1,r2,h,n=24,ap=false)=>new T3.CylinderGeometry(r1,r2,h,n,1,ap),sfe:(r,a=24,b=16)=>new T3.SphereGeometry(r,a,b),tor:(r,t,a=28,b=10,arc=TAU)=>new T3.TorusGeometry(r,t,b,a,arc),con:(r,h,n=20)=>new T3.ConeGeometry(r,h,n),pia:(w,h,a=1,b=1)=>new T3.PlaneGeometry(w,h,a,b),tor2:(pt,n=28)=>new T3.LatheGeometry(pt.map(p=>new T3.Vector2(p[0],p[1])),n),tubo:(pt,r,n=24,m=8,ch=false)=>new T3.TubeGeometry(new T3.CatmullRomCurve3(pt.map(p=>v3(...p)),ch),n,r,m,ch)};

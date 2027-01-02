// ---------- Fisica dei lottatori nuovi: cadute vere, stoffa sciolta, capelli e pantaloni che restano indietro ----------
// Tutto lavora sulle ossa: la scheda video non fa un disegno in più.
const M4=()=>new T3.Matrix4(),POS=m=>v3(m.elements[12],m.elements[13],m.elements[14]),COL=(m,i)=>v3(m.elements[i*4],m.elements[i*4+1],m.elements[i*4+2]);
// --- Caduta: un corpo fatto di giunture con il loro peso, guidato dalla mossa finché è in aria, libero quando tocca terra ---
// 0 bacino 1 collo 2 testa 3 cima | 4-6 braccio, 7-9 altro braccio | 10-12 gamba, 13-15 altra gamba
class Caduta{
 constructor(M){this.M=M;this.p=null;this.w=0;this.t=null}
 // le giunture della posa di adesso, compresa la rotazione di tutto il corpo
 leggi(){const c=this.M.cur,I=this.M.in;I.updateMatrix();const T=I.matrix,P=[POS(c[0]),POS(c[2]),POS(c[3]),POS(c[3]).add(COL(c[3],1).normalize().multiplyScalar(24))];for(let i=4;i<16;i++)P[i]=POS(c[i]);for(const p of P)p.applyMatrix4(T);const R=T.clone().setPosition(0,0,0);const d=v=>v.applyMatrix4(R);this.fr=d(COL(c[1],2)).normalize();this.frT=d(COL(c[3],2)).normalize();return P}
 inizia(P){const c=this.M.cur;this.p=P.map(q=>q.clone());this.q=P.map(q=>q.clone());const d=(a,b)=>[a,b,P[a].distanceTo(P[b])];
  this.L=[d(0,1),d(1,2),d(2,3),d(1,3),d(1,4),d(1,7),d(4,7),d(0,10),d(0,13),d(10,13),d(4,13),d(7,10),d(4,10),d(7,13),d(4,5),d(5,6),d(7,8),d(8,9),d(10,11),d(11,12),d(13,14),d(14,15)];
  const rel=(a,b)=>{const q=M4().extractRotation(c[a]).invert().multiply(M4().extractRotation(c[b]));return new T3.Quaternion().setFromRotationMatrix(q)};this.rel={6:rel(5,6),9:rel(8,9),12:rel(11,12),15:rel(14,15)};this.hu={};this.f=this.fr.clone();this.giu=0;this.sv=(this.sv||0)+1;const s=Math.sin(this.sv*12.9)*.5;this.sm=s;
  // il colpo arriva alla testa e al petto: il resto segue. Ogni caduta è un po' diversa
  const v=(i,x,y,z)=>{this.q[i].sub(v3(x,y,z))};v(2,-2.6,.6,s*1.6);v(3,-3.4,.4,s*2);v(6,1.5,2.5,2+s);v(9,.5,2.2,-2+s);v(12,2,1.4+s,1);v(15,1.2,.6-s,-1)}
 // un passo: h fotogrammi
 passo(h,aria,T,terra,ax,ay){const p=this.p,q=this.q,g=.46,att=aria?.985:.965;const RAG=[14,13,11,10,13,6,5,13,6,5,12,8,7,12,8,7];
  for(let i=0;i<16;i++){const a=p[i],b=q[i],vx=(a.x-b.x)*att,vy=(a.y-b.y)*att,vz=(a.z-b.z)*att;b.copy(a);a.x+=vx*h-ax*h*h*.75;a.y+=vy*h-(aria?.10:g)*h*h-ay*h*h*.6;a.z+=vz*h}
  // in aria il busto segue la mossa del gioco, braccia e gambe quasi libere
  if(aria){const F=[.22,.20,.10,.08,.16,.05,.045,.16,.05,.045,.2,.085,.07,.2,.07,.055];for(let i=0;i<16;i++)p[i].lerp(T[i],1-Math.pow(1-F[i],h))}
  else{this.giu+=h;/* a terra: il bacino resta dove dice il gioco, il corpo si distende sulla schiena */const k=1-Math.pow(1-.10,h);p[0].x+=(T[0].x-p[0].x)*k*.6;p[0].z+=(0-p[0].z)*k*.5;const pr=(i,x,z,f)=>{p[i].x+=(x-p[i].x)*f*h;p[i].z+=(z-p[i].z)*f*h},X=p[0].x,s=this.sm;pr(1,X-96,s*8,.022);pr(2,X-112,s*14,.012);pr(12,X+112+s*16,17+s*8,.010);pr(15,X+120-s*18,-15+s*6,.010);pr(6,X-62+s*40,62,.008);pr(9,X-78-s*46,-58,.008);if(this.sm>0)p[11].y+=.30*h*Math.min(1,this.giu/20);else p[14].y+=.30*h*Math.min(1,this.giu/20)}
  for(let n=0;n<9;n++){
   for(const[a,b,l]of this.L){const A=p[a],B=p[b],dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||.01,ma=a===0||a===1?.3:.5,k=(d-l)/d;A.x+=dx*k*ma;A.y+=dy*k*ma;A.z+=dz*k*ma;B.x-=dx*k*(1-ma);B.y-=dy*k*(1-ma);B.z-=dz*k*(1-ma)}
   // le ginocchia si piegano in avanti e i gomiti all'indietro
   const U=p[1].clone().sub(p[0]).normalize(),S=p[4].clone().sub(p[7]),F=v3().crossVectors(S,U).normalize();this.f.lerp(F,.3).normalize();
   for(const[a,k,b,s,m]of[[10,11,12,1,2],[13,14,15,1,2],[4,5,6,-1,1],[7,8,9,-1,1]]){const me=p[a].clone().add(p[b]).multiplyScalar(.5),v=p[k].clone().sub(me),d=v.dot(this.f)*s;if(d<m){const e=(m-d)*.35*s;p[k].addScaledVector(this.f,e);p[a].addScaledVector(this.f,-e*.4);p[b].addScaledVector(this.f,-e*.4)}}
   // le gambe non si aprono e non si ripiegano oltre il possibile
   for(const[a,b,mn,mx]of[[11,14,17,92],[12,15,13,150],[12,10,46,1e9],[15,13,46,1e9],[6,4,30,1e9],[9,7,30,1e9],[11,1,52,1e9],[14,1,52,1e9],[3,4,24,1e9],[3,7,24,1e9]]){const d=p[a].distanceTo(p[b]);if(d<mn||d>mx){const t=d<mn?mn:mx,v=p[b].clone().sub(p[a]).multiplyScalar((d-t)/(d||.01)*.4);p[a].add(v);p[b].sub(v)}}
   // braccia fuori dal busto
   for(const i of[5,6,8,9]){const e=p[1].clone().sub(p[0]),t=clamp(p[i].clone().sub(p[0]).dot(e)/e.lengthSq(),0,1),v=p[i].clone().sub(p[0].clone().addScaledVector(e,t)),d=v.length()||.01,r=(this.M.D.lar||21)+(i===5||i===8?3:5);if(d<r)p[i].addScaledVector(v,(r-d)/d*.6)}
   for(let i=0;i<16;i++){const y=terra+RAG[i];if(p[i].y<y){p[i].y=y;/* attrito */const a=p[i],b=q[i],f=1-Math.pow(.90,h);b.x+=(a.x-b.x)*f;b.z+=(a.z-b.z)*f;if(b.y>y)b.y=y+(b.y-y)*.25*0+0}}}
  if(this.giu>46){const f=Math.min(.5,(this.giu-46)*.02)*h;for(let i=0;i<16;i++)q[i].lerp(p[i],f)}}
 // dalle giunture alle ossa
 scrivi(P,terra){const M=this.M,c=M.cur,D=M.D,U=P[1].clone().sub(P[0]).normalize(),F=v3().crossVectors(P[4].clone().sub(P[7]),U).normalize(),FB=v3().crossVectors(P[10].clone().sub(P[13]),U).normalize();if(FB.dot(F)<0)FB.copy(F);const Fm=F.clone().add(FB).normalize();
  c[0].copy(osso(P[0],U,FB));c[16].copy(osso(P[0],U,Fm));c[1].copy(osso(P[0],U,F));c[17].copy(c[1]);c[19].copy(c[0]);
  const tu=P[3].clone().sub(P[2]).normalize(),tf=this.frT.clone().lerp(F,.6).normalize();c[2].copy(osso(P[1],P[2].clone().sub(P[1]),F));c[3].copy(osso(P[2],tu,tf.dot(tu)>.9?F:tf));c[18].copy(c[3]);
  const lato=(k,a,b,d,fb)=>{const u=b.clone().sub(a).normalize(),m=d.clone().sub(a.clone().add(b).multiplyScalar(.5));m.addScaledVector(u,-m.dot(u));const n=m.length(),w=clamp((n-1.5)/6,0,1),r=(this.hu[k]||fb).clone();r.addScaledVector(u,-r.dot(u));r.normalize();m.normalize().multiplyScalar(w).addScaledVector(r,1-w).normalize();this.hu[k]=m.clone();return m};
  for(const i of[4,7]){const g=lato(i,P[i],P[i+2],P[i+1],F.clone().negate()),hu=g.clone().negate();c[i].copy(ossoL(P[i],P[i+1].clone().sub(P[i]),hu,D.a1));c[i+1].copy(ossoL(P[i+1],P[i+2].clone().sub(P[i+1]),hu,D.a2));this.fine(c,i+1,i+2,P[i+2])}
  for(const i of[10,13]){const m=lato(i,P[i],P[i+2],P[i+1],FB);c[i].copy(ossoL(P[i],P[i+1].clone().sub(P[i]),m,D.g1));c[i+1].copy(ossoL(P[i+1],P[i+2].clone().sub(P[i+1]),m,D.g2));this.fine(c,i+1,i+2,P[i+2])}
  M.in.position.set(0,0,0);M.in.rotation.set(0,0,0);M.in.updateMatrix();for(let i=0;i<20;i++)M.B[i].matrixWorld.copy(c[i])}
 fine(c,a,b,p){const Q=new T3.Quaternion().setFromRotationMatrix(M4().extractRotation(c[a])).multiply(this.rel[b]);c[b].makeRotationFromQuaternion(Q).setPosition(p)}
 dopoPosa(o){const M=this.M,k=o.t||0,G=M.g,cade=o.st?['launch','down','ko'].includes(o.st):false;if(!cade&&!this.p)return;
  const T=this.leggi(),dt=this.t==null?1:k-this.t;this.t=k;if(o.subito||dt<0||dt>9){this.p=null;this.w=0;if(!cade)return}
  const sy=G.scale.y||1,sx=G.scale.x||1,terra=-G.position.y/sy;
  if(cade){if(!this.p||this.w<1&&this.via){this.inizia(T);this.via=0;this.gp=[G.position.x,G.position.y];this.gv=[0,0]}this.w=1;let r=Math.min(dt,6);if(r>0){const vx=(G.position.x-this.gp[0])/sx/r,vy=(G.position.y-this.gp[1])/sy/r,ax=clamp((vx-this.gv[0]),-3,3)/Math.max(1,r),ay=clamp((vy-this.gv[1]),-3,3)/Math.max(1,r);this.gp=[G.position.x,G.position.y];this.gv=[vx,vy];while(r>0){const h=Math.min(1,r);r-=h;this.passo(h,o.st==='launch',T,terra,ax,ay)}}this.scrivi(this.p,terra);return}
  // si rialza: dalle giunture a terra alla posa, con le misure delle ossa sempre giuste
  this.via=1;this.w-=dt/17;if(this.w<=0){this.p=null;this.w=0;return}const e=this.w*this.w*(3-2*this.w),P=T.map((q,i)=>{const z=i>9?Math.pow(e,.75):e;return q.clone().lerp(this.p[i],z)});for(let n=0;n<8;n++){for(const[a,b,l]of this.L){const v=P[b].clone().sub(P[a]),d=v.length()||.01;v.multiplyScalar((d-l)/d*.5);P[a].add(v);P[b].sub(v)}for(const i of[12,15,6,9,11,14])if(P[i].y<terra+6)P[i].y=terra+6}this.scrivi(P,terra)}}
// --- Stoffa: una rete di nodi appesa al corpo; i punti del vestito seguono i nodi vicini ---
class Stoffa3{
 constructor(M,g,ps,cfg,primo){this.M=M;this.cfg=cfg;const P=g.attributes.position.array,n=P.length/3,C=cfg.C,R=cfg.R;this.C=C;this.R=R;const L=[];if(cfg.alto)cfg.fisso=0;let y0=1e9,y1=-1e9,xa=1e9,xb=-1e9;for(let i=0;i<n;i++)if(ps[i]){L.push(i);const y=P[i*3+1];y0=Math.min(y0,y);y1=Math.max(y1,y);xa=Math.min(xa,P[i*3]);xb=Math.max(xb,P[i*3])}
  if(cfg.alto)y1=cfg.alto;const cx=cfg.cx,cz=cfg.cz,uv=i=>{const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let u;if(cfg.giro){let a=Math.atan2(x-cx,z-cz);if(a<0)a+=TAU;u=a/TAU}else u=(x-xa)/(xb-xa);return[u*(C-1),Math.max(0,(y1-(cfg.fisso||0)-y)/(y1-(cfg.fisso||0)-y0))*(R-1)]};
  // posto di riposo dei nodi: media dei punti vicini
  const S=Array.from({length:C*R},()=>[0,0,0,0]);const UV=L.map(uv);L.forEach((i,k)=>{const[u,v]=UV[k];for(let c=Math.max(0,Math.floor(u)-1);c<=Math.min(C-1,Math.floor(u)+2);c++)for(let r=Math.max(0,Math.floor(v)-1);r<=Math.min(R-1,Math.floor(v)+2);r++){const w=Math.exp(-((u-c)**2+(v-r)**2)*5),q=S[r*C+c];q[0]+=P[i*3]*w;q[1]+=P[i*3+1]*w;q[2]+=P[i*3+2]*w;q[3]+=w}});
  this.o=S.map((q,j)=>{const c=j%C,r=j/C|0;if(q[3]>1e-3)return v3(q[0]/q[3],q[1]/q[3],q[2]/q[3]);return null});for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(!this.o[r*C+c]){let b=null;for(let d=1;d<C&&!b;d++)b=this.o[r*C+c-d]&&c-d>=0?this.o[r*C+c-d]:c+d<C?this.o[r*C+c+d]:null;this.o[r*C+c]=(b||v3(cx,y1,cz)).clone()}
  for(let j=0;j<C*R;j++){const yt=y1-(cfg.fisso||0);this.o[j].y=yt-(yt-y0)*(j/C|0)/(R-1)};
  // pesi: quattro nodi per punto
  const si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array;L.forEach((i,k)=>{let[u,v]=UV[k];u=clamp(u,0,C-1.001);v=clamp(v,0,R-1.001);const c=u|0,r=v|0,fu=u-c,fv=v-r;[[r*C+c,(1-fu)*(1-fv)],[r*C+c+1,fu*(1-fv)],[(r+1)*C+c,(1-fu)*fv],[(r+1)*C+c+1,fu*fv]].forEach(([j,w],q)=>{si[i*4+q]=primo+j;sw[i*4+q]=Math.round(w*255)})});
  // via i triangoli che chiudono l'apertura davanti
  if(cfg.giro&&g.index){const cu=new Float32Array(n).fill(-1);L.forEach((i,k)=>{cu[i]=UV[k][0]});const I=g.index.array;let w=0;for(let t=0;t<I.length;t+=3){const a=cu[I[t]],b=cu[I[t+1]],c=cu[I[t+2]];if(a>=0&&b>=0&&c>=0&&Math.max(a,b,c)-Math.min(a,b,c)>C/2){I[t+1]=I[t+2]=I[t];w++}}if(w)g.index.needsUpdate=true}
  this.B0=this.o.map((_,j)=>this.base(this.o,j,v3(0,0,1)));this.inv=this.B0.map(m=>m.clone().invert());
  this.L=[];const d=(a,b,k)=>this.L.push([a,b,this.o[a].distanceTo(this.o[b]),k]);for(let r=0;r<R;r++)for(let c=0;c<C;c++){const j=r*C+c;if(r)d(j-C,j,1);if(c&&r)d(j-1,j,.7);if(r>1)d(j-2*C,j,.12);if(c&&r){d(j-C-1,j,.25);d(j-C+1<r*C?j-C+1:j-C,j,.25)}}
  if(cfg.giro)for(let r=1;r<R;r++)this.apri=1;this.p=null}
 base(P,j,fuori){const C=this.C,R=this.R,c=j%C,r=j/C|0,giu=(r<R-1?P[j+C].clone().sub(P[j]):P[j].clone().sub(P[j-C])),lat=P[r*C+Math.min(C-1,c+1)].clone().sub(P[r*C+Math.max(0,c-1)]);if(r&&r<R-1)giu.add(P[j].clone().sub(P[j-C]));return osso(P[j],giu.negate(),v3().crossVectors(lat,giu))}
 // i nodi stanno nello spazio del corpo, ma sentono come si sposta nel mondo
 passo(o,ossa,primo){const M=this.M,k=o.t||0,f=this.cfg.osso,A=M.cur[f],T=M4().multiplyMatrices(A,M.bind[f].clone().invert()),fer=this.o.map(q=>q.clone().applyMatrix4(T)),W=M.g.matrixWorld;M.ya.updateMatrix();M.g.updateMatrix();M.in.updateMatrix();const Mo=M4().multiplyMatrices(M.g.matrix,M.ya.matrix).multiply(M.in.matrix),dt=this.t==null?-1:k-this.t;this.t=k;this.giu=M.cad&&M.cad.p?1:0;
  const mir=Mo.determinant()<0;if(!this.p||o.subito||dt<0||dt>9||this.mir!==mir){this.p=fer.map(q=>q.clone());this.q=fer.map(q=>q.clone());this.Mo=Mo.clone();this.mir=mir;if(o.subito)for(let i=0;i<26;i++)this.un(1,fer,Mo)}
  else if(dt>0){/* quello che era fermo nel mondo, visto dal corpo, si sposta all'indietro */const Z=M4().multiplyMatrices(Mo.clone().invert(),this.Mo),z=v3();const s=.82;for(const L of[this.p,this.q])for(const q of L){z.copy(q).applyMatrix4(Z).sub(q);const l=z.length();if(l>60)z.multiplyScalar(60/l);q.addScaledVector(z,s)}this.Mo.copy(Mo);let r=Math.min(dt,5);while(r>0){const h=Math.min(1,r);r-=h;this.un(h,fer,Mo)}}
  else this.Mo.copy(Mo);
  for(let j=0;j<this.p.length;j++)/* la prima fila è cucita al corpo */if(j<this.C)ossa[primo+j].matrixWorld.multiplyMatrices(T,this.B0[j]);else ossa[primo+j].matrixWorld.copy(this.base(this.p,j))}
 un(h,fer,Mo){const C=this.C,R=this.R,p=this.p,q=this.q,cf=this.cfg,M=this.M,g=v3(0,-.42,0).applyMatrix4(M4().extractRotation(Mo).invert());if(this.mir)g.x*=1;
  for(let j=0;j<p.length;j++){const r=j/C|0;if(!r){q[j].copy(p[j]);p[j].copy(fer[j]);continue}const a=p[j],b=q[j],v=a.clone().sub(b).multiplyScalar(cf.att);const l=v.length();if(l>26)v.multiplyScalar(26/l);b.copy(a);a.addScaledVector(v,h).addScaledVector(g,h*h);/* tiene un poco la sua forma; se si e' aggrovigliata, da in piedi torna al suo posto piu' in fretta */const lo=a.distanceTo(fer[j]),ex=this.giu?0:clamp((lo-38)/60,0,1)*.10;a.lerp(fer[j],1-Math.pow(1-Math.max(cf.forma*(1-r/R*.8),ex),h))}
  // corpo: cosce, stinchi, busto
  const c=M.cur,cap=[];const J=i=>POS(c[i]);const D=M.D;for(const i of[10,13]){const a=J(i),b=J(i+1),e=J(i+2);cap.push([a,b,cf.r[0],cf.r[1]],[b,e,cf.r[1],cf.r[2]])}if(cf.busto)cap.push([J(0),J(2),cf.busto,cf.busto*1.05]);if(cf.braccia)for(const i of[4,7])cap.push([J(i+1),J(i+2),7,6]);
  const terra=M4().copy(Mo).invert(),ny=v3(0,1,0),sy=M.g.scale.y||1;const suolo=q=>{const w=q.clone().applyMatrix4(Mo);if(w.y<1.6){w.y=1.6;q.copy(w.applyMatrix4(terra));return 1}return 0};
  for(let n=0;n<6;n++){
   for(const[a,b,l,k]of this.L){const A=p[a],B=p[b],dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||.01,s=(d-l)/d*k,fa=a<C,fb=b<C;if(fa&&fb)continue;const wa=fa?0:fb?1:.5,wb=1-wa;A.x+=dx*s*wa;A.y+=dy*s*wa;A.z+=dz*s*wa;B.x-=dx*s*wb;B.y-=dy*s*wb;B.z-=dz*s*wb}
   for(let j=C;j<p.length;j++){const a=p[j];for(const[u,v,ra,rb]of cap){const ex=v.x-u.x,ey=v.y-u.y,ez=v.z-u.z,t=clamp(((a.x-u.x)*ex+(a.y-u.y)*ey+(a.z-u.z)*ez)/(ex*ex+ey*ey+ez*ez),0,1),x=a.x-u.x-ex*t,y=a.y-u.y-ey*t,z=a.z-u.z-ez*t,r=ra+(rb-ra)*t+cf.sp,d=Math.sqrt(x*x+y*y+z*z)||.01;if(d<r){const s=(r-d)/d;a.x+=x*s;a.y+=y*s;a.z+=z*s;q[j].lerp(a,.25)}}
    /* il mantello resta dietro la schiena */if(cf.dietro){const B=c[1],zz=COL(B,2).normalize(),d=a.clone().sub(POS(B)).dot(zz),li=-cf.dietro;const y=a.clone().sub(POS(B)).dot(COL(B,1).normalize());if(y>-10&&d>li)a.addScaledVector(zz,(li-d)*.6)}
    if(suolo(a))q[j].lerp(a,.5)}}
  // la stoffa non si allunga mai come gomma, nemmeno con uno strattone
  for(let j=C;j<p.length;j++){const l=(this.lv||(this.lv=this.o.map((o,i)=>i<C?0:o.distanceTo(this.o[i-C])*1.06)))[j],d=p[j].distanceTo(p[j-C]);if(d>l){p[j].sub(p[j-C]).multiplyScalar(l/d).add(p[j-C]);q[j].lerp(p[j],.6)}}}}
// --- Pezzi che restano un attimo indietro: capelli e fondo dei pantaloni ---
class Ritardo{constructor(M,os,verso,mol,att,mx){Object.assign(this,{M,o:os,verso,mol,att,mx});this.v=v3();this.p=null}
 passo(o,out){const A=this.M.cur[this.o],M=this.M,k=o.t||0,dt=this.t==null?-1:k-this.t;this.t=k;const Mo=M4().multiplyMatrices(M.g.matrix,M.ya.matrix).multiply(M.in.matrix),pi=POS(A),t=this.verso.clone().applyMatrix4(A);const w=t.clone().applyMatrix4(Mo);if(!this.p||o.subito||dt<0||dt>9||this.p.distanceTo(w)>120){this.p=w.clone();this.v.set(0,0,0)}else{let r=Math.min(dt,5);while(r>0){const h=Math.min(1,r);r-=h;this.v.addScaledVector(w.clone().sub(this.p),this.mol*h).multiplyScalar(Math.pow(this.att,h));this.p.addScaledVector(this.v,h)}}
  const s=this.p.clone().applyMatrix4(Mo.clone().invert()),a=t.sub(pi).normalize(),b=s.sub(pi).normalize(),an=Math.acos(clamp(a.dot(b),-1,1));if(an<.002){out.copy(A);return}const ax=v3().crossVectors(a,b).normalize(),R=M4().makeRotationAxis(ax,Math.min(an,this.mx*Math.tanh(an/this.mx)));out.copy(M4().makeTranslation(pi.x,pi.y,pi.z)).multiply(R).multiply(M4().makeTranslation(-pi.x,-pi.y,-pi.z)).multiply(A)}}
// che stoffa ha ciascuno
const STOFFE={nives:{giro:1,alto:146,C:17,R:8,cx:0,cz:0,osso:0,att:.95,forma:.085,r:[18,16,12.5],sp:4.2},olaf:{C:9,R:8,osso:1,cx:0,cz:0,att:.965,forma:.02,r:[17,15,14],sp:3,busto:21,dietro:16}};

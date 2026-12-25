// ---------- Tre dimensioni: le braccia non attraversano mai il proprio corpo ----------
// Da vestiti, capelli, cappelli e accessori veri si ricava un volume di distanze per il busto e uno per la testa;
// a ogni posa mani, avambracci e gomiti vengono spinti fuori, con lo spessore reale di maniche e guanti.
const Urti={spento:0,
 volume(pt,dentro,h,lim){let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<pt.length;i+=3)for(let k=0;k<3;k++){const v=clamp(pt[i+k],lim[0][k],lim[1][k]);if(v<a[k])a[k]=v;if(v>b[k])b[k]=v}
  const mg=30;a=a.map(v=>v-mg);const n=a.map((v,k)=>Math.ceil((b[k]+mg-v)/h)+1),[X,Y,Z]=n,N=X*Y*Z,p=new Uint8Array(N),I=(x,y,z)=>x+X*(y+Y*z);
  for(let i=0;i<pt.length;i+=3){const x=pt[i],y=pt[i+1],z=pt[i+2];if(x<lim[0][0]||y<lim[0][1]||z<lim[0][2]||x>lim[1][0]||y>lim[1][1]||z>lim[1][2])continue;p[I(Math.round((x-a[0])/h),Math.round((y-a[1])/h),Math.round((z-a[2])/h))]=1}
  for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++){const i=I(x,y,z);if(!p[i]&&dentro(a[0]+x*h,a[1]+y*h,a[2]+z*h))p[i]=1}
  // ciò che da fuori non si raggiunge è pieno: cappelli, chiome, gonne
  const f=new Uint8Array(N),Q=new Int32Array(N);let t=0,c=0;f[0]=1;Q[t++]=0;while(c<t){const i=Q[c++],x=i%X,y=(i/X|0)%Y,z=i/(X*Y)|0,v=(j,ok)=>{if(ok&&!f[j]&&!p[j]){f[j]=1;Q[t++]=j}};v(i-1,x>0);v(i+1,x<X-1);v(i-X,y>0);v(i+X,y<Y-1);v(i-X*Y,z>0);v(i+X*Y,z<Z-1)}
  const edt=q=>{const D=new Float32Array(N);for(let i=0;i<N;i++)D[i]=q(i)?0:1e6;const m=Math.max(X,Y,Z),g=new Float32Array(m),v=new Int32Array(m),w=new Float32Array(m+1),riga=(o,s,L)=>{for(let i=0;i<L;i++)g[i]=D[o+i*s];let k=0;v[0]=0;w[0]=-1e9;w[1]=1e9;for(let i=1;i<L;i++){let r;do{const j=v[k];r=(g[i]+i*i-g[j]-j*j)/(2*i-2*j)}while(r<=w[k]&&--k>-1);k++;v[k]=i;w[k]=r;w[k+1]=1e9}k=0;for(let i=0;i<L;i++){while(w[k+1]<i)k++;D[o+i*s]=(i-v[k])**2+g[v[k]]}};for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)riga(I(0,y,z),1,X);for(let z=0;z<Z;z++)for(let x=0;x<X;x++)riga(I(x,0,z),X,Y);for(let y=0;y<Y;y++)for(let x=0;x<X;x++)riga(I(x,y,0),X*Y,Z);return D};
  const fu=edt(i=>!f[i]),de=edt(i=>f[i]),d=new Float32Array(N);for(let i=0;i<N;i++)d[i]=(f[i]?Math.sqrt(fu[i])-.5:.5-Math.sqrt(de[i]))*h;return{a,n,h,d}},
 val(V,x,y,z){const[X,Y,Z]=V.n;x=(x-V.a[0])/V.h;y=(y-V.a[1])/V.h;z=(z-V.a[2])/V.h;if(x<0||y<0||z<0||x>=X-1||y>=Y-1||z>=Z-1)return 99;const i=x|0,j=y|0,k=z|0,u=x-i,v=y-j,w=z-k,d=V.d,o=i+X*(j+Y*k),s=X*Y;return(((d[o]*(1-u)+d[o+1]*u)*(1-v)+(d[o+X]*(1-u)+d[o+X+1]*u)*v)*(1-w)+((d[o+s]*(1-u)+d[o+s+1]*u)*(1-v)+(d[o+s+X]*(1-u)+d[o+s+X+1]*u)*v)*w)},
 grad(V,x,y,z){const e=V.h*1.1,q=(a,b,c)=>Math.min(30,this.val(V,a,b,c));return v3(q(x+e,y,z)-q(x-e,y,z),q(x,y+e,z)-q(x,y-e,z),q(x,y,z+e)-q(x,y,z-e))},
 // punti di ogni pezzo, divisi per osso, nella posa di riposo e nelle coordinate dell'osso
 punti(m){const B={},inv=m.bind.map(q=>q.clone().invert()),p=v3(),mett=(b,q)=>{(B[b]||(B[b]=[])).push(q.x,q.y,q.z)},rig=new Map(m.rig.map(([o,G])=>[G,o]));
  const mano=new Map();for(const o of[6,9])for(const k in m.H?.[o]||{})m.H[o][k]?.traverse?.(x=>mano.set(x,k));
  const giro=(q,o,M)=>{/* vestiti larghi, accessori, capelli e cappelli non fermano le braccia: cedono loro */if(q.userData.morb||q.userData.panno||(q.userData.fase==='acc'||q.userData.fase==='fin')&&![5,8].includes(rig.get(q)))return;if(rig.has(q)){o=rig.get(q);M=new T3.Matrix4()}else if(o!=null){q.updateMatrix();M=M.clone().multiply(q.matrix)}
   if(q.isMesh&&!q.isInstancedMesh&&q.geometry?.attributes.position){const g=q.geometry,P=g.attributes.position,ix=g.index?.array,n=ix?ix.length:P.count;
    if(q.isSkinnedMesh){const I=g.attributes.skinIndex,W=g.attributes.skinWeight;for(let i=0;i<P.count;i++){let b=I.getX(i),w=W.getX(i);if(W.getY(i)>w){w=W.getY(i);b=I.getY(i)}if(W.getZ(i)>w){w=W.getZ(i);b=I.getZ(i)}if(W.getW(i)>w)b=I.getW(i);p.fromBufferAttribute(P,i);if((b===10||b===13)&&p.y>122)mett(0,p.clone().applyMatrix4(inv[0]));mett(b,p.applyMatrix4(inv[b]))}}
    else if(o!=null&&!(mano.has(q)&&!['f','g','o'].includes(mano.get(q)))){const A=v3(),b=v3(),c=v3();for(let i=0;i<n;i+=3){A.fromBufferAttribute(P,ix?ix[i]:i).applyMatrix4(M);b.fromBufferAttribute(P,ix?ix[i+1]:i+1).applyMatrix4(M);c.fromBufferAttribute(P,ix?ix[i+2]:i+2).applyMatrix4(M);const l=Math.max(A.distanceTo(b),b.distanceTo(c),c.distanceTo(A)),k=clamp(Math.ceil(l/4),1,14);for(let u=0;u<=k;u++)for(let v=0;v<=k-u;v++){p.set(0,0,0).addScaledVector(A,1-(u+v)/k).addScaledVector(b,u/k).addScaledVector(c,v/k);mett(o,p)}}}}
   for(const f of q.children)giro(f,o,M)};giro(m.in,null,null);return B},
 // spessore di un arto a fette lungo l'osso
 fette(P,y0,y1,n,min,max){const R=[];for(let k=0;k<n;k++){const a=lerp(y0,y1,k/n),b=lerp(y0,y1,(k+1)/n),L=[];for(let i=0;i<(P?.length||0);i+=3)if(P[i+1]>=a&&P[i+1]<b)L.push(Math.hypot(P[i],P[i+2]));L.sort((x,y)=>x-y);if(L.length>5)R.push([(a+b)/2,clamp(L[L.length*.9|0],min,max)])}return R},
 prepara(m){const B=this.punti(m),D=m.D,j=(...q)=>{const r=[];for(const b of q)if(B[b])for(const v of B[b])r.push(v);return r},hs=m.volto?.g.scale.x||1,TP=m.S_.P.filter(p=>p.sub||[0,1,2,16].includes(p.o)),sp=1,HP=m.volto?.S.P||[];
  const U={};U.b=this.volume(j(0,16,1),(x,y,z)=>y<D.tl*1.12&&Scultura.val(TP,x,y+148,z)<sp,5,[[-95,-34,-(D.S*.55+26)],[95,D.tl*1.12,95]]);
  U.t=this.volume(j(3,18),(x,y,z)=>HP.length>0&&Scultura.val(HP,x/hs,y/hs,z/hs)<0,5,[[-85,-60,-70],[85,95,85]]);
  U.br={};for(const i of[4,7]){let e=0;for(const o of['o','f','g']){}const H=B[i+2]||[];for(let k=1;k<H.length;k+=3)if(H[k]>e)e=H[k];e=clamp(e,D.r,34);U.br[i]={su:this.fette(B[i],30,61,2,3,D.aw[1]*1.35),av:this.fette(B[i+1],6,57,4,3,D.aw[1]*1.25+3),ma:this.fette(H,0,e+.1,3,3,26),l:e}}
  U.ga={};for(const i of[10,13]){U.ga[i]=[this.fette(B[i],8,70,4,4,D.lw[0]*1.5),this.fette(B[i+1],0,60,3,4,D.lw[1]*1.5)]}
  return m.urti=U},
 // spinge fuori un punto: torna lo spostamento nel mondo, o null
 spinta(m,p,r,s,inv){const U=m.urti;let S=null;
  {const l=p.clone().applyMatrix4(inv[1]),tl=m.D.tl,y=l.y;let l0=p.clone().applyMatrix4(inv[0]);const k=sfuma3((y+l0.y)/2,tl*.12,tl*.55);l0.lerp(l,k);const d=this.val(U.b,l0.x,l0.y,l0.z)-r;if(d<0){const g=this.grad(U.b,l0.x,l0.y,l0.z);g.normalize();const q=clamp(-d/22,0,1)*.9;g.x+=s*.55*q;g.z+=.75*q;g.y*=.6;const L=g.length()||1;g.multiplyScalar(-d/L);S=g.transformDirection(k>.5?m.cur[1]:m.cur[0]).multiplyScalar(-d)}}
  {const l=p.clone().applyMatrix4(inv[3]),d=this.val(U.t,l.x,l.y,l.z)-r;if(d<0){const g=this.grad(U.t,l.x,l.y,l.z);g.normalize();const q=clamp(-d/24,0,1);g.x+=s*.35*q;g.z+=.8*q;g.transformDirection(m.cur[3]).multiplyScalar(-d);S?S.add(g):S=g}}
  return S},
 // capsule: gambe e l'altro braccio
 capsule(p,r,C,s,f){let S=null;for(const[a,b,L,k]of C){const ab=b.clone().sub(a),l=ab.length()||1,t=clamp(p.clone().sub(a).dot(ab)/(l*l),0,1);let R=0;for(let i=0;i<L.length;i++){const y=t*l;if(i===0||y>=L[i][0])R=i+1<L.length&&y>L[i][0]?lerp(L[i][1],L[i+1][1],clamp((y-L[i][0])/(L[i+1][0]-L[i][0]),0,1)):L[i][1]}const g=p.clone().sub(a).addScaledVector(ab,-t),d=g.length(),q=R*k+r-d;if(!R||q<=0)continue;g.multiplyScalar(1/(d||1)).addScaledVector(f,.35*clamp(q/12,0,1));g.normalize().multiplyScalar(q);S?S.add(g):S=g}return S}};

// node pack4.mjs gruppo persona:scala ... -> img/gente/<gruppo>.bin : corpi in due versioni con le loro coordinate di colore
import fs from'fs';import{createRequire}from'module';const{MeshoptSimplifier:S}=createRequire('/home/claude/c3/')('meshoptimizer');await S.ready;
const[,,SET,...N]=process.argv,D='/home/claude/folla4/',out=[],H={v:4,n:N.length,p:[]};let off=0;
const push=b=>{const u=new Uint8Array(b.buffer,b.byteOffset,b.byteLength),o=off;out.push(u);off+=u.length;const p=(4-off%4)%4;if(p){out.push(new Uint8Array(p));off+=p}return o};
for(const a of N){const[n,sc]=a.split(':'),d=JSON.parse(fs.readFileSync(D+n+'.json')),nv=d.P.length/3,P=new Float32Array(d.P),I=new Uint32Array(d.J),at=new Float32Array(nv*8);
 // il viso conta di piu': coordinate dilatate sopra il collo
 const pe=new Float32Array(P),ny=d.bb[3][1];for(let i=0;i<nv;i++){if(P[i*3+1]>ny){pe[i*3]*=1.7;pe[i*3+2]*=1.7;pe[i*3+1]=ny+(P[i*3+1]-ny)*1.7}for(let k=0;k<3;k++)at[i*8+k]=d.N[i*3+k];at[i*8+3]=d.U[i*2];at[i*8+4]=d.U[i*2+1];for(let k=0;k<3;k++)at[i*8+5+k]=0}
 const o={bb:d.bb,mm:d.mm,s:+(sc||1),g:d.gonna?1:0};let base=I;
 for(const[nm,t,lim]of[['v',+process.env.V||7000,.03],['l',+process.env.L||1700,.12]]){let r,e,Uq=d.U;if(nm==='v')[r,e]=S.simplifyWithAttributes(I,pe,3,at,8,[.3,.3,.3,1.2,1.2,0,0,0],null,t*3,lim,[]);
  else{/* versione leggera: punti saldati, una sola foto da davanti */Uq=d.U2;const M=new Map(),w=new Uint32Array(nv);for(let i=0;i<nv;i++){const k=[0,1,2].map(j=>Math.round(P[i*3+j]*20)).join();if(!M.has(k))M.set(k,i);w[i]=M.get(k)}const J=[];for(let i=0;i<I.length;i+=3){const a=w[I[i]],b=w[I[i+1]],c=w[I[i+2]];if(a!==b&&b!==c&&a!==c)J.push(a,b,c)}[r,e]=S.simplifyWithAttributes(new Uint32Array(J),pe,3,at,8,[.2,.2,.2,0,0,0,0,0],null,t*3,lim,['Prune','Permissive']);if(r.length/3>t*1.6)[r,e]=S.simplifySloppy(r,pe,3,null,Math.round(t*1.5)*3,.3)}
  const map=new Int32Array(nv).fill(-1);let m=0;const X=r.map(i=>map[i]<0?map[i]=m++:map[i]),p=new Int16Array(m*3),no=new Int8Array(m*4),uv=new Uint16Array(m*2),w=new Uint8Array(m*8);for(let i=0;i<nv;i++){const j=map[i];if(j<0)continue;for(let k=0;k<3;k++){p[j*3+k]=Math.round(d.P[i*3+k]*90);no[j*4+k]=Math.round(d.N[i*3+k]*127);w[j*8+k]=d.B[i*3+k];w[j*8+4+k]=Math.round(d.W[i*3+k]*255)}uv[j*2]=Math.round(Math.min(1,Math.max(0,Uq[i*2]))*65535);uv[j*2+1]=Math.round(Math.min(1,Math.max(0,Uq[i*2+1]))*65535)}
  o[nm]=[m,X.length,push(p),push(no),push(uv),push(w),push(new Uint16Array(X))];console.log(n,nm,X.length/3,m,e.toFixed(3))}
 H.p.push(o)}
const h=Buffer.from(JSON.stringify(H)),hl=Buffer.alloc(4),pad=(4-h.length%4)%4;hl.writeUInt32LE(h.length+pad);const f='/home/claude/le-mie-app/botte-hd/web/img/gente/'+SET+'.bin';fs.writeFileSync(f,Buffer.concat([hl,h,Buffer.alloc(pad,32),...out]));console.log(SET,fs.statSync(f).size)

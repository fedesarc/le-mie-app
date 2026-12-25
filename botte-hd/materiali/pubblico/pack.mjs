import fs from 'fs';import {MeshoptSimplifier as S} from 'meshoptimizer';await S.ready;S.useExperimentalFeatures=true;
const SET=process.argv[2],D0='/home/claude/folla/s/',NP=fs.readdirSync(D0).filter(f=>f.startsWith(SET+'_')&&f.endsWith('.json')).length,FR=24;let maxsh=0;const out=[],H={p:[],cl:null,fr:FR/1,righe:Math.ceil(NP/4)};
function semplifica(d,target){const Q=new Map(),P=[],W=[],rm=new Int32Array(d.P.length/3).fill(-1);
 const get=i=>{if(rm[i]>=0)return rm[i];const x=d.P[i*3],y=d.P[i*3+1],z=d.P[i*3+2],k=Math.round(x*3)+','+Math.round(y*3)+','+Math.round(z*3);let j=Q.get(k);if(j===undefined){j=P.length/3;Q.set(k,j);P.push(x,y,z);const w=new Float64Array(20);W.push(w)}for(let q=0;q<4;q++)W[j][d.BI[i*4+q]]+=d.BW[i*4+q];return rm[i]=j};
 let I=[];for(let i=0;i<d.J.length;i+=3){const a=get(d.J[i]),b=get(d.J[i+1]),c=get(d.J[i+2]);if(a!==b&&b!==c&&a!==c)I.push(a,b,c)}
 let ix=new Uint32Array(I),ps=new Float32Array(P);const n0=ix.length/3;
 // la testa conta di piu': pezzi vicini al viso piu' fitti (si scala lo spazio)
 const pe=new Float32Array(ps);for(let i=0;i<pe.length;i+=3)if(ps[i+1]>232){pe[i]*=1.5;pe[i+2]*=1.5;pe[i+1]=232+(ps[i+1]-232)*1.5}
 let[r,e]=S.simplify(ix,pe,3,target*3,.05,['Prune']);
 if(r.length/3<target*.7)[r,e]=S.simplify(ix,pe,3,target*3,.03,[]);
 if(r.length/3>target*1.4){[r,e]=S.simplifySloppy(ix,pe,3,null,Math.round(target*1.5)*3,.2)}
 // normali, poi divisione davanti/dietro
 const N=new Float32Array(ps.length);for(let i=0;i<r.length;i+=3){const[a,b,c]=[r[i]*3,r[i+1]*3,r[i+2]*3],u=[0,1,2].map(k=>ps[b+k]-ps[a+k]),v=[0,1,2].map(k=>ps[c+k]-ps[a+k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const q of[a,b,c])for(let k=0;k<3;k++)N[q+k]+=n[k]}
 const V=new Map(),VP=[],VN=[],VW=[],VI=[];for(let i=0;i<r.length;i+=3){const t=[r[i],r[i+1],r[i+2]],[a,b,c]=t.map(q=>q*3),nz=(ps[b]-ps[a])*(ps[c+1]-ps[a+1])-(ps[b+1]-ps[a+1])*(ps[c]-ps[a]),ar=nz>=0?0:1;for(const q of t){const k=q*2+ar;let j=V.get(k);if(j===undefined){j=VP.length/3;V.set(k,j);VP.push(ps[q*3],ps[q*3+1],ps[q*3+2]);const l=Math.hypot(N[q*3],N[q*3+1],N[q*3+2])||1;VN.push(N[q*3]/l,N[q*3+1]/l,N[q*3+2]/l,ar);const o=[...W[q]].map((w,i)=>[w,i]).sort((a,b)=>b[0]-a[0]),s=o[0][0]+o[1][0]||1;VW.push(o[0][1],o[1][1],Math.round(255*o[0][0]/s))}VI.push(j)}}
 return{n0,VP,VN,VW,VI,e}}
let off=0;const push=b=>{const u=new Uint8Array(b.buffer,b.byteOffset,b.byteLength),o=off;out.push(u);off+=u.length;const p=(4-off%4)%4;if(p){out.push(new Uint8Array(p));off+=p}return o};
for(let k=0;k<NP;k++){const d=JSON.parse(fs.readFileSync(`${D0}${SET}_${k}.json`));H.cl=d.cl;const o={mano:d.mano,testa:d.testa,al:0};for(const j of d.J)o.al=Math.max(o.al,d.P[j*3+1]);
 for(const[nm,t]of[['v',+process.env.V||2600],['l',+process.env.L||620]]){const m=semplifica(d,t),n=m.VP.length/3;o[nm]=[n,m.VI.length,push(new Int16Array(m.VP.map(v=>Math.round(v*90)))),push(new Int8Array(m.VN.map(v=>Math.round(v*127)))),push(new Uint8Array(m.VW)),push(new Uint16Array(m.VI))]}
 // ossa: quaternione + posizione
 const A=d.an.map((v,i)=>Math.round(v*(i%4===3?50:20000)));for(const v of A)maxsh=Math.max(maxsh,Math.abs(v));
 o.a=push(new Int16Array(A));H.p.push(o)}
console.log('stiramento massimo',maxsh);const h=Buffer.from(JSON.stringify(H));const hl=Buffer.alloc(4);const pad=(4-h.length%4)%4;hl.writeUInt32LE(h.length+pad);fs.writeFileSync(`${SET}.bin`,Buffer.concat([hl,h,Buffer.alloc(pad,32),...out]));console.log(fs.statSync(`${SET}.bin`).size);

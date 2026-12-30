// node lod.mjs nome triangoliPieni triangoliLeggeri : semplifica tenendo colori e cuciture, scrive due elenchi di triangoli
import{MeshoptSimplifier as S}from'meshoptimizer';import fs from'fs';await S.ready;
const[,,n,A,B]=process.argv,f='/home/claude/le-mie-app/botte-hd/web/img/ogg/'+n+'.bin',b=fs.readFileSync(f),d=new DataView(b.buffer,b.byteOffset,b.length),pad=x=>x+3&~3;
const v=d.getUint32(0,true),k=d.getUint32(4,true),big=d.getUint32(8,true)&1;if(d.getUint32(8,true)&2){console.log(n,'gia fatto');process.exit()}
let o=36;const cp=(T,l)=>{const q=new T(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+l*T.BYTES_PER_ELEMENT));o+=pad(l*T.BYTES_PER_ELEMENT);return q};
const q=cp(Uint16Array,v*3),N=cp(Int8Array,v*3),U=cp(Uint16Array,v*2),I=Uint32Array.from(cp(big?Uint32Array:Uint16Array,k));
const lo=[0,1,2].map(i=>d.getFloat32(12+i*4,true)),hi=[0,1,2].map(i=>d.getFloat32(24+i*4,true)),P=new Float32Array(v*3);for(let i=0;i<v*3;i++)P[i]=lo[i%3]+q[i]/65535*(hi[i%3]-lo[i%3]);
const at=new Float32Array(v*5);for(let i=0;i<v;i++){for(let j=0;j<3;j++)at[i*5+j]=N[i*3+j]/127;at[i*5+3]=U[i*2]/65535;at[i*5+4]=U[i*2+1]/65535}
const s=(I,t)=>{if(I.length<=t*3)return[I,0];let r=S.simplifyWithAttributes(I,P,3,at,5,[.25,.25,.25,.6,.6],null,t*3,+(process.env.LIM||.04),[]);return r};
const[a,e1]=s(I,+A),[c,e2]=s(a,+B);
const map=new Int32Array(v).fill(-1);let m=0;const R=x=>x.map(i=>map[i]<0?map[i]=m++:map[i]);const a2=R(a),c2=R(c);const Q=new Uint16Array(m*3),N2=new Int8Array(m*3),U2=new Uint16Array(m*2);for(let i=0;i<v;i++){const t=map[i];if(t<0)continue;for(let j=0;j<3;j++){Q[t*3+j]=q[i*3+j];N2[t*3+j]=N[i*3+j]}U2[t*2]=U[i*2];U2[t*2+1]=U[i*2+1]}
const h=Buffer.alloc(40);b.copy(h,0,0,36);h.writeUInt32LE(m,0);h.writeUInt32LE(a2.length,4);const B2=m>65535?1:0;h.writeUInt32LE(2|B2,8);h.writeUInt32LE(c2.length,36);
const w=x=>{const y=Buffer.from(x.buffer,x.byteOffset,x.byteLength);return Buffer.concat([y,Buffer.alloc(pad(y.length)-y.length)])},T=B2?Uint32Array:Uint16Array;
fs.writeFileSync(f,Buffer.concat([h,w(Q),w(N2),w(U2),w(T.from(a2)),w(T.from(c2))]));console.log(n,I.length/3,'->',a.length/3,c.length/3,'errore',e1.toFixed(4),e2.toFixed(4),'vertici',v,m)

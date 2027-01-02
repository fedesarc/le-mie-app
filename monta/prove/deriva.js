// registrazione di 12 minuti con orologi che scappano di 50 parti per milione
const s=require('../motore/sync');const F=8000,D=720,r=(()=>{let x=12345;return()=>((x=(x*1103515245+12345)&0x7fffffff)/0x3fffffff-1)})();
const n=(D+30)*F,src=new Float64Array(n);let g=0,l=0;for(let i=0;i<n;i++){if(i%1600===0)g=Math.random()<.4?0:Math.random();l=l*.7+r()*.3;src[i]=l*g*20000}
const V=new Int16Array(D*F),A=new Int16Array((D+20)*F),P=7.3217,pp=50e-6;
for(let i=0;i<V.length;i++)V[i]=src[i]*.3+r()*800;
for(let i=0;i<A.length;i++){const t=(i/F-P)/(1+pp)*F;if(t>=0){const k=Math.floor(t),u=t-k;A[i]=src[k]*(1-u)+src[k+1]*u+r()*200}}
const t0=Date.now(),R=s.abbina({id:1,pcm:V,imp:s.impronta(V)},[{id:2,pcm:A,imp:s.impronta(A)}],new s.Spettri());console.log(R[0],'vero',P,Date.now()-t0,'ms');

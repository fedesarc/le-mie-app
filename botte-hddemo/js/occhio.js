// ---------- Occhio: riconosce vestiti e accessori sul dispositivo, senza account e senza inviare la foto ----------
// Due modelli con licenza libera: Selfie Multiclass di Google (Apache 2.0) dice DOVE sono capelli, pelle e vestiti; TinyCLIP di Microsoft (MIT) dice CHE COSA sono.
// Si scaricano solo quando si preme il pulsante e poi restano salvati. Le frasi da confrontare sono già pronte in voci.json.
const Occhio={dir:'ia/',mb:71,pronto:null,
 c(){return window.BPP_CANALE==='hd'&&typeof WebAssembly==='object'},
 async salvato(){try{return !!(await(await caches.open('ia-botte-1')).match(this.dir+'capi.onnx'))}catch{return false}},
 async file(n,su){let cc=null;try{cc=await caches.open('ia-botte-1');const h=await cc.match(this.dir+n);if(h){const b=await h.arrayBuffer();su(b.byteLength);return b}}catch{}
  const r=await fetch(this.dir+n);if(!r.ok)throw Error(n+' '+r.status);const pz=[];let t=0;if(r.body){const l=r.body.getReader();for(;;){const{done,value}=await l.read();if(done)break;pz.push(value);t+=value.length;su(t)}}else{pz.push(new Uint8Array(await r.arrayBuffer()));t=pz[0].length;su(t)}
  const b=new Uint8Array(t);let o=0;for(const p of pz){b.set(p,o);o+=p.length}try{await cc?.put(this.dir+n,new Response(b.slice(),{headers:{'content-type':'application/octet-stream','content-length':String(t)}}))}catch{}return b.buffer},
 carica(su=()=>{}){return this.pronto||(this.pronto=(async()=>{const f={},segna=n=>v=>{f[n]=v;su(Math.min(1,Object.values(f).reduce((a,b)=>a+b,0)/1048576/this.mb))};
   if(!window.ort)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=this.dir+'ort.wasm.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
   const w=await this.file('motore.wasm',segna('w')),a=await this.file('zone.onnx',segna('a')),b=await this.file('capi.onnx',segna('b'));if(!this.voci){const v=await(await fetch(this.dir+'voci.json')).json(),q=Uint8Array.from(atob(v.e),c=>c.charCodeAt(0));this.voci=v.k.split(' ').map((k,i)=>{const e=Float32Array.from(new Int8Array(q.buffer,i*512,512)),n=Math.hypot(...e);return{g:k.split('.')[0],k:k.split('.')[1],e:e.map(x=>x/n)}})}
   ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=w;ort.env.wasm.wasmPaths={mjs:new URL(this.dir+'motore.mjs',location.href).href};ort.env.logLevel='error';
   
   // il calcolo gira in un filo a parte, così la pagina non si blocca
   const o={executionProviders:['wasm']};ort.env.wasm.proxy=true;this.zone=await ort.InferenceSession.create(new Uint8Array(a),o);this.capi=await ort.InferenceSession.create(new Uint8Array(b),o)})().catch(e=>{this.pronto=null;throw e}))},
 // riquadro della foto portato a n x n, senza deformare
 quadro(x,y,w,h,n,vela){const s=Math.max(w,h),c=mk(n,n),g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#7f7f7f';g.fillRect(0,0,n,n);g.imageSmoothingQuality='high';const k=n/s,X=x-(s-w)/2,Y=y-(s-h)/2;g.drawImage(Photo.cv,-X*k,-Y*k,Photo.cv.width*k,Photo.cv.height*k);if(vela)vela(g,X,Y,s,n);return{c,d:g.getImageData(0,0,n,n).data,X,Y,s,n}},
 async guarda(q){const n=224,x=new Float32Array(q.length*3*n*n),M=[.48145466,.4578275,.40821073],S=[.26862954,.26130258,.27577711];q.forEach((Q,j)=>{for(let i=0;i<n*n;i++)for(let c=0;c<3;c++)x[(j*3+c)*n*n+i]=(Q.d[i*4+c]/255-M[c])/S[c]});const r=(await this.capi.run({x:new ort.Tensor('float32',x,[q.length,3,n,n])})).y.data;return q.map((_,j)=>r.slice(j*512,j*512+512))},
 // probabilità di ogni voce di un gruppo: conta la frase migliore di ciascuna
 voti(g,E,solo){const m={};for(const v of this.voci)if(v.g===g&&(!solo||solo.includes(v.k))){let s=0;for(const e of E){let d=0;for(let i=0;i<512;i++)d+=e[i]*v.e[i];s+=d/E.length}m[v.k]=Math.max(m[v.k]??-1,s)}const t=Math.max(...Object.values(m)),z=Object.entries(m).map(([k,s])=>[k,Math.exp((s-t)*100)]),u=z.reduce((a,b)=>a+b[1],0);return z.map(([k,s])=>[k,s/u]).sort((a,b)=>b[1]-a[1])},
 // colori principali di un gruppo di pixel, dal più presente
 tinte(px){const m=new Map();for(const p of px){const k=(p[0]>>4)<<8|(p[1]>>4)<<4|p[2]>>4,o=m.get(k)||[0,0,0,0];o[0]+=p[0];o[1]+=p[1];o[2]+=p[2];o[3]++;m.set(k,o)}const l=[...m.values()].map(o=>({c:[o[0]/o[3],o[1]/o[3],o[2]/o[3]],n:o[3]})).sort((a,b)=>b.n-a.n),g=[];for(const e of l){const v=g.find(x=>Math.hypot(...x.c.map((q,i)=>q-e.c[i]))<48);if(v){const t=v.n+e.n;v.c=v.c.map((q,i)=>(q*v.n+e.c[i]*e.n)/t);v.n=t}else g.push(e)}const t=px.length||1;return g.map(e=>({c:e.c,q:e.n/t})).sort((a,b)=>b.q-a.q)},
 async leggi(f,F){const b=f.box,p=f.pts,W=Photo.cv.width,H=Photo.cv.height,bw=b.width,bh=b.height,cx=b.x+bw/2,X0=Math.max(0,cx-bw*2),X1=Math.min(W,cx+bw*2),Y0=Math.max(0,b.y-bh*.9),Y1=Math.min(H,b.y+bh*4),N=256;
  const Z=this.quadro(X0,Y0,X1-X0,Y1-Y0,N),x=new Float32Array(N*N*3);for(let i=0;i<N*N;i++)for(let c=0;c<3;c++)x[i*3+c]=Z.d[i*4+c]/127.5-1;
  const y=(await this.zone.run({x:new ort.Tensor('float32',x,[1,N,N,3])})).y.data,K=new Uint8Array(N*N);for(let i=0;i<N*N;i++){let m=0;for(let c=1;c<6;c++)if(y[i*6+c]>y[i*6+m])m=c;K[i]=m}
  const dentro=(u,v)=>u>=0&&v>=0&&u<W&&v<H,inI=(i)=>[Z.X+(i%N+.5)*Z.s/N,Z.Y+((i/N|0)+.5)*Z.s/N],av=(a,z,k)=>{let s=0;for(let i=a;i<=z;i++)s+=p[i][k];return s/(z-a+1)},px=i=>[Z.d[i*4],Z.d[i*4+1],Z.d[i*4+2]];
  const brow=av(17,26,1),ex=av(36,47,0),ey=av(36,47,1),chin=p[8][1],fw=Math.hypot(p[16][0]-p[0][0],p[16][1]-p[0][1])||bw,fh=chin-brow,cap=[],cop=[],top=[],ves=[],cen=[],lun=[];let pelle=0;
  for(let i=0;i<N*N;i++){const k=K[i];if(!k)continue;const[u,v]=inI(i);if(!dentro(u,v))continue;if(Math.abs(u-ex)<fw*.55&&v<brow-fh*.22&&v>brow-fh*1.5){top.push(k);if(k>3)cop.push(px(i))}
   if(k===1&&Math.abs(u-ex)<fw*1.6){cap.push(px(i));if(v>chin)lun.push(1)}
   if(k>=4&&v>chin-fh*.1&&Math.abs(u-ex)<fw*2){ves.push(px(i));if(Math.abs(u-ex)<fw*.22&&v>chin+fh*.2)cen.push(px(i))}if(k===2&&v>chin+fh*.5)pelle++}
  // sfondo in grigio: le persone e le cose attorno non contano
  const vela=(g,X,Y,s,n)=>{const c=mk(N,N),q=c.getContext('2d'),d=q.createImageData(N,N);for(let i=0;i<N*N;i++){d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=127;d.data[i*4+3]=K[i]?0:255}q.putImageData(d,0,0);const k=n/s;g.drawImage(c,(Z.X-X)*k,(Z.Y-Y)*k,Z.s*k,Z.s*k)};
  const Q=(a,c,w,h,v)=>this.quadro(a-w/2,c-h/2,w,h,224,v),bY0=Math.max(0,brow-fh*1.1),bY1=Math.min(H,chin+fh*3.2),xa=Math.max(0,ex-fw*1.7),xb=Math.min(W,ex+fw*1.7),bC=[(xa+xb)/2,(bY0+bY1)/2,xb-xa,bY1-bY0],tY1=Math.min(H,chin+fh*3),tC=[(xa+xb)/2,(chin+tY1)/2,xb-xa,Math.max(fh*.6,tY1-chin)];
  const E=await this.guarda([Q(...bC,vela),Q(...tC,vela),Q(ex,ey-fh*.15,fw*1.9,fh*2.4),Q(ex,ey,fw*1.25,fw*.62),Q(av(48,67,0),(p[33][1]+chin)/2,fw*.95,fh*.75),Q(ex,chin+fh*.35,fw*2,fh*1.5),Q(ex,chin+fh*.3,fw*1.55,fh*1.2),Q(ex,chin+fh*.5,fw*2.6,fh*2)]),V=(g,...e)=>this.voti(g,e.map(i=>E[i])),P=(l,k)=>l.find(v=>v[0]===k)?.[1]||0,hx=c=>{const v=vivid(c,1.1),l=v[0]*.3+v[1]*.59+v[2]*.11;return rgb2hex(...(l<20?v.map(q=>q+20-l):v))},lum=c=>c[0]*.3+c[1]*.59+c[2]*.11,r={},area=(fw*N/Z.s)**2;
  // vestito: media tra figura intera e busto; i costumi solo se la prova è forte, la canottiera solo se si vede pelle
  const A=Object.fromEntries(V('out',0)),B=Object.fromEntries(V('out',1)),raro=new Set(['chef','gi','boxer','armatura','spazio','lucha','eroe','toga','poncho','ninja','baseball','salopette','hawaii']),o=Object.keys(A).map(k=>[k,(A[k]+B[k])/2]).filter(([k,v])=>!(raro.has(k)&&v<.6)&&!(k==='tank'&&pelle<ves.length*.05)).sort((a,b)=>b[1]-a[1]),acc=V('acc',0,5,6,7),nodo=P(acc,'cravatta')+P(acc,'bowtie');
  if(ves.length>area*.25){let t=o[0][0];if(['camicia','jacket','coat','vest','tailleur'].includes(t)&&nodo>.6||t==='camicia'&&P(o,'suit')>.08&&nodo>.1)t='suit';if(t==='camicia')t='tee';r.outfit=t;
   const v=this.tinte(ves),c=this.tinte(cen),lon=(a,b)=>Math.hypot(...a.map((q,i)=>q-b[i]));r.main=hx(v[0].c);const alt=c.filter(q=>q.q>.05&&lon(q.c,v[0].c)>70),chiaro=alt.slice().sort((a,b)=>lum(b.c)-lum(a.c))[0];
   if(t==='suit'||t==='tailleur'){r.second=chiaro&&lum(chiaro.c)>lum(v[0].c)?hx(chiaro.c):'#ffffff';const n=alt.find(q=>q!==chiaro);r.accent=nodo>.3?(n?hx(n.c):r.main):r.second}
   else{const d=alt[0]||(['jacket','coat','cardigan','vest'].includes(t)?null:v.find(q=>q.q>.12&&lon(q.c,v[0].c)>70));r.second=d?hx(d.c):lum(v[0].c)>150?'#17130f':'#ffffff';r.accent=r.second}
   r.stripes=t==='tee'&&P(V('righe',1),'si')>.75}
  // cappello: lo decide la mappa (sopra la fronte ci sono capelli o altro?), TinyCLIP dice quale
  const sopra=top.length,hat=sopra>area*.08&&top.filter(k=>k>3).length/sopra>.4;r.hat=hat?V('hat',2)[0][0]:'none';if(hat)r.hatColor=hx(this.tinte(cop)[0].c);
  if(cap.length>area*.04)r.hairColor=hx(this.tinte(cap)[0].c);const lungo=lun.length>area*.12;
  if(!hat&&cap.length<area*.06)r.hair='bald';else if(hat)r.hair=lungo?'long':'short';else{const l=V('hair',2).filter(([k])=>k!=='bald'&&k!=='mohawk'&&(lungo||!['long','mosso','frangia'].includes(k)));r.hair=l[0][1]>.35?l[0][0]:lungo?'long':'short'}
  const g=V('gl',2,3),no=P(g,'none');r.glasses=no<(F?.a.glasses&&F.a.glasses!=='none'?.85:.55)?g.find(v=>v[0]!=='none')[0]:'none';
  // barba: serve anche che la pelle attorno alla bocca sia davvero più scura della guancia
  const q=V('beard',2,4),sc=(F?.dbg?.b||[]).filter(Boolean),buio=sc.length?sc.reduce((a,b)=>a+b)/sc.length:1,m=q[0][0];r.beard=m==='none'||q[0][1]<.4||buio>(m==='stubble'?.86:.74)?'none':m;
  r.accessories=[];const[w,pw]=acc[0];if(w!=='none'&&pw>(w==='cape'?.75:w==='chitarra'?.6:.42)&&!(r.outfit==='suit'&&w==='cravatta'))r.accessories.push(w);const[fz,pf]=V('viso',2)[0];if(fz!=='none'&&pf>.7)r.accessories.push(fz);if(r.accessories.includes('headphones'))r.accColor='#17130f';
  return r}
};

// ---------- Da foto a caricatura: tutto sul dispositivo ----------
// Volto medio (punti normalizzati: larghezza del viso = 1, origine tra gli occhi); serve quando il volto si indica a mano
const MEANFACE=/*MF*/[[-0.474,-0.012],[-0.468,0.122],[-0.44,0.246],[-0.411,0.362],[-0.36,0.489],[-0.287,0.592],[-0.217,0.673],[-0.129,0.749],[0.014,0.793],[0.161,0.749],[0.267,0.675],[0.347,0.593],[0.424,0.482],[0.469,0.356],[0.493,0.243],[0.515,0.114],[0.524,-0.018],[-0.381,-0.124],[-0.332,-0.157],[-0.259,-0.164],[-0.19,-0.154],[-0.129,-0.125],[0.106,-0.131],[0.17,-0.154],[0.246,-0.166],[0.321,-0.154],[0.385,-0.119],[-0.011,0.022],[-0.014,0.124],[-0.02,0.214],[-0.019,0.289],[-0.091,0.325],[-0.053,0.341],[-0.011,0.353],[0.042,0.339],[0.079,0.326],[-0.288,-0.009],[-0.246,-0.025],[-0.185,-0.026],[-0.126,0.01],[-0.179,0.031],[-0.241,0.02],[0.121,0.009],[0.185,-0.027],[0.242,-0.03],[0.291,-0.002],[0.245,0.027],[0.179,0.024],[-0.167,0.468],[-0.111,0.445],[-0.043,0.433],[-0.005,0.444],[0.035,0.437],[0.115,0.448],[0.18,0.472],[0.121,0.536],[0.061,0.573],[-0.0,0.583],[-0.057,0.574],[-0.112,0.541],[-0.152,0.471],[-0.052,0.47],[-0.005,0.473],[0.049,0.471],[0.172,0.468],[0.049,0.514],[-0.002,0.518],[-0.049,0.512]]/*MF*/;
// Senza una vera scheda grafica il calcolo su processore è più affidabile
function gpuOk(){try{const g=document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl');if(!g)return false;const e=g.getExtension('WEBGL_debug_renderer_info'),n=e?String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)):'';return!/swiftshader|llvmpipe|software/i.test(n)}catch{return false}}
const Photo={ready:null,cv:null,faces:[],
 load(){return this.ready||(this.ready=(async()=>{if(!window.faceapi){const src=$('faceapi-src'),s=document.createElement('script');await new Promise((ok,no)=>{if(src){s.textContent=src.textContent;document.head.append(s);ok()}else{s.src='vendor/face-api.js';s.onload=ok;s.onerror=no;document.head.append(s)}})}
   if(!window.FACE_MODELS)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/models.js';s.onload=ok;s.onerror=no;document.head.append(s)});
   const M=window.FACE_MODELS,raw=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
   const of=window.fetch,nf=async(u,o)=>{const n=String(u?.url||u).split('/').pop().split('?')[0];if(!M[n])return of(u,o);return n.endsWith('.json')?new Response(JSON.stringify(M[n]),{headers:{'content-type':'application/json'}}):new Response(raw(M[n]),{headers:{'content-type':'application/octet-stream'}})};
   faceapi.env.monkeyPatch({fetch:nf,createCanvasElement:()=>document.createElement('canvas'),createImageElement:()=>document.createElement('img')});
   try{if(window.FACE_CPU||!gpuOk())throw 0;await faceapi.tf.setBackend('webgl');await faceapi.tf.ready()}catch{await faceapi.tf.setBackend('cpu');await faceapi.tf.ready()}
   window.fetch=nf;try{await faceapi.nets.tinyFaceDetector.loadFromUri('/m');await faceapi.nets.faceLandmark68TinyNet.loadFromUri('/m')}finally{window.fetch=of}})().catch(e=>{this.ready=null;throw e}))},
 async from(src){const w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height,k=Math.min(1,2000/Math.max(w,h)),c=this.cv=mk(Math.round(w*k),Math.round(h*k));c.getContext('2d',{willReadFrequently:true}).drawImage(src,0,0,c.width,c.height);this.px=null;return c},
 async detect(){await this.load();const all=[],W=this.cv.width,H=this.cv.height,run=async(cv,ox,oy,k,size,th)=>{const r=await faceapi.detectAllFaces(cv,new faceapi.TinyFaceDetectorOptions({inputSize:size,scoreThreshold:th})).withFaceLandmarks(true);for(const d of r){const b=d.detection.box;all.push({score:d.detection.score,pts:d.landmarks.positions.map(p=>[p.x/k+ox,p.y/k+oy]),box:{x:b.x/k+ox,y:b.y/k+oy,width:b.width/k,height:b.height/k}})}};
  for(const[s,t]of[[416,.45],[608,.42],[800,.4]])await run(this.cv,0,0,1,s,t);
  // foto di gruppo: i visi piccoli si vedono meglio ingrandendo la foto a pezzi
  const big=Math.max(0,...all.map(f=>f.box.width))/Math.min(W,H);if(big<.3&&Math.max(W,H)>500){const n=W>H*1.25?[3,2]:H>W*1.25?[2,3]:[2,2],tw=W/n[0]*1.28,th=H/n[1]*1.28;for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){const x=clamp(W/n[0]*(i+.5)-tw/2,0,W-tw),y=clamp(H/n[1]*(j+.5)-th/2,0,H-th),k=900/Math.max(tw,th),c=mk(tw*k|0,th*k|0);c.getContext('2d').drawImage(this.cv,x,y,tw,th,0,0,c.width,c.height);await run(c,x,y,k,608,.5)}}
  const iou=(a,b)=>{const w=Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x),h=Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y);return w>0&&h>0?w*h/Math.min(a.width*a.height,b.width*b.height):0},l=[];for(const f of all.sort((a,b)=>b.score-a.score))if(f.box.width>20&&!l.some(e=>iou(e.box,f.box)>.35))l.push(f);const mx=Math.max(0,...l.map(f=>f.box.width)),ok=l[0];
  // accanto a un volto sicuro, uno grande ma molto incerto è quasi sempre una pianta o un oggetto
  this.faces=l.filter(f=>f.box.width>mx*.22&&!(ok.score>.9&&f.score<.62&&f.box.width>ok.box.width*.5)).sort((a,b)=>b.box.width*b.box.height-a.box.width*a.box.height).slice(0,12).sort((a,b)=>a.box.x-b.box.x);return this.faces},
 manual(cx,cy,r){return{pts:MEANFACE.map(([x,y])=>[cx+x*r*2,cy-r*.2+y*r*2]),box:{x:cx-r,y:cy-r,width:2*r,height:2*r},man:1}},
 data(){return this.px||(this.px=this.cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,this.cv.width,this.cv.height))},
 at(x,y){const d=this.data(),X=clamp(x|0,0,d.width-1),Y=clamp(y|0,0,d.height-1),i=(Y*d.width+X)*4;return[d.data[i],d.data[i+1],d.data[i+2]]},
 // Colore mediano di una zona nello spazio del volto
 area(F,x0,y0,x1,y1,n=9){const a=[[],[],[]];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p=F.toImg(lerp(x0,x1,i/(n-1)),lerp(y0,y1,j/(n-1)));if(p[0]<0||p[1]<0||p[0]>=this.cv.width||p[1]>=this.cv.height)continue;const c=this.at(...p);for(let k=0;k<3;k++)a[k].push(c[k])}if(a[0].length<n)return null;return a.map(v=>v.sort((p,q)=>p-q)[v.length>>1])},
 analyse(f){
  const p=f.pts,av=(a,b)=>{let x=0,y=0;for(let i=a;i<=b;i++){x+=p[i][0];y+=p[i][1]}return[x/(b-a+1),y/(b-a+1)]},eL=av(36,41),eR=av(42,47),ang=Math.atan2(eR[1]-eL[1],eR[0]-eL[0]),D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const fw=D(p[0],p[16]),eye=D(eL,eR),sc=100/Math.max(fw,eye*1.75),cx=(p[0][0]+p[16][0]+eL[0]+eR[0])/4,cy=(eL[1]+eR[1])/2,co=Math.cos(-ang),si=Math.sin(-ang);
  const F={f,toFace:(x,y)=>{x-=cx;y-=cy;return[(x*co-y*si)*sc,(x*si+y*co)*sc-10]},toImg:(x,y)=>{y+=10;x/=sc;y/=sc;return[cx+x*co+y*si,cy-x*si+y*co]}};
  F.q=p.map(a=>F.toFace(...a));const q=F.q,lum=c=>c[0]*.3+c[1]*.59+c[2]*.11,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  const ck=[this.area(F,q[1][0]+12,10,q[31][0]-6,24),this.area(F,q[35][0]+6,10,q[15][0]-12,24),this.area(F,q[27][0]-3,q[27][1]+6,q[27][0]+3,q[29][1])].filter(Boolean);const sk=ck.sort((a,b)=>lum(b)-lum(a))[ck.length>1?1:0]||[200,150,120];F.sk=sk;
  // capelli: si risale dalla fronte finché il colore smette di essere pelle
  const brow=(q[19][1]+q[24][1])/2,fore=this.area(F,-14,brow-12,14,brow-6)||sk;let top=-999;for(let y=brow-8;y>-88;y-=3){const c=this.area(F,-16,y-2,16,y+1,6);if(!c)break;if(dist(c,fore)>58&&dist(c,sk)>58){top=y;break}}
  if(top===-999&&dist(fore,sk)>58)top=brow-6;
  const hc=top>-999?this.area(F,-26,top-13,26,top-5):null;const[hh,hs,hl]=hc?rgbhsl(hc):[0,0,0];F.top=top>-999?clamp(top,-64,-32):-58;
  const a={hair:{s:'short',c:'#3a2618'},hat:{s:'none',c:'#e0182d'},glasses:'none',beard:{s:'none',c:'#3a2618'}};
  if(!hc)a.hair.s='bald';else{const dark=hl<.2,natural=dark||hs<.22||(hh<52||hh>335);
   if(!natural&&hs>.3||(hl>.86&&dist(hc,sk)>70)){a.hat={s:'cap',c:rgb2hex(...hc)};const side=this.area(F,-56,-22,-48,0);if(side&&dist(side,sk)>60)a.hair.c=rgb2hex(...side)}
   else{a.hair.c=rgb2hex(...vivid(hc,1.15));const ls=[[-72,22,-56,46],[56,22,72,46]].map(b=>this.area(F,...b)).filter(Boolean),lo=[[-74,54,-58,74],[58,54,74,74]].map(b=>this.area(F,...b)).filter(Boolean),like=c=>dist(c,hc)<46&&dist(c,sk)>44;if(ls.some(like)&&lo.some(like))a.hair.s='long';else if(ls.every(like)&&ls.length>1)a.hair.s='bob';
    else{const up=this.area(F,-16,-112,16,-104),w2=this.area(F,-84,-40,-74,-20),w3=this.area(F,74,-40,84,-20);if(w2&&w3&&like(w2)&&like(w3))a.hair.s='curly';else if(up&&like(up))a.hair.s='quiff'}}}
  // occhiali: bordi orizzontali sul ponte del naso e sotto gli occhi, rispetto alla guancia
  const G=(x0,y0,x1,y1)=>{let s=0,n=0;for(let i=0;i<14;i++){const x=lerp(x0,x1,i/13);let m=0;for(let y=y0;y<y1;y+=1){const A=lum(this.at(...F.toImg(x,y))),C=lum(this.at(...F.toImg(x,y+2.2)));m=Math.max(m,Math.abs(A-C))}s+=m;n++}return s/n};
  const eyL=[0,1].map(k=>{const i=k?42:36;let x=0,y=0;for(let j=i;j<i+6;j++){x+=q[j][0];y+=q[j][1]}return[x/6,y/6]});F.eyes=eyL;
  const base=Math.max(5,G(q[31][0]-16,20,q[31][0]-6,30)),bridge=G(q[27][0]-5,eyL[0][1]-9,q[27][0]+5,eyL[0][1]+5),under=(G(eyL[0][0]-9,eyL[0][1]+10,eyL[0][0]+7,eyL[0][1]+22)+G(eyL[1][0]-7,eyL[1][1]+10,eyL[1][0]+9,eyL[1][1]+22))/2;
  const eA=this.area(F,eyL[0][0]-8,eyL[0][1]-5,eyL[0][0]+8,eyL[0][1]+6),eB=this.area(F,eyL[1][0]-8,eyL[1][1]-5,eyL[1][0]+8,eyL[1][1]+6);F.dbg={base,bridge,under,e:lum(eA||sk)/lum(sk)};
  const gl=bridge>26&&bridge/base>1.7&&under>24&&under/base>1.6;if(eA&&eB&&lum(eA)<lum(sk)*.36&&lum(eB)<lum(sk)*.36&&gl)a.glasses='shades';else if(gl)a.glasses='round';
  // barba e baffi
  const mo=this.area(F,q[33][0]-9,(q[33][1]+q[51][1])/2-1,q[33][0]+9,q[51][1]-2,7),ch=this.area(F,q[57][0]-9,q[57][1]+5,q[57][0]+9,q[8][1]-5,7),jl=this.area(F,q[4][0]+7,q[4][1]-6,q[4][0]+15,q[4][1]+2,6),jr=this.area(F,q[12][0]-15,q[12][1]-6,q[12][0]-7,q[12][1]+2,6),dk=c=>c&&lum(c)/lum(sk)<.62;F.dbg.b=[mo,ch,jl,jr].map(c=>c?+(lum(c)/lum(sk)).toFixed(2):0);
  const bc=ch&&dk(ch)?ch:mo;if(dk(ch)&&(dk(jl)||dk(jr))&&dk(mo))a.beard={s:'full'};else if(dk(ch)&&dk(mo))a.beard={s:'goatee'};else if(dk(mo)&&lum(mo)<lum(sk)*.5)a.beard={s:'moustache'};if(a.beard.s!=='none')a.beard.c=rgb2hex(...vivid(bc,1.1));else a.beard.c=a.hair.c;
  a.out=this.clothes(F,sk,dist,lum);F.a=a;return F},
 clothes(F,sk,dist,lum){const y0=F.q[8][1]+34,y1=y0+62,mid=this.area(F,-7,y0+10,7,y1,9),sl=this.area(F,-34,y0+16,-20,y1,9),sr=this.area(F,20,y0+16,34,y1,9),ol=this.area(F,-104,y0+22,-74,y1+12,9),or=this.area(F,74,y0+22,104,y1+12,9),hx=c=>rgb2hex(...vivid(c,1.12));
  const out={t:'tee',c1:'#1d6fb8',c2:'#ffffff',c3:'#c21f2e',pants:'#2b3a55',shoes:'#17130f'},pre=ol&&or?(dist(ol,sl||ol)<dist(or,sr||or)?ol:or):ol||or||sl||mid;const lw=[[-7,y1,7,y1+30],[-40,y1,-24,y1+40],[24,y1,40,y1+40],[-30,y1+50,30,y1+80]].map(b=>this.area(F,...b,7)),bare=pre&&dist(pre,sk)<50,main=bare?[mid,...lw].find(c=>c&&dist(c,sk)>52)||pre:pre;if(!main)return out;out.seen=1;out.c1=hx(main);
  const skin=c=>c&&dist(c,sk)<46,inn=sl&&sr?(lum(sl)>lum(sr)?sl:sr):sl||sr;
  if(bare&&main!==pre){out.t='tank';out.c2=lum(main)>150?'#17130f':'#ffffff'}
  else if(mid&&inn&&dist(mid,inn)>70&&lum(inn)>140&&dist(inn,main)>60&&!skin(mid)){out.t='suit';out.c2=hx(inn);out.c3=hx(mid)}
  else if(inn&&dist(inn,main)>75&&!skin(inn)){out.t=lum(main)<110?'suit':'jacket';out.c2=hx(inn);out.c3=hx(inn)}
  else if(skin(ol)&&skin(or)&&mid&&!skin(mid)){out.t='tank';out.c1=hx(mid);out.c2='#ffffff'}
  else{const v=[...Array(12)].map((_,i)=>this.area(F,-60,y0+20+i*5,-50,y0+22+i*5,4)).filter(Boolean).map(lum);let fl=0;for(let i=2;i<v.length;i++)if((v[i]-v[i-1])*(v[i-1]-v[i-2])<-260)fl++;if(fl>=3){out.print='stripe';out.t='tee'}out.c2=mid&&dist(mid,main)>60&&!skin(mid)?hx(mid):lum(main)>150?'#17130f':'#ffffff'}
  const l=lum(main);out.pants=l<90?'#5a6b86':'#2b3a55';return out},
 // Caricatura: ogni tratto si ingrandisce quanto più si scosta dalla media, poi colori piatti e linee a china
 caricature(F,amt=1){
  const q=F.q,w=q[16][0]-q[0][0],ex=(r,m,b)=>clamp(b+2.1*(r/m-1)*amt,.86,1.75),nW=(q[35][0]-q[31][0])/w,mW=(q[54][0]-q[48][0])/w,eW=((q[39][0]-q[36][0])+(q[45][0]-q[42][0]))/2/w,jW=(q[12][0]-q[4][0])/w,cL=(q[8][1]-q[57][1])/w;F.m={nW,mW,eW,jW,cL};
  const A=AVG,ke=ex(eW,A.eW,1+.26*amt),kn=ex(nW,A.nW,1+.2*amt),km=ex(mW,A.mW,1+.16*amt),kj=clamp(1+1.5*(jW/A.jW-1)*amt,.8,1.28),kc=clamp(1+.06*amt+.9*(cL/A.cL-1)*amt,.85,1.4);
  const ed=F.eyes[1][0]-F.eyes[0][0],my=(q[51][1]+q[57][1])/2,mx=(q[48][0]+q[54][0])/2,ny=q[33][1]-5,nx=q[30][0],Y0=22,chin=Y0+(q[8][1]-Y0)*kc;
  const feat=[[...F.eyes[0],ed*.52,ke],[...F.eyes[1],ed*.52,ke],[nx,ny,24,kn],[mx,my,30,km]];
  const inv=(x,y)=>{if(y>Y0){const t=Math.min(1.2,(y-Y0)/46);x/=1+(kj-1)*t;y=Y0+(y-Y0)/kc}for(const[c,d,r,k]of feat){const R=r*Math.max(1,k*.9),e=Math.hypot(x-c,y-d)/R;if(e<1){const g=(1-e*e)**2,s=1-g*(1-1/k);x=c+(x-c)*s;y=d+(y-d)*s}}return[x,y]};
  const fwd=(x,y)=>{if(y>Y0){y=Y0+(y-Y0)*kc;x*=1+(kj-1)*Math.min(1.2,(y-Y0)/46)}return[x,y]};
  F.k={feat,fwd};const S=2.6,W=364,H=436,buf=new Float32Array(W*H*3),d=this.data(),D=d.data,sw=d.width,sh=d.height;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const[a,b]=inv(i/S-70,j/S-86),p=F.toImg(a,b),x=clamp(p[0],0,sw-2),y=clamp(p[1],0,sh-2),x0=x|0,y0=y|0,fx=x-x0,fy=y-y0,o=(j*W+i)*3,k=(y0*sw+x0)*4;for(let c=0;c<3;c++)buf[o+c]=(D[k+c]*(1-fx)+D[k+4+c]*fx)*(1-fy)+(D[k+sw*4+c]*(1-fx)+D[k+sw*4+4+c]*fx)*fy}
  const Lm=(b,o)=>b[o]*.3+b[o+1]*.59+b[o+2]*.11,gain=clamp((F.sk[0]*.3+F.sk[1]*.59+F.sk[2]*.11<95?118:172)/(F.sk[0]*.3+F.sk[1]*.59+F.sk[2]*.11),.75,1.7);const wb=F.wb=skinBalance(F.sk);for(let i=0;i<buf.length;i++)buf[i]*=gain*wb[i%3];
  // filtro di Kuwahara: campiture piatte e bordi netti
  const R=5,ku=new Float32Array(buf.length);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let bv=1e9,bo=null;for(const[sx,sy]of[[-R,-R],[0,-R],[-R,0],[0,0]]){let r=0,g=0,b=0,s=0,s2=0,n=0;for(let v=0;v<=R;v++)for(let u=0;u<=R;u++){const X=clamp(x+sx+u,0,W-1),Y=clamp(y+sy+v,0,H-1),o=(Y*W+X)*3,l=Lm(buf,o);r+=buf[o];g+=buf[o+1];b+=buf[o+2];s+=l;s2+=l*l;n++}const va=s2/n-(s/n)**2;if(va<bv){bv=va;bo=[r/n,g/n,b/n]}}const o=(y*W+x)*3;ku[o]=bo[0];ku[o+1]=bo[1];ku[o+2]=bo[2]}
  const gr=new Float32Array(W*H);for(let i=0;i<W*H;i++)gr[i]=Lm(buf,i*3);const bl=(s,r)=>{const t=new Float32Array(W*H),o=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=0;for(let k=-r;k<=r;k++)a+=s[y*W+clamp(x+k,0,W-1)];t[y*W+x]=a/(2*r+1)}for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=0;for(let k=-r;k<=r;k++)a+=t[clamp(y+k,0,H-1)*W+x];o[y*W+x]=a/(2*r+1)}return o};
  const b1=bl(gr,2),b2=bl(gr,10),cv=mk(W,H),g=cv.getContext('2d'),im=g.createImageData(W,H),sk=vivid(F.sk.map((v,i)=>v*gain*wb[i]),1.18),fin=sk.map(v=>clamp(v,0,255));
  for(let i=0;i<W*H;i++){const o=i*3;let L=Lm(ku,o),st=26,f=L/st,n=Math.floor(f),fr=f-n;const q2=(n+(fr<.36?0:fr>.64?1:(fr-.36)/.28))*st,k=L>1?q2/L:1;let c=vivid([ku[o]*k,ku[o+1]*k,ku[o+2]*k],1.3);const dog=b1[i]-b2[i],e=clamp((-dog-7)/13,0,1)*.85;for(let h=0;h<3;h++)im.data[i*4+h]=clamp(lerp(c[h],[23,19,15][h],e),0,255);im.data[i*4+3]=255}
  g.putImageData(im,0,0);
  // maschera sfumata: fuori dal volto resta il colore della pelle
  const jaw=q.slice(0,17).map(a=>fwd(...a)),rw=Math.max(-jaw[0][0],jaw[16][0],44),top=F.top,hid=F.a.hat.s!=='none';const m=mk(W/4|0,H/4|0),mg=m.getContext('2d');mg.scale(S/4,S/4);mg.translate(70,86);mg.beginPath();jaw.forEach((p,i)=>mg.lineTo(p[0]*.9,p[1]-3-(i>4&&i<12?3:0)));mg.bezierCurveTo(jaw[16][0]*.9,top-4,jaw[0][0]*.9,top-4,jaw[0][0]*.9,jaw[0][1]);mg.fill();
  const out=mk(W,H),og=out.getContext('2d');og.imageSmoothingEnabled=true;og.imageSmoothingQuality='high';og.drawImage(m,0,0,W,H);og.globalCompositeOperation='source-in';og.drawImage(cv,0,0);og.globalCompositeOperation='destination-over';og.fillStyle=rgb2hex(...fin);og.fillRect(0,0,W,H);
  let img=out.toDataURL('image/webp',.86);if(!img.startsWith('data:image/webp'))img=out.toDataURL('image/jpeg',.8);
  const r1=v=>Math.round(v*10)/10;return{img,mw:r1((q[54][0]-q[48][0])/2*km),jaw:jaw.map(a=>a.map(r1)),eyes:F.eyes.map(a=>a.map(r1)),mouth:[r1(mx),r1(fwd(mx,my)[1])],chin:r1(chin),w:r1(clamp(rw,40,60)),top:r1(top),skin:rgb2hex(...fin)}},
 // Ritaglio della foto originale attorno alla persona: serve a rifare la caricatura dei lottatori salvati e delle loro copie
 crop(f){const b=f.box,s=this.cv,x0=Math.max(0,b.x-b.width*1.3),y0=Math.max(0,b.y-b.height*1.1),x1=Math.min(s.width,b.x+b.width*2.3),y1=Math.min(s.height,b.y+b.height*2.8),k=Math.min(1,560/Math.max(x1-x0,y1-y0)),c=mk(Math.round((x1-x0)*k),Math.round((y1-y0)*k));c.getContext('2d').drawImage(s,x0,y0,x1-x0,y1-y0,0,0,c.width,c.height);
  const T=([x,y])=>[Math.round((x-x0)*k*10)/10,Math.round((y-y0)*k*10)/10];return{img:c.toDataURL('image/jpeg',.82),pts:f.pts.map(T),box:{x:(b.x-x0)*k,y:(b.y-y0)*k,width:b.width*k,height:b.height*k}}},
 async restore(c){if(!c._src)return false;const im=new Image();im.src=c._src.img;await im.decode();await this.from(im);c._f={pts:c._src.pts,box:c._src.box};return true},
 build(f,i=0){const F=this._F=this.analyse(f),ph=this.caricature(F),a=F.a,{skin,...photo}=ph,{seen,...out}=a.out;
  const c=cleanChar({id:'c'+Date.now().toString(36)+i,name:'Sfidante '+(customs.length+i+1),style:Object.keys(CUSTOM_SP)[(customs.length+i)%Object.keys(CUSTOM_SP).length],fx:kitFx(Object.values(KITS)[(customs.length*5+i*3)%16]),skin,hair:a.hair,hat:a.hat,glasses:a.glasses,beard:a.beard,out,photo,size:1,bulk:1});const m=F.m||{},A=AVG,k=(v,a,g,lo,hi)=>Math.round(clamp(1+(v/a-1)*g,lo,hi)*100)/100;
  Object.assign(c,{nose:k(m.nW||A.nW,A.nW,2.4,.75,1.6)+.1,jaw:k(m.jW||A.jW,A.jW,2,.8,1.3),eye:k(m.eW||A.eW,A.eW,1.8,.82,1.3),brow:a.beard.s==='full'?1.4:1.1});
  c._ph=c.photo;c._f=f;try{c.face=this.face(F,ph);if(c.face){c.face.e0=c.eye;c.face.n0=c.nose;if(c.face.hp){c.hair={s:'foto',c:rgb2hex(...vivid(F.hcol.map((v,i)=>v*Math.sqrt(F.wb[i])*1.06),1.2))}}}}catch(e){console.warn(e)}c.jaw=1;try{c._src=this.crop(f)}catch{}if(c.face?.hp&&F.long&&a.hair.s==='short')a.hair.s='long';c._seen=this.describe(a,seen);return c},
 describe(a,seen){const s=[];s.push({short:'capelli corti',long:'capelli lunghi',curly:'capelli voluminosi',bob:'caschetto',quiff:'ciuffo alto',bald:'testa rasata'}[a.hair.s]||'capelli');if(a.hat.s!=='none')s.push('cappello');if(a.glasses!=='none')s.push(a.glasses==='shades'?'occhiali da sole':'occhiali');if(a.beard.s!=='none')s.push({full:'barba',goatee:'pizzetto',moustache:'baffi'}[a.beard.s]);s.push(seen?{suit:'giacca',jacket:'giacca aperta',tank:'canottiera',tee:a.out.print?'maglia a righe':'maglia'}[a.out.t]:'abito fuori campo');return s.join(', ')},
 // Riconoscimento più preciso, solo su richiesta esplicita e solo nella pagina Claude
 async ask(sample,f){const b=f.box,m=b.width*1.5,x=Math.max(0,b.x-m),y=Math.max(0,b.y-m*.8),w=Math.min(this.cv.width-x,b.width+2*m),h=Math.min(this.cv.height-y,b.height+m*2.6),k=Math.min(1,700/Math.max(w,h)),c=mk(w*k|0,h*k|0);c.getContext('2d').drawImage(this.cv,x,y,w,h,0,0,c.width,c.height);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));
  return sample.json(`Descrivi solo abbigliamento, capelli e accessori visibili della persona al centro della foto, per vestire un personaggio a fumetti. Non dire chi è. Rispondi solo con JSON: {"hair":${JSON.stringify(HAIR)},"hairColor":"#rrggbb","beard":${JSON.stringify(BEARD.filter(b=>b!=='stubble'))},"glasses":${JSON.stringify(GLASS)},"hat":${JSON.stringify(HATS)},"hatColor":"#rrggbb","outfit":${JSON.stringify(OUT)},"main":"#rrggbb","second":"#rrggbb","accent":"#rrggbb","pants":"#rrggbb","stripes":false,"accessories":[sottoinsieme di "earring","necklace","chain","pearls"]}. Scegli un solo valore per ogni elenco.`,{images:[blob],modelTier:'quick'})}
};
let AVG={nW:0.170,mW:0.347,eW:0.166,jW:0.784,cL:0.210};
function rgbhsl([r,g,b]){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;if(!d)return[0,0,l];const s=d/(1-Math.abs(2*l-1)||1),h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l]}
function vivid(c,k){const l=c[0]*.3+c[1]*.59+c[2]*.11;return c.map(v=>clamp(l+(v-l)*k,0,255))}
// ---------- Fotocamera: tutte quelle che il sistema mette a disposizione, con cavo o senza ----------
const Cam={stream:null,devs:[],id:'',
 blocked(){if(!navigator.mediaDevices?.getUserMedia)return true;try{const p=document.permissionsPolicy||document.featurePolicy;return p?!p.allowsFeature('camera'):false}catch{return false}},
 async list(){try{this.devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput')}catch{this.devs=[]}return this.devs},
 name(d,i){return(d.label||'').replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*$/i,'')||'Fotocamera '+(i+1)},
 // o: {id} per una fotocamera precisa, {face} per selfie o posteriore
 async open(o){const n=this.n=(this.n||0)+1;this.stop();if(!navigator.mediaDevices?.getUserMedia)throw Error('no');
  const size={width:{ideal:1280},height:{ideal:960}},ask=v=>navigator.mediaDevices.getUserMedia({audio:false,video:v});let s;
  try{s=await ask({...(o.id?{deviceId:{exact:o.id}}:{facingMode:{ideal:o.face}}),...size})}catch(e){if(e.name!=='OverconstrainedError')throw e;s=await ask(o.id?{deviceId:{exact:o.id}}:true)}
  if(n!==this.n){s.getTracks().forEach(t=>t.stop());return false}
  this.stream=s;const t=s.getVideoTracks()[0],st=t.getSettings?.()||{};this.id=st.deviceId||o.id||'';await this.list();
  const back=st.facingMode==='environment'||/back|rear|poster|environment/i.test(t.label);t.onended=()=>{if(this.stream===s){this.stop();UI.camLost()}};
  const v=$('video');v.srcObject=s;v.classList.toggle('mir',!back);await v.play().catch(()=>{});return true},
 stop(){const s=this.stream;this.stream=null;s?.getTracks().forEach(t=>t.stop());const v=$('video');if(v)v.srcObject=null}
};

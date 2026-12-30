s=open('tre-panni.js').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("Modello.prototype.nastro=function(pts,w,h,m){","Modello.prototype.nastro=function(pts,w,h,m,o={}){")
r("w:w/2}}),m,{h}).s};","w:w/2}}),m,{h,fermi:(o.fermi||[]).map(q=>{let b=1e9,j=0;C.forEach((p,i)=>{const d=p.distanceToSquared(v3(...q));if(d<b){b=d;j=i}});return j})}).s};")
r("for(let i=1;i<N-1;i++){const k=Math.min(p,i,N-1-i),a=i*9","for(let i=1;i<N-1;i++){let k=Math.min(p,i,N-1-i);for(const f of o.fermi||[])k=Math.min(k,Math.abs(i-f));const a=i*9")
r("orlino=function(s,m,r=1.05)","orlino=function(s,m,r=1.25)")
r("for(let g=0;g<6;g++){p=p.map(","for(let g=0;g<12;g++){p=p.map(")
r("const N=R*C;this.x=new Float32Array(N*3);","""// da che parte è il "fuori" per ogni colonna: la stoffa esce sempre da lì, così una gamba veloce non la buca e non la scavalca
  const fuori=(x,z)=>{if(tipo==='falde'){x*=1.7;if(z>0)z*=.5}const l=Math.hypot(x,z)||1;return[x/l,z/l]};this.dc=[];for(let c=0;c<C;c++){const i=this.cv[(R-1)*C+c]*3;this.dc.push(fuori(P[i],P[i+2]))}this.df=[];for(let i=0;i<=m;i++){const j=(n*(m+1)+i)*3;this.df.push(fuori(P[j],P[j+2]))}this.osso=tipo==='poncho'?1:0;
  const N=R*C;this.x=new Float32Array(N*3);""")
r("cap=(a,b,ra,rb)=>L.push([...a,...b,ra*sc,rb*sc]);","cap=(a,b,ra,rb,f=0)=>L.push([...a,...b,ra*sc,rb*sc,f]);")
r("D.lw[0]*1.19+3.4+V*2.6,D.lw[1]*1.24+3.2+V*2.8)","D.lw[0]*1.19+3.4+V*2.6,D.lw[1]*1.24+3.2+V*2.8,this.q.gambe)")
r("D.lw[1]*1.24+3+V*1.8,D.lw[2]*1.1+3+V*4)","D.lw[1]*1.24+3+V*1.8,D.lw[2]*1.1+3+V*4,this.q.gambe)")
r("D.aw[0]*1.18+(M.spMax||4)+2.5,D.aw[1]*1.22+(M.spMax||4)+2)}","D.aw[0]*1.18+(M.spMax||4)+2.5,D.aw[1]*1.22+(M.spMax||4)+2,1)}")
r("  /* avambracci e mani che arrivano sulla stoffa la spostano */{","  /* avambracci e mani che arrivano sulla stoffa la spostano; sul poncho no: lo schiaccerebbero nel petto */if(!this.q.braccia){")
r("b.z,a.w+1.5*sc,b.w+1.5*sc])}}return L}","""b.z,a.w+1.5*sc,b.w+1.5*sc,0])}}return L}
 // direzioni "fuori" e "su" adesso, nel mondo (E) o nel modello (null)
 versi(E,D){const B=this.M.sk_.boneMatrices,o=this.osso*16,R=(x,y,z)=>{const a=B[o]*x+B[o+4]*y+B[o+8]*z,b=B[o+1]*x+B[o+5]*y+B[o+9]*z,c=B[o+2]*x+B[o+6]*y+B[o+10]*z;let v=E?[E[0]*a+E[4]*b+E[8]*c,E[1]*a+E[5]*b+E[9]*c,E[2]*a+E[6]*b+E[10]*c]:[a,b,c];const l=Math.hypot(...v)||1;return v.map(q=>q/l)};const u=R(0,1,0),k=this.osso?.75:.5;return D.map(([x,z])=>{const d=R(x,0,z);return[d[0]+u[0]*k,d[1]+u[1]*k,d[2]+u[2]*k]})}
 // esce dalla capsula l nella direzione d; restituisce quanto spostarsi (0 = è già fuori)
 static esci(px,py,pz,l,d,O){const ux=l[3]-l[0],uy=l[4]-l[1],uz=l[5]-l[2],L=ux*ux+uy*uy+uz*uz+.01,t=clamp((px*ux+py*uy+pz*uz)/L,0,1),dx=px-ux*t,dy=py-uy*t,dz=pz-uz*t,q=dx*dx+dy*dy+dz*dz,r=l[6]+(l[7]-l[6])*t;if(q>r*r*5)return 0;const k=(d[0]*ux+d[1]*uy+d[2]*uz)/L;let nx=d[0]-ux*k,ny=d[1]-uy*k,nz=d[2]-uz*k;const m=Math.hypot(nx,ny,nz);if(m<.12)return 0;nx/=m;ny/=m;nz/=m;const s=dx*nx+dy*ny+dz*nz,la=q-s*s;if(la>=r*r)return 0;const h=Math.sqrt(r*r-la);if(s>=h||s<-r*1.9)return 0;O[0]=nx;O[1]=ny;O[2]=nz;return h-s}""")
r("for(let i=0;i<n;i++){if(!fis[i/C|0])continue;const j=i*3;for(const[ax,ay,az,bx,by,bz,ra,rb]of L){const ux=bx-ax","for(let i=0;i<n;i++){if(!fis[i/C|0])continue;const j=i*3;for(const l of L){const[ax,ay,az,bx,by,bz,ra,rb,fu]=l;if(fu){const e=Panno.esci(x[j]-ax,x[j+1]-ay,x[j+2]-az,l,this.vd[i%C],O)*Math.min(1,fis[i/C|0]*1.05);if(e>0){for(let a=0;a<3;a++){const v=O[a]*e;x[j+a]+=v;p[j+a]+=v*.85+(x[j+a]-p[j+a]-v)*.1}}continue}const ux=bx-ax")
r("passo(h,k,su,L,z){const{x,p,T,T0,R,C,fis,vin,q}=this,n=R*C;","passo(h,k,su,L,z){const{x,p,T,T0,R,C,fis,vin,q}=this,n=R*C,O=[0,0,0];")
r("L=this.corpi(E);this.k=k;","L=this.corpi(E);this.vd=this.versi(E,this.dc);this.k=k;")
r("l[6]/z-.5,l[7]/z-.5]});","l[6]/z-.5,l[7]/z-.5,l[8]]});this.vf=this.versi(null,this.df);")
r("v<A.length;v+=3)for(const[ax,ay,az,bx,by,bz,ra,rb]of this.Lm){const ux=bx-ax","v<A.length;v+=3)for(const l of this.Lm){const[ax,ay,az,bx,by,bz,ra,rb,fu]=l;if(fu){const O=Panno.O||(Panno.O=[0,0,0]),e=Panno.esci(A[v]-ax,A[v+1]-ay,A[v+2]-az,l,this.vf[(v/3|0)%w],O)*clamp((v/(w*3*n)-this.q.fisso)/.16,0,1);if(e>0)for(let a=0;a<3;a++)A[v+a]+=O[a]*e;continue}const ux=bx-ax")
P=s
s=open('tre-cose.js').read();r("M.nastro(L.map(q=>q.p),7.4,1.6,M.M('cuoio',k));","M.nastro(L.map(q=>q.p),7.4,1.6,M.M('cuoio',k),{fermi:[[-W-6,y(.06),0]]});");K=s
s=open('tre-corpo.js').read()
i=s.index("if(X.petto){");j=s.index("if(X.corazza)",i);b=s[i:j].replace("[S*.40,21,2.4],3)","[S*.55,21,2.4],3)").replace("pf(S*.32,.6),pf(S*.32,.66),pf(S*.36,.76),pf(S*.40,.86),pf(S*.43,.95)","pf(S*.21,.6),pf(S*.22,.66),pf(S*.28,.76),pf(S*.36,.86),pf(S*.42,.95)").replace("s*S*.32,Y(.67),this.prof(this.PC,s*S*.32,148+Y(.67),4)+3","s*S*.215,Y(.645),this.prof(this.PC,s*S*.215,148+Y(.645),4)+3.4")
assert 'S*.215' in b and '.21,.6' in b
s=s[:i]+b+s[j:]
open('tre-corpo.js','w').write(s);open('tre-cose.js','w').write(K);open('tre-panni.js','w').write(P)

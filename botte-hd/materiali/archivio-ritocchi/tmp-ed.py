s=open('folla3.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
r(" riposo();M.g.position.set(0,0,0)",""" riposo();
 // fianchi: vita troppo stretta e orlo a campana facevano un anello intorno al bacino. Si misura il profilo e lo si raddrizza, sulla sagoma a riposo, prima delle foto
 {const A=new Set();M.in.traverse(o=>{if(!o.isSkinnedMesh||!o.visible)return;const g=o.geometry.attributes;A.add([g.position,g.aW,g.skinIndex.array,g.skinWeight.array])});const bra=(I,W,i)=>{let a=0;for(let q=0;q<4;q++){const b=I[i*4+q];if(b>=4&&b<=9)a+=W[i*4+q]}return a},N=46,w=new Float32Array(N).fill(0);
  for(const[p,,I,W]of A)for(let i=0;i<p.count;i++){const k=Math.floor((p.getY(i)-90)/4);if(k>=0&&k<N&&bra(I,W,i)<.35)w[k]=Math.max(w[k],Math.abs(p.getX(i)))}
  const at=y=>{const x=clamp((y-92)/4,0,N-1.01),i=x|0;return w[i]+(w[i+1]-w[i])*(x-i)},an_=at(146),pe=at(202),liscio=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},gonna=at(112)>50;
  const fx=y=>{if(y<140||y>202)return 1;const u=(y-146)/56,v=lerp(an_,pe,clamp(u,0,1))*(1-.14*Math.sin(clamp(u,0,1)*Math.PI));return Math.max(1,lerp(1,v/Math.max(8,at(y)),liscio(140,152,y)))},fatti=new Set();
  for(const[p,aw,I,W]of A){if(fatti.has(p.array))continue;fatti.add(p.array);for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<78||y>206)continue;const k=1-clamp(bra(I,W,i)*2,0,1);if(!k)continue;let x=p.getX(i),z=p.getZ(i);const f=fx(y);let X=x*f,Z=z*(1+(f-1)*.55);
    if(Z<0)Z*=1-.17*liscio(122,140,y)*(1-liscio(160,178,y));if(Z>27)Z=27+(Z-27)*lerp(1,.62,liscio(120,150,y)*(1-liscio(196,206,y)));if(gonna&&y<146){const g=1-liscio(136,146,y),a=Math.abs(Z);if(a>26)Z=Math.sign(Z)*lerp(a,26+(a-26)*.42,g);const b=Math.abs(X);if(b>44)X=Math.sign(X)*lerp(b,44+(b-44)*.62,g)}
    X=x+(X-x)*k;Z=z+(Z-z)*k;p.setXYZ(i,X,y,Z)}p.needsUpdate=true;if(aw){aw.array.set(p.array);aw.needsUpdate=true}}}
 M.g.position.set(0,0,0)""")
a=s.index("for(const[X,Z]of[[0,1],[0,-1],[1,0],[-1,0]]){");e="cm.fov=2*Math.atan(HT/2/Dd)*180/Math.PI;cm.aspect=W/H;cm.updateProjectionMatrix();\n";b=s.index(e,a)
s=s[:a]+r"""const vista=(X,Z,h,as,y)=>{cm.fov=2*Math.atan(h/2/Dd)*180/Math.PI;cm.aspect=as;cm.updateProjectionMatrix();cm.position.set(X*Dd,y,Z*Dd);cm.lookAt(0,y,0);cm.updateMatrixWorld();foto.push(scatta())};
 // di lato il corpo si fotografa senza braccia (se no le mani restano dipinte sui fianchi); le braccia hanno due riquadri loro
 const senza=si=>{for(const[a,...L]of[[4,5,6],[7,8,9]])for(const b of[a,...L]){const c=[M.bind[a].elements[12],M.bind[a].elements[13],M.bind[a].elements[14]];const m=M.bind[b].clone();if(si)m.premultiply(new T3.Matrix4().makeTranslation(-c[0],-c[1],-c[2])).premultiply(new T3.Matrix4().makeScale(.02,.02,.02)).premultiply(new T3.Matrix4().makeTranslation(...c));M.B[b].matrixWorld.copy(m);for(const[o,G]of M.rig)if(o===b){G.matrix.copy(m);G.matrixWorldNeedsUpdate=true}}M.sk_.update();M.g.updateMatrixWorld(true)};
 for(const[X,Z]of[[0,1],[0,-1],[1,0],[-1,0]]){if(X)senza(1);vista(X,Z,HT,W/H,Y0+HT/2);if(X)senza(0);vista(X,Z,HL,1,HY)}for(const X of[1,-1])vista(X,0,150,.5,190);"""+s[b:]
s=s.replace("{t:1,p:[-22.5,-11,1],d:[.10,1,.10],l:[1,.05,.12],g:[-.75,-1,.25],fisso:1}","{t:1,p:[-25,-33,7],d:[.10,1,-.08],l:[1,.05,.10],g:[-.5,-1,.7],fisso:1}")
r("tel(-9+2*s(u*T),19+1.2*s(2*u*T),68)","tel(-22+2*s(u*T),0+1.2*s(2*u*T),66)")
r("tel(-9,6+s(2*u*T),62,[.10,.98,.16],[.18,.12,-1])","tel(-20,-14+s(2*u*T),62,[.10,.98,.16],[.30,.12,-1])")
r("tel(-24,40+1.2*s(2*u*T),84,[.10,1,.18],[.30,-.16,-1])","tel(-47,44+1.2*s(2*u*T),74,[.10,1,.18],[.55,-.16,-1])")
open('folla3.js','w').write(s)
p=open('pack3.mjs').read()
p=p.replace("ar=la+(tes?4:0);","br=!tes&&la>1&&t.reduce((a,q)=>a+[4,5,6,7,8,9].reduce((c,b)=>c+W[q][b],0),0)/3>.5&&t.every(q=>ps[q*3+1]>118&&ps[q*3+1]<262),ar=br?(ps[t[0]*3]>0?8:9):la+(tes?4:0);").replace("q*8+ar","q*16+ar").replace(">.5?8:0;VN",">.5?16:0;VN").replace("+W[q][0]>.5","+W[q][0]+W[q][19]>.5")
open('pack3.mjs','w').write(p)
a=open('atl3.py').read()
a=a.replace("Image.fromarray(o)","    for l in range(2):o[y+400:y+656,x+1024+l*128:x+1152+l*128]=cella(f'{D}{S}_{i}_{8+l}.png',128,256)\nImage.fromarray(o)").replace("import numpy as np,cv2,sys,glob","import numpy as np,cv2,sys,glob,os").replace("D='/home/claude/folla/s/'","D=os.environ.get('IN','/home/claude/folla/s2/')")
open('atl3.py','w').write(a)
p='/home/claude/t/gente3.py';g=open(p).read()
g=g.replace("vGa=step(7.5,a);a-=vGa*8.;float te=step(3.5,a);a-=te*4.;","vGa=step(15.5,a);a-=vGa*16.;float br=step(7.5,a),te=step(3.5,a)-br;a-=te*4.+br*8.;")
g=g.replace("vec2 c=te>.5?","vec2 c=br>.5?vec2(clamp((a<.5?-position.z:position.z)/75.+.5,.01,.99)*128.+1024.+a*128.,400.+clamp(.5-(position.y-190.)/150.,.004,.996)*256.):te>.5?")
open(p,'w').write(g)

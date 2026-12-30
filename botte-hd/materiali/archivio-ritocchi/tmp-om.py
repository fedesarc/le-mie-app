p='tre-scena.js';s=open(p).read()
a="k.position.set(x+p[0],p[1],p[2]);k.target.position.set(x,120,-120);k.target.updateMatrixWorld();"
assert s.count(a)==1
s=s.replace(a,"/* il riquadro delle ombre sta fermo e copre tutta l'arena: se segue chi combatte, il suo bordo si vede camminare sullo sfondo */k.position.set(900+p[0],p[1],p[2]);k.target.position.set(900,120,-120);k.target.updateMatrixWorld();")
a="const s=QUAL.tre>2?2048:1024;if(k.shadow.mapSize.x!==s){k.shadow.mapSize.set(s,s);"
assert s.count(a)==1
s=s.replace(a,"const s=QUAL.tre>2?4096:2048;if(k.shadow.mapSize.x!==s){k.shadow.mapSize.set(s,s*.375);")
a="{near:50,far:3200,left:-900,right:900,top:760,bottom:-300}"
assert a in s
s=s.replace(a,"{near:50,far:3600,left:-1640,right:1640,top:820,bottom:-410}")
open(p,'w').write(s)
p='tre-luce.js';s=open(p).read()
a="this.specchia(w,h)}d0.call(this,g,w,h,solo)}}"
assert s.count(a)==1
s=s.replace(a,"this.specchia(w,h);Ombre.fai(this)}d0.call(this,g,w,h,solo)}}")
i=s.index("// l'orologio delle superfici animate")
s=s[:i]+r"""// ---------- Ombre delle lampade: ogni lampada vicina stende a terra l'ombra di chi combatte, e l'ombra trema col suo fuoco ----------
// Le sagome si schiacciano sul pavimento con una proiezione che parte dalla lampada (rosso, verde e blu = tre lampade), poi un velo le scurisce sfumate
const Ombre={X:1000,Z0:-430,Z1:330,
 init(P){this.rt=new T3.WebGLRenderTarget(1024,400,{depthBuffer:false});this.m=['#ff0000','#00ff00','#0000ff'].map(c=>new T3.MeshBasicMaterial({color:c,side:T3.DoubleSide,fog:false,toneMapped:false,depthTest:false,depthWrite:false,transparent:true,blending:T3.CustomBlending,blendEquation:T3.MaxEquation??104,blendSrc:T3.OneFactor??201,blendDst:T3.OneFactor??201}));this.cam=new T3.Camera();this.cam.matrixWorldAutoUpdate=false;
  this.u={t:{value:this.rt.texture},L:{value:[0,1,2].map(()=>new T3.Vector4())},I:{value:new T3.Vector3()},C:{value:0},A:{value:1}};
  const q=this.q=new T3.Mesh(new T3.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T3.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,vertexShader:'varying vec3 vP;varying vec2 vU;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vU=vec2(position.x+.5,.5-position.z);gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:'uniform sampler2D t;uniform vec4 L[3];uniform vec3 I;uniform float A;varying vec3 vP;varying vec2 vU;void main(){vec3 s=vec3(0.);float a=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5)*6.283;for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.),b=a+float(i)*2.39996;s+=texture2D(t,vU+vec2(cos(b)*r*.0065,sin(b)*r*.017)).rgb;}s/=12.;vec3 e;for(int i=0;i<3;i++){vec3 d=L[i].xyz-vP;float l=length(d);e[i]=I[i]*max(0.,d.y/l)/pow(l,1.35);}float tot=e.x+e.y+e.z+A,k=dot(s,e)/tot;vec2 b=smoothstep(vec2(0.),vec2(.06,.10),vU)*smoothstep(vec2(0.),vec2(.06,.10),1.-vU);gl_FragColor=vec4(.012,.008,.02,clamp(k*1.25,0.,.72)*b.x*b.y);}'}));q.renderOrder=1;q.frustumCulled=false;q.userData.giu=1;q.scale.set(this.X*2,1,this.Z1-this.Z0);q.visible=false;P.S.add(q)},
 fai(P){const a=P.ora;if(!this.rt)this.init(P);const q=this.q;q.visible=false;if(QUAL.tre<2||!QUAL.ombra3||!P.q)return;const L=P.q.filter(l=>l.visible&&l.intensity>40&&l.position.y>150).slice(0,3);if(!L.length)return;const R=TRE.R,S=P.S,cx=P.cam.position.x,cz=(this.Z0+this.Z1)/2,hx=this.X,hz=(this.Z1-this.Z0)/2,via=[],G=a.G.visible,lf=P.LF.visible,bg=S.background,ov=S.overrideMaterial,rt=R.getRenderTarget(),st=R.getScissorTest(),ac=R.autoClear,sh=R.shadowMap.needsUpdate;
  for(const o of S.children)if(o!==a.G)o.traverse(m=>{if((m.isMesh||m.isPoints||m.isSprite)&&m.visible&&!m.castShadow){m.visible=false;via.push(m)}});a.G.visible=false;P.LF.visible=false;S.background=null;R.shadowMap.needsUpdate=false;R.setScissorTest(false);R.setRenderTarget(this.rt);R.setClearColor('#000',0);R.clear();R.autoClear=false;
  try{L.forEach((l,i)=>{const p=l.position,y=Math.max(p.y,372);/* le lampade basse contano come appese appena sopra le teste: ombre lunghe ma intere */this.cam.projectionMatrix.set(y/hx,(cx-p.x)/hx,0,-cx*y/hx, 0,(p.z-cz)/hz,-y/hz,cz*y/hz, 0,0,0,0, 0,-1,0,y);S.overrideMaterial=this.m[i];R.render(S,this.cam);this.u.L.value[i].set(p.x,y,p.z,0)})}finally{S.overrideMaterial=ov;S.background=bg;a.G.visible=G;P.LF.visible=lf;for(const m of via)m.visible=true;R.setRenderTarget(rt);R.setScissorTest(st);R.autoClear=ac;R.shadowMap.needsUpdate=sh}
  const I=this.u.I.value;I.set(L[0]?.intensity||0,L[1]?.intensity||0,L[2]?.intensity||0);this.u.A.value=.10+P.h.intensity*.16+P.k.intensity*.20;q.position.set(cx,2.2,cz);q.visible=true}};
"""+s[i:]
open(p,'w').write(s)

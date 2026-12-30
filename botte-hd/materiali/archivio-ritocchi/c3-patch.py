p='/home/claude/le-mie-app/botte-hd/web/js/tre-luoghi10.js';s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]);s=s.replace(a,b)
r("  // cavalli: respirano,","""  // rocce di arenaria: un masso e un mucchio di lastre, girati e scalati, affondati un poco nella sabbia
  for(const[x,z,h,r]of[[-640,-640,170,.6],[2370,-600,190,2.3],[1085,-1230,150,1.2],[-960,-1500,330,3.4],[2820,-1500,360,5]])A.ogg('masso',x,-h*.10,z,h,r);
  for(const[x,z,h,r]of[[-590,-360,72,.5],[2150,-690,96,2.8],[2560,-380,84,4.2],[690,-1330,110,1.7],[-250,-1250,150,3]])A.ogg('lastre',x,-h*.08,z,h,r);
  // cavalli: respirano,""")
a=s.index("A.stormo(2,(t,i)=>{const a=t*.0065+i*3.1");b=s.index("s:3,v:.10});",a)+len("s:3,v:.10});")
s=s[:a]+"""// avvoltoi in cerchio: planano a lungo, ogni tanto due o tre colpi d'ala (piega nel disegno, a partire dalle spalle)
  for(let i=0;i<2;i++){const W=230-i*30,h=W/OG3.d.volo[0],G=A.ogg('volo',900,760,-1100,h,0,{poi:q=>{const m=q.material=q.material.clone(),u={value:0},w=(OG3.d.volo[0]/2).toFixed(3);q.castShadow=false;m.side=T3.DoubleSide;m.userData={fisso:0};m.onBeforeCompile=s=>{s.uniforms.uAla=u;s.vertexShader='uniform float uAla;\\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\\n{float k=max(0.,abs(transformed.x)/${w}-.10);transformed.y+=uAla*k*(.55+.45*k)*${w};transformed.x*=1.-abs(uAla)*.16*k;}`)};m.customProgramCacheKey=()=>'ala'+w;m.needsUpdate=true;
    A.ogni(t=>{const c=(t+i*210)%520,b=c<150?Math.sin(c/150*Math.PI):0;u.value=-.20+Math.sin(t*.02+i)*.05+Math.sin(c*.17)*.62*b})}});G.rotation.order='YXZ';
   const P=t=>{const a=t*.0052+i*2.6;return[900+Math.cos(a)*(560+i*120),700+i*70+Math.sin(t*.009+i)*30,-1150+Math.sin(a)*260]};A.ogni(t=>{const p=P(t),q=P(t+3);G.position.set(...p);G.rotation.y=Math.atan2(q[0]-p[0],q[2]-p[2]);G.rotation.z=.20})}
  """+s[b:]
r("z,h,1905,.34)}","""z,h,1905,.34);
   // tendine di stoffa sui vetri bassi: coprono due rombi rimasti stampati nel modello
   const c=mk(256,384),g=c.getContext('2d');for(const[a,b]of[[8,118],[140,250]]){const w=b-a;for(let x=0;x<w;x++){const f=.72+.28*Math.pow(Math.abs(Math.sin(x*.16+Math.sin(x*.05)*1.4)),.7);g.fillStyle=`rgb(${168*f|0},${120*f|0},${74*f|0})`;g.fillRect(a+x,200,1,170+Math.sin(x*.16)*3)}g.fillStyle='rgba(60,34,18,.45)';g.fillRect(a,200,w,5);g.fillStyle='#4a3020';g.fillRect(a-4,195,w+8,5)}
   const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;const m=new T3.MeshStandardMaterial({map:t,transparent:true,alphaTest:.5,roughness:.95,emissive:'#ffb060',emissiveMap:t,emissiveIntensity:.18}),q=new T3.Mesh(G3.pia(.19*h,.29*h),m);q.position.set(1905-.202*h,.339*h,z+.284*h+.7);q.receiveShadow=true;A.G.add(q)}""")
open(p,'w',encoding='utf8').write(s)

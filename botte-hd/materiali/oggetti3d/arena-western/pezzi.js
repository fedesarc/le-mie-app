  // --- oggetti 3D: ognuno poggia a terra, distanziato da persone e muri ---
  A.ogg('serbatoio',935,-6,-960,800,.4);A.ogg('carro',938,-3,-500,214,Math.PI/2-.10);
  A.ogg('abbeveratoio',330,-1,-396,92,.05);A.ogg('sacchi',140,-1,-446,66,.4);A.ogg('cassa',1500,-1,-425,54,.35);
  for(const[x,z,h,r]of[[196,-552,84,0],[1642,-540,86,1.2],[1642,-440,84,2.1]])A.ogg('barile',x,-1,z,h,r);
  A.ogg('avvoltoio',1642,81,-440,62,.5,{poi:q=>{const f=1.7;A.ogni(t=>{q.scale.y=1+Math.sin(t*.045+f)*.012;q.rotation.y=Math.sin(t*.006)*.25})}});
  for(const[x,z,h,r]of[[-440,-430,290,.3],[2260,-470,310,2.2],[380,-1080,330,1],[1490,-1150,350,4],[-560,-900,320,5]])A.ogg('cactus',x,-4,z,h,r);
  A.ogg('teschio',1010,-1,-186,30,-.5);for(const[x,z,h,r]of[[-400,-330,34,.4],[1120,-262,20,2],[2120,-360,40,4],[-20,-250,18,1],[1960,-250,22,5],[2420,-620,70,2.6],[-700,-700,80,.9]])A.ogg('sasso',x,-3,z,h,r);
  for(const[x,z,h,r]of[[-420,-560,92,.4],[2230,-330,74,2],[2360,-820,110,1],[-300,-300,58,3]])A.ogg('ficodindia',x,-3,z,h,r);
  // cavalli: respirano, abbassano la testa, scacciano le mosche con la coda (piega nel disegno, la forma resta una sola)
  const cav=(x,z,ry,h,t)=>A.ogg('cavallo',x,-1,z,h,ry,{t,poi:q=>{const m=q.material=q.material.clone(),u={value:new T3.Vector4()};m.userData={fisso:0};m.onBeforeCompile=s=>{s.uniforms.uCav=u;s.vertexShader='uniform vec4 uCav;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {float w=smoothstep(.14,.44,position.z)*smoothstep(.50,.80,position.y),a=uCav.x*w,b=uCav.y*w;vec2 d=transformed.zy-vec2(.22,.66);transformed.zy=vec2(.22,.66)+vec2(d.x*cos(a)+d.y*sin(a),d.y*cos(a)-d.x*sin(a));transformed.x+=b*(transformed.z-.2);
   float c=smoothstep(-.36,-.46,position.z)*smoothstep(.72,.10,position.y);transformed.x+=uCav.z*c;float r=smoothstep(.3,.1,abs(position.z))*smoothstep(.35,.5,position.y);transformed.x*=1.+uCav.w*r;}`)};m.customProgramCacheKey=()=>'cav';m.needsUpdate=true;const f=x*.01;
   A.ogni(t=>{const v=(t+x)%680,w=(t+x*2)%260;u.value.set(Math.sin(t*.022+f)*.05+(v<200?Math.sin(v/200*Math.PI)*.42:0),Math.sin(t*.013+f)*.16+(v>400&&v<440?Math.sin(t*.7)*.10:0),Math.sin(t*.03+f)*.05+(w<70?Math.sin(w*.19)*.16:0),Math.sin(t*.05+f)*.012)})}});
  cav(320,-300,Math.PI/2+.12,236);cav(1590,-325,-Math.PI/2-.14,232,'#d8c8b0');

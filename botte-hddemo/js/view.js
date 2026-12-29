// ---------- Vista di gioco: camera, effetti, pannello punteggi ----------
class View{
 constructor(m,stage){this.m=m;this.stage=stage;this.cam=(STAGE_W-VW)/2;this.time=0;this.px=[];this.txt=[];this.seen=0;this.sh=0;this.reset();this.lag=m.fs.map(()=>1000);this.fl=0;this.sup=null;this.msg=null;this.names={};this.koShot=null;m.fs.forEach((f,i)=>{if(f.c.photo)'nbahkw'.split('').forEach((k,j)=>setTimeout(()=>{try{exprImg(f.c,k)}catch{}},120+i*400+j*70))})}
 events(){for(const[s,k,x,y,v,w]of this.m.evs){if(s<=this.seen)continue;this.seen=s;const sx=x,sy=y+GROUND;
  if(k==='hit'){const heavy=w&3,combo=w>>6,team=w>>2&1,att=this.m.fs[w>>3&7];Snd.play('hit'+heavy);this.sh=Math.max(this.sh,[2,7,12][heavy]);this.impact(att,sx,sy,heavy);for(let i=0;i<[4,8,14][heavy];i++)this.px.push({x:sx,y:sy,vx:(Math.random()-.5)*16,vy:-Math.random()*12,l:18+Math.random()*14,c:pick(['#fff','#ffd400','#e0182d','#f3efe4']),r:3+Math.random()*6,g:.6});
   if(heavy>=1)this.txt.push({x:sx,y:sy-50,l:26,s:heavy>1&&att?.c.fx?.w||pick(['SBAM!','TONF!','CIAK!','PAF!','SCOOP!','STONK!']),c:heavy>1?'#e0182d':'#17130f',a:(Math.random()-.5)*.4});
   if(combo>1)this.combo={team,n:combo,l:80};if(!this.mute){if(heavy&&navigator.vibrate)try{navigator.vibrate(heavy*18)}catch{}Input.rumble(heavy)}}
  else if(k==='block'){Snd.play('block');this.star(sx,sy,30,'#bff3ff','#1d6fb8')}
  else if(k==='boom'){Snd.play('boom');this.star(sx,sy,60,'#ffe07a','#f08c1f');this.sh=6}
  else if(k==='super'){Snd.play('super');this.sup={i:v,l:46};this.fl=8;const f=this.m.fs[v],fx=f&&fxOf(f.c);if(fx){this.fxAdd('onda',f.x,GROUND+f.y-150,210,26,fx);this.fxBurst(fx,f.x,GROUND+f.y-150,24,1.5)}}
  else if(k==='special'){Snd.play('special');const f=this.m.fs[v];if(f)this.txt.push({x:sx,y:sy-110,l:46,s:f.c.sp[w].name,c:'#fff',b:1,a:0});const fx=f&&fxOf(f.c);if(fx){this.fxAdd('onda',f.x,GROUND+f.y-6,120,16,fx,{flat:.22});this.fxBurst(fx,f.x,GROUND+f.y-130,9)}}
  else if(k==='dash'){Snd.play('swing');this.dust(sx,7);const f=this.m.fs.find(o=>Math.abs(o.x-x)<30);for(let i=0;i<6;i++)this.px.push({x:sx-v*30,y:GROUND-40-Math.random()*200,vx:-v*6,vy:0,l:10,c:pick(['#fff','#ffd400']),r:4,g:0,line:1,dir:v})}
  else if(k==='thud'){Snd.play('thud');this.sh=8;this.dust(sx,14)}else if(k==='land'){Snd.play('land');this.dust(sx,5)}else if(k==='jump'){Snd.play('jump');this.dust(sx,4)}else if(k==='shoot')Snd.play('shoot');
  else if(k==='round'){this.msg={k:'round',v};if(v>1)this.reset()}
  else if(k==='fight'){Snd.play('bell');this.msg={k:'fight',l:50}}
  else if(k==='ko'){const w8=this.m.fs.find(f=>f.hp>0&&f.c.fx);if(w8)this.fxBurst(fxOf(w8.c),sx,sy,34,1.6);Snd.play('ko');this.sh=20;this.fl=10;this.msg={k:w?'perfect':'ko',l:120};this.wantShot=9}else if(k==='time'){Snd.play('bell');this.msg={k:'time',l:120};this.wantShot=9}
 }}
 reset(){this.an=this.m.fs.map((f,i)=>({v:Array(15).fill(0),ph:i*.3,x:f.x,face:f.dir,sq:0,sqv:0,sw:0,swv:0,air:0,hs:0}));this.pose=this.m.fs.map(f=>idlePose(f,0))}
 // Muscoli: ogni articolazione insegue la posa come una molla, con slancio e assestamento
 muscles(f,i,x,adv){const A=this.an[i],p=this.pose[i],T=this.time;let dx=x-A.x;A.x=x;if(Math.abs(dx)>60)dx=0;const walk=f.st==='walk'||f.st==='back';
  if(walk)A.ph+=dx*f.dir*.58/(2*STRIDE*(f.st==='walk'?.58:.5))/(f.c.size||1)/strideOf(f.c);f.intro=this.m.phase==='intro'?this.m.pt:0;
  const tp=poseOf(f,T+i*20,A.ph);p.fa=tp.fa;
  if(f.hs>0&&!A.hs&&(f.st==='hit'||f.st==='launch')){A.v[3]-=12;A.v[5]-=.1;A.v[6]+=8;A.v[8]+=8;const h=f.hs>8?1:.55;A.sqv-=.05*h;A.hqv=.09*h}A.hs=f.hs;const mm=f.st==='atk'&&MV[f.mv];if(mm?.s&&!mm.lt){if(f.t<mm.s-1&&!A.wd){A.wd=1;A.sqv-=.022}if(f.t>=mm.s&&A.wd===1){A.wd=2;A.sqv+=.045}}else A.wd=0;
  const air=f.y<-2;if(A.air&&!air&&f.st!=='down'){A.v[1]+=9;A.v[4]+=5;A.v[7]+=14;A.v[9]+=14;A.sqv-=.035}if(!A.air&&air)A.sqv+=.03;A.air=air;
  const w_=f.st==='atk'||f.st==='dash'||f.st==='bdash'?.86:f.st==='hit'||f.st==='block'||f.st==='cblock'?.8:walk?.62:f.st==='air'?.5:.44,z0=f.st==='atk'?.86:f.st==='hit'?.62:.8,E_=typeof elastico==='function'?elastico(f):[1,1],z=f.st==='atk'?lerp(z0,z0*E_[1],.35):Math.max(.42,z0*E_[1]),w=w_>.7?w_:clamp(w_*E_[0],.24,.8);
  let left=f.hs>0?adv*.3:adv;while(left>0){const h=Math.min(1,left);left-=h;for(let k=0;k<14;k++){const foot=k>9,ww=walk&&foot?.95:k===3||k===4||k===5?w*.8:w,zz=walk&&foot?.95:z;A.v[k]=(A.v[k]+(tp[k]-p[k])*ww*ww*h)/(1+2*zz*ww*h);p[k]+=A.v[k]*h}
   if(walk)for(const k of[10,11,12,13]){const q=Math.min(1,f.t/6);p[k]=lerp(p[k],tp[k],q*h)}
   A.sqv+=(-A.sq*.16-A.sqv*.42)*h;A.sq=clamp(A.sq+A.sqv*h,-.16,.16);A.hqv=(A.hqv||0)+(-(A.hq||0)*.3-(A.hqv||0)*.3)*h;A.hq=clamp((A.hq||0)+A.hqv*h,-.2,.2);const want=clamp(dx*f.dir*.045+A.v[2]*1.4,-.6,.6);A.swv+=((want-A.sw)*.09-A.swv*.28)*h;A.sw+=A.swv*h;
   A.face+=clamp(f.dir-A.face,-.34*h,.34*h)}
  p[11]=Math.min(0,p[11]);p[13]=Math.min(0,p[13]);if(Math.abs(tp[14]-p[14])>2.4)p[14]=tp[14];else p[14]=lerp(p[14],tp[14],1-.62**adv);p.up=alzata(p,f.y/(f.c.size||1));return A}
 // Scia del colpo: segue l'arto che si muove più in fretta, solo mentre il colpo è attivo
 trail(f,A,flip,adv){const p=this.pose[f.i],z=f.c.size||1,rp=reale(p),W=k=>[f.x+rp[k]*flip*z,GROUND+f.y+rp[k+1]*z],m=MV[f.mv],on=f.st==='atk'&&(m?.s?f.t>=m.s-3&&f.t<=m.s+m.a+1:f.t>4&&f.t<34);
  if(!on){A.tk=0;A.tr=(A.tr||[]).slice(1);return}
  if(!A.tk||A.tm!==f.mv){A.tm=f.mv;A.tr=[];const n=f.mv;A.tk=!m?.s?(/^sp/.test(n)&&f.c.sp[+n[2]]?.k==='spin'?10:6):n[2]==='k'?artoColpo(f.c,n):(()=>{const q=hitDi(f.c,n),e=n[0]==='s'&&q?q[1]:P[MVP[n]?.[1]||'thr'];return n==='chp'||e[6]>=e[8]?6:8})()}
  if(!(f.hs>0))A.tr.push(W(A.tk));if(A.tr.length>7)A.tr.shift()}
 trailDraw(g,f,A){const t=A.tr;if(!t||t.length<3)return;const heavy=MV[f.mv]?.lt?0:1,c=f.c.fx?.c||(heavy?'#ffe07a':'#ffffff'),n=t.length;g.save();g.lineCap=g.lineJoin='round';
  for(const[col,w,al]of[[c,heavy?44:26,.34],['#ffffff',heavy?20:11,.6]]){g.fillStyle=col;g.globalAlpha=al;const L=[],R=[];for(let i=0;i<n;i++){const a=t[Math.max(0,i-1)],b=t[Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=w*.5*(i/(n-1));L.push([t[i][0]-(b[1]-a[1])/d*q,t[i][1]+(b[0]-a[0])/d*q]);R.push([t[i][0]+(b[1]-a[1])/d*q,t[i][1]-(b[0]-a[0])/d*q])}
   g.beginPath();L.concat(R.reverse()).forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()}g.restore()}
 // Effetti personali dei lottatori da foto
 fxP(fx,x,y,vx,vy,l=22){const k=fx.k,c=fx.c,sh={fiamme:'flame',fulmini:'bolt',stelle:'star',coriandoli:'conf',bolle:'bubble',cuori:'heart',glitch:'glitch',note:'note'}[k];this.px.push({x,y,vx,vy,l,m:l,c:k==='coriandoli'?pick(['#e0182d','#ffd400','#22c1c3','#ff5fa2','#7ad13b',c]):c,shape:sh,r:9+Math.random()*9,g:k==='coriandoli'?.25:k==='fiamme'||k==='bolle'?-.18:0,rot:Math.random()*6,vr:(Math.random()-.5)*.4})}
 fxBurst(fx,x,y,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=3+Math.random()*7;this.fxP(fx,x,y,Math.cos(a)*v,Math.sin(a)*v-2,18+Math.random()*12)}}
 fxDraw(g,p){const k=p.l/p.m,r=p.r*(.5+k*.7);g.save();g.translate(p.x,p.y);g.rotate(p.rot+=p.vr);g.globalAlpha=Math.min(1,k*1.6);g.fillStyle=p.c;g.strokeStyle=INK;g.lineWidth=2.5;g.lineJoin='round';g.beginPath();
  switch(p.shape){case'flame':g.moveTo(0,-r*1.8);g.quadraticCurveTo(r,-r*.2,0,r);g.quadraticCurveTo(-r,-r*.2,0,-r*1.8);g.fill();g.stroke();g.fillStyle='#ffd400';g.beginPath();g.ellipse(0,r*.2,r*.35,r*.5,0,0,TAU);g.fill();break;
   case'bolt':g.moveTo(-r*.3,-r*1.5);g.lineTo(r*.6,-r*.2);g.lineTo(0,-r*.1);g.lineTo(r*.4,r*1.5);g.lineTo(-r*.6,0);g.lineTo(0,-.1*r);g.closePath();g.fill();g.stroke();break;
   case'star':for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill();g.stroke();break;
   case'conf':g.rect(-r*.6,-r*.3,r*1.2,r*.6);g.fill();break;
   case'bubble':g.arc(0,0,r,0,TAU);g.globalAlpha*=.8;g.stroke();g.strokeStyle=p.c;g.lineWidth=2;g.beginPath();g.arc(0,0,r*.6,3.6,4.5);g.stroke();break;
   case'heart':g.moveTo(0,r*.8);g.bezierCurveTo(-r*1.4,-r*.2,-r*.5,-r*1.2,0,-r*.35);g.bezierCurveTo(r*.5,-r*1.2,r*1.4,-r*.2,0,r*.8);g.fill();g.stroke();break;
   case'glitch':g.rotate(-p.rot);g.fillRect(-r*1.6,-r*.25,r*3.2,r*.5);g.fillStyle='#22c1c3';g.fillRect(-r*1.2+3,r*.35,r*2,r*.3);break;
   case'note':g.rotate(-p.rot*.6);g.ellipse(0,0,r*.55,r*.42,-.4,0,TAU);g.fill();g.stroke();g.fillStyle=INK;g.fillRect(r*.35,-r*1.6,3,r*1.6);break}
  g.restore()}
 star(x,y,r,a,b){this.px.push({x,y,vx:0,vy:0,l:9,m:9,star:r,c:a,d:b,r,a:Math.random()*3})}
 dust(x,n){for(let i=0;i<n;i++)this.px.push({x:x+(Math.random()-.5)*70,y:GROUND-4,vx:(Math.random()-.5)*8,vy:-Math.random()*3,l:20,c:'#fff8e8',r:6+Math.random()*8,g:0,dust:1})}
 draw(g,adv=1,al=1){
  const m=this.m,keep=[];
  // tra un passo e l'altro della simulazione la posizione si interpola: fluido anche a 120 e 144 Hz
  if(al<1)for(const o of[...m.fs,...m.pj])if(o.px!=null&&Math.abs(o.x-o.px)<60&&Math.abs(o.y-o.py)<60){keep.push([o,o.x,o.y]);o.x=lerp(o.px,o.x,al);o.y=lerp(o.py,o.y,al)}
  try{this.paint(g,adv)}finally{for(const[o,x,y]of keep){o.x=x;o.y=y}}
 }
 paint(g,adv){
  const m=this.m;this.time+=adv;if(LIT.on&&this.time>90){this.slow=(this.slow||0)*.98+(adv>1.7?1:0)*.02;if(this.slow>.6)LIT.on=0}this.events();const T=this.time,alive=m.fs.filter(f=>f.hp>0||m.phase==='ko'),xs=(alive.length?alive:m.fs).map(f=>f.x),mid=(Math.min(...xs)+Math.max(...xs))/2;
  this.cam=lerp(this.cam,clamp(mid-VW/2,0,STAGE_W-VW),1-.88**adv);const lift=clamp(Math.min(...m.fs.map(f=>f.y))*-.12,0,24);
  g.save();if(this.sh>.4){g.translate((Math.random()-.5)*this.sh,(Math.random()-.5)*this.sh);this.sh*=.86}g.translate(0,lift);
  drawStage(g,this.stage,this.cam,T);if(lift){g.fillStyle='#17130f';g.fillRect(0,-30,VW,30)}
  if(m.freeze>0||this.sup){g.fillStyle='rgba(23,10,40,.72)';g.fillRect(-20,-40,VW+40,VH+60);if(this.sup)this.superBg(g)}
  g.translate(-this.cam,0);
  for(const f of m.fs){g.fillStyle='rgba(23,19,15,.38)';g.beginPath();g.ellipse(f.x,GROUND+4,62*f.c.size*(1+f.y/900),11,0,0,TAU);g.fill()}
  const ord=[...m.fs].sort((a,b)=>(a.st==='atk'||a.st==='win'?1:0)-(b.st==='atk'||b.st==='win'?1:0)||(a.hp>0)-(b.hp>0));
  for(const f of ord){const i=f.i,A=this.muscles(f,i,f.x,adv);
   let flip=Math.abs(A.face)<.3?.3*Math.sign(A.face||1):A.face;const s=f.mv==='sup'?f.c.sup:f.c.sp[+f.mv[2]||0];if(f.st==='atk'&&/^sp/.test(f.mv)&&s.k==='spin'&&f.t>6&&f.t<38){const c=Math.cos(f.t*.62);flip=f.dir*(Math.abs(c)<.25?.25*Math.sign(c||1):c)}
   g.save();g.translate(f.x+(f.hs>0&&(f.st==='hit'||f.st==='launch')?(T%2?5:-5):0),GROUND+f.y);
   if(f.inv>0&&f.st!=='atk'&&T%4<2)g.globalAlpha=.55;
   const fx=fxOf(f.c),spc=f.st==='atk'&&/^s[pu]/.test(f.mv);
   if(fx){const on=spc&&f.t<60||f.st==='dash'||f.st==='win',full=!on&&f.mp>=100&&f.hp>0&&m.phase==='fight',w=A.au=lerp(A.au||0,on?1:full?.36:0,.16*Math.min(2,adv));if(w>.03)this.aura(g,fx,T,w,f.c.size||1,i*3);if(on?Math.random()<.32*(fx.q||2)*Math.min(1.5,adv):full&&Math.random()<.05*(fx.q||2))this.fxP(fx,f.x+(Math.random()-.5)*120,GROUND+f.y-20-Math.random()*250,-f.dir*(spc?2:.6)+(Math.random()-.5)*2,-1-Math.random()*2,30)}
   else if(spc&&f.t<40&&T%3===0)for(let q=0;q<2;q++)this.px.push({x:f.x-f.dir*30,y:GROUND+f.y-60-Math.random()*170,vx:-f.dir*3,vy:0,l:12,c:pick(['#ffd400','#fff','#22c1c3']),r:4,g:0,line:1,dir:f.dir});
   this.trail(f,A,flip,adv);
   g.scale(1-A.sq*.7,1+A.sq);SWAY=A.sw;drawLit(g,f.c,this.pose[i],{flip,ex:exprOf(f),time:T,hands:handsOf(f),sq:A.hq||0,rim:RIM[this.stage]});SWAY=0;g.restore();
   if(m.fs.length>2||this.names[i]){if(f.hp>0){g.font='700 22px Testo';g.textAlign='center';const y=GROUND+f.y-330*f.c.size,n=this.names[i]||f.c.name,w=g.measureText(n).width/2+10;g.fillStyle=f.team?'#1d6fb8':'#e0182d';g.fillRect(f.x-w,y-20,w*2,27);g.fillStyle='#fff';g.fillText(n,f.x,y)}}}
  for(const f of m.fs)this.trailDraw(g,f,this.an[f.i]);
  for(const p of m.pj)this.projFx(g,p),drawProj(g,{...p,y:p.y+GROUND});
  this.px=this.px.filter(p=>p.l>0);for(const p of this.px){p.l-=adv;if(p.l<=0)continue;if(p.star){const k=p.l/p.m,r=p.r*(1.35-k*.6);for(const[c,q]of[[INK,1.14],[p.d,1],[p.c,.62]]){g.fillStyle=c;g.beginPath();for(let i=0;i<18;i++){const a=p.a+i/18*TAU,z=(i%2?.5:1)*r*q;g.lineTo(p.x+Math.cos(a)*z,p.y+Math.sin(a)*z)}g.fill()}continue}
   p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;if(p.shape){this.fxDraw(g,p);continue}g.globalAlpha=p.dust?p.l/28:1;g.fillStyle=p.c;if(p.line)g.fillRect(p.x,p.y,-p.dir*(34),5);else{g.beginPath();g.arc(p.x,p.y,p.r*(p.l/30+.3),0,TAU);g.fill()}g.globalAlpha=1}
  this.txt=this.txt.filter(t=>t.l>0);for(const t of this.txt){t.l-=adv;g.save();g.translate(t.x,t.y-(t.b?0:(26-t.l)*1.2));g.rotate(t.a);g.textAlign='center';g.font=t.b?'700 26px Testo':'40px Titolo';if(t.b){const w=g.measureText(t.s).width/2+12;g.fillStyle=INK;g.fillRect(-w,-25,w*2,34);g.fillStyle='#ffd400';g.fillText(t.s,0,0)}else{g.lineWidth=10;g.strokeStyle='#fff';g.lineJoin='round';g.strokeText(t.s,0,0);g.fillStyle=t.c;g.fillText(t.s,0,0)}g.restore()}
  g.restore();
  if(this.wantShot>0&&(this.wantShot-=adv)<=0&&this.onShot)this.onShot(g.canvas);
  if(this.sup)this.cutin(g,adv);this.hud(g,adv);
  if(this.fl>0){g.fillStyle=`rgba(255,255,255,${this.fl/14})`;g.fillRect(0,0,VW,VH);this.fl-=adv}
 }
 cutin(g,adv){const s=this.sup,f=this.m.fs[s.i];s.l-=adv;if(s.l<=0||!f){this.sup=null;return}const k=clamp((46-s.l)/8,0,1),d=f.team?-1:1;g.save();g.translate(0,360);g.transform(1,-.12*d,0,1,0,76*d);
  const bg=f.c.fx?.c||'#ffd400';g.fillStyle=bg;g.fillRect(0,-112,VW*(d>0?k:1),224);if(d<0){g.fillStyle=bg;g.fillRect(VW*(1-k),-112,VW,224)}g.fillStyle=INK;g.fillRect(0,-120,VW,8);g.fillRect(0,112,VW,8);g.save();g.beginPath();g.rect(0,-112,VW,224);g.clip();g.fillStyle='rgba(224,24,45,.9)';for(let i=0;i<16;i++){const y=-112+(i*53)%224;g.fillRect(((this.time*40*d+i*310)%1700+1700)%1700-300,y,220,5)}
  g.translate(d>0?lerp(-200,270,k):lerp(VW+200,VW-270,k),16);g.scale(1.9*d,1.9);drawHead(g,f.c,'a',0);g.restore();
  g.textAlign=d>0?'left':'right';const x=d>0?470:VW-470;g.font='56px Titolo';let fs=56;while(g.measureText(f.c.sup.name).width>740&&fs>28)g.font=(fs-=4)+'px Titolo';g.fillStyle=INK;g.fillText(f.c.sup.name,x,22);g.font='700 30px Testo';g.fillText(f.c.name,x,62);g.restore()}
 hud(g,adv){
  const m=this.m,n=[0,0],two=m.fs.length>2;g.textBaseline='alphabetic';
  for(const f of m.fs){if(f.st!=='hit'&&f.st!=='launch'&&f.hs<=0)this.lag[f.i]=lerp(this.lag[f.i],f.hp,.08);if(this.lag[f.i]<f.hp)this.lag[f.i]=f.hp;
   const r=n[f.team]++,d=f.team?-1:1,y=22+r*62,X=v=>f.team?VW-v:v,W=two?400:440,x0=92;
   const bar=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(f.team?VW-x-w:x,y,w,h)};
   bar(x0-5,y-5,W+10,34,INK);bar(x0,y,W,24,'#6d1420');const hp=f.hp/1000*W,lg=this.lag[f.i]/1000*W;bar(x0+W-lg,y,lg,24,'#fff');bar(x0+W-hp,y,hp,24,f.hp<260&&this.time%20<10?'#ff7a1f':'#ffd400');bar(x0+W-hp,y+16,hp,8,'rgba(224,24,45,.35)');
   g.save();g.translate(X(48),y+18);g.beginPath();g.arc(0,0,37,0,TAU);g.fillStyle=f.team?'#1d6fb8':'#e0182d';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();g.save();g.clip();g.scale(.5*d,.5);g.translate(-4,8);if(f.hp<=0)g.globalAlpha=.45;drawHead(g,f.c,f.hp<=0?'k':'n',0);g.restore();g.restore();
   g.font='700 21px Testo';g.textAlign=f.team?'right':'left';const nm=this.names[f.i]?`${this.names[f.i]} · ${f.c.name}`:f.c.name;g.lineWidth=6;g.strokeStyle=INK;g.lineJoin='round';g.strokeText(nm,X(x0+4),y+49);g.fillStyle='#fff';g.fillText(nm,X(x0+4),y+49);
   // barra super
   const sy=two?VH-30-r*26:VH-34,sw=two?230:300;bar(24-4,sy-4,sw+8,22,INK);bar(24,sy,sw,14,'#24405c');bar(24,sy,sw*f.mp/100,14,f.mp>=100?(this.time%10<5?'#fff':'#22c1c3'):'#22c1c3');if(f.mp>=100){g.font='22px Titolo';g.textAlign=f.team?'right':'left';g.strokeText('SUPER',X(24+sw+12),sy+15);g.fillStyle='#ffd400';g.fillText('SUPER',X(24+sw+12),sy+15)}
  }
  for(const t of[0,1])for(let i=0;i<m.roundsToWin;i++){const x=VW/2+(t?1:-1)*(74+i*26)*1;ell(g,x,76,9,9,i<m.wins[t]?'#e0182d':'#f3efe4',0,4)}
  g.fillStyle=INK;g.fillRect(VW/2-52,12,104,62);g.fillStyle='#fff';g.fillRect(VW/2-46,18,92,50);g.font='44px Titolo';g.textAlign='center';g.fillStyle=m.clock<600&&m.time0?'#e0182d':INK;g.fillText(m.time0?Math.ceil(m.clock/60):'∞',VW/2,59);
  if(this.combo){const c=this.combo;c.l-=adv;if(c.l<=0)this.combo=null;else{const x=c.team?VW-40:40;g.textAlign=c.team?'right':'left';const s=c.l>72?1.35:1;g.save();g.translate(x,two?220:190);g.scale(s,s);g.font='54px Titolo';g.lineWidth=12;g.strokeStyle=INK;g.strokeText(c.n+' colpi',0,0);g.fillStyle='#ffd400';g.fillText(c.n+' colpi',0,0);g.restore()}}
  if(this.info){g.font='700 24px Testo';g.textAlign='center';g.lineWidth=7;g.strokeStyle=INK;g.strokeText(this.info,VW/2,118);g.fillStyle='#fff';g.fillText(this.info,VW/2,118)}
  const M=this.msg;if(M){let s='',sub='';if(M.k==='round'){if(m.phase!=='intro')this.msg=null;s=this.title||(M.v>=m.roundsToWin*2-1&&m.wins[0]===m.wins[1]?'ULTIMO ROUND':'ROUND '+M.v);sub=STAGES.find(z=>z.id===this.stage)?.name}
   else{M.l-=adv;if(M.l<=0)this.msg=null;s={fight:'RISSA!',ko:'KO!',perfect:'PERFETTO!',time:'TEMPO SCADUTO'}[M.k]}
   if(this.msg){const p=m.phase==='intro'?clamp(m.pt/9,0,1):1;g.save();g.textAlign='center';g.translate(VW/2,m.phase==='intro'||this.msg.k==='fight'?188:320);g.rotate(-.05);g.scale(p,p);const fs=s.length>9?92:132;g.font=fs+'px Titolo';const w=g.measureText(s).width/2+44;path(g,[[-w,-fs*.72],[w+16,-fs*.8],[w-8,fs*.44],[-w-14,fs*.36]]);g.fillStyle=INK;g.save();g.translate(9,10);g.fill();g.restore();g.fillStyle=M.k==='fight'||M.k==='ko'||M.k==='perfect'?'#e0182d':'#ffd400';g.fill();g.fillStyle=M.k==='round'||M.k==='time'?INK:'#fff';g.fillText(s,0,fs*.2);if(sub){g.font='700 30px Testo';g.fillStyle=INK;const q=g.measureText(sub).width/2+16;g.fillRect(-q,fs*.5,q*2,44);g.fillStyle='#fff';g.fillText(sub,0,fs*.5+32)}g.restore()}}
 }
}

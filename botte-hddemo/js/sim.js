// ---------- Simulazione (60 passi al secondo, nessun disegno qui) ----------
const ST=['idle','walk','back','crouch','pre','air','atk','hit','block','launch','down','rise','ko','win','lose','cblock','dash','bdash'];
// s avvio, a attivi, r recupero, d danno, b [x,y,w,h] zona di colpo, g guardia: h alto/medio, l basso, o dall'alto
const MV={
 slp:{s:4,a:3,r:7,d:36,b:[30,-205,88,34],st:14,kb:6,lt:1},
 shp:{s:7,a:4,r:12,d:82,b:[30,-215,104,48],st:21,kb:10},
 slk:{s:6,a:4,r:9,d:44,b:[30,-120,96,40],st:15,kb:6,lt:1},
 shk:{s:9,a:5,r:15,d:92,b:[30,-230,108,58],st:22,kb:12},
 clp:{s:4,a:3,r:7,d:32,b:[30,-140,84,32],st:13,kb:6,lt:1},
 chp:{s:6,a:6,r:17,d:88,b:[10,-315,82,180],st:22,kb:5,up:-15},
 clk:{s:5,a:4,r:8,d:36,b:[30,-34,92,34],st:14,kb:6,g:'l',lt:1},
 chk:{s:8,a:5,r:17,d:78,b:[30,-40,116,40],st:20,kb:8,g:'l',up:-8},
 jlp:{s:4,a:14,r:4,d:38,b:[10,-180,80,60],st:15,kb:5,g:'o'},
 jhp:{s:7,a:9,r:6,d:78,b:[10,-190,92,80],st:21,kb:8,g:'o'},
 jlk:{s:5,a:16,r:4,d:42,b:[0,-110,86,60],st:16,kb:5,g:'o'},
 jhk:{s:8,a:10,r:6,d:84,b:[10,-120,104,74],st:22,kb:8,g:'o'},
 thr:{s:4,a:2,r:20,d:125}, sp0:{},sp1:{},sp2:{},sup:{}
};
const MVK=Object.keys(MV);
const SPK={ // dati per tipo di speciale
 proj:{len:42,fire:13}, lob:{len:40,fire:12},
 rush:{s:9,a:18,len:46,d:96,b:[10,-215,88,130],st:24,kb:13,up:-9,v:14.5},
 upper:{s:4,a:18,len:52,d:108,b:[-6,-320,90,250],st:24,kb:5,up:-16},
 spin:{s:7,a:30,len:50,d:34,b:[-85,-205,170,90],st:18,kb:5,v:5.6,multi:8},
 dive:{s:6,a:34,len:60,d:98,b:[-30,-130,96,130],st:22,kb:8,g:'o',up:-7}
};
const SUPFX={frenzy:{len:88,s:8},barrage:{len:96}};
class Match{
 constructor(cfg){
  this.cfg=cfg;this.chars=cfg.chars;this.teamOf=cfg.teamOf;this.roundsToWin=cfg.rounds||2;this.time0=cfg.time??99;
  this.wins=[0,0];this.round=0;this.evs=[];this.seq=0;this.frame=0;this.over=false;this.winner=-1;this.r=rng(cfg.seed||Date.now());
  this.perfect=false;this.newRound(true);
 }
 newRound(first){
  this.round++;this.phase='intro';this.pt=0;this.clock=this.time0*60;this.pj=[];this.freeze=0;this.roundWin=-1;
  const cnt=[0,0],tot=[0,0];this.teamOf.forEach(t=>tot[t]++);const old=this.fs;
  this.fs=this.chars.map((c,i)=>{const t=this.teamOf[i],k=cnt[t]++,side=t?1:-1;
   return{i,team:t,c,x:STAGE_W/2+side*(190+k*150),y:0,vx:0,vy:0,dir:-side,hp:1000,mp:old?old[i].mp:(this.cfg.startMp||0),st:'idle',t:0,mv:'slp',stun:0,inv:0,hs:0,combo:0,cmbT:0,jug:0,hit:[],conn:0,airAtk:0,prev:0,buf:0,bufT:0,h:[],inp:0,jd:0,dmg:0}});
  this.ev('round',0,0,this.round);
 }
 ev(k,x,y,v=0,w=0){this.evs.push([++this.seq,k,Math.round(x),Math.round(y),v,w]);if(this.evs.length>14)this.evs.shift()}
 foes(f){return this.fs.filter(o=>o.team!==f.team&&o.hp>0)}
 target(f){let b=null,bd=1e9;for(const o of this.foes(f)){const d=Math.abs(o.x-f.x);if(d<bd){bd=d;b=o}}return b}
 step(inputs){
  this.frame++;for(const f of this.fs){f.px=f.x;f.py=f.y}for(const p of this.pj){p.px=p.x;p.py=p.y}
  if(this.freeze>0){this.freeze--;this.fs.forEach((f,i)=>this.read(f,inputs[i]|0));return}
  this.pt++;
  if(this.phase==='intro'){this.fs.forEach(f=>{f.t++});if(this.pt>=118){this.phase='fight';this.pt=0;this.ev('fight',0,0)}return}
  if(this.phase==='ko'&&this.pt<50&&this.pt%3)return; // rallentatore
  const act=this.phase==='fight';
  this.fs.forEach((f,i)=>this.upd(f,act?inputs[i]|0:0));
  this.bodies();this.projs();
  if(act){
   if(this.time0&&this.clock>0)this.clock--;
   const alive=[0,1].map(t=>this.fs.some(f=>f.team===t&&f.hp>0));
   if(!alive[0]||!alive[1]||(this.time0&&this.clock<=0)){
    let w;if(alive[0]!==alive[1])w=alive[0]?0:1;else if(!alive[0])w=-1;else{const s=[0,1].map(t=>this.fs.reduce((a,f)=>a+(f.team===t?f.hp:0),0));w=s[0]===s[1]?-1:s[0]>s[1]?0:1}
    this.roundWin=w;if(w>=0)this.wins[w]++;else if(this.round>=4)this.wins[this.r()<.5?0:1]=this.roundsToWin;
    this.timeUp=alive[0]&&alive[1];this.perfect=w>=0&&!this.timeUp&&this.fs.every(f=>f.team!==w||f.hp>=1000);
    this.phase='ko';this.pt=0;this.ev(this.timeUp?'time':'ko',0,0,w,this.perfect?1:0);
   }
  }else if(this.phase==='ko'){
   if(this.pt===95)for(const f of this.fs)if(f.hp>0&&f.y>=0&&this.roundWin>=0){f.st=f.team===this.roundWin?'win':'lose';f.t=0;f.vx=0}
   if(this.pt>=205){if(this.wins[0]>=this.roundsToWin||this.wins[1]>=this.roundsToWin){this.over=true;this.winner=this.wins[0]>=this.roundsToWin?0:1;this.phase='end';this.pt=0}else this.newRound()}
  }
 }
 read(f,inp){
  if(inp&B.U&&!(f.prev&B.U))f.upAt=this.frame;const pr=inp&~f.prev&0x1F0;f.prev=inp;f.inp=inp;
  if(pr){f.buf|=pr;f.bufT=9}else if(f.hs<=0&&f.bufT>0&&--f.bufT===0)f.buf=0;
  const fw=f.dir>0?B.R:B.L,bk=f.dir>0?B.L:B.R;
  const v=inp&B.D?0:inp&B.U?6:3,d=v+(inp&fw?3:inp&bk?1:2),last=f.h[f.h.length-1];
  if(!last||last[0]!==d){f.h.push([d,this.frame]);if(f.h.length>12)f.h.shift()}
 }
 motion(f,seq,win=26){let j=seq.length-1;for(let i=f.h.length-1;i>=0&&j>=0;i--){if(this.frame-f.h[i][1]>win&&i<f.h.length-1&&this.frame-f.h[i+1][1]>win)break;if(f.h[i][0]===seq[j])j--}return j<0}
 start(f,mv){f.mvAt=this.frame;f.st='atk';f.mv=mv;f.t=0;f.hit=[];f.conn=0;f.buf=0;f.bufT=0;if(f.y>=0)f.vx=0;f.shots=0}
 wantSpecial(f){
  const b=f.buf,P=b&(B.LP|B.HP),K=b&(B.LK|B.HK),i=f.inp,fw=f.dir>0?B.R:B.L;
  if(f.mp>=100&&((b&B.SP&&(b&B.HP||f.inp&B.HP))||(P&&this.motion(f,[2,3,6,2,3,6],45))))return'sup';
  if(P&&this.motion(f,[6,2,3],22))return'sp1';
  if(P&&this.motion(f,[2,3,6]))return'sp0';
  if(K&&this.motion(f,[2,1,4]))return'sp2';
  if(b&B.SP&&f.bufT<6)return i&B.D?'sp1':i&fw?'sp2':'sp0'; // breve attesa per SP+HP
  return null;
 }
 canSp(f,m){if(m!=='sp0')return true;return!this.pj.some(p=>p.o===f.i)}
 doSpecial(f){const s=this.wantSpecial(f);if(!s||!this.canSp(f,s))return false;this.start(f,s);f.h=[];
  if(s==='sup'){f.mp=0;this.freeze=46;f.inv=30;this.ev('super',f.x,f.y-200,f.i)}else{f.mp=Math.min(100,f.mp+4);this.ev('special',f.x,f.y-200,f.i,+s[2])}return true}
 upd(f,inp){
  this.read(f,inp);
  if(f.hs>0){f.hs--;return}
  f.t++;if(f.inv>0)f.inv--;if(f.cmbT>0&&--f.cmbT===0)f.combo=0;
  const tg=this.target(f),spd=f.c.spd,fw=()=>f.dir>0?B.R:B.L,ground=f.y>=0;
  const free=['idle','walk','back','crouch'].includes(f.st);
  if(free){
   f.jug=0;f.rec=0;
   if(tg&&Math.abs(tg.x-f.x)>8)f.dir=tg.x>f.x?1:-1;
   const b=f.buf;
   if(f.c.dummy){this.phys(f);return}
   if(this.doSpecial(f))return;
   if(b&&!(b&B.SP)){
    if(b&B.LP&&(b&B.LK||inp&B.LK)||b&B.HP&&inp&fw()&&tg&&Math.abs(tg.x-f.x)<Math.max(108,44*(f.c.bulk*f.c.size+tg.c.bulk*tg.c.size)+14)&&tg.y>=0&&!['hit','block','cblock','launch','down','rise'].includes(tg.st)){this.start(f,'thr');return}
    const c=inp&B.D?'c':'s';this.start(f,c+(b&B.HK?'hk':b&B.HP?'hp':b&B.LK?'lk':'lp'));return}
   const h=f.h,L=h.length;
   if(L>=3&&h[L-1][1]===this.frame){const a=h[L-3],q=h[L-2],c=h[L-1];if(c[0]===a[0]&&(a[0]===6||a[0]===4)&&q[0]===5&&c[1]-a[1]<=16){f.st=a[0]===6?'dash':'bdash';f.t=0;f.h=[];this.ev('dash',f.x,0,a[0]===6?1:-1);return}}
   let n='idle';
   if(inp&B.U){f.st='pre';f.t=0;f.jd=inp&B.R?1:inp&B.L?-1:0;f.vx=0;return}
   if(inp&B.D){n='crouch';f.vx=0}
   else if(inp&(B.L|B.R)&&(inp&3)!==3){const r=inp&B.R?1:-1;n=r===f.dir?'walk':'back';f.vx=lerp(f.vx,r*(n==='walk'?6.5:5.1)*spd,.55)}
   else{f.vx*=.6;if(Math.abs(f.vx)<.3)f.vx=0}
   if(n!==f.st){f.st=n;f.t=0}
  }else switch(f.st){
   case'dash':{const L=15;f.vx=f.dir*lerp(14,3,clamp(f.t/L,0,1))*Math.sqrt(spd);if(f.t>3){if(this.doSpecial(f))return;if(f.buf&&!(f.buf&B.SP)){const b=f.buf,vx=f.vx;this.start(f,(f.inp&B.D?'c':'s')+(b&B.HK?'hk':b&B.HP?'hp':b&B.LK?'lk':'lp'));f.vx=vx*.6;return}}if(f.t>=L){f.st='idle';f.t=0}break}
   case'bdash':{const L=17;f.vx=-f.dir*lerp(12.5,1.5,clamp(f.t/L,0,1));if(f.t<8)f.inv=Math.max(f.inv,1);if(f.t>=L){f.st='idle';f.t=0;f.vx=0}break}
   case'pre':if(f.t>=3){f.st='air';f.t=0;f.vy=-23;f.vx=f.jd*8*Math.sqrt(spd);f.airAtk=0;f.airN=0;f.y=-1;this.ev('jump',f.x,0)}break;
   case'air':if(!f.airAtk&&f.buf&&!(f.buf&B.SP)){const b=f.buf;f.airAtk=1;const vx=f.vx;this.start(f,'j'+(b&B.HK?'hk':b&B.HP?'hp':b&B.LK?'lk':'lp'));f.vx=vx}break;
   case'atk':this.atk(f);break;
   case'hit':case'block':case'cblock':f.vx*=.86;if(--f.stun<=0){f.st='idle';f.t=0;f.combo=0}break;
   case'launch':break;
   case'down':f.vx*=.8;if(f.hp>0&&f.t>(f.c.dummy?4:24)){f.st='rise';f.t=0;f.inv=f.c.dummy?26:60}else if(f.hp<=0){f.st='ko'}break;
   case'rise':if(f.t>(f.c.dummy?16:50)){f.st='idle';f.t=0;f.combo=0}break;
  }
  this.phys(f);
 }
 phys(f){
  f.x+=f.vx;
  if(f.y<0||f.vy<0){f.vy+=f.st==='air'||f.st==='atk'&&f.mv[0]==='j'?1.08:.93;f.y+=f.vy;
   if(f.y>=0){f.y=0;f.vy=0;
    if(f.st==='launch'){if(f.bounce){f.bounce=0;f.vy=-5;f.y=-.5;f.vx*=.6;this.ev('thud',f.x,0)}else{f.st='down';f.t=0}}
    else if(f.st==='air'||(f.st==='atk'&&f.mv[0]==='j')){f.st='idle';f.t=0;f.vx=0;this.ev('land',f.x,0)}
   }}
  const m=70;if(f.x<m)f.x=m;if(f.x>STAGE_W-m)f.x=STAGE_W-m;
 }
 sp(f){return f.mv==='sup'?f.c.sup:f.c.sp[+f.mv[2]]}
 atk(f){
  const t=f.t,mv=f.mv;
  if(mv==='thr'){
   if(t===5){const lu=mestiereDi(f.c).d==='presa'?146:118,o=this.foes(f).find(o=>Math.abs(o.x-f.x)<lu&&o.y>=0&&o.inv<=0&&!['launch','down','rise','hit','block','cblock'].includes(o.st));
    if(o){f.conn=1;f.grab=o.i;o.st='hit';o.t=0;o.stun=40;o.vx=0;o.x=f.x+f.dir*62}}
   if(f.conn&&t===18){const o=this.fs[f.grab];f.dir=-f.dir;const F=mestiereDi(f.c);this.damage(f,o,125*(F.thr||1)*(F.d==='presa'?1.25:1)*f.c.pow/o.c.def,f.dir,{up:-12,kb:9,st:20,d:125},1)}
   if(t>(f.conn?42:30)){f.st='idle';f.t=0}return}
  if(MV[mv].s){const m=mossaDi(f.c,mv);
   if(mv[0]!=='j'&&f.y>=0)f.vx*=.8;
   if(t>m.s&&t<=m.s+m.a){/* la zona di colpo arriva dove arrivano davvero pugno e piede */const B=m.b2||(m.b2=[m.b[0]-(mv[0]==='j'?0:16),m.b[1]-8,m.b[2]+(mv[0]==='j'?16:42),m.b[3]+16]);this.tryHit(f,m,B,0)}
   if(mv==='chp'||mv==='shp'){if(t===m.s)f.x+=f.dir*10}
   if(mv==='chp'&&f.conn===1&&t>m.s+1&&(f.inp&B.U||(f.upAt|0)>f.mvAt)){f.st='air';f.t=0;f.vy=-24;f.vx=(f.inp&B.R?1:f.inp&B.L?-1:0)*5;f.y=-1;f.airAtk=0;f.airN=0;this.ev('jump',f.x,0);return}
   if(mv[0]==='j'&&f.conn===1&&t>m.s+1&&f.buf&&!(f.buf&B.SP)&&(f.airN|0)<2){f.airN=(f.airN|0)+1;const b=f.buf,vx=f.vx;this.start(f,'j'+(b&B.HK?'hk':b&B.HP?'hp':b&B.LK?'lk':'lp'));f.vx=vx;return}
   if(f.conn&&t>m.s&&mv[0]!=='j'){if(f.buf&&this.doSpecial(f))return;
    if(m.lt&&f.conn===1&&t>m.s+m.a&&f.buf&&!(f.buf&B.SP)){const b=f.buf,c=f.inp&B.D?'c':'s';this.start(f,c+(b&B.HK?'hk':b&B.HP?'hp':b&B.LK?'lk':'lp'));return}}
   if(mv[0]!=='j'&&t>m.s+m.a+m.r){f.st=f.inp&B.D?'crouch':'idle';f.t=0}
   return}
  const s=this.sp(f),pow=f.c.pow;
  if(mv==='sup'){
   if(s.k==='barrage'){if(t>=8&&t<=64&&t%8===0){const n=t/8;this.shoot(f,s.art,13,(n%3-1)*-46,42,1)}if(t>SUPFX.barrage.len){f.st='idle';f.t=0}}
   else{const L=SUPFX.frenzy;if(t>L.s&&t<70){f.vx=f.conn?f.dir*1.5:f.dir*15;if(t%7===0){f.hit=[]}this.tryHit(f,{d:34,st:26,kb:2,sp:1,sup:1},[0,-230,110,180],0);if(!f.conn&&t>34){f.t=72}}
    else if(t>=70&&t<78){f.vx=0;if(t===70)f.hit=[];if(f.conn)this.tryHit(f,{d:95,st:26,kb:12,up:-17,sp:1,sup:1},[0,-320,130,300],0)}else f.vx=0;
    if(t>L.len){f.st='idle';f.t=0}}
   return}
  const K=SPK[s.k];
  if(f.conn===1&&f.mp>=100&&f.buf&&this.wantSpecial(f)==='sup'&&this.doSpecial(f))return;
  switch(s.k){
   case'proj':if(t===K.fire)this.shoot(f,s.art,10.5,0,78,0);break;
   case'lob':if(t===K.fire)this.shoot(f,s.art,8.2,0,88,0,-13);break;
   case'rush':f.vx=t>K.s&&t<K.s+K.a&&!f.conn?f.dir*K.v*f.c.spd:f.vx*.7;if(t>K.s&&t<=K.s+K.a)this.tryHit(f,{...K,sp:1},K.b,0);break;
   case'upper':if(t===1)f.inv=10;if(t===K.s){f.vy=-19;f.y=-1;f.vx=f.dir*3.4}if(t>K.s&&t<=K.s+K.a)this.tryHit(f,{...K,sp:1},K.b,0);if(t>K.s+2&&f.y>=0){f.vx=0}break;
   case'spin':f.vx=t>K.s&&t<K.s+K.a?f.dir*K.v:0;if(t>K.s&&t<=K.s+K.a){if((t-K.s)%K.multi===0)f.hit=[];this.tryHit(f,{...K,sp:1,up:t>K.s+K.a-8?-9:0},K.b,0)}break;
   case'dive':if(t===K.s){f.vy=-18;f.y=-1;const tg=this.target(f);f.vx=f.dir*clamp(tg?Math.abs(tg.x-f.x)/38:7,3,12)}if(t>18&&f.y<0)f.vy+=.5;if(t>14&&f.y<0)this.tryHit(f,{...K,sp:1},K.b,0);if(t>K.s+2&&f.y>=0){if(f.vx){f.vx=0;f.t=K.len-14;this.ev('thud',f.x,0)}}break;
  }
  if(f.t>K.len&&f.y>=0){f.st='idle';f.t=0}
 }
 shoot(f,art,v,dy,d,sup,vy=0){this.pj.push({o:f.i,team:f.team,art,x:f.x+f.dir*80,y:f.y-165+dy,vx:f.dir*v,vy,g:vy?.62:0,d:d*f.c.pow,t:0,sup});this.ev('shoot',f.x+f.dir*70,f.y-165+dy)}
 hurt(o){const w=40*(o.c.bulk*.5+.5)*o.c.size,c=o.st==='crouch'||o.st==='cblock'||o.st==='atk'&&o.mv[0]==='c'&&o.mv!=='chp';const h=(c?205:o.y<0?215:285)*o.c.size;return[o.x-w,o.y-h,w*2,h]}
 tryHit(f,p,b){
  const z=f.c.size,x=f.dir>0?f.x+b[0]*z:f.x-(b[0]+b[2])*z,y=f.y+b[1]*z,w=b[2]*z,h=b[3]*z;
  for(const o of this.foes(f)){if(f.hit.includes(o.i)||o.inv>0||o.st==='down'||o.st==='ko')continue;const q=this.hurt(o);
   if(x<q[0]+q[2]&&x+w>q[0]&&y<q[1]+q[3]&&y+h>q[1]){f.hit.push(o.i);
    const hx=clamp((Math.max(x,q[0])+Math.min(x+w,q[0]+q[2]))/2,0,STAGE_W),hy=(Math.max(y,q[1])+Math.min(y+h,q[1]+q[3]))/2;
    const r=this.strike(f,o,p,hx,hy,f.x<=o.x?1:-1);f.conn=r?1:2;f.hs=p.d>70?9:6;
    if(o.x<=80||o.x>=STAGE_W-80)if(f.y>=0)f.x-=f.dir*p.kb*2.2}}
 }
 strike(f,o,p,hx,hy,dir){
  const away=dir>0?B.R:B.L,can=o.y>=0&&['idle','walk','back','crouch','block','cblock','pre'].includes(o.st)&&!o.c.dummy;
  const cr=!!(o.inp&B.D),holds=!!(o.inp&away)||o.autoBlock;
  if(can&&holds&&(p.g==='l'?cr:p.g==='o'?!cr:true)){
   o.st=cr?'cblock':'block';o.t=0;o.stun=Math.round(p.st*.75);o.vx=dir*p.kb*.9;o.hs=5;o.mp=Math.min(100,o.mp+3);f.mp=Math.min(100,f.mp+2);
   if(p.sp){o.hp=Math.max(1,o.hp-p.d*.14)}this.ev('block',hx,hy,dir);return false}
  this.damage(f,o,p.d*(p.pj?1:f.c.pow)/o.c.def,dir,p,0,hx,hy);return true;
 }
 damage(f,o,d,dir,p,thr,hx=o.x,hy=o.y-160){
  const inCombo=['hit','launch'].includes(o.st)&&!thr;o.combo=inCombo?o.combo+1:1;o.cmbT=70;
  d*=Math.max(.35,1-.1*(o.combo-1));o.hp=Math.max(0,o.hp-d);o.rec=(inCombo?o.rec||0:0)+d;
  if(!p.sup)f.mp=Math.min(100,f.mp+d*.09+2);o.mp=Math.min(100,o.mp+d*.07);f.dmg+=d;
  o.hs=p.d>70?10:7;o.t=0;o.dir=-dir;
  const air=o.y<0||o.st==='launch';
  if(o.c.dummy){o.st='hit';o.stun=p.st;o.vx=0;if(o.hp<=0){o.st='ko'}}
  else if(p.up||air||o.hp<=0){o.st='launch';o.vy=p.up||-8;if(o.hp<=0)o.vy=Math.min(o.vy,-11);o.vx=dir*p.kb*.7;o.y=Math.min(o.y,-1);o.bounce=1;if(++o.jug>4)o.inv=60}
  else{o.st='hit';o.stun=p.st;o.vx=dir*p.kb;o.low=p.g==='l'?1:0}
  this.ev('hit',hx,hy,Math.round(d),(o.combo<<6)|(f.i<<3)|(p.sp||thr?2:p.d>70?1:0)|(f.team<<2));
 }
 bodies(){const a=this.fs;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j];if(p.team===q.team||p.hp<=0||q.hp<=0)continue;
   if(['down','launch'].includes(p.st)||['down','launch'].includes(q.st)||Math.abs(p.y-q.y)>150)continue;
   const w=44*(p.c.bulk*p.c.size+q.c.bulk*q.c.size),dx=q.x-p.x;if(Math.abs(dx)<w){const s=(w-Math.abs(dx))/2*(dx>=0?1:-1),pf=p.c.dummy?0:q.c.dummy?2:1;p.x=clamp(p.x-s*pf,70,STAGE_W-70);q.x=clamp(q.x+s*(2-pf),70,STAGE_W-70)}}
  const xs=a.filter(f=>f.hp>0).map(f=>f.x);const lo=Math.min(...xs),hi=Math.max(...xs);if(hi-lo>1140){for(const f of a)if(f.hp>0)f.x=clamp(f.x,(lo+hi)/2-570,(lo+hi)/2+570)}}
 projs(){
  for(const p of this.pj){p.t++;p.x+=p.vx;p.vy+=p.g;p.y+=p.vy;if(p.x<-60||p.x>STAGE_W+60||p.t>160)p.dead=1;if(p.y>-18&&p.g){p.dead=1;this.ev('boom',p.x,-20,0)}
   if(p.dead)continue;
   for(const q of this.pj)if(q!==p&&!q.dead&&q.team!==p.team&&Math.hypot(q.x-p.x,q.y-p.y)<52){if(!p.sup)p.dead=1;if(!q.sup)q.dead=1;this.ev('boom',(p.x+q.x)/2,(p.y+q.y)/2)}
   if(p.dead)continue;
   const f=this.fs[p.o];for(const o of this.fs){if(o.team===p.team||o.hp<=0||o.inv>0||o.st==='down')continue;const h=this.hurt(o);
    if(p.x+26>h[0]&&p.x-26<h[0]+h[2]&&p.y+24>h[1]&&p.y-24<h[1]+h[3]){p.dead=1;this.strike(f,o,{d:p.d/(o.c.def),st:22,kb:9,sp:1,sup:p.sup,pj:1,up:p.sup&&this.pj.filter(z=>z.o===p.o&&!z.dead).length===0&&f.t>60?-11:0},p.x,p.y,p.vx>0?1:-1);break}}}
  this.pj=this.pj.filter(p=>!p.dead);
 }
 // Istantanea compatta per la rete
 snap(){const r=Math.round;return[this.phase,this.pt,r(this.clock),this.wins,this.round,this.freeze,this.roundWin,
  this.fs.map(f=>[r(f.x),r(f.y),f.dir,Math.ceil(f.hp),r(f.mp),ST.indexOf(f.st),f.t,MVK.indexOf(f.mv),f.hs,f.combo,f.inv>0?1:0,f.low|0,r(f.rec||0)]),
  this.pj.map(p=>[p.art,r(p.x),r(p.y),p.vx>0?1:-1,p.t,p.sup]),this.evs.slice(-9),this.over?1:0,this.winner]}
}
// Vista ricostruita dall'istantanea (giocatori ospiti e TV)
class RemoteMatch{
 constructor(cfg){this.chars=cfg.chars;this.teamOf=cfg.teamOf;this.roundsToWin=cfg.rounds;this.time0=cfg.time;this.evs=[];this.pj=[];this.wins=[0,0];this.phase='intro';this.pt=0;this.clock=cfg.time*60;this.round=1;this.freeze=0;this.a=null;this.b=null;
  this.fs=new Match({...cfg,seed:1}).fs}
 push(s){this.a=this.b;this.b=s;this.at=performance.now();if(this.a)this.gap=clamp(lerp(this.gap||40,this.at-(this.last||this.at-33),.2),16,120);this.last=this.at}
 view(){const s=this.b;if(!s)return;const a=this.a||s,k=clamp((performance.now()-this.at)/(this.gap||33),0,1);
  [this.phase,this.pt,this.clock,this.wins,this.round,this.freeze,this.roundWin]=s;this.evs=s[9];this.over=!!s[10];this.winner=s[11];
  s[7].forEach((v,i)=>{const f=this.fs[i],o=a[7][i]||v;if(!f)return;const j=Math.abs(v[0]-o[0])>200;f.x=j?v[0]:lerp(o[0],v[0],k);f.y=lerp(o[1],v[1],k);f.dir=v[2];f.hp=v[3];f.mp=v[4];f.st=ST[v[5]]||'idle';f.t=v[6]+(v[8]||s[5]?0:k*2);f.mv=MVK[v[7]]||'slp';f.hs=v[8];f.combo=v[9];f.inv=v[10];f.low=v[11];f.rec=v[12]});
  this.pj=s[8].map(p=>({art:p[0],x:p[1]+p[3]*k*20,y:p[2],vx:p[3],t:p[4],sup:p[5]}))}
}
// ---------- Avversario artificiale ----------
function aiInput(m,f,lvl){ // lvl 0..1
 const a=f.ai||(f.ai={n:0,b:0,press:0}),tg=m.target(f);if(!tg||m.phase!=='fight')return 0;
 const fw=f.dir>0?B.R:B.L,bk=f.dir>0?B.L:B.R,d=Math.abs(tg.x-f.x),r=m.r;
 if(a.seq?.length)return a.seq.shift();
 const near=m.pj.find(p=>p.team!==f.team&&Math.sign(p.vx)===Math.sign(f.x-p.x)&&Math.abs(p.x-f.x)<230);
 if(a.n<=0){
  a.press=0;a.n=Math.round(lerp(34,9,lvl)+r()*10);const z=r();
  if(near&&r()<.35+lvl*.6){if(r()<.5){a.b=B.U|fw;a.n=8}else{a.b=bk;a.n=22}}
  else if(tg.st==='atk'&&d<230&&r()<.12+lvl*.72){a.b=bk|(['clk','chk'].includes(tg.mv)||tg.mv[0]==='s'&&r()<.5?B.D:0);a.n=16}
  else if(tg.y<-70&&d<180&&r()<.15+lvl*.6){a.b=B.D;a.press=r()<.5?B.HP:B.SP}
  else if(f.mp>=100&&d<330&&r()<.2+lvl*.4){a.b=0;a.press=B.SP|B.HP}
  else if(d>360&&r()<.12+lvl*.25){a.seq=[fw,fw,0,0,fw,fw,fw,fw];a.n=0;return 0}
  else if(tg.st==='atk'&&d<160&&r()<lvl*.25){a.seq=[bk,bk,0,0,bk,bk,bk];a.n=0;return 0}
  else if(d>420){if(z<.3+lvl*.1){a.b=0;a.press=B.SP}else if(z<.8)a.b=fw;else a.b=B.U|fw}
  else if(d>190){if(z<.45)a.b=fw;else if(z<.58){a.b=fw;a.press=B.SP}else if(z<.7){a.b=0;a.press=B.SP}else if(z<.82)a.b=B.U|fw;else if(z<.9)a.b=bk;else a.b=0}
  else{if(z<.2)a.b=B.D,a.press=B.LK;else if(z<.34)a.b=0,a.press=B.LP;else if(z<.48)a.b=0,a.press=B.HP;else if(z<.6)a.b=0,a.press=B.HK;else if(z<.7)a.b=B.D,a.press=B.HK;else if(z<.78)a.b=fw,a.press=d<106?B.HP:B.SP;else if(z<.88)a.b=bk;else a.b=0;if(r()>.35+lvl*.65)a.press=0}
  a.fresh=1}
 a.n--;
 if(f.conn===1&&f.st==='atk'&&r()<lvl*.3)return fw|B.SP;
 if(f.y<0&&f.st==='air'&&f.vy>2&&d<190&&r()<.1+lvl*.2)return a.b|B.HK;
 const o=a.b|(a.fresh>0&&a.fresh<4?a.press:0);if(a.fresh)a.fresh++;return o;
}

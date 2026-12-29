// ---------- Disegno dei lottatori: scheletro + vettori ----------
// posa: [anca x,y, inclinazione, testa dx,dy,rot, mano avanti x,y, mano dietro x,y, piede avanti x,y, piede dietro x,y, rotazione corpo]
const P={
 idle:[-4,-104,.1,4,0,0, 72,-172,46,-150, 36,0,-36,0,0],
 crouch:[-8,-60,.3,8,4,0, 56,-118,30,-104, 46,0,-40,0,0],
 pre:[-4,-74,.25,6,4,0, 30,-90,-30,-90, 34,0,-34,0,0],
 jump:[0,-122,.05,4,-2,0, 70,-206,-38,-196, 30,-56,-20,-34,0],
 block:[-14,-100,-.14,-6,4,-.05, 58,-222,48,-178, 30,0,-42,0,0],
 cblock:[-14,-60,.05,-2,8,0, 62,-176,50,-130, 40,0,-42,0,0],
 hit:[-16,-102,-.42,-16,-2,-.3, 34,-140,-34,-130, 40,0,-34,0,0],
 low:[-10,-92,.75,16,14,.35, 10,-100,-20,-96, 34,0,-40,0,0],
 fly:[0,-100,-.5,-14,0,-.3, 40,-210,-50,-200, 56,-60,30,-30,0],
 down:[0,-100,0,-4,4,.1, 40,-190,-44,-170, 22,-8,-14,0,0],
 win:[0,-106,-.05,0,-4,0, 72,-270,-66,-266, 32,0,-32,0,0],
 lose:[-6,-84,.6,18,18,.4, 22,-70,-12,-66, 30,0,-34,0,0],
 wJab:[-8,-102,-.04,0,0,0, 20,-176,26,-160, 36,0,-38,0,0], jab:[6,-102,.2,10,0,0, 122,-190,20,-166, 44,0,-40,0,0],
 wHook:[-14,-100,-.22,-4,0,-.05, 44,-190,-52,-176, 34,0,-44,0,0], hook:[20,-98,.42,14,4,.08, 10,-168,138,-192, 60,0,-48,0,0],
 wLk:[-6,-102,-.1,0,0,0, 40,-176,20,-160, 14,-40,-32,0,0], lk:[0,-104,-.25,-2,0,0, 30,-178,-20,-166, 126,-92,-32,0,0],
 wHk:[-4,-100,.1,0,0,0, 40,-160,-20,-160, 6,-60,-28,0,0], hk:[4,-108,-.62,-10,4,-.12, 4,-170,-62,-136, 134,-206,-26,0,0],
 cjab:[0,-58,.4,10,4,0, 120,-122,26,-104, 48,0,-40,0,0],
 wUp:[-6,-56,.5,10,6,0, 20,-40,30,-110, 44,0,-40,0,0], up:[16,-116,-.1,-6,2,-.2, 66,-318,-6,-150, 40,0,-40,0,0],
 clk:[-8,-58,.1,2,4,0, 46,-118,20,-100, 124,-10,-38,0,0], swp:[-14,-48,-.2,-6,6,0, 20,-100,-50,-60, 146,-6,-44,0,0],
 jp:[6,-118,.55,10,4,.1, 96,-128,10,-160, 18,-50,-34,-40,0], jhp:[6,-120,.7,12,6,.15, 14,-190,110,-118, 10,-46,-44,-46,0],
 jlk:[0,-122,.1,4,0,0, 40,-190,-20,-180, 78,-62,-26,-66,0], jhk:[0,-124,-.15,0,0,0, 40,-196,-46,-176, 116,-76,-20,-60,0],
 wCast:[-16,-96,-.2,-4,0,0, -24,-168,-46,-150, 40,0,-46,0,0], cast:[14,-92,.35,12,2,0, 116,-176,104,-152, 58,0,-52,0,0],
 wLob:[-12,-98,-.35,-6,0,-.1, -40,-250,30,-170, 40,0,-42,0,0], lob:[12,-96,.45,12,4,.1, 112,-150,-30,-140, 52,0,-48,0,0],
 rush:[20,-84,1,26,6,-.25, 112,-168,94,-140, 30,-8,-74,-14,0], spin:[0,-112,-.12,0,0,0, 60,-214,-60,-214, 118,-128,-10,0,0],
 dive:[0,-112,.5,12,4,.1, 70,-190,-60,-180, 46,-30,-40,-70,0], thr:[8,-98,.25,10,0,0, 92,-196,86,-160, 44,0,-44,0,0],
 sup:[0,-100,-.1,0,-2,0, 78,-262,-58,-150, 44,0,-46,0,0]
};
const MVP={slp:['wJab','jab'],shp:['wHook','hook'],slk:['wLk','lk'],shk:['wHk','hk'],clp:['crouch','cjab'],chp:['wUp','up'],clk:['crouch','clk'],chk:['crouch','swp'],jlp:['jump','jp'],jhp:['jump','jhp'],jlk:['jump','jlk'],jhk:['jump','jhk']};
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
// Portamento di ogni lottatore: [inclinazione, mano avanti x,y, mano dietro x,y, molleggio, ritmo]
const STANCE={tonino:[.08,6,14,-4,22,5,.15],cavillo:[-.12,-10,30,-30,44,1.8,.06],lola:[-.06,6,-30,-36,50,4,.12],teresa:[.16,-6,40,-20,46,1.6,.055],ercole:[.1,8,4,8,10,3,.09],max:[-.1,0,-10,-30,30,3,.1],pixel:[.08,2,10,-4,18,6,.16],bislacco:[-.08,-14,-20,-36,40,2.4,.07],ringo:[.02,4,20,-14,30,4.5,.12],galassia:[-.06,-8,30,-30,40,2,.06],gelida:[-.18,-10,20,-34,56,1.6,.05],bruno:[.04,4,6,6,10,2.5,.085],poltroni:[-.16,-14,44,-34,52,1.8,.06],fulvia:[-.1,6,-34,-40,60,2.5,.07],kevin:[.06,0,10,0,16,7,.17],furio:[.06,-2,24,-8,26,3,.07],nives:[0,6,-6,-6,-10,4,.11],rombo:[-.08,-6,30,-30,40,5.5,.13],ada:[-.12,-6,8,-30,50,1.8,.07],direttore:[-.14,-24,50,-40,56,2,.055]};
const stanceOf=c=>STANCE[c.id]||{spettacolo:STANCE.nives,forza:STANCE.furio,cuore:STANCE.kevin,musica:STANCE.rombo,ufficio:STANCE.ada}[c.style]||STANCE.bruno;
function idlePose(f,time){const[le,ax,ay,bx,by,bo,te]=stanceOf(f.c),p=P.idle.slice(),a=time*te+(f.i||0)*2,s=Math.sin(a),s2=Math.sin(a-.9),sl=Math.sin(a*.5);
 p[0]+=sl*4;p[1]+=s*bo;p[2]+=le+s2*.02;p[3]+=sl*2;p[4]+=s2*bo*.35;p[5]=sl*.03;p[6]+=ax+Math.cos(a)*3;p[7]+=ay+s2*(bo*.7+2);p[8]+=bx-Math.cos(a)*3;p[9]+=by+Math.sin(a-1.4)*(bo*.7+2);return p}
// Un piede: in appoggio arretra quanto avanza il corpo (quindi resta fermo a terra), poi torna avanti ad arco
function footAt(ph,half,lift){ph-=Math.floor(ph);const st=.58;if(ph<st)return[half-2*half*ph/st,0,0];const u=(ph-st)/(1-st),e=ease(u);return[-half+2*half*e,-Math.sin(u*Math.PI)*lift*(1-.25*u),u<.5?.55*(1-u):-.28*(u-.5)*2]}
const STRIDE=62;
function walkPose(f,time,ph,fwd){const c=f.c,p=idlePose(f,time*.5),a=ph*TAU,h=fwd?STRIDE*.58:STRIDE*.5,A=footAt(ph,h,fwd?30:18),C=footAt(ph+.5,h,fwd?30:18);
 p[10]=A[0]+5;p[11]=A[1];p[12]=C[0]-5;p[13]=C[1];p.fa=[A[2],C[2]];p[0]=-2+Math.sin(a*2)*2;p[1]=-104+Math.cos(a*2+.7)*4.5;p[2]+=fwd?.13:-.05;p[4]+=Math.cos(a*2)*2;p[5]=Math.sin(a)*.035;
 const s=Math.cos(a)*(fwd?17:9);p[6]-=s;p[7]+=Math.abs(s)*.3;p[8]+=s;p[9]+=Math.abs(s)*.3;return p}
function poseOf(f,time,ph=0){
 const t=f.t,c=f.c;
 switch(f.st){
  case'idle':return idlePose(f,time);
  case'walk':return walkPose(f,time,ph,true);case'back':return walkPose(f,time,ph,false);
  case'crouch':{const p=P.crouch.slice(),s=Math.sin(time*.09);p[1]+=s*1.5;p[7]+=s*3;p[9]-=s*3;return p}case'pre':return P.pre;case'air':{const k=clamp(t/46,0,1),up=[2,-126,.16,4,-4,0,66,-246,-30,-170,24,-18,-30,-6,0],tk=[0,-112,.3,8,2,.06,74,-172,-34,-168,40,-66,-6,-52,0],dn=[0,-120,-.04,2,-2,0,76,-222,-56,-216,30,-22,-18,-10,0];return k<.45?mix(up,tk,ease(k/.45)):mix(tk,dn,ease((k-.45)/.55))}
  case'block':return P.block;case'cblock':return P.cblock;case'hit':return f.low?P.low:P.hit;
  case'launch':{const p=P.fly.slice();p[14]=-clamp(t*.09,0,1.45);return p}
  case'down':case'ko':{const p=P.down.slice();p[14]=-1.5;return p}
  case'dash':{const p=mix(idlePose(f,time),P.rush,.6);p[11]=-8;return p}
  case'bdash':{const k=Math.sin(clamp(t/17,0,1)*Math.PI);return mix(idlePose(f,time),[-22,-100-k*10,-.32,-12,0,-.1,34,-206,-38,-184,22,-8-k*22,-50,-4-k*20,0],.85)}
  case'rise':return t<7?mix([-10,-40,.9,10,10,.2,40,-14,-30,-10,30,0,-46,0,0],P.crouch,ease(t/7)):mix(P.crouch,idlePose(f,time),ease(clamp((t-7)/10,0,1)));
  case'win':return winOf(c)(time)[0];
  case'lose':return P.lose;
  case'atk':{
   const q0=MVP[f.mv],h=f.mv[0]==='s'&&hitOf(c,f.mv);if(q0){const m=MV[f.mv],base=f.mv[0]==='c'?P.crouch:f.mv[0]==='j'?P.jump:P.idle,w=h?h[0]:P[q0[0]],a=h?h[1]:P[q0[1]];
    const st=Math.max(2,m.s-2);if(t<=st)return mix(base,w,ease(clamp(t/st*1.25,0,1))*(m.lt?1.05:1.16));const hold=m.s+m.a+(m.lt?1:3);if(t<=hold){const o=a.slice(),k=clamp((t-m.s)/(hold-m.s+1),0,1);const e=(1-k)*(m.lt?.5:1);o[0]+=5*k+7*e;o[2]+=.05*k+.07*e*Math.sign(a[2]||1);return o}return mix(a,f.mv[0]==='s'?idlePose(f,time):base,ease(clamp((t-hold)/(m.r-2),0,1)))}
   if(f.mv==='thr')return t<18?P.thr:mix(P.thr,P.lob,clamp((t-18)/5,0,1));
   const s=f.mv==='sup'?c.sup:c.sp[+f.mv[2]];
   if(f.mv==='sup'){if(t<3)return P.sup;if(s.k==='barrage'){return (t%8)<4?P.cast:P.wCast}if(t>=70)return t<84?P.up:P.idle;if(t<8)return P.rush;return f.conn||t%3?[P.jab,P.hook,P.hk,P.lk][Math.floor(t/5)%4]:P.rush}
   switch(s.k){case'proj':return t<12?mix(P.idle,P.wCast,clamp(t/8,0,1)):t<30?P.cast:mix(P.cast,P.idle,clamp((t-30)/12,0,1));
    case'lob':return t<11?mix(P.idle,P.wLob,clamp(t/8,0,1)):t<26?P.lob:mix(P.lob,P.idle,clamp((t-26)/14,0,1));
    case'rush':return t<8?P.wCast:t<30?P.rush:mix(P.rush,P.idle,clamp((t-30)/16,0,1));
    case'upper':return t<4?P.wUp:t<24?[...P.up.slice(0,10),34,-40,-20,-6,0]:P.jump;
    case'spin':return t<6?P.wHk:t<38?P.spin:mix(P.spin,P.idle,clamp((t-38)/12,0,1));
    case'dive':{if(t<6)return P.pre;const p=P.dive.slice();p[14]=t<44&&f.y<0?(t-6)*.19:0;return f.y>=0?P.crouch:p}}}
 }
 return P.idle;
}
// --- primitive ---
function cap(g,a,b,r1,r2){const d=Math.atan2(b[1]-a[1],b[0]-a[0]);g.beginPath();g.arc(a[0],a[1],r1,d+Math.PI/2,d-Math.PI/2);g.arc(b[0],b[1],r2,d-Math.PI/2,d+Math.PI/2);g.closePath();g.fill()}
function ik(a,b,l1,l2,bend){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01;const s=d>(l1+l2)*.985?d/((l1+l2)*.985):1;l1*=s;l2*=s;
 const A=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1))*bend,g=Math.atan2(dy,dx);return[a[0]+Math.cos(g+A)*l1,a[1]+Math.sin(g+A)*l1]}
let OL=1.2; // contorno sottile: il volume lo dà la luce (rilievo.js)
function ell(g,x,y,rx,ry,col,rot=0,ol=0){if(ol){g.fillStyle=INK;g.beginPath();g.ellipse(x,y,rx+ol,ry+ol,rot,0,TAU);g.fill()}g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fill()}
function path(g,pts,close=true){g.beginPath();pts.forEach((p,i)=>{if(!i)g.moveTo(p[0],p[1]);else if(p.length===2)g.lineTo(p[0],p[1]);else if(p.length===4)g.quadraticCurveTo(...p);else g.bezierCurveTo(...p)});if(close)g.closePath()}
function ink(g,col,w=OL){if(col){g.fillStyle=col;g.fill()}g.strokeStyle=INK;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke()}
// --- testa ---
function faceShape(g,c){
 if(PH(c)){let j=PH(c).jaw;if(!c.photo&&(c.jaw||1)!==1){const k=c.jaw;j=j.map(p=>p[1]>14?[p[0]*lerp(1,k,Math.min(1,(p[1]-14)/30)),p[1]]:p)}g.beginPath();g.moveTo(j[0][0],j[0][1]);for(let i=1;i<j.length-1;i++){const mx=(j[i][0]+j[i+1][0])/2,my=(j[i][1]+j[i+1][1])/2;g.quadraticCurveTo(j[i][0],j[i][1],mx,my)}const e=j[j.length-1],s=j[0];g.lineTo(e[0],e[1]);g.bezierCurveTo(e[0]+6,-84,s[0]-6,-84,s[0],s[1]);g.closePath();return}
 const w=47,j=(c.jaw||1);path(g,[[-w,-14],[-w,-70,w+6,-72,w+4,-12],[w+6,16,36*j+6,40],[26*j+6,64,8,64],[-20*j,64,-34*j,38],[-w-1,16,-w,-14]]);
}
function hairBack(g,c){if(HP(c)&&!hatOn(c)){hairPhotoBack(g,c);return}const h=c.hair?.s==='foto'?{...c.hair,s:'short'}:c.hair||{},k=h.c,w=PH(c)?PH(c).w:50;
 if(PH(c)&&h.s!=='bald'&&h.s!=='comb'){path(g,[[-w-5,0],[-w-12,-98,w+12,-98,w+5,0]]);ink(g,k)}
 if(h.s==='long'){path(g,[[-w-8,-20],[-w-10,-86,w+10,-86,w+8,-20],[w+16,50,w+4,76],[-w-6,82],[-w-20,40,-w-8,-20]]);ink(g,shade(k,-.15))}
 if(h.s==='bob'){path(g,[[-w-9,-16],[-w-12,-84,w+12,-84,w+8,-16],[w+14,30,w,44],[-w-2,48],[-w-18,24,-w-9,-16]]);ink(g,shade(k,-.15))}
 if(h.s==='curly'){for(let i=0;i<13;i++){const a=Math.PI*.82+i/12*Math.PI*1.36;ell(g,Math.cos(a)*(w+12),-18+Math.sin(a)*56,25,25,k,0,OL)}for(let i=0;i<13;i++){const a=Math.PI*.82+i/12*Math.PI*1.36;ell(g,Math.cos(a)*(w+8),-18+Math.sin(a)*52,23,23,k)}}
 if(h.s==='bun'){ell(g,-8,-88,34,30,k,0,OL);g.strokeStyle=shade(k,.3);g.lineWidth=4;g.beginPath();g.arc(-8,-86,20,3.6,5.4);g.stroke();path(g,[[-w-6,-20],[-w-14,-76,0,-76],[-20,20],[-w-10,16]]);ink(g,k)}
 if(h.s==='ponytail'){g.save();g.translate(-w,-40);g.rotate(SWAY*1.1);g.translate(w,40);path(g,[[-w+6,-50],[-w-50,-60,-w-48,6],[-w-46,34,-w-64,46],[-w-20,44,-w-14,0],[-w-10,-20,-w+4,-24]]);ink(g,k);g.restore()}
 if(h.s==='braids'){for(const[x,y,l]of[[-w-2,-20,62],[-w+10,-10,66],[-w-12,-26,50]]){for(let i=0;i<l/11;i++)ell(g,x-i*1.5-SWAY*i*i*2.2,y+i*11,8,7.5,k,0,3)}}
}
const hatOn=c=>c.hat&&c.hat.s&&!['none','headband','crown','party','aureola','renna','alloro'].includes(c.hat.s);
function hairFront(g,c){if(HP(c)&&!hatOn(c)){hairPhoto(g,c);return}const h=c.hair?.s==='foto'?{...c.hair,s:'short'}:c.hair||{},k=h.c,w=PH(c)?PH(c).w:50,hl=shade(k,.22),hat=c.hat&&c.hat.s&&!['none','headband','crown','party','aureola','renna','alloro'].includes(c.hat.s);const y0=PH(c)?PH(c).top:-34; // attaccatura
 if(hat&&h.s!=='bald'){path(g,[[-w-3,-32],[-w-5,0],[-w+9,2],[-w+10,-32]]);ink(g,k,3.5);return}
 const ph=PH(c)&&['short','long','bob','bun','ponytail','braids'].includes(h.s);
 const cap1=(b)=>{if(ph){const low=h.s==='long'||h.s==='bob'?14:-4;b=[[-w-6,low],[-w-14,-100,w+14,-100,w+6,low],[w-7,low-4],[w-5,y0+4,w*.45,y0-3,0,y0-2],[-w*.45,y0-3,-w+5,y0+4,-w+7,low-4]]}path(g,b);ink(g,k)};
 switch(h.s){
  case'short':cap1([[-w-4,2],[-w-14,-82,8,-84],[w+16,-84,w+6,-14],[w-2,-30,w-8,y0],[10,y0-12,-w+18,y0+2],[-w+10,-14,-w+10,2]]);break;
  case'long':cap1([[-w-6,10],[-w-16,-86,4,-86],[w+18,-84,w+8,6],[w-2,-20,w-10,y0],[12,y0-16,-4,y0-10],[-w+12,y0+6,-w+9,12]]);break;
  case'bob':cap1([[-w-6,16],[-w-16,-84,4,-84],[w+18,-84,w+8,10],[w-1,-14,w-6,y0+6],[0,y0-2,-w+14,y0+12],[-w+10,0,-w+8,18]]);break;
  case'curly':for(let p=0;p<2;p++)for(let i=0;i<7;i++)ell(g,-w+6+i*(2*w-8)/6,y0-12-Math.sin(i/6*Math.PI)*18,16,16,k,0,p?0:OL);break;
  case'bun':cap1([[-w-4,6],[-w-12,-82,6,-82],[w+14,-80,w+6,-16],[w-12,-48,0,y0-16],[-w+14,-30,-w+8,8]]);break;
  case'ponytail':cap1([[-w-3,-4],[-w-12,-80,6,-80],[w+14,-80,w+5,-18],[w-8,-46,6,y0-10],[-w+16,-40,-w+10,-4]]);break;
  case'braids':cap1([[-w-3,-6],[-w-10,-78,6,-78],[w+12,-78,w+4,-22],[w-10,-42,0,y0-8],[-w+12,-38,-w+8,-4]]);break;
  case'comb':path(g,[[-w-3,12],[-w-12,-30,-w+4,-40],[-w+14,-20,-w+10,14]]);ink(g,k);g.strokeStyle=INK;g.lineWidth=8;for(let p=0;p<2;p++){if(p){g.strokeStyle=k;g.lineWidth=4}for(const o of[0,8,16]){g.beginPath();g.moveTo(-w+2,-42+o*.4);g.bezierCurveTo(-20,-78+o,20,-74+o,w-2,-50+o);g.stroke()}}return;
  case'quiff':cap1([[-w-3,0],[-w-10,-50,-w+4,-62],[-20,-112,30,-108],[70,-104,56,-74],[46,-58,w+2,-34],[20,-48,-w+18,y0],[-w+11,-20,-w+9,2]]);g.strokeStyle=hl;g.lineWidth=5;g.beginPath();g.moveTo(-18,-70);g.quadraticCurveTo(4,-96,34,-94);g.stroke();return;
  case'spiky':cap1([[-w-4,2],[-w-22,-44],[-w-2,-46],[-w-6,-88],[-16,-70],[4,-108],[18,-72],[46,-96],[44,-60],[w+20,-60],[w+4,-20],[w-10,y0],[4,y0-8],[-w+18,y0+2],[-w+9,2]]);break;
  case'bald':g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=6;g.lineCap='round';g.beginPath();g.arc(8,-28,34,4.9,5.6);g.stroke();return;
 }
 if(h.s&&h.s!=='curly'&&h.s!=='bald'){g.strokeStyle=hl;g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(4,-22,50,4.1,4.75);g.stroke()}
}
const _img={};
function photoImg(c){const s=c.photo.img;let i=_img[c.id];if(!i||i.srcKey!==s.length){i=_img[c.id]=new Image();i.srcKey=s.length;i.src=s}return i}
function drawHead(g,c,ex='n',time=0){ // origine al centro del volto, guarda a destra
 const ph=PH(c),w=ph?ph.w:50;
 if(c.out.t==='tv'){path(g,[[-70,-70],[70,-70],[74,60],[-74,60]]);ink(g,c.out.c1,6);path(g,[[-54,-54],[40,-54],[42,44],[-56,44]]);ink(g,ex==='k'?'#222':'#bff3ff',5);if(ex!=='k'){ell(g,-26,-10,7,12,INK);ell(g,14,-10,7,12,INK);g.lineWidth=5;g.beginPath();ex==='h'?g.arc(-6,30,10,Math.PI,TAU):g.arc(-6,14,14,0,Math.PI);g.stroke()}ell(g,57,-30,8,8,'#ffd400',0,3);ell(g,57,-4,8,8,'#e0182d',0,3);g.lineWidth=6;g.beginPath();g.moveTo(-6,-70);g.lineTo(-44,-120);g.moveTo(-6,-70);g.lineTo(38,-124);g.stroke();return}
 if(c.out.t==='coat'&&!c.out.nohood){path(g,[[-w-20,40],[-w-30,-92,6,-96],[w+30,-92,w+14,36],[10,90,-w-20,40]]);ink(g,shade(c.out.c1,-.25))}
 hairBack(g,c);
 const er=ph?ph.jaw[0][0]-2:-46,eR=ph?ph.jaw[16][0]+2:0,noEar=ph&&['long','bob'].includes(c.hair.s);if(!noEar)ell(g,er,6,12,16,c.skin,0,OL);g.strokeStyle=shade(c.skin,-.35);g.lineWidth=3;g.beginPath();g.arc(er,6,6,.5,4);if(!noEar)g.stroke();
 if(ph&&!noEar){ell(g,eR,6,11,16,c.skin,0,OL)}
 if(c.acc?.includes('earring')){ell(g,er-2,27,6,7,'#f0b92c',0,3)}
 faceShape(g,c);g.save();g.fillStyle=c.skin;g.fill();g.clip();
 if(c.photo){const im=exprImg(c,ex==='n'&&time>0&&Math.floor(time/4)%44===0?'b':ex);if(im.width&&(im.complete??true))g.drawImage(im,-70,-86,140,168);
  if(ex==='h'){g.fillStyle='rgba(224,24,45,.12)';g.fillRect(-80,-90,170,190)}
 }else if(ph){g.fillStyle=shade(c.skin,-.15);const W=ph.w;path(g,[[-W-14,-80],[-W+4,-40,-W+9,0],[-W+14,ph.chin-18,-2,ph.chin+4],[-W-14,ph.chin+12]]);g.fill();g.fillStyle=shade(c.skin,.1);path(g,[[-W*.35,ph.top-6],[W*.7,ph.top-6],[W*.62,ph.top+13,0,ph.top+14],[-W*.3,ph.top+12,-W*.35,ph.top-6]]);g.fill();if(c.hair.s!=='bald'){g.fillStyle='rgba(40,14,30,.16)';g.fillRect(-80,ph.top-20,160,24)}
 }else{g.fillStyle=shade(c.skin,-.17);path(g,[[-60,-70],[-34,-30,-30,20],[-24,60,30,72],[-60,80]]);g.fill();g.fillStyle='rgba(224,60,40,.18)';g.beginPath();g.ellipse(34,24,14,10,0,0,TAU);g.fill()}
 g.restore();faceShape(g,c);ink(g,null,OL+.5);
 if(!ph)vecFace(g,c,ex,time);else if(!c.photo)lineFace(g,c,ex,time);

 beard(g,c);
 hairFront(g,c);glasses(g,c);hat(g,c);headAcc(g,c);
 if(ex==='h'){g.strokeStyle=INK;g.lineWidth=4;g.beginPath();for(const a of[-.9,-.5,-.1]){g.moveTo(Math.cos(a)*72,Math.sin(a)*72-10);g.lineTo(Math.cos(a)*88,Math.sin(a)*88-10)}g.stroke()}
}
function vecFace(g,c,ex,time){
 const bl=time>0&&Math.floor(time/4)%48===0&&ex==='n',ey=-8,fem=sexOf(c)==='f',n=c.nose||1,bw=c.brow||1;
 for(const[x,r1]of[[0,1.06],[33,.92]]){const r=r1*(c.eye||1);
  if(ex==='k'){g.strokeStyle=INK;g.lineWidth=5.5;g.beginPath();g.moveTo(x-8,ey-8);g.lineTo(x+8,ey+8);g.moveTo(x+8,ey-8);g.lineTo(x-8,ey+8);g.stroke();continue}
  if(bl||ex==='h'){g.strokeStyle=INK;g.lineWidth=5;g.beginPath();if(ex==='h'){g.moveTo(x-9,ey-6);g.lineTo(x+6,ey);g.lineTo(x-9,ey+7)}else{g.moveTo(x-10,ey);g.lineTo(x+10,ey)}g.stroke();continue}
  ell(g,x,ey,12*r,14*r,'#fff',0,3.5);ell(g,x+4,ey+1,5.2,6.6,INK);ell(g,x+6,ey-2,1.8,2,'#fff');
  g.fillStyle=shade(c.skin,-.12);g.beginPath();g.ellipse(x,ey,13*r,15*r,0,Math.PI*(ex==='a'?1.04:1.16),Math.PI*(ex==='a'?1.96:1.84));g.fill();
  lashes(g,[x,ey],12*r,14*r,x?1:-1,lashOf(c),ex);
 }
 const bc=c.hair.s==='bald'||c.hair.c==='#ff5fa2'?(c.beard?.c||'#5b3a22'):shade(c.hair.c,-.2);
 g.strokeStyle=bc;g.lineCap='round';g.lineWidth=(fem?4.5:7.5)*bw;const an=ex==='a'?7:ex==='w'?-5:2,up=ex==='h'?-8:0;
 g.beginPath();g.moveTo(-14,ey-21-an+up);g.lineTo(12,ey-21+an+up);g.moveTo(24,ey-21+an+up);g.lineTo(44,ey-22-an+up);g.stroke();
 path(g,[[14,0],[24+16*n,6*n,23+14*n,18+4*n],[20+6*n,30+3*n,8,22+3*n]],false);ink(g,shade(c.skin,.08),4);
 // bocca
 const mx=20,my=42;const lip=c.lips;
 if(ex==='a'||ex==='h'||ex==='k'){path(g,[[mx-16,my-5],[mx+4,my-10,mx+20,my-6],[mx+18,my+12,mx,my+13],[mx-14,my+10,mx-16,my-5]]);ink(g,'#5a1018',lip?6:4);if(lip){g.strokeStyle=lip;g.lineWidth=4;g.stroke()}g.fillStyle='#fff';g.fillRect(mx-11,my-6,26,6)}
 else if(ex==='w'){path(g,[[mx-18,my-6],[mx,my-2,mx+20,my-9],[mx+16,my+12,mx,my+12],[mx-14,my+10,mx-18,my-6]]);ink(g,'#fff',4)}
 else{if(lip){path(g,[[mx-13,my],[mx-3,my-7],[mx+3,my-4],[mx+9,my-7],[mx+17,my-1],[mx+4,my+9,mx-13,my]]);ink(g,lip,2.5)}else{g.strokeStyle=INK;g.lineWidth=4.5;g.beginPath();g.moveTo(mx-13,my+1);g.quadraticCurveTo(mx+3,my+5,mx+17,my-4);g.stroke()}}
}
function beard(g,c){const b=c.beard;if(!b||!b.s||b.s==='none')return;const k=b.c,ph=PH(c),mx=ph?ph.mouth[0]:20,my=ph?ph.mouth[1]:42;
 const mo=(L,d)=>{path(g,[[mx-2,my-14],[mx+L*.6,my-18,mx+L,my-6+d],[mx+L*.5,my-2,mx,my-6],[mx-L*.5,my-2,mx-L,my-6+d],[mx-L*.6,my-18,mx-2,my-14]]);ink(g,k,3.5)};
 if(b.s==='full'){const w=ph?ph.w:48,x0=ph?0:4,bot=ph?ph.chin+14:78;path(g,[[x0-w,4],[x0-w+2,bot-12,x0,bot],[x0+w,bot-12,x0+w+2,4],[x0+w-8,my-18,mx+20,my-13],[mx+26,my+14,mx,my+14],[mx-26,my+14,mx-20,my-13],[x0-w+12,my-16,x0-w,4]]);ink(g,k);mo(24,4)}
 if(b.s==='moustache')mo(28,2);
 if(b.s==='handlebar'){mo(26,0);for(const s of[-1,1]){path(g,[[mx+s*18,my-12],[mx+s*36,my-4,mx+s*28,my+24],[mx+s*18,my+24],[mx+s*22,my+2,mx+s*12,my-6]]);ink(g,k,3.5)}}
 if(b.s==='goatee'){const ch=ph?ph.chin:62;path(g,[[mx-15,ch-12],[mx,my+10,mx+15,ch-12],[mx+10,ch+14,mx,ch+14],[mx-10,ch+14,mx-15,ch-12]]);ink(g,k,3.5);mo(17,3)}
}
function glasses(g,c){const s=c.glasses;if(!s||s==='none')return;const e=PH(c)?PH(c).eyes:[[0,-8],[34,-8]],w=PH(c)?PH(c).w:48;
 const r=PH(c)?clamp((e[1][0]-e[0][0])*.4,14,26):17;g.lineWidth=5.5;g.strokeStyle=INK;g.lineCap='round';g.lineJoin='round';
 if(s==='monocle'){g.strokeStyle='#f0b92c';g.beginPath();g.arc(e[1][0],e[1][1],r+2,0,TAU);g.stroke();g.lineWidth=2.5;g.beginPath();g.moveTo(e[1][0]+r,e[1][1]+8);g.quadraticCurveTo(e[1][0]+r+16,50,e[1][0]-6,90);g.stroke();return}
 if(s==='visor'||s==='ski'){const y=(e[0][1]+e[1][1])/2,x0=e[0][0]-r*1.25,x1=e[1][0]+r*1.25;if(s==='ski'){g.lineWidth=10;g.strokeStyle=INK;g.beginPath();g.moveTo(-w-4,y-6);g.lineTo(x0,y-2);g.stroke();g.lineWidth=6;g.strokeStyle='#e0182d';g.stroke();g.strokeStyle=INK;g.lineWidth=5.5}
  path(g,[[x0,y-r*.8],[x1,y-r*.8],[x1+5,y+r*.2,x1-6,y+r*.85],[(x0+x1)/2+4,y+r*.45],[x0+6,y+r*.85],[x0-5,y+r*.2,x0,y-r*.8]]);const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'#ff5fa2');gr.addColorStop(.5,'#ffd400');gr.addColorStop(1,'#22c1c3');g.fillStyle=gr;g.globalAlpha=s==='visor'?.8:1;g.fill();g.globalAlpha=1;g.stroke();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;g.beginPath();g.moveTo(x0+8,y-r*.45);g.lineTo(x0+r*1.3,y-r*.45);g.stroke();return}
 const fr={heart:'#ff3f7f',star:'#f0b92c',cat:'#a3123f',aviator:'#c9a24a'}[s]||INK;g.lineWidth=s==='thick'?9:5.5;
 g.beginPath();g.moveTo(e[0][0]-r,e[0][1]);g.lineTo(-w+2,e[0][1]-4);g.moveTo(e[0][0]+r-1,e[0][1]);g.lineTo(e[1][0]-r+1,e[1][1]);if(s==='aviator'){g.moveTo(e[0][0]+r-3,e[0][1]-r*.6);g.lineTo(e[1][0]-r+3,e[1][1]-r*.6)}if(PH(c)){g.moveTo(e[1][0]+r,e[1][1]);g.lineTo(w-2,e[1][1]-4)}g.stroke();
 e.forEach(([x,y],i)=>{const sd=i?1:-1;g.beginPath();
  if(s==='round')g.arc(x,y,r,0,TAU);else if(s==='square'||s==='thick'||s==='half')g.roundRect(x-r,y-r*.82,r*2,r*1.64,4);
  else if(s==='aviator'){g.moveTo(x-r,y-r*.6);g.lineTo(x+r,y-r*.6);g.quadraticCurveTo(x+r*1.05,y+r*.9,x+sd*r*.2,y+r*.95);g.quadraticCurveTo(x-r*1.05,y+r*.8,x-r,y-r*.6);g.closePath()}
  else if(s==='cat'){g.moveTo(x-r,y-r*.45);g.quadraticCurveTo(x,y-r*.8,x+sd*r*1.45,y-r*1.05);g.quadraticCurveTo(x+sd*r*1.05,y+r*.85,x,y+r*.75);g.quadraticCurveTo(x-sd*r*1.05,y+r*.6,x-sd*r,y-r*.45);g.closePath()}
  else if(s==='heart'){g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.7,y-r*.2,x-r*.6,y-r*1.4,x,y-r*.45);g.bezierCurveTo(x+r*.6,y-r*1.4,x+r*1.7,y-r*.2,x,y+r);g.closePath()}
  else if(s==='star'){for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,q=k%2?r*.55:r*1.25;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}
  else{g.moveTo(x-r,y-r*.7);g.lineTo(x+r,y-r*.7);g.quadraticCurveTo(x+r,y+r,x,y+r);g.quadraticCurveTo(x-r,y+r,x-r,y-r*.7);g.closePath()}
  g.fillStyle={shades:'#1b1b26',aviator:'rgba(110,60,20,.6)',heart:'rgba(255,63,127,.55)',star:'rgba(255,212,0,.5)'}[s]||'rgba(190,235,255,.28)';g.fill();
  if(s==='half'){g.save();g.clip();g.lineWidth=12;g.strokeStyle=INK;g.beginPath();g.moveTo(x-r-4,y-r*.82);g.lineTo(x+r+4,y-r*.82);g.stroke();g.restore()}else{g.strokeStyle=fr;g.stroke();if(fr!==INK){g.save();g.lineWidth=2;g.strokeStyle=INK;g.stroke();g.restore()}}
  if(s==='shades'||s==='aviator'){g.save();g.strokeStyle='#7fe3ff';g.lineWidth=3.5;g.beginPath();g.moveTo(x-r*.4,y);g.lineTo(x+r*.1,y-r*.45);g.stroke();g.restore()}})}
function hat(g,c){const h=c.hat;if(!h||!h.s||h.s==='none')return;const k=h.c,w=PH(c)?PH(c).w:50,y=PH(c)?Math.min(-36,PH(c).eyes[0][1]-26):-38;
 g.save();g.translate(0,y+38);
 if(h.s==='headband'){path(g,[[-w-6,-44],[0,-62,w+6,-46],[w+6,-30],[0,-46,-w-6,-28]]);ink(g,k);path(g,[[-w-4,-40],[-w-36,-52],[-w-30,-36],[-w-40,-20],[-w-4,-30]]);ink(g,k)}
 if(h.s==='cap'){path(g,[[-w-7,-32],[-w-8,-94,4,-94],[w+12,-92,w+8,-34]]);ink(g,k);path(g,[[6,-40],[w+44,-48,w+50,-30],[w+30,-24,6,-28]]);ink(g,shade(k,.25));ell(g,14,-62,11,11,'#ffd400',0,3)}
 if(h.s==='toque'){for(let p=0;p<2;p++)for(const[x,yy,r]of[[-30,-112,27],[8,-126,32],[40,-110,26]])ell(g,x,yy,r,r,k,0,p?0:OL);path(g,[[-w-2,-40],[-w+4,-104],[w+2,-104],[w+6,-42]]);g.fillStyle=k;g.fill();path(g,[[-w-5,-34],[-w-5,-64],[w+9,-66],[w+8,-36]]);ink(g,k)}
 if(h.s==='beanie'){path(g,[[-w-8,-34],[-w-10,-100,4,-100],[w+14,-98,w+8,-36]]);ink(g,k);path(g,[[-w-11,-30],[-w-11,-54],[w+12,-56],[w+12,-32]]);ink(g,shade(k,-.2));ell(g,2,-104,13,13,shade(k,.4),0,OL)}
 if(h.s==='fedora'){path(g,[[-w+2,-44],[-w+2,-108,-10,-100],[8,-92,22,-102],[w+4,-108,w,-46]]);ink(g,k);path(g,[[-w+2,-44],[-w+2,-60],[w+1,-62],[w,-46]]);ink(g,shade(k,-.5),3);path(g,[[-w-30,-34],[0,-62,w+32,-38],[w+20,-24,0,-40],[-w-20,-20,-w-30,-34]]);ink(g,k)}
 if(h.s==='crown'){path(g,[[-w*.7,-70],[-w*.8,-118],[-w*.4,-92],[0,-126],[w*.4,-92],[w*.8,-118],[w*.7,-70]]);ink(g,k);path(g,[[-w*.72,-78],[w*.72,-78],[w*.7,-66],[-w*.7,-66]]);ink(g,shade(k,-.2),3);for(const x of[-w*.4,0,w*.4])ell(g,x,-72,5,5,'#e0182d',0,2.5);for(const[x,yy]of[[-w*.8,-118],[0,-126],[w*.8,-118]])ell(g,x,yy,6,6,'#fff',0,3)}
 if(h.s==='cowboy'){path(g,[[-w+4,-52],[-w+2,-114,-8,-106],[2,-96,14,-106],[w+2,-114,w-4,-52]]);ink(g,k);path(g,[[-w+3,-52],[-w+3,-64],[w-3,-66],[w-4,-54]]);ink(g,'#17130f',3);path(g,[[-w-48,-66],[-w-30,-34,0,-38],[w+30,-34,w+50,-66],[w+24,-46,0,-50],[-w-24,-46,-w-48,-66]]);ink(g,shade(k,.1))}
 if(h.s==='beret'){ell(g,-8,-82,w+18,25,k,-.14,OL);path(g,[[-w-4,-62],[0,-70,w+6,-60],[w+6,-52],[0,-62,-w-4,-54]]);ink(g,shade(k,-.25),3);ell(g,-10,-108,5,7,k,0,3)}
 if(h.s==='tophat'){ell(g,2,-50,w+26,11,k,0,OL);path(g,[[-w+6,-52],[-w+2,-176],[w+4,-176],[w-2,-52]]);ink(g,k);path(g,[[-w+5,-72],[w-3,-72],[w-3,-90],[-w+4,-90]]);ink(g,'#e0182d',3);ell(g,2,-176,w-1,8,shade(k,.15),0,OL)}
 if(h.s==='viking'){for(const s of[-1,1]){path(g,[[s*w*.75,-62],[s*(w+38),-82,s*(w+30),-134],[s*(w+14),-100,s*w*.6,-82]]);ink(g,'#f3efe4')}path(g,[[-w-8,-34],[-w-10,-106,4,-106],[w+14,-104,w+8,-34]]);ink(g,'#9aa3ad');path(g,[[-w-10,-34],[-w-10,-50],[w+10,-52],[w+10,-36]]);ink(g,k);for(const x of[-30,-6,18,42])ell(g,x,-42,4,4,'#f0b92c',0,2)}
 if(h.s==='party'){g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(-24,-80);g.quadraticCurveTo(-w-10,0,-w+6,20);g.stroke();path(g,[[-26,-78],[8,-162],[38,-74]]);ink(g,k);g.save();g.clip();g.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<4;i++){g.beginPath();g.arc(8,-162,30+i*26,1.1,2.05);g.lineTo(8,-162);g.fill()}g.restore();for(let i=0;i<7;i++)ell(g,8+Math.cos(i)*10,-164+Math.sin(i)*10,7,7,['#ffd400','#22c1c3','#ff5fa2'][i%3],0,2.5)}
 if(h.s==='bucket'){path(g,[[-w-4,-46],[-w+2,-104,4,-106],[w+8,-104,w+8,-48]]);ink(g,k);path(g,[[-w-26,-30],[w+28,-32],[w+12,-50],[-w-10,-48]]);ink(g,shade(k,-.15))}
 if(h.s==='hardhat'){path(g,[[-w-8,-40],[-w-10,-108,4,-108],[w+14,-106,w+10,-40]]);ink(g,k);path(g,[[-6,-106],[14,-106],[16,-42],[-8,-42]]);ink(g,shade(k,.25),3);path(g,[[-w-14,-30],[w+40,-32],[w+36,-46],[-w-14,-44]]);ink(g,shade(k,-.1))}
 g.restore()}
// cuffie e anello al naso stanno sulla testa
function headAcc(g,c){const ph=PH(c),w=ph?ph.w:50,A=c.acc||[],k=c.accC||'#e0182d';
 if(A.includes('headphones')){g.strokeStyle=INK;g.lineWidth=13;g.beginPath();g.arc(-4,-6,w+10,Math.PI*1.02,Math.PI*1.98);g.stroke();g.strokeStyle=k;g.lineWidth=7;g.stroke();ell(g,ph?-w-6:-48,8,15,22,k,0,OL);ell(g,ph?-w-6:-48,8,7,12,shade(k,-.35));if(ph)ell(g,w+6,8,14,21,k,0,OL)}
 if(A.includes('nosering')){const[x,y]=ph?[ph.mouth[0]+4,ph.mouth[1]-20]:[22,24];g.strokeStyle='#f0b92c';g.lineWidth=3.5;g.beginPath();g.arc(x,y+4,6,.2,Math.PI*1.4);g.stroke()}}
// ---------- Espressioni animate dei volti da foto ----------
// I punti del volto trovati dal modello di riconoscimento guidano una deformazione della foto: bocca aperta, sorriso, occhi strizzati, sopracciglia aggrottate
const _ex={};
function exprImg(c,k){const base=photoImg(c);if(k==='n'||!base.complete||!base.naturalWidth)return base;const ph=c.photo,key=c.id+k+ph.img.length;if(_ex[key])return _ex[key];
 const W=base.naturalWidth,H=base.naturalHeight,S=W/140,cv=mk(W,H),g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(base,0,0,W,H);const src=g.getImageData(0,0,W,H),D=src.data,dst=g.createImageData(W,H),O=dst.data;
 const[e0,e1]=ph.eyes,[mx,my]=ph.mouth,mw=ph.mw||ph.w*.36,ed=Math.abs(e1[0]-e0[0])||36,ch=ph.chin,cx=(e0[0]+e1[0])/2,G=(x,y,a,b,r)=>Math.exp(-((x-a)**2+(y-b)**2)/(r*r));
 const open={a:15,h:12,k:8}[k]||0,smile=k==='w'?6:0,squint=k==='h'?1:k==='w'?.3:0,brow=k==='a'?5:k==='h'?-3:0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=i/S-70,y=j/S-86;let sx=x,sy=y;
  if(open&&y>my-2){const t=clamp((y-my+2)/7,0,1),hz=Math.exp(-(((x-mx)/(mw*1.7))**2)),fd=y<ch+6?1:Math.exp(-(((y-ch-6)/10)**2));sy-=open*t*hz*fd}
  if(smile)for(const s of[-1,1]){const q=G(x,y,mx+s*mw,my,mw*.8);sy+=smile*q;sx-=s*1.5*q}
  for(const[ex,ey]of[e0,e1]){if(squint){const q=G(x,y,ex,ey,ed*.42);sy+=(y-ey)*squint*.9*q}if(brow){const q=G(x,y,ex+(ex<cx?ed*.14:-ed*.14),ey-ed*.42,ed*.36);sy-=brow*q}}
  const u=clamp((sx+70)*S,0,W-1.001),v=clamp((sy+86)*S,0,H-1.001),u0=u|0,v0=v|0,fu=u-u0,fv=v-v0,p=(v0*W+u0)*4,o=(j*W+i)*4;
  for(let n=0;n<3;n++)O[o+n]=(D[p+n]*(1-fu)+D[p+4+n]*fu)*(1-fv)+(D[p+W*4+n]*(1-fu)+D[p+W*4+4+n]*fu)*fv;O[o+3]=255}
 g.putImageData(dst,0,0);g.setTransform(S,0,0,S,70*S,86*S);g.lineJoin=g.lineCap='round';
 const px=(x,y)=>{const q=(Math.round(clamp((y+86)*S,0,H-1))*W+Math.round(clamp((x+70)*S,0,W-1)))*4;return[D[q],D[q+1],D[q+2]]},cs=[[e0[0],e0[1]+ed*.75],[e1[0],e1[1]+ed*.75],[cx,e0[1]-ed*.75],[e0[0]-ed*.2,e0[1]+ed*.95],[e1[0]+ed*.2,e1[1]+ed*.95]].map(p=>px(...p)).sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2]),sk=rgb2hex(...cs[2].map(v=>v*.92));
 const fp=c.face?.p,mt=fp?fp[51][1]:my-4,mb=fp?fp[57][1]:my+4;if(open){g.fillStyle=sk;g.globalAlpha=.9;g.beginPath();g.ellipse(mx,(mt+mb)/2+open*.4,mw*1.12,(mb-mt)/2+open*.55+1,0,0,TAU);g.fill();g.globalAlpha=1}
 if(open){const rx=Math.min(mw*(k==='h'?1.05:.95),ph.w*.46),ry=Math.max(open*.6,(mb-mt)/2+open*.36),yy=(mt+mb)/2+open*.4;g.beginPath();g.ellipse(mx,yy,rx,ry,0,0,TAU);g.fillStyle='#3a0a12';g.fill();g.save();g.clip();g.fillStyle='#fff';g.fillRect(mx-rx,yy-ry,rx*2,ry*.55);if(k!=='a'){g.fillStyle='#d9576b';g.beginPath();g.ellipse(mx,yy+ry,rx*.6,ry*.6,0,0,TAU);g.fill()}g.restore();g.strokeStyle=INK;g.lineWidth=2.2;g.beginPath();g.ellipse(mx,yy,rx,ry,0,0,TAU);g.stroke()}
 if(smile){const u=mt-2,v=mb+7,W2=Math.min(mw*1.12,ph.w*.52);g.beginPath();g.moveTo(mx-W2,u);g.quadraticCurveTo(mx,u+4,mx+W2,u);g.quadraticCurveTo(mx+W2*.6,v,mx,v);g.quadraticCurveTo(mx-W2*.6,v,mx-W2,u);g.fillStyle='#3a0a12';g.fill();g.save();g.clip();g.fillStyle='#fff';g.fillRect(mx-W2,u-2,W2*2,(v-u)*.55);g.restore();g.strokeStyle=INK;g.lineWidth=2.2;g.stroke()}
 for(const[x,y]of[e0,e1]){const rx=ed*.3,ry=ed*.2;
  if(k==='b'||k==='h'||k==='k'){g.fillStyle=sk;g.beginPath();g.ellipse(x,y,rx,ry*1.2,0,0,TAU);g.fill()}
  g.strokeStyle=INK;g.lineWidth=2.6;g.beginPath();
  if(k==='b'){g.moveTo(x-rx,y);g.quadraticCurveTo(x,y+ry*.9,x+rx,y)}
  else if(k==='h'){const s=x<cx?1:-1;g.moveTo(x-s*rx,y-ry);g.lineTo(x+s*rx*.6,y);g.lineTo(x-s*rx,y+ry)}
  else if(k==='k'){g.lineWidth=3;g.moveTo(x-rx*.7,y-ry);g.lineTo(x+rx*.7,y+ry);g.moveTo(x+rx*.7,y-ry);g.lineTo(x-rx*.7,y+ry)}
  else if(k==='a'){const s=x<cx?1:-1;g.lineWidth=3.2;g.moveTo(x-s*rx*1.1,y-ry*2.3);g.lineTo(x+s*rx*.9,y-ry*1.5)}
  g.stroke()}
 return _ex[key]=cv}
// --- corpo ---
let SWAY=0;
const sexOf=c=>c.sex||(c.spec?'x':c.fem||c.lash?'f':'m');
// Corporature: spalle, vita, fianchi, busto, braccia, gambe, mano, collo, pancia
const BUILDS={
 colosso:{n:'Colosso',S:54,W:37,H:31,tl:97,aw:[24,19,17],lw:[25,19,15],r:23,nk:19,be:0,mu:1.12,hd:.86},
 atleta:{n:'Atletico',S:42,W:28,H:27,tl:94,aw:[17,14,12.5],lw:[21,16.5,13],r:19,nk:13,be:0,mu:1.05,hd:.92},
 mingherlino:{n:'Mingherlino',S:31,W:21,H:21,tl:99,aw:[11,9.5,8.5],lw:[14,11.5,10],r:17,nk:9,be:0,mu:.9,hd:.95},
 tondo:{n:'Tondo',S:40,W:43,H:41,tl:88,aw:[18,15.5,13],lw:[24,18,14],r:19,nk:14,be:17,mu:.95,hd:.95}
};
const buildOf=c=>c.build&&BUILDS[c.build]?c.build:(c.belly||0)>=.5?'tondo':c.bulk>=1.2?'colosso':c.bulk<=.92?'mingherlino':'atleta';
// chi ha un fisico tutto suo: moltiplica la sua corporatura. Il lupo è tutto spalle, petto e braccia, su gambe asciutte
const FISICI={mannaggia:{S:1.17,W:.98,H:.92,aw:[1.24,1.32,1.26],lw:[.84,.86,.92],r:1.2,nk:1.36,mu:1.06}},corpoDi=c=>{const b=BUILDS[buildOf(c)],k=!c.photo&&FISICI[c.id];if(!k)return b;const r={...b};for(const q in k)r[q]=Array.isArray(k[q])?b[q].map((v,i)=>v*k[q][i]):b[q]*k[q];return r};
function limb(g,a,m,b,w,col,col2,o={}){const mu=o.mu||1,s=o.s||1,c2=col2||col;
 const nx=(p,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[-(q[1]-p[1])/d*s,(q[0]-p[0])/d*s]},n1=nx(a,m),n2=nx(m,b);
 const A=[lerp(a[0],m[0],.5)+n1[0]*w[0]*.16,lerp(a[1],m[1],.5)+n1[1]*w[0]*.16,(w[0]*.55+w[1]*.45)*mu],C=[lerp(m[0],b[0],.32)+n2[0]*w[1]*.22,lerp(m[1],b[1],.32)+n2[1]*w[1]*.22,(w[1]*.72+w[2]*.28)*mu];
 const dot=(q,e)=>{g.beginPath();g.arc(q[0],q[1],q[2]+e,0,TAU);g.fill()};
 g.fillStyle=INK;cap(g,a,m,w[0]+OL,w[1]+OL);cap(g,m,b,w[1]+OL,w[2]+OL);dot(A,OL);dot(C,OL);
 g.fillStyle=c2;cap(g,m,b,w[1],w[2]);dot(C,0);g.fillStyle=col;cap(g,a,m,w[0],w[1]);dot(A,0);
 // ombra netta sotto, luce sopra
 g.fillStyle=shade(col,-.24);cap(g,[a[0]-w[0]*.5,a[1]+w[0]*.34],[m[0]-w[1]*.5,m[1]+w[1]*.34],w[0]*.42,w[1]*.42);
 g.fillStyle=shade(c2,-.24);cap(g,[m[0]-w[1]*.46,m[1]+w[1]*.38],[b[0]-w[2]*.4,b[1]+w[2]*.42],w[1]*.42,w[2]*.42);
 g.lineCap='round';g.lineWidth=Math.max(2.5,w[1]*.24);g.strokeStyle=shade(col,.24);g.beginPath();g.moveTo(lerp(a[0],m[0],.12)+w[0]*.5,lerp(a[1],m[1],.12)-w[0]*.36);g.lineTo(lerp(a[0],m[0],.62)+w[1]*.5,lerp(a[1],m[1],.62)-w[1]*.36);g.stroke();
 if(o.fold){g.strokeStyle=shade(col,-.5);g.lineWidth=2.6;g.beginPath();for(const k of[-.34,.02,.36]){const x=m[0]+(k<0?(a[0]-m[0])*-k*.6:(b[0]-m[0])*k*.6),y=m[1]+(k<0?(a[1]-m[1])*-k*.6:(b[1]-m[1])*k*.6);g.moveTo(x-n1[0]*w[1]*.85,y-n1[1]*w[1]*.85);g.quadraticCurveTo(x-n1[0]*w[1]*.2+2,y-n1[1]*w[1]*.2+3,x+n1[0]*w[1]*.15,y+n1[1]*w[1]*.15)}g.stroke()}}
// Manica o gamba corta sopra un arto nudo
function sleeveOn(g,a,m,w,col,k,extra=3){const e=[lerp(a[0],m[0],k),lerp(a[1],m[1],k)],r=lerp(w[0],w[1],k)+extra;g.fillStyle=INK;cap(g,a,e,w[0]+1+OL,r+OL);g.fillStyle=col;cap(g,a,e,w[0]+1,r);g.fillStyle=shade(col,-.24);cap(g,[a[0]-w[0]*.5,a[1]+w[0]*.34],[e[0]-r*.5,e[1]+r*.3],w[0]*.42,r*.4);const d=Math.atan2(e[1]-a[1],e[0]-a[0]);g.strokeStyle=shade(col,-.42);g.lineWidth=2.6;g.beginPath();g.arc(e[0],e[1],r-5,d-1.1,d+1.1);g.stroke()}
// Mani: pugno con nocche e pollice, aperta, indice puntato, telefono, guantone
function hand(g,x,y,col,r,a,k='f'){g.save();g.translate(x,y);g.rotate(a);if(Math.cos(a)<0)g.scale(1,-1);g.lineCap=g.lineJoin='round';const dk=shade(col,-.24);
 if(k==='g'){ell(g,r*.25,0,r*1.32,r*1.16,col,0,OL);g.fillStyle=dk;g.beginPath();g.ellipse(r*.1,r*.5,r*1.05,r*.52,0,0,TAU);g.fill();ell(g,r*.2,-r*.78,r*.66,r*.38,col,.12,OL);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=4;g.beginPath();g.arc(r*.3,0,r*.9,-.9,-.2);g.stroke();g.beginPath();g.roundRect(-r*1.35,-r*.78,r*.6,r*1.56,4);ink(g,'#f3efe4');g.restore();return}
 if(k==='o'){const F=[[-.62,1.25],[-.2,1.5],[.2,1.46],[.6,1.2]],T=[-1.35,1.05];for(let p=0;p<2;p++){g.fillStyle=p?col:INK;const e=p?0:OL;for(const[q,l]of F)cap(g,[Math.cos(q)*r*.35,Math.sin(q)*r*.6],[Math.cos(q)*r*l,Math.sin(q)*r*l],r*.3+e,r*.25+e);cap(g,[-r*.1,-r*.3],[Math.cos(T[0])*r*T[1]+r*.1,Math.sin(T[0])*r*T[1]],r*.32+e,r*.24+e);g.beginPath();g.ellipse(-r*.05,0,r*.72+e,r*.76+e,0,0,TAU);g.fill()}
  g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();for(const q of[-.4,0,.4]){g.moveTo(Math.cos(q)*r*.62,Math.sin(q)*r*.75);g.lineTo(Math.cos(q)*r*1.02,Math.sin(q)*r*1.02)}g.stroke();g.fillStyle=dk;g.beginPath();g.ellipse(-r*.2,r*.42,r*.42,r*.24,.2,0,TAU);g.fill();g.restore();return}
 g.beginPath();g.roundRect(-r*.86,-r*.84,r*1.72,r*1.68,r*.56);ink(g,col);g.fillStyle=dk;g.beginPath();g.roundRect(-r*.7,r*.36,r*1.3,r*.36,r*.18);g.fill();
 if(k==='p'){for(let p=0;p<2;p++){g.fillStyle=p?col:INK;cap(g,[r*.4,-r*.5],[r*1.75,-r*.52],r*.3+(p?0:OL),r*.25+(p?0:OL))}}
 g.strokeStyle=INK;g.lineWidth=2.7;g.beginPath();for(const q of k==='p'?[-.08,.36]:[-.42,0,.42]){g.moveTo(r*.1,q*r);g.quadraticCurveTo(r*.5,q*r-1.5,r*.82,q*r)}g.moveTo(r*.1,-r*.62);g.quadraticCurveTo(-r*.02,0,r*.1,r*.62);g.stroke();
 for(let p=0;p<2;p++){g.fillStyle=p?col:INK;cap(g,[-r*.42,-r*.34],[r*.34,-r*.06],r*.27+(p?0:3),r*.22+(p?0:3))}
 g.strokeStyle=shade(col,.3);g.lineWidth=2.6;g.beginPath();g.moveTo(-r*.4,-r*.42);g.lineTo(r*.16,-r*.24);g.stroke();
 if(k==='t'){g.beginPath();g.roundRect(r*.2,-r*1.9,r*1.1,r*2,4);ink(g,'#2b2b33',4);g.fillStyle='#bff3ff';g.fillRect(r*.36,-r*1.68,r*.78,r*1.5)}
 g.restore()}
function shoe(g,x,y,col,a=0,heel,k=1){g.save();g.translate(x,y-9);g.rotate(a);g.scale(k,k);g.lineCap='round';
 if(heel){path(g,[[-15,-14],[8,-12],[24,-2,37,7],[36,11],[4,10],[-4,4,-10,2],[-12,20],[-17,20],[-19,2]]);ink(g,col,4);g.strokeStyle=shade(col,.35);g.lineWidth=3;g.beginPath();g.moveTo(6,-5);g.lineTo(22,4);g.stroke();g.restore();return}
 path(g,[[-18,-14],[-22,0,-19,8],[38,8],[40,-6,24,-8],[14,-10,10,-16]]);ink(g,col);g.fillStyle=shade(col,-.25);path(g,[[-17,-2],[4,2,37,2],[37,8],[-19,8]]);g.fill();
 g.beginPath();g.roundRect(-21,5,61,7,3);ink(g,'#fbf8ef',3);
 g.strokeStyle=lumOf(col)>150?INK:'#fff';g.lineWidth=2.6;g.beginPath();for(const q of[0,1,2]){g.moveTo(8+q*6,-9+q*1.6);g.lineTo(13+q*6,-4+q*1.2)}g.stroke();g.restore()}
const lumOf=h=>{const c=hex2rgb(h);return c[0]*.3+c[1]*.59+c[2]*.11};
function drawFighter(g,c,p,o={}){ // origine ai piedi, guarda a destra
 const z=c.size||1,bk=c.bulk||1,O=c.out,T=O.t,skin=c.skin,time=o.time||0,bn=buildOf(c),b=corpoDi(c),hk=o.hands||(GLOVED(c)?['g','g']:['f','f']);
 g.save();g.scale(z*(o.flip||1),z);
 if(p[14]){g.translate(0,-(p.up||0)-24*Math.min(1,Math.abs(p[14])));if(f_spin(p[14])){g.translate(0,-90);g.rotate(p[14]);g.translate(0,90)}else g.rotate(p[14])}
 const hip=[p[0],p[1]],L=p[2];
 if(T==='tv'){g.strokeStyle=INK;g.lineWidth=10;g.beginPath();g.moveTo(-30,-90);g.lineTo(-56,0);g.moveTo(30,-90);g.lineTo(56,0);g.stroke();g.translate(p[0]*1.2,-160);g.rotate(L*.5);g.scale(1.3,1.3);drawHead(g,c,o.ex,time);g.restore();return}
 // la corporatura decide la sagoma, il cursore la rifinisce
 const bf=clamp(.55+.45*bk,.9,1.12),X=T2[T]||{},A3=A2[c.acc?.[0]]||{},accK=c.accC||'#e0182d',fem=sexOf(c)==='f'||T==='dress'||T==='tailleur'||T==='cardigan',S=b.S*bf*(fem?.86:1),W=b.W*bf*(fem?.84:1),H=b.H*bf*(fem?1.1:1),be=b.be?b.be*(.6+.4*Math.max(.5,c.belly||.5)):(c.belly||0)*12,tl=b.tl,br=Math.sin(time*.07)*1.6;
 const sh=[hip[0]+Math.sin(L)*tl,hip[1]-Math.cos(L)*tl],hs=b.hd*(c.boss?1.02:1);
 const hx=sh[0]+p[3]+Math.sin(L)*26,hy=sh[1]+p[4]-14-52*hs;
 const sF=[sh[0]+S*.3,sh[1]+16],sB=[sh[0]-S*.62,sh[1]+14],hF=[p[6],p[7]],hB=[p[8],p[9]],fF=[p[10],p[11]-12],fB=[p[12],p[13]-12];
 const ak=fem?.86:1,aw=b.aw.map(v=>v*bf*ak),lw=b.lw.map(v=>v*bf),r=b.r*(fem?.88:1);
 const eF=ik(sF,hF,53,51,1),eB=ik(sB,hB,53,51,1),lF=[hip[0]+H*.42,hip[1]],lB=[hip[0]-H*.42,hip[1]],kF=ik(lF,fF,53,51,-1),kB=ik(lB,fB,53,51,-1);
 const longS=['suit','tailleur','coat','jacket','hoodie','chef','sweater','cardigan','gi'].includes(T)||!!X.l,short=T==='tee'||!!X.s,nude=(T==='boxer'||T==='vest'||!!X.n)&&sexOf(c)!=='f',topC=X.c?O[X.c]:O.c1;
 const up=longS?O.c1:skin,fore=longS&&T!=='gi'?O.c1:skin,hd=O.glove||skin,skirt=T==='dress'||T==='tailleur'||T==='cardigan'||O.skirt||X.k,shorts=O.shorts||T==='boxer',bare=skirt||shorts,lc=bare?skin:O.pants,heel=T==='dress'||T==='tailleur';
 const aB=Math.atan2(hB[1]-eB[1],hB[0]-eB[0]),aF=Math.atan2(hF[1]-eF[1],hF[0]-eF[0]),fr=p.fa||[0,0];
 const fa=(f,k,x)=>{if(x)return x;const u=clamp((-f[1]-14)/34,0,1);return u*(Math.atan2(f[1]-k[1],f[0]-k[0])-Math.PI/2)};
 const XL=(w,col,...q)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();for(const s of q){g.moveTo(s[0],s[1]);for(let i=2;i<s.length;i+=2)g.lineTo(s[i],s[i+1])}g.stroke()},XV=(x,d,col,w=17)=>{path(g,[[x-w,-tl-18],[x+w,-tl-18],[x,-tl+d]]);ink(g,col,3)},M={S,W,H,tl,be,cx:S*.22,O,skin,line:XL,V:XV,time,c},onT=f=>{g.save();g.translate(hip[0],hip[1]);g.rotate(L);f(g,M,accK);g.restore()};
 if(c.spec&&SPEC[c.spec]?.tail)SPEC[c.spec].tail(g,hip,c.skin,time,c);if(A3.b)onT(A3.b);
 if(c.acc?.includes('cape')){const AK=c.accC||'#a3123f',s=SWAY*70+Math.sin(time*.08)*5;path(g,[[sh[0]-S*.9,sh[1]+4],[sh[0]+S*.6,sh[1]+2],[hip[0]+34-s*.4,hip[1]+40,hip[0]+28-s,hip[1]+96],[hip[0]-20-s,hip[1]+106,hip[0]-64-s,hip[1]+92],[hip[0]-60-s*.6,hip[1]+30,sh[0]-S*.9,sh[1]+4]]);ink(g,AK);g.strokeStyle=shade(AK,-.35);g.lineWidth=4;g.beginPath();g.moveTo(sh[0]-14,sh[1]+20);g.quadraticCurveTo(hip[0]-30-s*.6,hip[1]+40,hip[0]-24-s,hip[1]+96);g.stroke()}
 if(T==='hoodie'){g.save();g.translate(hip[0],hip[1]);g.rotate(L);ell(g,-S*.35,-tl-8,S*.62,20,shade(O.c1,-.3),-.2,OL);g.restore()}
 const arm=(s,e,h,a,d,k)=>{const q=x=>d?shade(x,d):x;limb(g,s,e,h,aw,q(up),q(fore),{mu:b.mu,s:-1,fold:longS});
  if(short||T==='gi')sleeveOn(g,s,e,aw,q(topC),short?.62:.95,short?3:6);
  if(longS&&T!=='gi'){const w=[lerp(e[0],h[0],.76),lerp(e[1],h[1],.76)],w2=[lerp(e[0],h[0],.84),lerp(e[1],h[1],.84)],cc=T==='suit'||T==='tailleur'?'#ffffff':T==='chef'?O.c2:shade(O.c1,-.28);g.fillStyle=INK;cap(g,w,w2,aw[2]+2+OL,aw[2]+2+OL);g.fillStyle=q(cc);cap(g,w,w2,aw[2]+2,aw[2]+2)}
  if(c.acc?.[0]==='polsini'){const w=[lerp(e[0],h[0],.72),lerp(e[1],h[1],.72)],w2=[lerp(e[0],h[0],.84),lerp(e[1],h[1],.84)];g.fillStyle=INK;cap(g,w,w2,aw[2]+3+OL,aw[2]+3+OL);g.fillStyle=q(accK);cap(g,w,w2,aw[2]+3,aw[2]+3)}
  hand(g,h[0],h[1],q(T==='boxer'?O.c1:hd),r*(d?.95:1.02),a,k)};
 const leg=(l,k,f,d,x)=>{const q=y=>d?shade(y,d):y;limb(g,l,k,f,lw,q(lc),q(lc),{mu:b.mu,s:1,fold:!bare});
  if(shorts)sleeveOn(g,l,k,lw,q(T==='boxer'?O.c2:O.pants),.72,5);
  else if(!bare){const w=[lerp(k[0],f[0],.8),lerp(k[1],f[1],.8)];g.fillStyle=INK;cap(g,w,w,lw[2]+3+OL,lw[2]+3+OL);g.fillStyle=q(shade(lc,-.14));cap(g,w,w,lw[2]+3,lw[2]+3)}
  if(shorts){const w=[lerp(k[0],f[0],.72),lerp(k[1],f[1],.72)];g.fillStyle=INK;cap(g,w,f,lw[2]+1+OL,lw[2]+1+OL);g.fillStyle=q('#f3efe4');cap(g,w,f,lw[2]+1,lw[2]+1)}
  shoe(g,f[0],f[1]+12,q(O.shoes),fa(f,k,x),heel,bn==='mingherlino'?.92:bn==='colosso'?1.12:1)};
 arm(sB,eB,hB,aB,-.2,hk[1]);leg(lB,kB,fB,-.22,fr[1]);leg(lF,kF,fF,0,fr[0]);
 // busto
 g.save();g.translate(hip[0],hip[1]);g.rotate(L);
 const torso=()=>path(g,[[-S,-tl+10],[-S*.86,-tl-8,-S*.3,-tl-13],[S*.34,-tl-13],[S*.9,-tl-8,S,-tl+10],[S+(fem?9:4)+br,-tl*.66,W+be*.7+br,-tl*.42],[W+be*1.35,-tl*.2,H+be*.6,0],[H*.5,13,-H,9],[-W-3,-tl*.3,-W-1,-tl*.45],[-S-1,-tl*.68,-S,-tl+10]]);
 if(T==='coat'){const s=Math.sin(time*.1)*3-SWAY*34;path(g,[[-S,-tl+10],[S,-tl+10],[H+22+s,52],[-H-22+s,54]]);ink(g,O.c1)}
 const base=nude?skin:topC;torso();g.save();g.fillStyle=base;g.fill();g.clip();
 g.fillStyle=shade(base,-.22);path(g,[[-S-12,-tl-20],[-S*.42,-tl-20],[-W*.2,-tl*.5,-H*.3,30],[-S-12,30]]);g.fill();
 g.fillStyle=shade(base,.13);path(g,[[S*.5,-tl-14],[S+14,-tl+4],[S+12,-tl*.62],[S*.72,-tl*.66,S*.5,-tl-14]]);g.fill();
 const V=(x,d,col,w=17)=>{path(g,[[x-w,-tl-18],[x+w,-tl-18],[x,-tl+d]]);g.fillStyle=col;g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke()},line=(w,col,...q)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();for(const s of q){g.moveTo(s[0],s[1]);for(let i=2;i<s.length;i+=2)g.lineTo(s[i],s[i+1])}g.stroke()},dk=shade(base,-.42),cx=S*.22;
 if(nude){g.strokeStyle=dk;g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(-S*.3,-tl*.6);g.quadraticCurveTo(cx-2,-tl*.48,cx,-tl*.66);g.quadraticCurveTo(cx+S*.4,-tl*.48,S*.92,-tl*.66);if(b.be){g.moveTo(cx+10,-tl*.2);g.arc(cx+8,-tl*.2,3,0,TAU)}else{g.moveTo(cx,-tl*.5);g.lineTo(cx,-tl*.14);for(const y of[.4,.27]){g.moveTo(cx-S*.22,-tl*y);g.lineTo(cx+S*.24,-tl*y)}}g.stroke()}
 if(T==='suit'||T==='tailleur'){V(cx+2,54,O.c2,19);if(T==='suit'){path(g,[[cx-3,-tl-6],[cx+7,-tl-6],[cx+10,-tl+38],[cx+2,-tl+52],[cx-6,-tl+38]]);ink(g,O.c3||'#a11',2.5)}
  for(const s of[-1,1]){path(g,[[cx+2+s*15,-tl-18],[cx+2+s*27,-tl+16],[cx+2+s*17,-tl+20],[cx+2+s*21,-tl+28],[cx+2,-tl+58]]);ink(g,shade(O.c1,s<0?-.12:.1),3)}
  line(3.4,INK,[cx+2,-tl+58,cx+3,30]);for(const y of[-30,-14])ell(g,cx+10,y,3.4,3.4,shade(O.c1,-.55));path(g,[[-S*.5,-tl*.6],[-S*.18,-tl*.63],[-S*.2,-tl*.72],[-S*.32,-tl*.68],[-S*.42,-tl*.74]]);ink(g,O.c3||'#fff',2.4);line(3,dk,[W*.35,-20,W*.95,-24])}
 if(T==='tank'){path(g,[[-S-9,-tl-20],[-S*.52,-tl-20],[-S*.44,-tl+30,-S-4,-tl+38]]);g.fillStyle=shade(skin,-.2);g.fill();path(g,[[S+9,-tl-20],[S*.72,-tl-20],[S*.6,-tl+30,S+4,-tl+38]]);g.fillStyle=skin;g.fill();V(cx,28,skin,18);line(5,O.c2,[-S,-28,S+20,-30]);line(2.6,dk,[-W*.7,-14,-W*.2,-20],[W*.4,-12,W*.9,-18])}
 if(T==='tee'||T==='sweater'){path(g,[[cx-19,-tl-18],[cx+19,-tl-18],[cx+16,-tl+8,cx,-tl+9],[cx-16,-tl+8,cx-19,-tl-18]]);g.fillStyle=skin;g.fill();g.strokeStyle=INK;g.lineWidth=9;g.stroke();g.strokeStyle=T==='sweater'?shade(O.c1,-.2):O.c2||'#fff';g.lineWidth=4.5;g.stroke();g.fillStyle=O.c2||'#fff';if(O.num){g.font='34px Titolo';g.textAlign='center';g.fillText(O.num,cx,-tl*.3)}else if(O.print==='stripe'){for(let y=-tl*.72;y<10;y+=20)g.fillRect(-70,y,150,8)}else if(T==='sweater'){for(let i=0;i<7;i++){const x=-S+i*S*.36;path(g,[[x-8,-tl*.5],[x,-tl*.6],[x+8,-tl*.5],[x,-tl*.4]]);g.fill()}}else{g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?6:14;g.lineTo(cx+Math.cos(a)*q,-tl*.5+Math.sin(a)*q)}g.fill()}
  line(2.6,dk,[-W*.8,-16,-W*.3,-24],[W*.45,-10,W*.95,-20]);if(T==='sweater')line(5,shade(O.c1,-.3),[-H-4,2,H+be+6,0])}
 if(T==='hoodie'){V(cx,18,O.c2,16);path(g,[[cx-24,-tl-18],[cx-12,-tl+6,cx,-tl+22],[cx+13,-tl+6,cx+24,-tl-18],[cx+34,-tl+2,cx+2,-tl+36],[cx-32,-tl+4,cx-24,-tl-18]]);ink(g,shade(O.c1,-.12),3);line(3.4,'#fff',[cx-8,-tl+26,cx-10,-tl+50],[cx+11,-tl+26,cx+13,-tl+48]);path(g,[[-W*.42,-6],[-W*.22,-32],[W*.72,-32],[W*.98,-6]]);ink(g,shade(O.c1,-.1),3)}
 if(T==='jacket'){g.fillStyle=O.c2;g.fillRect(-80,-tl*.6,170,10);V(cx,32,shade(O.c2,-.08));for(const s of[-1,1]){path(g,[[cx+s*15,-tl-18],[cx+s*30,-tl-2],[cx+s*18,-tl+22],[cx+s*4,-tl+14]]);ink(g,shade(O.c1,s<0?-.14:.12),3)}line(5.5,INK,[cx+1,-tl+22,cx+3,24]);line(2,'#d8d8d8',[cx+1,-tl+22,cx+3,24]);line(3.2,INK,[W*.45,-34,W*.8,-18]);line(3.2,dk,[-W*.7,-20,-W*.45,-34]);line(6,shade(O.c1,-.35),[-H-6,2,H+be+8,0])}
 if(T==='chef'){path(g,[[cx-22,-tl-18],[cx+22,-tl-18],[cx+16,-tl+4],[cx-16,-tl+4]]);ink(g,O.c1,3);for(let y=0;y<3;y++)for(const x of[-9,13]){ell(g,cx+x,-tl+18+y*17,3.4,3.4,INK)}line(2.6,'#a9a59a',[cx-18,-tl+8,cx-18,-24]);path(g,[[-80,-24],[100,-24],[100,30],[-80,30]]);ink(g,O.c2,3.5);line(3,shade(O.c2,-.35),[W*.2,-24,W*.24,14])}
 if(T==='dress'){V(cx,26,skin,22);g.fillStyle=O.c2;g.fillRect(-70,-16,150,11);g.strokeStyle=INK;g.lineWidth=2.5;g.strokeRect(-70,-16,150,11);line(2.6,dk,[-W*.3,-24,-W*.45,-tl*.55],[W*.6,-24,W*.7,-tl*.52])}
 if(T==='coat'){for(const s of[-1,1]){path(g,[[cx+s*10,-tl-18],[cx+s*32,-tl+6],[cx+s*14,-tl+30],[cx,-tl+14]]);ink(g,shade(O.c1,s<0?-.14:.14),3)}line(3.5,INK,[cx,-tl+16,cx+2,60]);for(const y of[-tl*.58,-tl*.32,-8])ell(g,cx-10,y,4.4,4.4,O.c2,0,2.4);line(3,dk,[W*.5,-26,W*.96,-34])}
 if(T==='gi'){path(g,[[cx-18,-tl-18],[cx+18,-tl-18],[cx+2,-tl*.56]]);g.fillStyle=skin;g.fill();line(13,INK,[cx-22,-tl-16,cx+16,-24],[cx+22,-tl-16,cx-2,-tl*.55]);line(8,shade(O.c1,-.1),[cx-22,-tl-16,cx+16,-24],[cx+22,-tl-16,cx-2,-tl*.55]);line(2.6,dk,[-W*.8,-30,-W*.3,-44],[W*.6,-34,W*.98,-48])}
 if(T==='vest'){for(const s of[[-S-12,-tl-20,cx-10,-tl-20,cx-20,-tl*.4,cx-16,40,-S-12,40],[S+22,-tl-20,cx+12,-tl-20,cx+24,-tl*.4,cx+20,40,S+30+be,40]]){path(g,[[s[0],s[1]],[s[2],s[3]],[s[4],s[5],s[6],s[7]],[s[8],s[9]]]);ink(g,O.c1,3.5)}for(const y of[-tl*.6,-tl*.45])ell(g,cx+34,y,3.2,3.2,'#d8d8d8',0,2);path(g,[[-S*.62,-tl*.62],[-S*.36,-tl*.66],[-S*.4,-tl*.48]]);ink(g,O.c2,2.4)}
 if(T==='cardigan'){path(g,[[cx-15,-tl-20],[cx+17,-tl-20],[cx+13,40],[cx-9,40]]);ink(g,O.c2,3.5);for(const y of[-tl*.74,-tl*.5,-tl*.26])ell(g,cx-15,y,3.8,3.8,'#f0b92c',0,2.2);path(g,[[W*.36,-34],[W*.9,-36],[W*.94,-12],[W*.4,-10]]);ink(g,shade(O.c1,.12),2.6)}
 X.d?.(g,M);g.restore();torso();ink(g,null);
 if(skirt){const s=Math.sin(time*.09)*3-SWAY*30,l=T==='dress'?62:T==='cardigan'?56:44,fl=T==='dress'?26:T==='cardigan'?14:6,sc=X.kc?O[X.kc]:T==='tailleur'||T==='dress'||T==='cardigan'?O.pants:O.skirt;path(g,[[-H-1,-4],[H+be*.6+2,-4],[H+fl,l*.5,H+fl+6+s,l],[0,l+12,-H-fl+s,l],[-H-fl*.6,l*.4,-H-1,-4]]);ink(g,sc);g.save();g.clip();g.fillStyle=shade(sc,-.24);path(g,[[-H-60,-6],[-H*.3,-6],[-H*.5,l*.5,-H*.5+s,l+20],[-H-60,l+20]]);g.fill();g.restore();
  if(T!=='tailleur'){g.strokeStyle=shade(sc,-.42);g.lineWidth=3;g.beginPath();for(const x of[-10,8,24]){g.moveTo(x*.8,8);g.quadraticCurveTo(x*1.1,l*.5,x*1.5+s,l-3)}g.stroke()}}
 else if(T==='boxer'){path(g,[[-H-4,-13],[H+be*.7+4,-15],[H+be*.5+7,18],[2,26],[-H-8,18]]);ink(g,O.c2);path(g,[[-H-5,-15],[H+be*.8+5,-17],[H+be*.7+5,-3],[-H-5,-1]]);ink(g,O.c3||'#fff',3.5)}
 else if(T==='gi'){path(g,[[-H-6,-13],[H+be*.7+6,-15],[H+be*.6+6,-1],[-H-6,1]]);ink(g,O.c2,3.5);path(g,[[cx-4,-6],[cx-16-SWAY*20,30],[cx-6-SWAY*20,33],[cx+3,-2],[cx+14-SWAY*14,28],[cx+22-SWAY*14,24],[cx+8,-8]]);ink(g,O.c2,3)}
 else if(!X.b&&T!=='coat'&&T!=='sweater'&&T!=='hoodie'&&T!=='jacket'){g.fillStyle=INK;path(g,[[-H-2,-1],[H+be*.7+1,-3],[H+be*.6+1,9],[-H-1,11]]);g.fill();g.beginPath();g.roundRect(cx-7,-3,15,12,3);ink(g,'#f0b92c',2.6)}
 X.p?.(g,M);A3.t?.(g,M,accK);
 if(c.acc?.includes('chain')){g.strokeStyle=INK;g.lineWidth=9;g.beginPath();g.moveTo(cx-24,-tl-6);g.quadraticCurveTo(cx,-tl+76,cx+25,-tl-6);g.stroke();g.strokeStyle='#ffcf1f';g.lineWidth=5;g.stroke();ell(g,cx,-tl+40,11,11,'#ffcf1f',0,3.5)}
 if(c.acc?.includes('pearls'))for(let i=0;i<7;i++)ell(g,cx-21+i*7,-tl+2+Math.sin(i/6*Math.PI)*16,4.5,4.5,'#fff',0,2.5);
 if(c.acc?.includes('necklace')){line(2.6,'#f0b92c',[cx-16,-tl-8,cx,-tl+8,cx+16,-tl-8]);ell(g,cx,-tl+16,7,9,'#f0b92c',0,3)}
 if(c.acc?.includes('pin'))ell(g,-S*.24,-tl*.66,5,5,'#ffd400',0,2.5);
 const AK=c.accC||'#e0182d';
 if(c.acc?.includes('medal')){line(8,INK,[cx-20,-tl-8,cx,-tl+36,cx+20,-tl-8]);line(4,AK,[cx-20,-tl-8,cx,-tl+36,cx+20,-tl-8]);ell(g,cx,-tl+46,13,13,'#f0b92c',0,OL);ell(g,cx,-tl+46,6,6,shade('#f0b92c',.4))}
 if(c.acc?.includes('flower')){for(let i=0;i<5;i++)ell(g,-S*.28+Math.cos(i*1.26)*7,-tl+28+Math.sin(i*1.26)*7,6,6,AK,0,2.5);ell(g,-S*.28,-tl+28,4,4,'#ffd400',0,2)}
 g.restore();
 // collo e testa
 const nk=b.nk*(fem?.82:1);g.fillStyle=INK;cap(g,[sh[0]+S*.1,sh[1]+2],[hx-2,hy+30],nk+OL,nk*.9+OL);g.fillStyle=skin;cap(g,[sh[0]+S*.1,sh[1]+2],[hx-2,hy+30],nk,nk*.9);g.fillStyle=shade(skin,-.32);cap(g,[lerp(sh[0]+S*.1,hx,.55),lerp(sh[1],hy+30,.55)],[hx-2,hy+30],nk*.96,nk*.9);
 g.save();g.translate(hx,hy);g.rotate(p[5]+L*.12);g.scale(hs*(1+(o.sq||0)),hs*(1-(o.sq||0)));drawHead(g,c,o.ex,time);if(T==='spazio'){g.fillStyle='rgba(190,235,255,.2)';g.beginPath();g.arc(2,-10,86,0,TAU);g.fill();ink(g,null,4);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=6;g.beginPath();g.arc(2,-10,72,3.7,4.5);g.stroke()}g.restore();
 arm(sF,eF,hF,aF,0,hk[0]);X.sh?.(g,sF[0],sF[1],aw[0],O.c1);if(X.f)onT(X.f);if(A3.f)onT(A3.f);
 if(c.acc?.includes('scarf')||c.acc?.includes('bowtie')){g.save();g.translate(hip[0],hip[1]);g.rotate(L);
 if(c.acc?.includes('scarf')){path(g,[[cx-30,-tl-14],[cx,-tl-4,cx+30,-tl-14],[cx+32,-tl+8],[cx,-tl+18,cx-32,-tl+8]]);ink(g,AK);path(g,[[cx-28,-tl-2],[cx-12,-tl+4],[-30-SWAY*40,-tl+72],[-48-SWAY*40,-tl+64]]);ink(g,AK);line(3,shade(AK,-.3),[-28-SWAY*40,-tl+52,-42-SWAY*40,-tl+48])}
 if(c.acc?.includes('bowtie')){path(g,[[cx,-tl+4],[cx-21,-tl-9],[cx-21,-tl+17]]);ink(g,AK,3.5);path(g,[[cx,-tl+4],[cx+21,-tl-9],[cx+21,-tl+17]]);ink(g,AK,3.5);ell(g,cx,-tl+4,5,6,shade(AK,-.2),0,3)}
 g.restore()}
 g.restore();
}
// Luce sulla sagoma: ombra verso il basso, luce dall'alto e bordo chiaro che stacca dallo sfondo
const LIT={w:820,h:680,x:410,y:530,on:1};
const RIM={salotto:'#ffe9b8',aula:'#fff3d6',tappeto:'#ffd9a8',lido:'#fffbe0',piazza:'#fff0c4',tetti:'#bfe4ff'};
function drawLit(g,c,p,o={}){if(!LIT.on){drawFighter(g,c,p,o);return}
 if(!LIT.a){LIT.a=mk(LIT.w,LIT.h);LIT.b=mk(LIT.w,LIT.h)}const A=LIT.a.getContext('2d'),B=LIT.b.getContext('2d'),W=LIT.w,Hh=LIT.h,z=c.size||1,d=Math.sign(o.flip||1);
 A.setTransform(1,0,0,1,0,0);A.globalCompositeOperation='source-over';A.clearRect(0,0,W,Hh);A.save();A.translate(LIT.x,LIT.y);drawFighter(A,c,p,o);A.restore();
 B.globalCompositeOperation='copy';B.drawImage(LIT.a,0,0);B.globalCompositeOperation='source-in';B.fillStyle=o.rim||'#fff6d8';B.fillRect(0,0,W,Hh);B.globalCompositeOperation='source-over';
 A.globalCompositeOperation='source-atop';let q=A.createLinearGradient(0,LIT.y-190*z,0,LIT.y);q.addColorStop(0,'rgba(30,12,60,0)');q.addColorStop(1,'rgba(30,12,60,.26)');A.fillStyle=q;A.fillRect(0,0,W,Hh);
 q=A.createRadialGradient(LIT.x+90*d,LIT.y-330*z,20,LIT.x+90*d,LIT.y-330*z,250*z);q.addColorStop(0,'rgba(255,240,190,.1)');q.addColorStop(1,'rgba(255,240,190,0)');A.fillStyle=q;A.fillRect(0,0,W,Hh);A.globalCompositeOperation='source-over';
 const e=3.2;for(const[x,y]of[[-e,-e*.6],[e,-e*.6],[0,-e*1.2],[e,e*.5],[-e,e*.5]])g.drawImage(LIT.b,x-LIT.x,y-LIT.y);g.drawImage(LIT.a,-LIT.x,-LIT.y)}
function f_spin(a){return a>0}
function exprOf(f){if(f.st==='hit'||f.st==='launch')return'h';if(f.st==='ko'||f.hp<=0&&f.st==='down')return'k';if(f.st==='down'||f.st==='lose')return'h';if(f.st==='win')return'w';if(f.st==='atk')return'a';return'n'}
// Ritratto su tela
function portrait(cv,c,mode='bust',ex='n',time=0){const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);g.save();
 if(mode==='full'){const s=h/({toque:404,tophat:438,party:424,viking:400}[c.hat?.s]||({quiff:412,bun:400,spiky:400,curly:384}[c.hair?.s]||374))/(c.size||1);g.translate(w*.46,h*.97);g.scale(s,s);drawFighter(g,c,idlePose({c,i:0},time),{ex,time})}
 else{const tall=c.hat?.s==='toque'||c.hair?.s==='bun',s=h/(tall?205:168);g.translate(w*.5,h*(tall?.67:.6));g.scale(s,s);g.save();g.translate(-2,104);const b=c.bulk;path(g,[[-56*b,30],[-54*b,-18,-18,-26],[24,-26],[56*b,-18,58*b,30]]);ink(g,c.out.c1);g.restore();drawHead(g,c,ex)}
 g.restore();if(c.photo){const i=photoImg(c);if(!i.complete)i.addEventListener('load',()=>portrait(cv,c,mode,ex),{once:true})}}
// --- proiettili ---
function drawProj(g,p){g.save();g.translate(p.x,p.y);const t=p.t,s=p.sup?1.25:1;g.scale((p.vx>0?1:-1)*s,s);
 switch(p.art){
  case'carte':for(const[i,x,y]of[[0,-34,12],[1,-16,-12],[2,6,4]]){g.save();g.translate(x,y+Math.sin(t*.4+i)*6);g.rotate(Math.sin(t*.3+i*2)*.5);path(g,[[-17,-22],[17,-22],[17,22],[-17,22]]);ink(g,'#fff',4);g.lineWidth=2.5;g.beginPath();for(const l of[-12,-4,4])g.moveTo(-10,l),g.lineTo(10,l);g.stroke();g.restore()}break;
  case'rosa':g.rotate(Math.sin(t*.3)*.2);g.strokeStyle=INK;g.lineWidth=9;g.beginPath();g.moveTo(-52,0);g.lineTo(0,0);g.stroke();g.strokeStyle='#2f9e44';g.lineWidth=5;g.stroke();for(const[x,y,r]of[[10,-9,14],[10,9,14],[20,0,14]])ell(g,x,y,r,r,'#e0182d',0,3.5);ell(g,15,0,7,7,'#8f0d20');break;
  case'cuore':{const k=1+Math.sin(t*.5)*.08;g.scale(k,k);path(g,[[0,26],[-44,-2,-24,-28,0,-10],[24,-28,44,-2,0,26]]);ink(g,'#ff3f7f');ell(g,-13,-9,5,4,'#fff',-.6);break}
  case'petardo':g.rotate(t*.3);path(g,[[-26,-10],[22,-10],[22,10],[-26,10]]);ink(g,'#e0182d');g.fillStyle='#ffd400';g.fillRect(-8,-10,10,20);g.lineWidth=4;g.beginPath();g.moveTo(22,0);g.quadraticCurveTo(32,-12,38,-4);g.stroke();ell(g,40,-4,7+t%3*2,7+t%3*2,'#ffb300',0,2);break;
  case'padella':g.rotate(t*.35);path(g,[[20,-6],[62,-6],[62,6],[20,6]]);ink(g,'#6b4a2f');ell(g,0,0,28,28,'#3a3f47',0,OL);ell(g,0,0,19,19,'#565d68');break;
  case'fulmine':g.scale(1,1+Math.sin(t)*.12);path(g,[[-50,-8],[4,-28],[-4,-6],[44,-12],[-8,30],[0,4]]);ink(g,'#ffe32e');break;
  case'vinile':g.rotate(t*.5);ell(g,0,0,30,30,'#1d1d24',0,OL);g.strokeStyle='#555';g.lineWidth=2;for(const r of[23,18]){g.beginPath();g.arc(0,0,r,t,t+2);g.stroke()}ell(g,0,0,11,11,'#e0182d');ell(g,0,0,3,3,'#fff');break;
  case'timbro':g.rotate(t*.25);path(g,[[-8,-34],[8,-34],[6,0],[26,4],[26,18],[-26,18],[-26,4],[-6,0]]);ink(g,'#8a5a2c');g.fillStyle='#e0182d';g.fillRect(-25,12,50,7);break;
  case'stella':g.rotate(t*.22);g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?14:33;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();ink(g,'#ffd400');break;
  case'giornale':g.rotate(t*.42);path(g,[[-32,-20],[32,-20],[32,20],[-32,20]]);ink(g,'#f3efe4');g.fillStyle=INK;g.fillRect(-26,-14,52,9);g.fillRect(-26,0,22,14);g.fillStyle='#e0182d';g.fillRect(2,0,24,14);break;

  case'pallone':g.rotate(t*.4);ell(g,0,0,26,26,'#fff',0,OL);g.fillStyle=INK;g.beginPath();for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;g.lineTo(Math.cos(a)*9,Math.sin(a)*9)}g.fill();for(let i=0;i<5;i++){const a=i*TAU/5+Math.PI/2;g.beginPath();g.arc(Math.cos(a)*22,Math.sin(a)*22,6,0,TAU);g.fill()}break;
  case'telefono':g.rotate(Math.sin(t*.3)*.3);g.beginPath();g.roundRect(-16,-28,32,56,7);ink(g,'#2b2b33');g.fillStyle='#22c1c3';g.fillRect(-11,-21,22,36);g.fillStyle='#fff';g.fillRect(-7,-15,14,4);g.fillRect(-7,-7,10,4);ell(g,0,21,3,3,'#888');if(t%8<4){g.fillStyle='#fff8b0';g.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6,q=i%2?10:24;g.lineTo(16+Math.cos(a)*q,-24+Math.sin(a)*q)}g.fill()}break;
  case'nota':for(const[x,y]of[[-16,10],[16,4]]){g.save();g.translate(x,y+Math.sin(t*.4+x)*5);ell(g,0,0,10,8,'#ff5fa2',-.4,OL);g.fillStyle=INK;g.fillRect(6,-36,5,36);g.restore()}g.fillStyle=INK;g.beginPath();g.moveTo(-10,-27+Math.sin(t*.4-16)*5);g.lineTo(27,-33+Math.sin(t*.4+16)*5);g.lineTo(27,-24+Math.sin(t*.4+16)*5);g.lineTo(-10,-18+Math.sin(t*.4-16)*5);g.fill();break;
  case'fiamma':{const k=1+Math.sin(t*.8)*.08;g.scale(k,1/k);path(g,[[26,0],[10,-26,-40,-20,-54,-4],[-34,-4],[-50,10],[-30,8],[-40,22,10,26,26,0]]);ink(g,'#ff7a1f');ell(g,8,0,15,11,'#ffd400');ell(g,12,0,7,5,'#fff');break}
  case'bolla':{const k=1+Math.sin(t*.5)*.1;g.scale(k,1/k);g.fillStyle='rgba(160,230,255,.35)';g.beginPath();g.arc(0,0,27,0,TAU);g.fill();g.strokeStyle=INK;g.lineWidth=3.5;g.stroke();g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(0,0,18,3.6,4.6);g.stroke();break}
  case'asso':g.rotate(t*.35);g.beginPath();g.roundRect(-18,-25,36,50,5);ink(g,'#fff',4);path(g,[[0,8],[-14,-4,-6,-14,0,-6],[6,-14,14,-4,0,8]]);g.fillStyle='#e0182d';g.fill();g.font='16px Titolo';g.fillText('A',-14,-9);break;
  case'mestolo':g.rotate(t*.35);path(g,[[-6,-4],[44,-4],[44,4],[-6,4]]);ink(g,'#a8723f',3.5);path(g,[[-30,-14],[-8,-14],[-8,0,-19,10],[-30,0,-30,-14]]);ink(g,'#c9874a');break;
  case'manubrio':g.rotate(t*.3);path(g,[[-24,-5],[24,-5],[24,5],[-24,5]]);ink(g,'#9aa3ad',3.5);for(const x of[-30,22])g.beginPath(),g.roundRect(x,-18,10,36,3),ink(g,'#3a3f47');for(const x of[-40,32])g.beginPath(),g.roundRect(x,-13,8,26,3),ink(g,'#565d68');break;
  case'microfono':g.rotate(-.6+Math.sin(t*.3)*.2);path(g,[[-6,6],[6,6],[4,46],[-4,46]]);ink(g,'#17130f');ell(g,0,-8,16,16,'#9aa3ad',0,OL);g.strokeStyle='rgba(23,19,15,.6)';g.lineWidth=2;for(const d of[-8,0,8]){g.beginPath();g.moveTo(-14,d-8);g.lineTo(14,d-8);g.stroke()}break;
  case'cornice':g.rotate(Math.sin(t*.25)*.4);g.beginPath();g.rect(-26,-26,52,52);ink(g,'#f0b92c',4);g.beginPath();g.rect(-17,-17,34,34);ink(g,'#bff3ff',3);ell(g,-6,-5,3,3,INK);ell(g,6,-5,3,3,INK);g.lineWidth=3;g.beginPath();g.arc(0,2,8,.3,2.8);g.stroke();break;
  case'faccina':g.rotate(Math.sin(t*.4)*.5);ell(g,0,0,25,25,'#ffd400',0,OL);g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(-13,-9);g.lineTo(-6,-5);g.lineTo(-13,-1);g.moveTo(13,-9);g.lineTo(6,-5);g.lineTo(13,-1);g.stroke();path(g,[[-14,4],[14,4],[12,18,0,18],[-12,18,-14,4]]);ink(g,'#7a1020',3);ell(g,-22,-4,4,7,'#7fe3ff');break;
  case'ghiaccio':g.rotate(t*.2);g.strokeStyle=INK;g.lineWidth=9;g.lineCap='round';for(let p=0;p<2;p++){g.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;g.moveTo(Math.cos(a)*28,Math.sin(a)*28);g.lineTo(-Math.cos(a)*28,-Math.sin(a)*28)}for(let i=0;i<6;i++){const a=i*Math.PI/3,x=Math.cos(a)*17,y=Math.sin(a)*17;g.moveTo(x,y);g.lineTo(x+Math.cos(a+.8)*9,y+Math.sin(a+.8)*9);g.moveTo(x,y);g.lineTo(x+Math.cos(a-.8)*9,y+Math.sin(a-.8)*9)}g.stroke();g.strokeStyle='#bff3ff';g.lineWidth=4.5}break;
 }g.restore()}

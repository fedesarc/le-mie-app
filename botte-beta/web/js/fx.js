// ---------- Effetti speciali: particelle, aura, scia dei colpi, impatto ----------
// c.fx: k particelle, c e c2 colori, aura, scia, imp impatto, q quantità (1-3), w grido sui colpi forti
const AURE={no:'Nessuna',alone:'Alone di luce',fiammata:'Fiammata',elettrica:'Scariche elettriche',raggi:'Raggi rotanti',anelli:'Anelli di energia',retino:'Punti da fumetto',vortice:'Vortice'};
const SCIE={luce:'Luce',fuoco:'Fuoco',elettrica:'Fulmine',arcobaleno:'Arcobaleno',doppia:'Doppio colore',inchiostro:'Inchiostro'};
const IMPATTI={scoppio:'Scoppio',onda:"Onda d'urto",schizzo:'Schizzo di colore',crepa:'Crepa',retino:'Esplosione a punti',saette:'Saette',girandola:'Girandola'};
const KITS={
 incendio:{n:'Incendio',k:'fiamme',c:'#ff5a1f',c2:'#ffd400',aura:'fiammata',scia:'fuoco',imp:'scoppio'},
 temporale:{n:'Temporale',k:'fulmini',c:'#ffe32e',c2:'#5ad1ff',aura:'elettrica',scia:'elettrica',imp:'saette'},
 gala:{n:'Notte di gala',k:'stelle',c:'#ffd400',c2:'#ffffff',aura:'raggi',scia:'luce',imp:'girandola'},
 festa:{n:'Festa di piazza',k:'coriandoli',c:'#ff5fa2',c2:'#22c1c3',aura:'raggi',scia:'arcobaleno',imp:'schizzo'},
 mare:{n:'Fondale marino',k:'bolle',c:'#22c1c3',c2:'#1d6fb8',aura:'vortice',scia:'doppia',imp:'onda'},
 amore:{n:'Romanticone',k:'cuori',c:'#ff3f7f',c2:'#ffc2d8',aura:'anelli',scia:'doppia',imp:'girandola'},
 virus:{n:'Computer impazzito',k:'glitch',c:'#7ad13b',c2:'#ff3f7f',aura:'retino',scia:'doppia',imp:'retino'},
 disco:{n:'Discoteca',k:'note',c:'#b06bff',c2:'#22c1c3',aura:'raggi',scia:'arcobaleno',imp:'onda'},
 bufera:{n:'Bufera di neve',k:'neve',c:'#bfefff',c2:'#5a9fe0',aura:'vortice',scia:'luce',imp:'crepa'},
 giardino:{n:'Giardino fiorito',k:'petali',c:'#ff8fb8',c2:'#fff2f6',aura:'anelli',scia:'doppia',imp:'girandola'},
 sipario:{n:'Sipario di fumo',k:'fumo',c:'#a88be0',c2:'#4a2f7a',aura:'alone',scia:'inchiostro',imp:'onda'},
 officina:{n:'Officina',k:'scintille',c:'#ffb300',c2:'#fff4c2',aura:'elettrica',scia:'fuoco',imp:'crepa'},
 arcade:{n:'Sala giochi',k:'pixel',c:'#22c1c3',c2:'#ff5fa2',aura:'retino',scia:'arcobaleno',imp:'retino'},
 tesoro:{n:'Pioggia di soldi',k:'banconote',c:'#4fae5a',c2:'#ffd400',aura:'raggi',scia:'doppia',imp:'scoppio'},
 stampa:{n:'Tipografia',k:'inchiostro',c:'#2b2b45',c2:'#e0182d',aura:'retino',scia:'inchiostro',imp:'schizzo'},
 autunno:{n:'Vento d’autunno',k:'foglie',c:'#d9691e',c2:'#f0b92c',aura:'vortice',scia:'doppia',imp:'crepa'}
};
const kitOf=k=>Object.values(KITS).find(t=>t.k===k)||KITS.gala;
const kitFx=(t,c,c2)=>({k:t.k,c:c||t.c,c2:c2||t.c2,aura:t.aura,scia:t.scia,imp:t.imp,q:2,w:''});
const fxOf=c=>{const f=c.fx;if(!f)return null;if(f.aura)return f;const t=kitOf(f.k);return{...kitFx(t,f.c),c2:t.c2===f.c?'#ffffff':t.c2,k:f.k}};
const cleanFx=f=>{if(!f||typeof f!=='object'||!own(FX,f.k))return null;const t=kitOf(f.k),c=okC(f.c,t.c);return{k:f.k,c,c2:okC(f.c2,t.c2===c?'#ffffff':t.c2),aura:own(AURE,f.aura)?f.aura:t.aura,scia:own(SCIE,f.scia)?f.scia:t.scia,imp:own(IMPATTI,f.imp)?f.imp:t.imp,q:Math.round(okN(f.q,1,3,2)),w:String(f.w||'').replace(/[<>&\u0000-\u001f]/g,'').slice(0,10)}};
// Anche i lottatori della casa hanno i loro
for(const[id,k]of Object.entries({bruno:'incendio',poltroni:'tesoro',fulvia:'giardino',kevin:'virus',furio:'incendio',nives:'temporale',rombo:'disco',ada:'stampa',tonino:'festa',cavillo:'stampa',lola:'gala',teresa:'amore',ercole:'officina',max:'festa',pixel:'arcade',bislacco:'sipario',ringo:'temporale',galassia:'gala',gelida:'bufera',direttore:'sipario',gino:'officina',mattonella:'autunno',olaf:'temporale',katia:'officina',nevio:'bufera',cerotti:'amore',tex:'autunno',wanda:'gala',ciro:'stampa',greta:'sipario',remo:'mare',zoe:'disco'})){const c=ROSTER.find(r=>r.id===id);if(c)c.fx=kitFx(KITS[k])}
const SHAPES={fiamme:'flame',fulmini:'bolt',stelle:'star',coriandoli:'conf',bolle:'bubble',cuori:'heart',glitch:'glitch',note:'note',neve:'snow',petali:'petal',fumo:'smoke',scintille:'spark',pixel:'pixel',banconote:'cash',inchiostro:'ink',foglie:'leaf'};
const RISE={fiamme:-.18,bolle:-.16,fumo:-.09,cuori:-.05,neve:.05,petali:.05,foglie:.07,coriandoli:.22,scintille:.38,pixel:.12,banconote:.09,inchiostro:.42};
const RAINBOW=['#e0182d','#ff9d1f','#ffe32e','#4fc54a','#2f9be0','#9b5fe0'];
const oldFx=View.prototype.fxDraw;
Object.assign(View.prototype,{
 fxP(fx,x,y,vx,vy,l=26){const sh=SHAPES[fx.k];if(!sh||this.px.length>280)return;this.px.push({x,y,vx,vy,l,m:l,shape:sh,c:fx.k==='coriandoli'?pick([...RAINBOW,fx.c]):Math.random()<.32&&fx.c2?fx.c2:fx.c,c2:fx.c2||'#fff',r:9+Math.random()*10,g:RISE[fx.k]||0,rot:Math.random()*6,vr:(Math.random()-.5)*(fx.k==='foglie'||fx.k==='petali'||fx.k==='banconote'?.22:.4),s:Math.random()*6})},
 fxBurst(fx,x,y,n,pw=1){n=Math.round(n*[0,.6,1,1.7][fx.q||2]);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(3+Math.random()*8)*pw;this.fxP(fx,x,y,Math.cos(a)*v,Math.sin(a)*v-2,22+Math.random()*16)}},
 fxAdd(type,x,y,r,l,fx,o){this.px.push({x,y,vx:0,vy:0,g:0,l,m:l,shape:'i_'+type,r,c:fx.c,c2:fx.c2||'#fff',rot:0,vr:0,s:Math.random()*6,...o})},
 impact(att,x,y,h){const fx=att&&fxOf(att.c),r=[36,58,84][h];if(!fx){this.star(x,y,r*.92,h?'#ffd400':'#fff',h?'#e0182d':'#ffb300');return}
  if(fx.imp==='scoppio'){this.star(x,y,r,fx.c2,fx.c);if(h)this.fxAdd('onda',x,y,r*1.3,12,fx)}else{this.fxAdd(fx.imp,x,y,r*1.15,h>1?17:12,fx);this.star(x,y,r*.5,'#fff',fx.c)}
  this.fxBurst(fx,x,y,[4,8,17][h],h>1?1.2:.8)},
 fxDraw(g,p){if(p.l<=0)return;const k=clamp(p.l/p.m,0,1),S=p.shape;if(!S.startsWith('i_')&&['flame','bolt','star','conf','bubble','heart','glitch','note'].includes(S))return oldFx.call(this,g,p);
  g.save();g.translate(p.x,p.y);g.lineJoin=g.lineCap='round';g.strokeStyle=INK;g.lineWidth=2.5;const r=p.r*(.5+k*.7),R=p.r,u=1-k,o=1-(1-u)**3;
  if(!S.startsWith('i_')){g.rotate(p.rot+=p.vr);g.globalAlpha=Math.min(1,k*1.7);g.fillStyle=p.c;g.beginPath()}
  switch(S){
   case'snow':g.strokeStyle=INK;for(let q=0;q<2;q++){g.lineWidth=q?2.6:6;g.strokeStyle=q?p.c:INK;g.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;g.moveTo(Math.cos(a)*r,Math.sin(a)*r);g.lineTo(-Math.cos(a)*r,-Math.sin(a)*r)}g.stroke()}break;
   case'petal':g.moveTo(0,-r*1.2);g.quadraticCurveTo(r*1.1,-r*.2,0,r);g.quadraticCurveTo(-r*1.1,-r*.2,0,-r*1.2);g.fill();g.stroke();g.lineWidth=1.6;g.strokeStyle=shade(p.c,-.3);g.beginPath();g.moveTo(0,-r*.6);g.lineTo(0,r*.6);g.stroke();break;
   case'leaf':g.moveTo(0,-r*1.4);g.quadraticCurveTo(r*1.2,-r*.4,0,r);g.quadraticCurveTo(-r*1.2,-r*.4,0,-r*1.4);g.fill();g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(0,-r*.9);g.lineTo(0,r*1.5);g.moveTo(0,0);g.lineTo(r*.4,-r*.35);g.moveTo(0,r*.3);g.lineTo(-r*.4,-r*.05);g.stroke();break;
   case'smoke':{const z=R*(.8+u*1.5);g.globalAlpha=k*.6;for(const[a,b,q]of[[0,0,1],[z*.6,z*.2,.7],[-z*.6,z*.15,.72],[0,-z*.5,.66]]){g.beginPath();g.arc(a,b,z*.62*q,0,TAU);g.fill()}break}
   case'spark':{g.rotate(-p.rot+Math.atan2(p.vy,p.vx));const L=10+Math.hypot(p.vx,p.vy)*2.6;for(const[c,w]of[[p.c,6],['#fff',2.4]]){g.strokeStyle=c;g.lineWidth=w*Math.max(.3,k);g.beginPath();g.moveTo(-L,0);g.lineTo(0,0);g.stroke()}break}
   case'pixel':{g.rotate(-p.rot);const z=Math.round(R*(.4+k*.7)/4)*4+4,X=0;g.fillStyle=INK;g.fillRect(X-z/2-3,-z/2-3,z+6,z+6);g.fillStyle=p.c;g.fillRect(X-z/2,-z/2,z,z);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(-z/2,-z/2,z/2.5,z/2.5);break}
   case'cash':g.scale(1,.35+.65*Math.abs(Math.sin(p.l*.22+p.s)));g.rect(-r*1.5,-r*.8,r*3,r*1.6);g.fill();g.stroke();g.lineWidth=2;g.strokeStyle=shade(p.c,-.45);g.strokeRect(-r*1.15,-r*.5,r*2.3,r);g.beginPath();g.arc(0,0,r*.36,0,TAU);g.stroke();break;
   case'ink':g.rotate(-p.rot+Math.atan2(p.vy,p.vx));g.ellipse(0,0,r*(.8+Math.min(1,Math.hypot(p.vx,p.vy)*.09)),r*.55,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(r*.2,-r*.2,r*.2,r*.11,0,0,TAU);g.fill();break;
   case'i_onda':for(const[c,w,z]of[[INK,16,1],[p.c,10,1],[p.c2,4,.86]]){g.globalAlpha=k;g.strokeStyle=c;g.lineWidth=w*k+1;g.beginPath();g.ellipse(0,0,R*(.3+o*1.25)*z,R*(.3+o*1.25)*z*(p.flat||1),0,0,TAU);g.stroke()}break;
   case'i_schizzo':{g.globalAlpha=Math.min(1,k*2);const z=R*(.45+o*.6);for(const[c,e]of[[INK,5],[p.c,0]]){g.fillStyle=c;g.beginPath();for(let i=0;i<=22;i++){const a=i/22*TAU,q=z*(i%2?.62:1+.35*Math.sin(p.s+i*2.7));g.lineTo(Math.cos(a)*(q+e),Math.sin(a)*(q+e))}g.closePath();g.fill();for(let i=0;i<6;i++){const a=p.s+i*1.05,d=z*(1.25+.3*Math.sin(i*3));g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d,R*.11*(1+i%3*.4)+e,0,TAU);g.fill()}}g.fillStyle=p.c2;g.beginPath();g.arc(-z*.15,-z*.15,z*.32,0,TAU);g.fill();break}
   case'i_crepa':g.globalAlpha=Math.min(1,k*2.2);for(const[c,w]of[[INK,11],[p.c,5.5],['#fff',2]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<7;i++){const a=p.s+i*TAU/7,L=R*(.5+o*.9)*(1+.3*Math.sin(i*4+p.s));g.moveTo(Math.cos(a)*R*.16,Math.sin(a)*R*.16);for(let j=1;j<=3;j++){const b=a+(j%2?.22:-.16),d=L*j/3;g.lineTo(Math.cos(b)*d,Math.sin(b)*d)}}g.stroke()}break;
   case'i_retino':{const z=R*(.4+o);for(let q=0;q<3;q++)for(let i=0,n=8+q*6;i<n;i++){const a=i/n*TAU+q*.2,d=z*(.35+q*.32),s=R*.13*(1.15-q*.25)*Math.min(1,k*1.8);g.fillStyle=INK;g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d,s+3,0,TAU);g.fill();g.fillStyle=q%2?p.c2:p.c;g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d,s,0,TAU);g.fill()}break}
   case'i_saette':g.globalAlpha=Math.min(1,k*2.2);for(let i=0;i<7;i++){g.save();g.rotate(p.s+i*TAU/7+Math.sin(p.l)*.05);const L=R*(.7+o*.75)*(i%2?.72:1);path(g,[[R*.14,-R*.1],[L*.5,-R*.13],[L*.45,-R*.01],[L,-R*.05],[L*.42,R*.14],[L*.48,R*.03],[R*.14,R*.08]]);ink(g,i%2?p.c2:p.c,3.5);g.restore()}break;
   case'i_girandola':g.rotate(p.s+u*1.6);g.globalAlpha=Math.min(1,k*2);for(let i=0;i<8;i++){g.save();g.rotate(i*TAU/8);g.translate(R*(.3+o*.75),0);g.scale(1,.8);const z=R*.24*(.4+k*.8);g.rotate(Math.PI/2);if(i%2){g.beginPath();for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,q=j%2?z*.45:z;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();ink(g,p.c2,3)}else{g.beginPath();g.ellipse(0,0,z*.42,z,0,0,TAU);ink(g,p.c,3)}g.restore()}break}
  g.restore()},
 // Aura dietro il lottatore; pw da 0 a 1
 aura(g,fx,T,pw,z,seed){if(fx.aura==='no'||pw<=0)return;g.save();g.scale(z,z);g.translate(0,-145);g.lineJoin=g.lineCap='round';const c=fx.c,c2=fx.c2||'#fff';
  const gl=(r,a)=>{const q=g.createRadialGradient(0,0,20,0,0,r);q.addColorStop(0,c+Math.round(a*255).toString(16).padStart(2,'0'));q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(-r,-r,r*2,r*2)};gl(fx.aura==='alone'?235+Math.sin(T*.2)*14:205,(fx.aura==='alone'?.85:.5)*pw);g.globalAlpha*=pw;
  if(fx.aura==='alone'){g.strokeStyle=c2;g.lineWidth=5;g.beginPath();g.ellipse(0,0,112+Math.sin(T*.2)*6,178+Math.sin(T*.2)*6,0,0,TAU);g.stroke()}
  if(fx.aura==='fiammata')for(const[col,s]of[[INK,1.035],[c,1],[c2,.8]]){g.fillStyle=col;g.beginPath();g.moveTo(-58*s,148);const n=9;for(let i=0;i<n;i++){const x0=-104+i*208/n,x1=x0+208/n,h=1-Math.abs((i+.5)/n*2-1),top=60-h*265-Math.sin(T*.33+i*2.1+seed)*26-(i%2?34:0);g.quadraticCurveTo((x0-6)*s,(142+top)/2*s,((x0+x1)/2+Math.sin(T*.25+i)*9)*s,top*s);if(i===n-1)g.quadraticCurveTo((x1+6)*s,(top+120)/2*s,58*s,148);else g.quadraticCurveTo((x1+2)*s,(top+90)/2*s,x1*s,(55-h*130)*s)}g.closePath();g.fill()}
  if(fx.aura==='elettrica')for(const[col,w]of[[INK,9],[c,5],['#fff',1.8]]){g.strokeStyle=col;g.lineWidth=w;for(let j=0;j<4;j++){const st=Math.floor(T/4)+j*7+seed,R=(n)=>{const v=Math.sin((st*12.9898+n*78.233))*43758.5453;return v-Math.floor(v)},a0=j*TAU/4+R(1)*1.2;g.beginPath();for(let i=0;i<=6;i++){const a=a0+i*.19,q=1+(R(i+3)-.5)*.34;g.lineTo(Math.cos(a)*118*q,Math.sin(a)*176*q)}g.stroke()}}
  if(fx.aura==='raggi'){g.save();g.rotate(T*.018);for(let i=0;i<14;i++){g.rotate(TAU/14);g.fillStyle=i%2?c:c2;g.globalAlpha=pw*(i%2?.62:.45);g.beginPath();g.moveTo(0,0);g.lineTo(228,-23);g.lineTo(228,23);g.fill()}g.restore()}
  if(fx.aura==='anelli')for(let i=0;i<4;i++){const u=((T*.016+i/4)%1),y=140-u*300,w=118*(1-.35*u);for(const[col,lw]of[[INK,11],[i%2?c2:c,6]]){g.globalAlpha=pw*Math.sin(u*Math.PI);g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.ellipse(0,y,w,w*.24,0,0,TAU);g.stroke()}}
  if(fx.aura==='retino')for(let y=-190;y<=140;y+=25)for(let x=-150+((y+190)/25%2)*12;x<=150;x+=25){const d=Math.hypot(x/150,y/190),s=10*(1-d)+3*Math.sin(T*.16-d*7);if(d<1&&s>1){g.fillStyle=(x+y)%50?c:c2;g.beginPath();g.arc(x,y,s,0,TAU);g.fill()}}
  if(fx.aura==='vortice')for(let i=0;i<6;i++){const y=130-i*52,w=66+i*15,a=T*.17+i*1.1;for(const[col,lw]of[[INK,12],[i%2?c2:c,7]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.ellipse(Math.sin(a)*9,y,w,w*.26,0,a,a+3.7);g.stroke()}}
  g.restore()},
 trailDraw(g,f,A){const t=A.tr;if(!t||t.length<3)return;const heavy=MV[f.mv]?.lt?0:1,fx=fxOf(f.c),s=fx?.scia||'luce',c=fx?.c||(heavy?'#ffe07a':'#ffffff'),c2=fx?.c2||'#fff',n=t.length,W=heavy?46:27;g.save();g.lineCap=g.lineJoin='round';
  const rib=(col,w,al,off=0)=>{g.fillStyle=col;g.globalAlpha=al;const L=[],R=[];for(let i=0;i<n;i++){const a=t[Math.max(0,i-1)],b=t[Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=i/(n-1),q=w*.5*k,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,x=t[i][0]+nx*off*k,y=t[i][1]+ny*off*k;L.push([x+nx*q,y+ny*q]);R.push([x-nx*q,y-ny*q])}g.beginPath();L.concat(R.reverse()).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
  if(s==='arcobaleno')RAINBOW.forEach((q,i)=>rib(q,W/4,.85,(i-2.5)*W/5.4));
  else if(s==='doppia'){rib(c,W*.62,.75,-W*.24);rib(c2,W*.62,.75,W*.24);rib('#fff',W*.16,.9)}
  else if(s==='inchiostro'){rib(INK,W*1.05,.8);rib(c,W*.72,.95);rib(c2,W*.2,.9,-W*.12)}
  else if(s==='fuoco'){rib(c,W*1.15,.55);rib(c2,W*.68,.8);rib('#fff',W*.24,.9);if(fx&&this.time%2<1&&!(f.hs>0)){const e=t[n-1];this.px.length<260&&this.px.push({x:e[0],y:e[1],vx:(Math.random()-.5)*3,vy:-1.5,l:15,m:15,shape:'flame',c,r:8+Math.random()*9,g:-.12,rot:0,vr:0})}}
  else if(s==='elettrica'){rib(c,W*.8,.35);for(const[q,w]of[[INK,9],[c,5.5],['#fff',2]]){g.globalAlpha=1;g.strokeStyle=q;g.lineWidth=w;g.beginPath();t.forEach((p,i)=>{const j=i&&i<n-1?(i%2?1:-1)*W*.34*Math.abs(Math.sin(Math.floor(this.time/2)*1.7+i)):0,a=t[Math.max(0,i-1)],d=Math.hypot(p[0]-a[0],p[1]-a[1])||1;g.lineTo(p[0]-(p[1]-a[1])/d*j,p[1]+(p[0]-a[0])/d*j)});g.stroke()}}
  else{rib(c,W,.4);rib('#ffffff',W*.45,.65)}g.restore()},
 // Oggetti lanciati: alone colorato e scia di particelle
 projFx(g,p){const c=this.m.chars?.[p.o]||this.m.fs[p.o]?.c,fx=c&&fxOf(c);if(!fx)return;const y=p.y+GROUND,R=p.sup?78:60,q=g.createRadialGradient(p.x,y,6,p.x,y,R);q.addColorStop(0,fx.c+'b0');q.addColorStop(1,fx.c+'00');g.fillStyle=q;g.fillRect(p.x-R,y-R,R*2,R*2);if(Math.random()<.3*(fx.q||2))this.fxP(fx,p.x-Math.sign(p.vx)*20,y+(Math.random()-.5)*34,-p.vx*.12,(Math.random()-.5)*2,18)},
 // Linee di velocità dietro la super
 superBg(g){const s=this.sup,f=this.m.fs[s?s.i:-1];if(!f)return;const fx=fxOf(f.c)||{c:'#ffd400',c2:'#e0182d'},x=f.x-this.cam,y=GROUND+f.y-150;g.save();g.translate(x,y);for(let i=0;i<40;i++){const v=Math.sin(i*91.7+Math.floor(this.time/3)*13.1)*43758.5,h=v-Math.floor(v),a=i/40*TAU+h*.1,r0=190+h*150;g.fillStyle=i%3?fx.c:fx.c2;g.globalAlpha=.5+h*.4;g.beginPath();g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(Math.cos(a-.018)*1500,Math.sin(a-.018)*1500);g.lineTo(Math.cos(a+.018)*1500,Math.sin(a+.018)*1500);g.fill()}g.restore()}
});
// ---------- Anteprima animata nell'editor: una vera azione di gioco contro il televisore ----------
const FxDemo={act:'colpo',
 start(cv,get){this.stop();const g=cv.getContext('2d');let m,v,t=0,last=performance.now(),acc=0,cid=null;
  const reset=c=>{m=new Match({chars:[c,TV],teamOf:[0,1],time:0,startMp:100});m.phase='fight';m.evs=[];v=new View(m,'tetti');v.mute=1;v.hud=()=>{};m.fs[0].x=800;m.fs[1].x=960;v.cam=880-VW/2;t=0;cid=c};
  const run=now=>{this.raf=requestAnimationFrame(run);const c=get();if(!c||!cv.offsetParent)return;if(c!==cid)reset(c);acc=Math.min(50,acc+now-last);last=now;const pl=Snd.play;Snd.play=()=>{};try{
    while(acc>=1000/60){acc-=1000/60;const a=m.fs[0],b=m.fs[1],far=this.act==='speciale'?300:135;t++;if(t%130===1){a.x=880-far/2;b.x=880+far/2;a.y=b.y=0;a.vx=b.vx=0;a.dir=1;a.st=this.act==='vittoria'?'win':'idle';a.t=0;m.pj=[];v.txt=[]}a.hp=b.hp=1000;a.mp=100;m.clock=999;
     if(this.act==='vittoria'){a.st='win';a.t++;continue}const k=t%130,i=this.act==='colpo'?(k===24?B.HP:k===70?B.HK:0):this.act==='speciale'?(k===24?B.SP:0):(k===24?B.SP|B.HP:0);m.step([i,0])}
    const K=cv.width/900;g.save();g.setTransform(K,0,0,K,-190*K,-(690-cv.height/K)*K);v.draw(g,1,1);g.restore()}catch(e){if(!this.err){this.err=1;console.error(e)}}finally{Snd.play=pl}};
  this.raf=requestAnimationFrame(run);this.again=()=>{t=0}},
 stop(){cancelAnimationFrame(this.raf)}};

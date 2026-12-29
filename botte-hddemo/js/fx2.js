// ---------- Aure, scie e impatti in più ----------
Object.assign(AURE,{boreale:'Aurora boreale',cristalli:'Cristalli di ghiaccio',ombra:'Ombra viva',orbite:'Pianeti in orbita',onde:'Onde sonore',petali:'Petali al vento',fumo:'Nube di fumo',dorata:'Pioggia dorata'});
Object.assign(SCIE,{ghiaccio:'Schegge di ghiaccio',stelline:'Polvere di stelle',cuori:'Cuoricini',pixel:'Quadretti',veleno:'Gocce di veleno',nastro:'Nastro da ginnastica',eco:'Immagini in eco'});
Object.assign(IMPATTI,{vetro:'Vetro infranto',nuvola:'Nuvola di polvere',cuore:'Cuore spezzato',spuntoni:'Spuntoni di ghiaccio',esclama:'Punto esclamativo',pugnone:'Pugno gigante',bersaglio:'Bersaglio',fiore:'Fiore che sboccia',graffi:'Artigliata'});
Object.assign(KITS,{
 polo:{n:'Notte polare',k:'neve',c:'#5affc8',c2:'#8f7bff',aura:'boreale',scia:'ghiaccio',imp:'spuntoni'},
 tenebre:{n:'Tenebre',k:'fumo',c:'#5a2f9a',c2:'#e0182d',aura:'ombra',scia:'eco',imp:'vetro'},
 cosmo:{n:'Cosmo',k:'stelle',c:'#7f8bff',c2:'#ffd400',aura:'orbite',scia:'stelline',imp:'bersaglio'},
 concerto:{n:'Concerto dal vivo',k:'note',c:'#ff3f7f',c2:'#ffd400',aura:'onde',scia:'nastro',imp:'esclama'},
 primavera:{n:'Primavera',k:'petali',c:'#ff8fb8',c2:'#7ad13b',aura:'petali',scia:'nastro',imp:'fiore'},
 saloon:{n:'Polverone',k:'fumo',c:'#c9a878',c2:'#fff3d0',aura:'fumo',scia:'doppia',imp:'nuvola'},
 palude:{n:'Palude',k:'bolle',c:'#7ad13b',c2:'#7a3ea1',aura:'fumo',scia:'veleno',imp:'schizzo'},
 jackpot:{n:'Jackpot',k:'banconote',c:'#ffd400',c2:'#ffffff',aura:'dorata',scia:'stelline',imp:'pugnone'},
 addio:{n:'Cuore spezzato',k:'cuori',c:'#ff3f7f',c2:'#8a1f4a',aura:'anelli',scia:'cuori',imp:'cuore'},
 ottobit:{n:'Otto bit',k:'pixel',c:'#7ad13b',c2:'#ffe32e',aura:'retino',scia:'pixel',imp:'retino'}
});
{const a0=View.prototype.aura,t0=View.prototype.trailDraw,d0=View.prototype.fxDraw,cry=(g,x,y,a,l,w,c)=>{g.save();g.translate(x,y);g.rotate(a);path(g,[[-w,0],[-w*.7,-l*.72],[0,-l],[w*.7,-l*.7],[w,0]]);ink(g,c,3);g.fillStyle='rgba(255,255,255,.6)';path(g,[[-w*.4,-l*.12],[-w*.3,-l*.66],[0,-l*.86],[-w*.05,-l*.12]]);g.fill();g.restore()};
Object.assign(View.prototype,{
 aura(g,fx,T,pw,z,seed){const N={boreale:1,cristalli:1,ombra:1,orbite:1,onde:1,petali:1,fumo:1,dorata:1};if(!N[fx.aura]){a0.call(this,g,fx,T,pw,z,seed);return}
  a0.call(this,g,{...fx,aura:'_'},T,pw*.8,z,seed);if(pw<=0)return;g.save();g.scale(z,z);g.translate(0,-145);g.globalAlpha*=pw;g.lineCap=g.lineJoin='round';const c=fx.c,c2=fx.c2||'#fff',A=g.globalAlpha;
  switch(fx.aura){
   case'boreale':for(let j=0;j<3;j++){const col=[c,c2,shade(c,.4)][j],q=g.createLinearGradient(0,-210,0,130);q.addColorStop(0,col+'00');q.addColorStop(.45,col+'cc');q.addColorStop(1,col+'00');g.fillStyle=q;g.beginPath();const X=x=>x+Math.sin(T*.05+j*2+x*.02)*18;for(let i=0;i<=10;i++){const x=-150+i*30;g.lineTo(X(x),-150+j*26+Math.sin(T*.07+i*.8+j)*24)}for(let i=10;i>=0;i--){const x=-150+i*30;g.lineTo(X(x)*.86,110+Math.sin(T*.06+i*.6+j*2)*20)}g.fill()}break;
   case'cristalli':for(let i=0;i<9;i++){const x=-122+i*30.5,h=Math.abs(i-4);cry(g,x,150,(i-4)*.17,92+h*24+Math.sin(T*.1+i)*7,13+i%2*4,i%2?c2:c)}break;
   case'ombra':g.fillStyle='rgba(16,8,30,.8)';for(let j=0;j<2;j++){const P=[];for(let i=0;i<30;i++){const a=i/30*TAU,r=1+Math.sin(a*5+T*.12+j*2)*.1+Math.sin(a*8-T*.17)*.08;P.push([Math.cos(a)*(j?100:124)*r,Math.sin(a)*(j?160:186)*r])}smooth(g,P,true);g.fill();g.fillStyle=c+'88'}for(const s of[-1,1]){ell(g,s*24,-196+Math.sin(T*.1)*4,11,5,c2,s*.3);}break;
   case'orbite':g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=3;for(let i=0;i<3;i++){const r=[-.35,.3,0][i],w=140+i*18,a=T*(.05+i*.012)+i*2.1;g.save();g.rotate(r);g.beginPath();g.ellipse(0,0,w,48+i*12,0,0,TAU);g.stroke();const x=Math.cos(a)*w,y=Math.sin(a)*(48+i*12);ell(g,x,y,[17,12,14][i],[17,12,14][i],[c,c2,shade(c,.45)][i],0,4);if(!i){g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.ellipse(x,y,27,7,.3,0,TAU);g.stroke();g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=3}g.restore()}break;
   case'onde':for(let i=0;i<4;i++){const u=(T*.02+i/4)%1;g.globalAlpha=A*(1-u);for(const[k,w]of[[INK,12],[i%2?c2:c,7]]){g.strokeStyle=k;g.lineWidth=w;for(const s of[0,Math.PI]){g.beginPath();g.arc(0,0,70+u*130,s-.75,s+.75);g.stroke()}}}g.globalAlpha=A;for(let i=0;i<9;i++){const h=26+Math.abs(Math.sin(T*.2+i*1.3))*66;g.beginPath();g.rect(-122+i*28,150-h,20,h);ink(g,i%2?c:c2,3)}break;
   case'petali':for(let i=0;i<16;i++){const u=((T*.008+i*.137)%1),a=T*.05+i*1.9,y=140-u*320,w=122*(1-.25*u);g.save();g.translate(Math.cos(a)*w,y+Math.sin(a)*20);g.rotate(a*1.4);g.globalAlpha=A*Math.sin(u*Math.PI);path(g,[[0,-15],[14,-3,0,13],[-14,-3,0,-15]]);ink(g,i%3?c:c2,2.8);g.restore()}break;
   case'fumo':for(let i=0;i<14;i++){const u=((T*.007+i/14)%1),x=Math.sin(i*2.4+T*.02)*96;g.globalAlpha=A*(1-u)*.72;ell(g,x*(1+u*.35),140-u*290,30+u*40,28+u*34,i%3?c:c2)}break;
   case'dorata':for(let i=0;i<20;i++){const u=((T*.017+i*.173)%1),x=Math.sin(i*7.7)*128,y=-205+u*350,w=11*Math.abs(Math.cos(T*.14+i));g.globalAlpha=A*Math.min(1,(1-u)*4);ell(g,x,y,w+2.5,12,i%4?'#ffd400':c2,0,3.2);if(w>5)ell(g,x,y,w*.45,7,'#fff3a8')}break}
  g.restore()},
 trailDraw(g,f,A){const fx=fxOf(f.c),s=fx?.scia,t=A.tr;if(!['ghiaccio','stelline','cuori','pixel','veleno','nastro','eco'].includes(s)){t0.call(this,g,f,A);return}if(!t||t.length<3)return;const H=MV[f.mv]?.lt?0:1,n=t.length,W=H?46:28,c=fx.c,c2=fx.c2;g.save();g.lineCap=g.lineJoin='round';
  if(s==='nastro'){for(const[k,w]of[[INK,H?19:13],[c,H?12:8],[c2,H?4:3]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();t.forEach((p,i)=>{const o=Math.sin(i*1.5+this.time*.5)*W*.34*(1-i/n);g.lineTo(p[0],p[1]+o)});g.stroke()}}
  else if(s==='eco'){for(let i=0;i<n;i++){const k=i/(n-1);g.globalAlpha=.16+k*.44;ell(g,t[i][0],t[i][1],W*(.24+k*.32),W*(.24+k*.32),i%2?c2:c,0,3)}}
  else for(let i=1;i<n;i++){const k=i/(n-1),p=t[i],a=Math.atan2(p[1]-t[i-1][1],p[0]-t[i-1][0]),r=W*(.2+k*.34);g.save();g.translate(p[0]+Math.sin(i*9.1)*W*.2,p[1]+Math.cos(i*7.3)*W*.2);g.globalAlpha=.4+k*.6;const col=i%2?c:c2;
   if(s==='ghiaccio'){g.rotate(a+Math.PI/2+Math.sin(i*5)*.5);path(g,[[-r*.42,r*.6],[0,-r*1.3],[r*.42,r*.6]]);ink(g,col,3)}
   if(s==='stelline'){g.rotate(this.time*.1+i);g.beginPath();for(let j=0;j<8;j++){const b=j*Math.PI/4,q=j%2?r*.32:r;g.lineTo(Math.cos(b)*q,Math.sin(b)*q)}g.closePath();ink(g,col,2.8)}
   if(s==='cuori'){const z=r/20;g.scale(z,z);g.beginPath();g.moveTo(0,16);g.bezierCurveTo(-28,-4,-10,-24,0,-7);g.bezierCurveTo(10,-24,28,-4,0,16);ink(g,col,3.4)}
   if(s==='pixel'){const z=Math.round(r/4)*4+4;g.beginPath();g.rect(-z/2,-z/2,z,z);ink(g,col,3)}
   if(s==='veleno'){path(g,[[0,-r*1.2],[r*.9,r*.1,0,r*.75],[-r*.9,r*.1,0,-r*1.2]]);ink(g,col,3);ell(g,-r*.18,r*.18,r*.15,r*.2,'rgba(255,255,255,.7)')}g.restore()}
  g.restore()},
 fxDraw(g,p){const N=['i_vetro','i_nuvola','i_cuore','i_spuntoni','i_esclama','i_pugnone','i_bersaglio','i_fiore','i_graffi'];if(!N.includes(p.shape)){d0.call(this,g,p);return}if(p.l<=0)return;const k=clamp(p.l/p.m,0,1),u=1-k,o=1-(1-u)**3,R=p.r;g.save();g.translate(p.x,p.y);g.lineCap=g.lineJoin='round';g.globalAlpha=Math.min(1,k*2.4);
  switch(p.shape){
   case'i_graffi':{g.rotate(-.62);for(let i=0;i<4;i++){const q=clamp(o*1.5-i*.12,0,1),x=(i-1.5)*R*.34,l=R*(1.15-Math.abs(i-1.5)*.2)*q,w=R*.10*k;if(q<=0)continue;path(g,[[x-w,-l],[x+w*1.6,-l*.2],[x+w,l],[x-w*1.2,l*.1]]);ink(g,i%2?p.c2:p.c,5);g.fillStyle='#fff';path(g,[[x-w*.3,-l*.8],[x+w*.6,-l*.1],[x+w*.2,l*.8],[x-w*.4,0]]);g.fill()}break}
   case'i_vetro':for(let i=0;i<11;i++){const a=p.s+i*TAU/11,d=R*(.15+o*.95)*(1+.25*Math.sin(i*5)),z=R*.26*(1-u*.4);g.save();g.translate(Math.cos(a)*d,Math.sin(a)*d+u*u*R*.4);g.rotate(a+u*3*(i%2?1:-1));path(g,[[-z*.5,z*.6],[z*.1,-z*1.1],[z*.6,z*.4]]);ink(g,i%3?'#dff6ff':p.c,2.8);g.restore()}break;
   case'i_nuvola':for(let q=0;q<2;q++)for(let i=0;i<9;i++){const a=p.s+i*TAU/9,d=R*(.28+o*.5),z=R*(.36-.1*u);ell(g,Math.cos(a)*d,Math.sin(a)*d*.8,z,z,i%3?p.c:p.c2,0,q?0:4.5)}ell(g,0,0,R*.4,R*.36,p.c);break;
   case'i_cuore':{const z=R/26*(.7+o*.5);for(const s of[-1,1]){g.save();g.translate(s*o*R*.3,u*u*R*.35);g.rotate(s*u*.55);g.scale(z,z);g.beginPath();g.moveTo(0,22);g.lineTo(s*5,12);g.lineTo(-s*3,4);g.lineTo(s*5,-3);g.lineTo(0,-10);g.bezierCurveTo(s*14,-32,s*40,-6,0,22);ink(g,s<0?p.c:shade(p.c,.18),4/z*1.1);g.restore()}break}
   case'i_spuntoni':for(let i=0;i<10;i++)cry(g,0,0,p.s*.2+i*TAU/10,R*(.5+o*.75)*(i%2?.7:1),R*.13,i%2?p.c2:p.c);break;
   case'i_esclama':{const z=R/40*(1.2-.2*o)*(u<.15?.6+u*2.7:1);g.rotate(-.12+Math.sin(p.l)*.03);g.scale(z,z);path(g,[[-15,-46],[17,-48],[9,10],[-7,11]]);ink(g,p.c,6);ell(g,1,29,11,11,p.c,0,6);g.fillStyle=p.c2;path(g,[[-8,-39],[0,-40],[-1,0],[-4,0]]);g.fill();break}
   case'i_pugnone':{const z=R*.5*(.6+o*.75);g.rotate(-.1);g.fillStyle=p.c2;for(let i=0;i<12;i++){g.save();g.rotate(i*TAU/12);path(g,[[z*1.2,-5],[z*(1.7+o*.5),0],[z*1.2,5]]);g.fill();g.restore()}hand(g,0,0,p.c,z,0,'f');break}
   case'i_bersaglio':for(let i=0;i<4;i++)ell(g,0,0,R*(1-i*.25)*(.4+o*.7),R*(1-i*.25)*(.4+o*.7),i%2?'#fff':p.c,0,i?0:4.5);g.strokeStyle=INK;g.lineWidth=4;g.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/2+u*.8;g.moveTo(Math.cos(a)*R*.5,Math.sin(a)*R*.5);g.lineTo(Math.cos(a)*R*1.35,Math.sin(a)*R*1.35)}g.stroke();break;
   case'i_fiore':for(const[m,s,c]of[[8,1,p.c],[8,.64,p.c2]])for(let i=0;i<m;i++){g.save();g.rotate(p.s*.3+i*TAU/m+(s<1?.4:0)+u*.5);path(g,[[0,0],[R*.34*s,-R*(.45+o*.35)*s,0,-R*(.55+o*.6)*s],[-R*.34*s,-R*(.45+o*.35)*s,0,0]]);ink(g,c,3.2);g.restore()}ell(g,0,0,R*.18,R*.18,'#ffd400',0,3.2);break}
  g.restore()}})}
// Effetti dei lottatori della casa
for(const[id,k]of Object.entries({bruno:'incendio',poltroni:'tesoro',fulvia:'giardino',kevin:'virus',furio:'incendio',nives:'temporale',rombo:'disco',ada:'stampa',tonino:'festa',cavillo:'stampa',lola:'gala',teresa:'amore',ercole:'officina',max:'festa',pixel:'arcade',bislacco:'sipario',ringo:'temporale',galassia:'gala',gelida:'bufera',direttore:'sipario',lavastov:'mare',zorp:'cosmo',mascella:'primavera',mannaggia:'polo',costola:'tenebre',piumino:'bufera',brace:'incendio',tentacoli:'palude',gino:'officina',mattonella:'autunno',olaf:'temporale',katia:'officina',nevio:'bufera',cerotti:'amore',tex:'autunno',wanda:'gala',ciro:'stampa',greta:'sipario',remo:'mare',zoe:'disco'})){const c=ROSTER.find(r=>r.id===id);if(c)c.fx=kitFx(KITS[k])}

// ---------- Arene originali: strati disegnati una volta, poi scorrono in parallasse ----------
const STAGES=[
 {id:'salotto',name:'Il Salotto del Giovedì',sub:'Studio televisivo'},
 {id:'aula',name:"L'Aula Semivuota",sub:'Emiciclo'},
 {id:'tappeto',name:'Gran Galà del Cinema',sub:'Tappeto rosso'},
 {id:'lido',name:'Lido Gazzosa',sub:'Spiaggia al tramonto'},
 {id:'piazza',name:'Mercato di Piazza Padella',sub:'Centro storico'},
 {id:'tetti',name:'Tetti e Antenne',sub:'Notte in città'}];
const LW=k=>VW+Math.ceil((STAGE_W-VW)*k)+4;
function grad(g,y0,y1,...c){const l=g.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>l.addColorStop(i/(c.length-1),k));return l}
function rect(g,x,y,w,h,c,ol=0){g.fillStyle=c;g.fillRect(x,y,w,h);if(ol){g.strokeStyle=INK;g.lineWidth=ol;g.strokeRect(x,y,w,h)}}
function dots(g,x,y,w,h,c,s=14,fade=1){g.fillStyle=c;for(let j=0;j*s<h;j++){const r=s*.46*(fade>0?j*s/h:1-j*s/h);if(r<.6)continue;for(let i=0;i*s<w+s;i++){g.beginPath();g.arc(x+i*s+(j%2?s/2:0),y+j*s,r,0,TAU);g.fill()}}}
function person(g,x,y,s,r,dark){const sk=pick(['#f0c3a4','#c98a5e','#8a5a3c','#6f4630','#e3a983'],r),cl=pick(['#e0182d','#1d6fb8','#ffcf1f','#12a5a0','#f4f4f4','#7a3ea1','#e2702b','#2f9e44'],r),hr=pick(['#231512','#6a4023','#c9a24a','#8d8a86','#b4451c'],r);const d=c=>dark?shade(c,-dark):c;
 g.save();g.translate(x,y);g.scale(s,s);path(g,[[-30,60],[-30,8,0,6],[30,8,30,60]]);ink(g,d(cl),4);if(r()<.35){g.strokeStyle=INK;g.lineWidth=16;g.beginPath();g.moveTo(20,20);g.lineTo(38,-34);g.stroke();g.strokeStyle=d(sk);g.lineWidth=9;g.stroke()}
 ell(g,0,-18,21,25,d(sk),0,4);const h=r();if(h<.75){path(g,[[-23,-16],[-28,-50,0,-49],[28,-50,23,-16],[12,-32,-23,-16]]);ink(g,d(hr),3.5)}if(r()<.25){g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(-8,-16,7,0,TAU);g.moveTo(17,-16);g.arc(10,-16,7,0,TAU);g.stroke()}else{g.fillStyle=INK;g.fillRect(-9,-18,4,6);g.fillRect(7,-18,4,6)}
 g.strokeStyle=INK;g.lineWidth=3;g.beginPath();r()<.5?g.arc(1,-7,6,.2,2.9):g.ellipse(1,-5,4,6,0,0,TAU);g.stroke();g.restore()}
const BUILD={
 salotto(L){
  let g=L(.35);g.fillStyle=grad(g,0,560,'#3b1c6e','#c22a6b');g.fillRect(0,0,g.w,VH);
  for(let i=0;i<g.w;i+=150){g.fillStyle='rgba(255,255,255,.05)';path(g,[[i+60,0],[i+110,0],[i+260,560],[i-60,560]]);g.fill()}
  for(let x=-20;x<g.w;x+=118){rect(g,x,150,100,330,'#4c2590',5);for(let k=0;k<4;k++)rect(g,x+12,166+k*76,76,58,['#ff8a3d','#ffd400','#22c1c3','#ff4f8b'][(k+x/118|0)%4],4)}
  g.fillStyle='#17130f';g.fillRect(0,54,g.w,26);for(let x=40;x<g.w;x+=170){path(g,[[x,80],[x+60,80],[x+74,128],[x-14,128]]);ink(g,'#3a3540',5);ell(g,x+30,128,40,9,'#fff6b8',0,4)}
  g=L(.7);rect(g,g.w/2-330,120,660,270,'#17130f',6);rect(g,g.w/2-312,138,624,234,'#22c1c3');dots(g,g.w/2-312,138,624,234,'rgba(255,255,255,.3)',20);
  g.font='86px Titolo';g.textAlign='center';g.fillStyle=INK;g.fillText('IL SALOTTO',g.w/2+5,262);g.fillStyle='#fff';g.fillText('IL SALOTTO',g.w/2,257);g.font='700 34px Testo';g.fillStyle='#17130f';g.fillText('si litiga in diretta ogni giovedì',g.w/2,318);
  for(const[x,c]of[[110,'#e0182d'],[g.w-390,'#1d6fb8']]){path(g,[[x,560],[x-14,440],[x+26,430],[x+30,370,x+70,366],[x+220,366],[x+252,370,x+254,430],[x+294,440],[x+280,560]]);ink(g,c,6);path(g,[[x+34,500],[x+40,452],[x+240,452],[x+246,500]]);ink(g,shade(c,.2),5)}
  const r=rng(5);for(let x=30;x<g.w;x+=74)if(x<90||x>g.w-90||Math.abs(x-g.w/2)<320)person(g,x,498+r()*14,.95,r,.12);
  g=L(1);g.fillStyle=grad(g,540,VH,'#ff9a3d','#e2572b');g.fillRect(0,548,g.w,VH);g.strokeStyle='rgba(23,19,15,.35)';g.lineWidth=4;for(let i=-6;i<26;i++){g.beginPath();g.moveTo(g.w/2+(i-10)*92,548);g.lineTo(g.w/2+(i-10)*190,VH);g.stroke()}rect(g,0,542,g.w,10,INK);
 },
 aula(L){
  let g=L(.35);g.fillStyle=grad(g,0,560,'#7c3b1d','#c97a3a');g.fillRect(0,0,g.w,VH);for(let x=0;x<g.w;x+=130){rect(g,x,0,130,330,x/130%2?'#8f4824':'#a1552b');rect(g,x+18,30,94,250,'#6b3018',5);}rect(g,0,322,g.w,20,'#e3b04b',5);
  for(const x of[g.w*.2,g.w*.8]){rect(g,x-50,40,100,240,'#f3e2b8',6);g.fillStyle='#8fc7e8';g.fillRect(x-40,52,80,216);g.fillStyle=INK;g.fillRect(x-3,50,6,220);g.fillRect(x-42,150,84,6)}
  g.font='44px Titolo';g.textAlign='center';g.fillStyle='#e3b04b';g.fillText('AULA MAGNA DELLE PROMESSE',g.w/2,96);
  g=L(.7);const r=rng(9);for(let row=0;row<4;row++){const y=330+row*62,n=15+row*2;for(let i=0;i<n;i++){const x=(i+.5)*g.w/n;if(r()<.46)person(g,x,y+4,.78+row*.06,r,.15)}
   g.fillStyle=INK;g.fillRect(0,y+36,g.w,34);g.fillStyle=['#7a3a1c','#86411f','#934a24','#a1552b'][row];g.fillRect(0,y+40,g.w,26);for(let i=0;i<n;i++){const x=(i+.5)*g.w/n;g.fillStyle='#e0182d';g.fillRect(x-16,y+26,32,12);g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(x-16,y+26,32,12)}}
  path(g,[[g.w/2-150,560],[g.w/2-130,440],[g.w/2+130,440],[g.w/2+150,560]]);ink(g,'#6b3018',7);person(g,g.w/2,400,1.1,rng(2),0);rect(g,g.w/2-170,432,340,20,'#e3b04b',5);
  g=L(1);g.fillStyle='#b3202f';g.fillRect(0,556,g.w,VH);dots(g,0,560,g.w,160,'rgba(90,8,20,.5)',22);rect(g,0,550,g.w,9,'#e3b04b',4);
 },
 tappeto(L){
  let g=L(.2);g.fillStyle=grad(g,0,520,'#0b1a4a','#31348f','#e0548a');g.fillRect(0,0,g.w,VH);const r=rng(3);for(let i=0;i<90;i++){g.fillStyle='#fff';const s=1+r()*2.5;g.fillRect(r()*g.w,r()*300,s,s)}
  for(let i=0;i<14;i++){const x=i*112-20,h=110+r()*210;rect(g,x,540-h,104,h,'#1a1c52',5);for(let a=0;a<3;a++)for(let b=0;b<h/34-1;b++)if(r()<.55)rect(g,x+14+a*28,552-h+b*32,16,18,'#ffd86b')}
  g=L(.55);rect(g,g.w/2-380,90,760,470,'#f5dcb0',7);path(g,[[g.w/2-420,96],[g.w/2,10],[g.w/2+420,96]]);ink(g,'#e8bf7c',7);for(let i=0;i<7;i++){const x=g.w/2-340+i*113;if(i===3)continue;rect(g,x-20,220,40,330,'#fff3da',5)}
  rect(g,g.w/2-330,112,660,100,'#e0182d',7);for(let i=0;i<34;i++){ell(g,g.w/2-320+i*19.4,120,5,5,'#ffe98a');ell(g,g.w/2-320+i*19.4,204,5,5,'#ffe98a')}g.font='60px Titolo';g.textAlign='center';g.fillStyle='#fff';g.fillText('GRAN GALÀ',g.w/2,184);rect(g,g.w/2-70,300,140,260,'#4a1526',6);
  g=L(.85);const q=rng(21);for(let x=10;x<g.w;x+=62)if(Math.abs(x-g.w/2)>130)person(g,x,474+q()*18,1.02,q,.05);for(let x=20;x<g.w;x+=150){if(Math.abs(x-g.w/2)<100)continue;rect(g,x-6,470,12,92,'#f0b92c',4);ell(g,x,466,12,12,'#f0b92c',0,4);g.strokeStyle=INK;g.lineWidth=15;g.beginPath();g.moveTo(x,488);g.quadraticCurveTo(x+75,540,x+150,488);g.stroke();g.strokeStyle='#b0122b';g.lineWidth=8;g.stroke()}
  g=L(1);g.fillStyle='#3c3f63';g.fillRect(0,552,g.w,VH);g.fillStyle='#d3132f';g.fillRect(0,580,g.w,104);g.strokeStyle='#f0b92c';g.lineWidth=7;g.beginPath();g.moveTo(0,586);g.lineTo(g.w,586);g.moveTo(0,680);g.lineTo(g.w,680);g.stroke();rect(g,0,549,g.w,6,INK);
 },
 lido(L){
  let g=L(.15);g.fillStyle=grad(g,0,430,'#ff5d5d','#ff9a3d','#ffe07a');g.fillRect(0,0,g.w,VH);ell(g,g.w/2+120,330,96,96,'#fff3b0');dots(g,0,0,g.w,190,'rgba(224,24,45,.5)',20,-1);
  g.fillStyle='#0d6f8f';g.fillRect(0,372,g.w,200);for(let i=0;i<60;i++){const r=rng(i+1);g.fillStyle=i%3?'#2a9fb8':'#ffe07a';g.fillRect(r()*g.w,380+r()*130,30+r()*70,4)}
  path(g,[[200,372],[230,330],[262,372]]);ink(g,'#fff',4);path(g,[[186,372],[276,372],[260,388],[200,388]]);ink(g,'#e0182d',4);
  g=L(.6);g.fillStyle='#f2cf8a';path(g,[[0,486],[g.w*.3,470,g.w*.6,484],[g.w*.8,492,g.w,478],[g.w,VH],[0,VH]]);g.fill();
  const r=rng(8);for(let i=0;i<9;i++){const x=60+i*190,y=500,a=i%2?['#e0182d','#fff']:['#1d6fb8','#ffd400'];rect(g,x-4,360,8,190,'#fff',3);for(let k=0;k<6;k++){path(g,[[x,330],[x-84+k*28,392],[x-56+k*28,392]]);g.fillStyle=a[k%2];g.fill()}path(g,[[x,326],[x-84,392],[x+84,392]]);ink(g,null,5);if(i%2)person(g,x+62,y,.85,r,0);path(g,[[x-70,552],[x-60,530],[x+10,530],[x+36,498],[x+46,504],[x+20,552]]);ink(g,a[0],4)}
  rect(g,g.w/2-150,330,300,210,'#12a5a0',7);path(g,[[g.w/2-180,336],[g.w/2-150,280],[g.w/2+150,280],[g.w/2+180,336]]);ink(g,'#fff',6);for(let k=0;k<6;k+=2){path(g,[[g.w/2-180+k*60,336],[g.w/2-150+k*50,280],[g.w/2-100+k*50,280],[g.w/2-120+k*60,336]]);ink(g,'#e0182d',4)}g.font='46px Titolo';g.textAlign='center';g.fillStyle='#fff';g.fillText('GAZZOSA',g.w/2,392);rect(g,g.w/2-120,410,240,80,'#0a5c5a',5);person(g,g.w/2-40,440,.9,rng(77),0);rect(g,g.w/2-160,484,320,16,'#fff',5);
  g=L(1);g.fillStyle=grad(g,545,VH,'#f7dca0','#dfa75c');g.fillRect(0,552,g.w,VH);const q=rng(4);for(let i=0;i<120;i++){ell(g,q()*g.w,566+q()*150,3+q()*5,2,'rgba(150,95,40,.4)')}g.strokeStyle='rgba(150,95,40,.5)';g.lineWidth=4;g.beginPath();g.moveTo(0,556);for(let x=0;x<g.w;x+=60)g.quadraticCurveTo(x+30,546,x+60,556);g.stroke();
 },
 piazza(L){
  let g=L(.25);g.fillStyle=grad(g,0,480,'#39b5e6','#c9f0f7');g.fillRect(0,0,g.w,VH);for(const[x,y]of[[200,110],[620,70],[1080,130]]){for(const[a,b,s]of[[0,0,40],[44,-14,50],[92,0,38]])ell(g,x+a,y+b,s,s*.7,'#fff')}
  const r=rng(14);for(let i=0;i<9;i++){const x=i*165-30,h=270+r()*130,c=['#e8a04c','#d9694a','#f0c766','#c9574d','#e7b98a'][i%5];rect(g,x,550-h,165,h,c,5);path(g,[[x-10,550-h],[x+175,550-h],[x+150,526-h],[x+12,526-h]]);ink(g,'#a13f2a',5);for(let a=0;a<3;a++)for(let b=0;b<3;b++){rect(g,x+20+a*46,574-h+b*74,28,42,'#31566b',4);rect(g,x+12+a*46,574-h+b*74,9,42,'#2f7a4f',3);rect(g,x+47+a*46,574-h+b*74,9,42,'#2f7a4f',3)}}
  const tx=g.w*.62;rect(g,tx,40,96,500,'#e9d3a8',6);path(g,[[tx-12,44],[tx+48,-36],[tx+108,44]]);ink(g,'#a13f2a',6);ell(g,tx+48,110,32,32,'#fff',0,6);g.lineWidth=5;g.beginPath();g.moveTo(tx+48,110);g.lineTo(tx+48,88);g.moveTo(tx+48,110);g.lineTo(tx+64,114);g.stroke();
  g=L(.7);const q=rng(31);for(let i=0;i<7;i++){const x=20+i*245,a=['#e0182d','#2f9e44','#1d6fb8','#f08c1f'][i%4];person(g,x+60,462,1,q,0);person(g,x+150,458,1,q,0);rect(g,x,380,8,180,'#8a5a2c',3);rect(g,x+200,380,8,180,'#8a5a2c',3);for(let k=0;k<7;k++){path(g,[[x-16+k*34,396],[x+k*29,340],[x+29+k*29,340],[x+18+k*34,396],[x+1+k*34,414,x-16+k*34,396]]);ink(g,k%2?'#fff':a,4)}rect(g,x-8,496,224,62,'#b9793c',5);const fr=['#e0182d','#f08c1f','#2f9e44','#ffd400','#7a3ea1'];for(let k=0;k<11;k++)ell(g,x+4+k*20,494-(k%2)*8,11,11,fr[(i+(k/4|0))%5],0,3)}
  g=L(1);g.fillStyle='#b9a58c';g.fillRect(0,552,g.w,VH);g.strokeStyle='rgba(70,50,35,.5)';g.lineWidth=3;for(let row=0;row<6;row++){const y=556+row*row*4+row*14,w=46+row*12;for(let x=-(row%2)*w/2;x<g.w;x+=w){g.beginPath();g.roundRect(x+2,y,w-4,12+row*6,6);g.fillStyle=(x/w+row|0)%3?'#c7b49b':'#ad9779';g.fill();g.stroke()}}rect(g,0,549,g.w,6,INK);
 },
 tetti(L){
  let g=L(.15);g.fillStyle=grad(g,0,560,'#10243f','#1f5a78','#f08c5a');g.fillRect(0,0,g.w,VH);const r=rng(6);ell(g,260,150,74,74,'#fff3c4');dots(g,186,80,150,150,'rgba(240,185,44,.45)',15);for(let i=0;i<70;i++){g.fillStyle='#fff';g.fillRect(r()*g.w,r()*260,2.5,2.5)}
  for(let i=0;i<16;i++){const x=i*95-20,h=90+r()*190;rect(g,x,560-h,92,h,'#173a52',4);for(let k=0;k<h/28-1;k++)if(r()<.5)rect(g,x+12+(r()*3|0)*24,570-h+k*28,13,14,'#ffc95c')}
  g=L(.6);for(let i=0;i<8;i++){const x=i*215-40,h=110+r()*90;rect(g,x,560-h,205,h,'#c9694a',6);path(g,[[x-14,560-h],[x+219,560-h],[x+180,512-h],[x+26,512-h]]);ink(g,'#7d2f25',6);rect(g,x+30,590-h,40,50,'#ffc95c',5);rect(g,x+120,590-h,40,50,'#31566b',5);
   const ax=x+100,ay=512-h;g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax,ay-120);g.moveTo(ax-52,ay-104);g.lineTo(ax+52,ay-118);for(let k=0;k<5;k++){const q=ax-44+k*22;g.moveTo(q,ay-122-k*3);g.lineTo(q,ay-86-k*3)}g.lineWidth=5;g.stroke();if(i%3===1){ell(g,ax+60,ay-34,32,32,'#d7dde2',-.4,5);g.beginPath();g.moveTo(ax+60,ay-34);g.lineTo(ax+86,ay-56);g.stroke()}}
  g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(0,350);g.quadraticCurveTo(g.w/2,430,g.w,340);g.stroke();for(let i=0;i<9;i++){const x=120+i*150,y=356+Math.sin(i/8*Math.PI)*34;path(g,[[x,y],[x+46,y+3],[x+42,y+58],[x+4,y+56]]);ink(g,['#fff','#e0182d','#ffd400','#7ad13b'][i%4],4)}
  g=L(1);g.fillStyle='#8a3b2c';g.fillRect(0,552,g.w,VH);for(let row=0;row<7;row++)for(let x=-(row%2)*26;x<g.w;x+=52){g.beginPath();g.arc(x+26,560+row*26,27,0,Math.PI);g.fillStyle=['#b5523b','#a8482f','#c05f45'][(x/52+row*2|0)%3]||'#b5523b';g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke()}rect(g,0,548,g.w,9,'#d98a5f',4);
 }
};
const _stage={};
function stageLayers(id){if(_stage[id])return _stage[id];for(const k in _stage)delete _stage[k];const ls=[];
 BUILD[id](k=>{const c=mk(LW(k),VH),g=c.getContext('2d');g.w=c.width;g.lineJoin='round';ls.push({c,k});return g});return _stage[id]=ls}
function drawStage(g,id,cam,time){for(const l of stageLayers(id))g.drawImage(l.c,-cam*l.k,0);
 if(id==='tappeto'){const r=rng(time/7|0);if(r()<.5){const x=r()*VW,y=430+r()*50;g.fillStyle='rgba(255,255,255,.85)';g.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU,q=i%2?10:46;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}}
 if(id==='salotto'){for(let i=0;i<4;i++){const a=Math.sin(time*.012+i*1.7)*.4,x=160+i*320;g.fillStyle='rgba(255,246,184,.1)';g.beginPath();g.moveTo(x,60);g.lineTo(x+Math.tan(a-.14)*560,620);g.lineTo(x+Math.tan(a+.14)*560,620);g.fill()}}
 if(id==='lido'){g.strokeStyle=INK;g.lineWidth=4;for(let i=0;i<3;i++){const x=(time*(.8+i*.2)+i*500)%(VW+100)-50,y=90+i*46+Math.sin(time*.03+i)*8,w=Math.sin(time*.16+i)*9;g.beginPath();g.moveTo(x-18,y-w);g.quadraticCurveTo(x-6,y-6,x,y);g.quadraticCurveTo(x+6,y-6,x+18,y-w);g.stroke()}}
 if(id==='tetti'&&time%160<80){for(const x of[275,760,1190])ell(g,x-cam*.6,250,5,5,'#ff4040')}
 if(id==='piazza'){g.fillStyle=INK;for(let i=0;i<4;i++){const x=(VW+60-(time*1.4+i*90)%(VW+400)),y=180+Math.sin(time*.05+i)*20;ell(g,x,y,8,5,'#555');g.lineWidth=3;g.strokeStyle='#555';g.beginPath();g.moveTo(x-4,y);g.lineTo(x+2,y-12*Math.sin(time*.4+i));g.stroke()}}
}

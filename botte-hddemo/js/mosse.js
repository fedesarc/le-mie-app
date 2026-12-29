// ---------- Mosse nuove: una in più e una speciale segreta per ognuno, ciascuna con la sua combinazione ----------
// [nome, comportamento:oggetto, nome segreta, comportamento:oggetto, scenografie]. Le combinazioni si ricavano dalla posizione e non si ripetono mai.
const MOSSE_NUOVE={
 bruno:['Porta Sfondata','scoppio','Esplosione alle Mie Spalle','pioggia:petardo','esplosione petardo','corteo petardo'],
 poltroni:['Interrogazione Parlamentare','ritorno:carte','Legge ad Personam','tempesta','binario carte','tornado carte'],
 fulvia:['Scena Madre','spalle','La Morte del Cigno','cometa','cupola rosa','colonna rosa'],
 kevin:['Filtro Bellezza','terra:faccina','Un Milione di Follower','pioggia:telefono','alone telefono','tornado faccina'],
 furio:['Impiattamento','presa','Inferno in Cucina','terremoto','morsa padella','colonna fiamma'],
 nives:['Grandinata','grandine:ghiaccio','Occhio del Ciclone','tempesta','pioggia ghiaccio','tornado fulmine'],
 rombo:['Colpo di Cassa','terra:vinile','Terremoto Sonoro','terremoto','binario cassa','esplosione cassa'],
 ada:['Timbro Rosso','doppio','Crisi di Governo','pioggia:timbro','martello timbro','corteo timbro'],
 tonino:['Tunnel','terra:pallone','Tripletta','fantasma','saltelli pallone','orbita pallone'],
 cavillo:['Postilla','ventaglio:carte','Processo per Direttissima','fantasma','ventaglio carte','morsa carte'],
 lola:['Giravolta Glitter','scoppio','Disco di Diamante','gigante:stella','orbita stella','cupola discosfera'],
 teresa:['Ciabatta Volante','ritorno:scarpa','Segreto della Nonna','pioggia:teiera','scia teiera','esplosione mattarello'],
 ercole:['Plank Assassino','rimbalzo','Massa Critica','cometa','torre bilanciere','gigante bilanciere'],
 max:['La Busta Numero Tre','grandine:cornice','Gran Finale di Stagione','pioggia:stella','davanti ciak','colonna stella'],
 pixel:['Codice Segreto','spalle','Boss Finale','gigante:faccina','alone faccina','gigante faccina'],
 bislacco:['Fazzoletti Infiniti','ventaglio:asso','Uomo Tagliato in Due','fantasma','scia mazzo','morsa cilindro'],
 ringo:['Schitarrata','terra:fiamma','Autostrada per Teramo','terremoto','binario chitarra','corteo fiamma'],
 galassia:['Congiunzione Astrale','grandine:stella','Buco Nero','tempesta','cupola pianeta','orbita pianeta'],
 gelida:['Ventaglio di Ghiaccio','ventaglio:ghiaccio','Inverno Eterno','tempesta','muro ghiaccio','cupola ghiaccio'],
 gino:['Sinistro della Domenica','doppio',"L'Ultimo Campione",'fantasma','martello guantone','corteo guantone'],
 mattonella:['Muro Portante','scoppio','Maestra dei Mille Dan','terremoto','muro mattone','colonna mattone'],
 olaf:['Martello del Tuono','ritorno:ferro','Valhalla','pioggia:pesce','scia martello','corteo ascia'],
 katia:['Colata di Cemento','terra:mattone','Gru Impazzita','cometa','sotto mattone','gigante mattone'],
 nevio:['Fuoripista','rimbalzo',"Medaglia d'Oro",'cometa','scia sci','colonna ghiaccio'],
 cerotti:['Puntura Indolore','presa','Operazione a Cuore Aperto','fantasma','davanti cerotto','orbita cerotto'],
 tex:['Lazo','ritorno:ferro','Stella di Latta','pioggia:stella','orbita ferro','corteo stella'],
 wanda:['Tango Proibito','doppio','Ultimo Valzer','tempesta','orbita rosa','tornado rosa'],
 ciro:['Flash Accecante','scoppio','Scoop del Secolo','gigante:giornale','alone cornice','muro giornale'],
 greta:['Titoli di Coda','grandine:cornice','Zero Stelle','gigante:zucca','pioggia cornice','gigante cornice'],
 remo:['Colpo di Remo','doppio','Il Grande Tonno','gigante:pesce','martello ancora','gigante pesce'],
 zoe:['Scratch','terra:vinile','Alba in Pista','scoppio2','binario vinile','cupola vinile'],
 lavastov:['Ammorbidente','ventaglio:bolla','Autodistruzione','scoppio2','orbita bolla','esplosione bolla'],
 zorp:['Cerchi nel Grano','grandine:ufo','Rapimento Alieno','tempesta','alone ufo','colonna ufo'],
 mascella:['Palla di Pelo','ritorno:pollo','Furia Felina','fantasma','scia gomitolo','tornado gomitolo'],
 mannaggia:['Morso alla Luna','presa','Branco di Mezzanotte','fantasma','morsa osso','corteo luna'],
 costola:['Assolo di Costole','terra:osso','Giorno dei Morti','pioggia:osso','binario osso','corteo teschio'],
 piumino:['Palla di Neve Gigante','terra:ghiaccio','Era Glaciale','terremoto','gigante nevepalla','muro ghiaccio'],
 brace:['Spiedino','doppio','Drago Ancestrale','scoppio2','davanti spiedo','cupola fiamma'],
 tentacoli:["Nuvola d'Inchiostro",'scoppio','Kraken','terremoto','alone ventosa','tornado bolla'],
 direttore:['Smentita','spalle','Fine delle Trasmissioni','gigante:giornale','muro rotativa','torre giornale'],
 otto:['Pressione Massima','scoppio','Diluvio Universale','tempesta','sotto bolla','tornado bolla'],
 pino:['Rimozione Forzata','presa','Ingorgo Totale','pioggia:ferro','davanti ferro','corteo ferro'],
 bacchetta:['Dietro la Lavagna','spalle','Esame di Maturità','pioggia:timbro','torre timbro','esplosione cornice'],
 nina:['Virata a Coltello','rimbalzo','Muro del Suono','cometa','scia boomerang','colonna boomerang'],
 colombella:['Volo di Colombe','ventaglio:asso','Il Grande Escapista','fantasma','scia cilindro','cupola asso']};
// di che famiglia è ogni comportamento (posa ed effetti) e quanto dura
const VARI={grandine:['lob',44],terra:['proj',42],ventaglio:['proj',44],ritorno:['proj',44],doppio:['rush',54],spalle:['upper',46],presa:['rush',50],scoppio:['spin',46],rimbalzo:['dive',90],
 pioggia:['lob',84],tempesta:['spin',84],fantasma:['rush',68],cometa:['dive',74],gigante:['proj',56],terremoto:['lob',66],scoppio2:['spin',70]};
const FRECCE={1:'↙',2:'↓',3:'↘',4:'←',6:'→',a:'P',b:'PP',c:'C',d:'CC'},TASTI={a:B.LP,b:B.HP,c:B.LK,d:B.HK};
// combinazioni della mossa nuova: direzioni + un tasto preciso (P pugno veloce, PP forte, C calcio veloce, CC forte)
const COMBI=(()=>{const L=[];for(const[d,t]of[['214','ab'],['41236','abcd'],['623','cd'],['63214','abcd'],['236','cd'],['46','abcd'],['421','abcd'],['22','abcd'],['426','abcd'],['64','abcd'],['624','abcd'],['464','abcd'],['646','abcd']])for(const q of t)L.push([d,q]);const R=[];for(let i=0;i<L.length;i++)R.push(L[(i*17)%L.length]);return R})();
// sequenze segrete: tasto, direzione, tasto, direzione, tasto
const SEGRETE=(()=>{const T='abcd',D=['24','26','42','46','62','64'],L=[],V=new Set();let x=77;const n=q=>{x=(Math.imul(x,48271)>>>0)%2147483647;return(x>>>7)%q};for(let i=0;L.length<240&&i<6000;i++){const a=T[n(4)],d=D[n(6)],b=T[n(4)],c=T[n(4)],s=a+d[0]+b+d[1]+c;if(a===b&&b===c||V.has(s))continue;V.add(s);L.push(s)}return L})();
const mostraCombi=s=>s.slice(0,-1).split('').map(q=>FRECCE[q]).join(' ')+' + '+FRECCE[s.slice(-1)],mostraSegreta=s=>s.split('').map(q=>FRECCE[q]).join(' ');
// chi è creato riceve le sue, sempre le stesse, dal nome e dall'identità
function conMosse(c){if(!c||!c.sp||c.out?.t==='tv'||c.sp[3]?.seq&&c.sp[4]?.seq)return c;const ids=Object.keys(MOSSE_NUOVE),io=ids.indexOf(c.id);let n=io,m=MOSSE_NUOVE[c.id];if(io<0){let h=2166136261;for(const q of (c.id||'')+'|'+(c.name||''))h=Math.imul(h^q.charCodeAt(0),16777619)>>>0;n=ids.length+h%120;const a=ids[h%ids.length],b=ids[(h>>>9)%ids.length];m=[MOSSE_NUOVE[a][0],MOSSE_NUOVE[a][1],MOSSE_NUOVE[b][2],MOSSE_NUOVE[b][3]]}
 const art=c.sup?.art||c.sp.find(s=>s.art)?.art||'stella',fai=(nome,q,seq)=>{const[v,a]=q.split(':');return{k:VARI[v][0],v,len:VARI[v][1],name:nome,seq,...(VARI[v][0]==='proj'||VARI[v][0]==='lob'?{art:io<0?art:a||art}:{})}};
 c.sp=[...c.sp.slice(0,3),fai(m[0],m[1],COMBI[n%COMBI.length].join('')),{...fai(m[2],m[3],SEGRETE[n%SEGRETE.length]),seg:1}];return c}
for(const c of ROSTER)conMosse(c);
{const u0=unicoDi;unicoDi=function(c){const u=u0(c);if(u&&u.o&&u.o.length<5){const m=MOSSE_NUOVE[c.id];u.o=u.o.slice(0,3).concat(m&&!c.photo?[m[4],m[5]]:[u.o[2],u.u[0]])}return u}}
const FA_={};// i comportamenti: mestieri.js ne aggiunge altri
Object.assign(MV,{sp3:{},sp4:{}});MVK.push('sp3','sp4');
{const M=Match.prototype,I=M.constructor,r0=M.read,w0=M.wantSpecial,u0=M.upd,a0=M.atk,p0=M.projs,n0=M.newRound;
 M.newRound=function(f){this.chars.forEach(conMosse);n0.call(this,f)};
 // memoria dei tasti: direzioni secche e pulsanti, con il momento in cui arrivano
 M.read=function(f,inp){const pr=inp&~f.prev&0x1F0;r0.call(this,f,inp);const l=f.h[f.h.length-1],S=f.sq||(f.sq=[]);if(l&&l[1]===this.frame&&'246'.includes(l[0]))S.push([String(l[0]),this.frame]);for(const q in TASTI)if(pr&TASTI[q])S.push([q,this.frame]);if(S.length>14)S.splice(0,S.length-14)};
 const segreta=(m,f)=>{const s=f.c.sp?.[4]?.seq,S=f.sq;if(!s||!S?.length||f.mp<50)return false;let j=s.length-1,i=S.length-1;if(S[i][1]!==m.frame)return false;for(;i>=0&&j>=0;i--){if(m.frame-S[i][1]>105)return false;if(S[i][0]===s[j])j--;else if(S[i][0]>'9')return false}return j<0};
 const via=(m,f)=>{m.start(f,'sp4');f.h=[];f.sq=[];f.mp=Math.max(0,f.mp-50);f.inv=16;m.freeze=22;m.ev('special',f.x,f.y-200,f.i,4);return true};
 M.wantSpecial=function(f){const s=f.c.sp?.[3]?.seq,b=f.buf,w=w0.call(this,f);if(w==='sup')return w;if(s&&!f.c.dummy){const d=s.slice(0,-1),q=d==='22'?[2,5,2]:d.split('').map(Number);if(b&TASTI[s.slice(-1)]&&this.motion(f,q,d.length<3?18:26))return'sp3'}
  if(w==='sp0'&&b&B.SP&&s&&f.inp&(f.dir>0?B.L:B.R)&&!(f.inp&B.D))return'sp3';return w};
 M.canSp=function(f,m){if(m!=='sp0'&&m!=='sp3'||!['proj','lob'].includes(f.c.sp[+m[2]].k))return true;return!this.pj.some(p=>p.o===f.i)};
 M.upd=function(f,inp){if(!f.c.dummy&&f.hs<=0&&f.y>=0){const lib=['idle','walk','back','crouch','dash'].includes(f.st),col=f.st==='atk'&&MV[f.mv]?.s&&f.mv!=='thr'&&f.mv[0]!=='j';if(lib||col){if(f.vuole&&lib&&f.mp>=50){f.vuole=0;this.read(f,inp);via(this,f);return}const pr=inp&~f.prev&0x1F0;if(pr){this.read(f,inp);if(segreta(this,f)){via(this,f);return}}}}u0.call(this,f,inp)};
 const cade=(m,f,art,x,d,sup)=>m.pj.push({o:f.i,team:f.team,art,x:clamp(x,60,STAGE_W-60),y:-560,vx:f.dir*.6,vy:7,g:.42,d:d*f.c.pow,t:0,sup}),dietro=(m,f,o,lato,dist)=>{f.x=clamp(o.x+lato*dist,70,STAGE_W-70);f.dir=o.x>=f.x?1:-1;m.ev('dash',f.x,0,f.dir)};
 Object.assign(FA_,{
  grandine(m,f,s,t,o){if(t===10||t===16||t===22)cade(m,f,s.art,(o?o.x+o.vx*18:f.x+f.dir*260)+((t-16)/6)*82,42,0)},
  terra(m,f,s,t){if(t===13){m.shoot(f,s.art,12.5,130,74,0);m.pj[m.pj.length-1].low=1}},
  ventaglio(m,f,s,t){if(t===13)for(const v of[-5.4,-2.6,0]){m.shoot(f,s.art,11.5,10,40,0,v);m.pj[m.pj.length-1].g=0}},
  ritorno(m,f,s,t){if(t===13){m.shoot(f,s.art,15,20,82,0);m.pj[m.pj.length-1].rit=-f.dir*.31}},
  doppio(m,f,s,t){f.vx=t>7&&t<30?f.dir*(f.conn?5:13):f.vx*.7;if(t===19)f.hit=[];if(t>8&&t<30)m.tryHit(f,{d:56,st:24,kb:t<19?3:12,up:t<19?0:-10,sp:1},[10,-215,96,140],0)},
  spalle(m,f,s,t,o){if(t===3)f.inv=12;if(t===9&&o&&Math.abs(o.x-f.x)<620)dietro(m,f,o,o.x>f.x?1:-1,88);if(t>11&&t<24)m.tryHit(f,{d:98,st:24,kb:6,up:-13,sp:1},[0,-290,112,250],0)},
  presa(m,f,s,t){f.vx=t>5&&t<17&&!f.conn?f.dir*9:f.vx*.6;if(t>7&&t<18&&!f.conn)m.tryHit(f,{d:128,st:26,kb:9,up:-13,sp:1,g:'x'},[10,-215,80,160],0)},
  scoppio(m,f,s,t){f.vx=0;if(t>=8&&t<=26){if(t%9===8)f.hit=[];m.tryHit(f,{d:42,st:22,kb:t>24?11:1,up:t>24?-11:0,sp:1},[-140,-240,280,230],0)}},
  rimbalzo(m,f,s,t,o){if(t===1)f.rb=0;if(t===6||f.y>=0&&t>8&&f.rb<2){if(t>6){f.rb++;m.ev('thud',f.x,0)}if(f.rb<2){f.vy=t===6?-19:-15;f.y=-1;f.vx=f.dir*clamp(o?Math.abs(o.x-f.x)/34:7,3,11);f.hit=[]}else{f.vx=0;f.t=s.len-12}}if(f.y<0&&t>9)m.tryHit(f,{d:66,st:22,kb:6,g:'o',up:f.rb?-8:0,sp:1},[-34,-130,100,130],0)},
  pioggia(m,f,s,t,o){f.vx=0;if(t>=10&&t<=66&&t%7===3)cade(m,f,s.art,(o?o.x:f.x+f.dir*260)+(m.r()-.5)*190,46,1)},
  tempesta(m,f,s,t,o){f.vx=0;if(o&&t>8&&t<60&&o.inv<=0&&Math.abs(o.x-f.x)<460&&!['down','ko','rise'].includes(o.st))o.x+=Math.sign(f.x-o.x)*3.6*(Math.abs(o.x-f.x)>74?1:0);if(t>=10&&t<58){if(t%8===2)f.hit=[];m.tryHit(f,{d:36,st:24,kb:0,sp:1,sup:1},[-165,-270,330,260],0)}if(t===60)f.hit=[];if(t>=60&&t<66)m.tryHit(f,{d:96,st:26,kb:12,up:-16,sp:1,sup:1},[-175,-300,350,290],0)},
  fantasma(m,f,s,t,o){f.vx=0;f.inv=Math.max(f.inv,t<48?2:0);const n=[8,24,40].indexOf(t);if(n>=0&&o){dietro(m,f,o,n%2?-1:1,84);f.hit=[]}if(t>10&&t<54&&(t-8)%16<9&&(t-8)%16>2)m.tryHit(f,{d:t>40?118:66,st:28,kb:t>40?13:1,up:t>40?-16:0,sp:1,sup:1},[-10,-270,125,230],0)},
  cometa(m,f,s,t,o){if(t===6){f.vy=-27;f.y=-1;f.vx=0;f.rb=0}if(t>6&&t<26)f.inv=2;if(t===22&&o){f.x=clamp(o.x,70,STAGE_W-70);f.vy=13;f.y=Math.min(f.y,-300)}if(t>24&&f.y>=0&&!f.rb){f.rb=1;f.hit=[];m.ev('boom',f.x,-30,0);m.ev('thud',f.x,0);m.tryHit(f,{d:225,st:28,kb:12,up:-17,sp:1,sup:1,g:'o'},[-200,-210,400,215],0);f.t=s.len-26}},
  gigante(m,f,s,t){f.vx=0;if(t===16){m.shoot(f,s.art,6.4,20,62,1);const p=m.pj[m.pj.length-1];p.big=5;p.cd=0}},
  terremoto(m,f,s,t){f.vx=0;const n=[14,27,40].indexOf(t);if(n>=0){f.hit=[];m.ev('boom',f.x+f.dir*(90+n*120),-20,0);m.ev('thud',f.x,0)}if(t>=14&&t<46&&(t-14)%13<4){const w=150+((t-14)/13|0)*140;m.tryHit(f,{d:t>38?112:62,st:26,kb:t>38?12:2,up:t>38?-14:0,g:'l',sp:1,sup:1},[-w,-74,w*2,76],0)}},
  scoppio2(m,f,s,t){f.vx=0;if(t<44)f.inv=Math.max(f.inv,1);if(t===14||t===26||t===42){f.hit=[];m.ev('boom',f.x,-120,0)}if(t>=14&&t<50&&[14,26,42].some(q=>t>=q&&t<q+5)){const w=t>40?240:150;m.tryHit(f,{d:t>40?175:66,st:26,kb:t>40?13:1,up:t>40?-17:0,sp:1,sup:1},[-w,-300,w*2,300],0)}}});
 M.atk=function(f){const s=/^sp[0-4]/.test(f.mv)&&f.c.sp[+f.mv[2]];if(!s||!s.v)return a0.call(this,f);if(f.t===1)f.rb=0;if(f.mv!=='sp4'&&f.conn===1&&f.mp>=100&&f.buf&&this.wantSpecial(f)==='sup'&&this.doSpecial(f))return;FA_[s.v](this,f,s,f.t,this.target(f));if(f.st==='atk'&&f.t>s.len&&f.y>=0){f.st='idle';f.t=0;f.vx=0}};
 // oggetti che tornano indietro, che attraversano, che strisciano a terra
 M.projs=function(){for(const p of this.pj){if(p.rit){p.vx+=p.rit;if(p.t>96)p.dead=1}if(p.big){if(p.cd>0)p.cd--;if(!p.cd){for(const o of this.fs){if(o.team===p.team||o.hp<=0||o.inv>0||o.st==='down')continue;const h=this.hurt(o);if(p.x+74>h[0]&&p.x-74<h[0]+h[2]&&p.y+90>h[1]&&p.y-90<h[1]+h[3]){p.cd=9;p.big--;const l=p.big<=0;this.strike(this.fs[p.o],o,{d:p.d/o.c.def*(l?1.5:1),st:26,kb:l?13:3,sp:1,sup:1,pj:1,up:l?-14:0},p.x,p.y,p.vx>0?1:-1);if(l)p.dead=1;break}}}}}
  const G=this.pj.filter(p=>p.big);this.pj=this.pj.filter(p=>!p.big);p0.call(this);for(const p of G){p.t++;p.x+=p.vx;if(p.x<-90||p.x>STAGE_W+90||p.t>170||p.dead){if(p.dead)this.ev('boom',p.x,p.y);continue}this.pj.push(p)}};
 const k0=M.strike;M.strike=function(f,o,p,hx,hy,dir){if(p.pj&&!p.g){const q=this.pj.find(z=>z.low&&z.o===f.i&&Math.abs(z.x-hx)<2);if(q)p.g='l'}if(p.g==='x'){this.damage(f,o,p.d*f.c.pow/o.c.def,dir,p,0,hx,hy);return true}return k0.call(this,f,o,p,hx,hy,dir)}}
// il computer usa anche queste
{const ai0=aiInput;aiInput=function(m,f,lvl){const r=ai0(m,f,lvl),o=m.target(f);if(o&&m.phase==='fight'&&['idle','walk'].includes(f.st)&&f.hs<=0){const d=Math.abs(o.x-f.x);if(!f.vuole&&f.mp>=50&&f.mp<96&&d<360&&m.r()<.002+lvl*.006)f.vuole=1;else if(!r&&m.r()<.01+lvl*.02&&d<430)return(f.dir>0?B.L:B.R)|B.SP}return r}}
// pose: il tempo della mossa nuova si riporta su quello della famiglia
{const p0=poseOf,BASE={proj:42,lob:40,rush:46,upper:52,spin:50,dive:60};poseOf=function(f,time,ph){const s=f.st==='atk'&&/^sp[0-4]/.test(f.mv||'')&&f.c.sp?.[+f.mv[2]];if(!s||!s.v)return p0(f,time,ph);let t=f.t;const L=BASE[s.k];if(s.v==='fantasma')t=4+((Math.max(0,t-8)%16)/16)*24;else if(s.v==='pioggia'||s.v==='terremoto')t=t<8?t:t>s.len-14?L-(s.len-t):8+((t-8)%13)/13*14;else if(s.v==='tempesta'||s.v==='scoppio2')t=t<8?t:t>s.len-14?L-(s.len-t)*.7:8+((t-8)%24);else if(s.v==='cometa'||s.v==='rimbalzo')t=Math.min(t,L-1);else t=t/s.len*L;return p0(Object.create(f,{t:{value:t}}),time,ph)}}

// ---------- Mestieri: ogni lottatore picchia con quello che sa fare ----------
// La famiglia dice quali colpi sono i suoi migliori, la dote è un'abilità sola, sempre attiva.
// Colpo: [danno, portata in più, avvio in più]; quello che si guadagna da una parte si paga dall'altra
const FAMIGLIE={
 artigli:{lp:[1.08,12],hp:[1.18,16],lk:[.92,10],hk:[1,8],pose:['graffio','artigliata','zampabassa','sventrata'],low:4,air:4},
 pugile:{lp:[1.14,4,-1],hp:[1.22,6],lk:[1,-4],hk:[1.06,-6]},
 mani:{lp:[1.14,6],hp:[1.2,8],lk:[.95],hk:[.97]},
 calci:{lp:[.88],hp:[.9],lk:[1.14,10],hk:[1.22,16]},
 danza:{lp:[.94],hp:[.98,6],lk:[1.12,8,-1],hk:[1.18,12],spin:1.15},
 forza:{lp:[.98],hp:[1.18,4,1],lk:[.92],hk:[1.08,2,1],kb:1.3,thr:1.15},
 arma:{lp:[.96,20],hp:[1.1,32,1],lk:[.9],hk:[.94]},
 tentacoli:{lp:[.94,30],hp:[1,38],lk:[.94,28],hk:[.96,30]},
 lancio:{lp:[.96],hp:[.98],lk:[.96],hk:[.98],pro:1.18,vel:1.12},
 magia:{lp:[.95],hp:[1,16],lk:[.93],hk:[.96],pro:1.1,vel:1.06},
 volo:{lp:[.97,4],hp:[1,6],lk:[1,4],hk:[1.08,6],j:1.3,dive:1.15}
};
const DOTI={
 furia:['Furia','Con poca vita fa più male'],corazza:['Corazza','Un colpetto non ferma i suoi colpi forti'],contro:['Contrattacco','Dopo una parata il primo colpo vale di più'],
 salto:['Doppio salto','Salta una seconda volta a mezz’aria'],ristoro:['Ristoro','Con le mosse speciali recupera un po’ di vita'],carica:['Carica rapida','La barra della super si riempie prima'],
 gelo:['Gelo','Le mosse speciali rallentano chi le prende'],brucia:['Scottatura','Le mosse speciali continuano a bruciare'],presa:['Presa lunga','Afferra da più lontano e fa più male'],schivata:['Schivata','Lo scatto all’indietro evita tutto più a lungo']
};
const NOMI_FAM={artigli:'Artigli',pugile:'Pugni',mani:'Mani svelte',calci:'Calci',danza:'Passo di danza',forza:'Forza bruta',arma:'Colpi lunghi',tentacoli:'Tentacoli',lancio:'Tiro da lontano',magia:'Magia',volo:'Attacchi in volo'};
const MESTIERE={
 bruno:'forza furia',poltroni:'lancio presa',fulvia:'danza schivata',kevin:'lancio carica',furio:'forza brucia',nives:'lancio gelo',rombo:'danza carica',ada:'arma contro',tonino:'calci contro',cavillo:'lancio contro',lola:'danza carica',teresa:'arma ristoro',ercole:'forza corazza',max:'lancio carica',pixel:'lancio salto',
 bislacco:'magia schivata',ringo:'arma furia',galassia:'magia carica',gelida:'lancio gelo',direttore:'forza carica',gino:'pugile contro',mattonella:'calci contro',olaf:'forza furia',katia:'forza corazza',nevio:'calci salto',cerotti:'arma ristoro',tex:'arma schivata',wanda:'danza schivata',ciro:'mani carica',greta:'arma schivata',
 remo:'arma presa',zoe:'danza carica',otto:'forza corazza',pino:'arma presa',bacchetta:'arma contro',nina:'volo salto',colombella:'magia salto',lavastov:'forza corazza',zorp:'volo salto',mascella:'artigli salto',mannaggia:'artigli furia',costola:'arma schivata',piumino:'forza gelo',brace:'artigli brucia',tentacoli:'tentacoli presa'
};
const MEST_STILE={
 spettacolo:'danza schivata',forza:'forza corazza',cuore:'mani ristoro',musica:'danza carica',ufficio:'arma contro',cucina:'forza brucia',velocita:'calci salto',tecnica:'calci contro',magia:'magia schivata',sport:'calci contro',tecno:'lancio carica',gelo:'lancio gelo',rock:'arma furia',lotta:'forza presa',ninja:'calci salto',scherma:'arma contro',
 danza:'danza schivata',strada:'mani furia',circo:'volo salto',pirata:'arma presa',selvaggio:'artigli furia',spazio:'volo salto',horror:'artigli gelo',natura:'lancio ristoro',acrobazia:'volo salto',eleganza:'danza schivata',caos:'mani furia'
};
const _mest=new WeakMap();
function mestiereDi(c){let r=_mest.get(c);if(r)return r;const casa=!c.photo&&MESTIERE[c.id],bestia=['lupo','gatto','drago','orso'].includes(c.spec),[f,d]=(casa||MEST_STILE[c.style]||'mani contro').split(' '),k=!casa&&bestia?'artigli':f;r={k,d,...FAMIGLIE[k],casa:!!casa};_mest.set(c,r);return r}
// la mossa comune come la fa lui: stessi tempi o quasi, danno e portata suoi
const _suoi=new WeakMap();
function mossaDi(c,mv){const m=MV[mv];if(!m?.s||!c||c.dummy||c.out?.t==='tv')return m;let t=_suoi.get(c);if(!t)_suoi.set(c,t={});if(t[mv])return t[mv];const F=mestiereDi(c),[d=1,p=0,s=0]=F[mv.slice(1)]||[1],aria=mv[0]==='j',l=mv==='chp'?p*.3:aria?p*.5:p;
 return t[mv]={...m,d:m.d*d*(aria?F.j||1:1),s:Math.max(3,m.s+s),kb:m.kb*(m.lt?1:F.kb||1),b:[m.b[0],m.b[1],m.b[2]+l,m.b[3]]}}
// ---------- Pose nuove: [anca x,y, busto, testa x,y,rot, mano avanti, mano dietro, piede avanti, piede dietro, giro] ----------
Object.assign(HITS,{
 graffio:[[-8,-100,-.16,-2,-2,-.1,-10,-268,40,-176,38,0,-44,0,0],[16,-94,.42,16,5,.02,128,-160,30,-186,56,0,-48,0,0],'o','o'],
 artigliata:[[-16,-96,-.36,-8,-4,-.2,14,-300,-64,-270,40,0,-48,0,0],[28,-88,.6,22,7,.04,134,-158,110,-216,70,0,-54,0,0],'o','o'],
 zampabassa:[[-10,-88,.12,6,2,-.1,-46,-206,34,-150,44,0,-46,0,0],[18,-76,.74,24,6,-.3,132,-100,20,-150,62,0,-52,0,0],'o','o'],
 sventrata:[[-10,-74,.62,18,6,-.2,-30,-70,10,-110,46,0,-50,0,0],[30,-104,.08,6,-4,-.24,126,-226,60,-150,64,0,-44,-6,0],'o','o'],
 corpo:[[-10,-90,.3,8,6,.06,24,-170,-20,-130,42,0,-46,0,0],[20,-82,.46,12,9,.1,30,-176,122,-112,58,0,-50,0,0]],
 ganciocielo:[[-10,-78,.44,12,9,.1,34,-160,4,-70,46,0,-46,0,0],[18,-110,.02,2,-2,-.1,36,-170,116,-236,54,0,-40,-6,0]],
 remata:[[-16,-96,-.2,-4,0,-.06,-70,-226,-90,-190,40,0,-48,0,0],[20,-94,.3,10,3,.05,132,-196,112,-168,62,0,-50,0,0]],
 frustabassa:[[-8,-94,.1,4,2,0,-50,-170,44,-176,40,0,-42,0,0],[12,-88,.4,14,4,-.12,136,-102,60,-190,50,0,-46,0,0],'o','o'],
 frustalta:[[-10,-98,-.2,-4,0,-.06,-60,-130,-80,-200,38,0,-44,0,0],[16,-100,.14,6,0,-.08,136,-214,116,-250,54,0,-46,0,0],'o','o'],
 colpoditesta:[[-16,-98,-.44,-10,-5,-.34,-20,-160,-50,-170,38,0,-46,0,0],[34,-104,.5,26,-2,.2,-30,-150,-66,-160,64,0,-50,-14,0]],
 codata:[[-4,-98,.2,4,2,.1,60,-170,-40,-160,20,0,-40,0,0],[2,-96,.62,20,4,-.3,60,-130,-20,-110,-34,0,134,-176,0],'o','o']
});
BASSI.push({clp:[8,-54,.74,22,8,-.3,122,-108,50,-60,50,0,-48,0,0],chp:[16,-112,-.04,2,-4,-.3,70,-300,34,-262,42,0,-36,0,0],clk:[8,-46,.86,26,8,-.4,126,-26,46,-30,46,0,-52,0,0],chk:[12,-44,.9,28,8,-.4,136,-30,112,-18,52,0,-60,0,0]},
 {clp:[6,-60,.42,14,6,0,118,-118,36,-140,50,0,-46,0,0],chp:[12,-114,.02,2,0,-.12,58,-306,24,-170,40,0,-38,0,0],clk:[4,-50,.62,18,8,0,30,-110,122,-40,52,0,-50,0,0],chk:[-8,-46,-.3,0,5,0,40,-120,-40,-60,140,-10,-20,0,0]},
 {clp:[4,-60,.4,12,5,0,124,-126,-20,-90,50,0,-44,0,0],chp:[10,-110,.02,2,-2,-.14,80,-300,20,-290,40,0,-38,0,0],clk:[6,-54,.6,18,6,-.1,130,-34,10,-60,50,0,-48,0,0],chk:[8,-50,.7,20,6,-.1,138,-34,116,-20,54,0,-52,0,0]});
AEREI.push({jlp:[6,-116,.5,18,2,-.2,108,-140,20,-210,30,-60,-30,-50,0],jhp:[8,-112,.8,24,4,-.3,116,-110,96,-160,-20,-60,-54,-66,0],jlk:[6,-112,.7,20,4,-.3,96,-84,60,-130,20,-66,-40,-60,0],jhk:[10,-110,.95,28,6,-.4,114,-80,92,-58,-30,-66,-64,-70,0]});
Object.assign(MONTANTI,{
 artigliata:t=>{const k=clamp((t-4)/9,0,1);return[8,-118,lerp(.34,-.16,k),lerp(12,0,k),-3,lerp(-.1,-.34,k),lerp(84,46,k),lerp(-130,-318,k),lerp(40,-30,k),lerp(-110,-262,k),32,-46,-26,-10,0]},
 schiaffo:t=>[8,-120,.02,2,-2,-.12,76,-292,-46,-150,28,-38,-22,-8,0],nasoinsu:t=>[6,-122,-.2,-4,-10,-.5,-30,-130,-52,-126,20,-30,-16,-8,0]
});
CARICHE.fionda=t=>{const s=Math.sin(t*.8);return[24,-92,.4,14,3,-.04,136+s*8,-182,104+s*8,-168,56,0,-60,-6,0]};
VORTICI.headbang=t=>{const s=Math.sin(t*.8);return[0,-98,.5+s*.42,16+s*10,6,.3+s*.5,44,-150,-40,-140,46,0,-44,0,0]};
VORTICI.tastiera=t=>{const s=Math.sin(t*1.3);return[10,-98,.24,10,3,0,118+s*16,-186-s*24,110-s*16,-176+s*24,44,0,-42,0,0]};
{const C=(id,o)=>{const m=CASA[id];if(!m)return;const{h,win,...r}=o;Object.assign(m,r);if(h)h.split(' ').forEach((v,i)=>{if(v!=='-')m.h[COLPI_[i]]=v})};
 C('mannaggia',{h:'graffio artigliata zampabassa sventrata',low:'4',air:'4',upper:'artigliata',block:'croce'});
 C('mascella',{h:'graffio artiglio zampabassa balzo',low:'4',air:'4'});
 C('brace',{h:'graffio artigliata pancia codata',low:'4',air:'4',spin:'basso'});
 C('gino',{h:'jab hook corpo ganciocielo',low:'5'});
 C('tentacoli',{h:'schiaffi pinza frustabassa frustalta',low:'6'});
 C('tonino',{h:'gomito colpoditesta - -'});C('remo',{h:'- remata - -',upper:'doppio'});C('teresa',{upper:'schiaffo'});C('furio',{upper:'doppio'});C('ercole',{upper:'doppio'});
 C('gelida',{upper:'nasoinsu'});C('otto',{rush:'fionda'});C('lavastov',{rush:'fionda'});C('ringo',{spin:'headbang'});C('ciro',{dive:'calcio'});C('piumino',{rush:'corsa'});C('pixel',{spin:'tastiera'})}
// chi è creato con un animale feroce graffia anche lui
{const h0=hitDi;hitDi=function(c,mv){const F=mestiereDi(c);if(!F.casa&&F.pose){const i=COLPI_.indexOf(mv);if(i>=0)return HITS[F.pose[i]]}return h0(c,mv)}}
// ---------- Speciali che fanno quello che dice il nome ----------
{const S=(id,i,o)=>{const c=ROSTER.find(q=>q.id===id),s=c?.sp?.[i];if(!s)return;const n={name:s.name,...o};c.sp[i]=n};
 S('mannaggia',1,{k:'upper'});S('mannaggia',2,{k:'upper',v:'ululato',len:54});S('fulvia',1,{k:'upper',v:'ululato',len:54});
 S('gino',0,{k:'rush',v:'doppio',len:54});S('katia',1,{k:'rush',v:'raffica',len:52});S('pixel',1,{k:'rush',v:'raffica',len:52});S('zorp',1,{k:'upper',v:'traente',len:54});
 // più danni e uno spazio largo intorno, ma chi urla resta scoperto
 Object.assign(FA_,{
  ululato(m,f,s,t){f.vx=0;if([12,20,28].includes(t))f.hit=[];if(t>=12&&t<34){const w=90+(t-12)*6.4,u=t>=28;m.tryHit(f,{d:u?44:24,st:24,kb:u?14:4,up:u?-10:0,sp:1},[-w,-280,w*2,270],0)}},
  raffica(m,f,s,t){f.vx=t>6&&t<38?f.dir*(f.conn?2.4:6):f.vx*.6;if(t>=8&&t<=36){if((t-8)%6===0)f.hit=[];const u=t>=32;m.tryHit(f,{d:u?46:19,st:22,kb:u?12:1,up:u?-10:0,sp:1},[10,-220,94,130],0)}},
  traente(m,f,s,t,o){f.vx=0;if(o&&t>8&&t<30&&o.inv<=0&&o.y>=-4&&Math.abs(o.x-f.x)<440&&(o.x-f.x)*f.dir>0&&!['down','ko','rise','launch','block','cblock'].includes(o.st))o.x+=Math.sign(f.x-o.x)*(Math.abs(o.x-f.x)>82?11:0);if(t>=30&&t<37)m.tryHit(f,{d:104,st:24,kb:4,up:-16,sp:1},[0,-300,124,290],0)}})}
{const urlo=(t,I)=>{const G=[-10,-86,.4,12,8,.2,34,-130,-30,-126,44,0,-46,0,0],s=Math.sin(t*1.5)*2,U=[4+s,-104,-.26,-8,-7,-.62,74,-172,-70,-168,50,0,-48,0,0];return t<10?mix(I,G,ease(clamp(t/8,0,1))):t<16?mix(G,U,ease((t-10)/6)):t<38?U:mix(U,I,ease(clamp((t-38)/14,0,1)))},tira=(t,I)=>{const A=[-4,-100,-.06,0,0,0,122,-206,96,-168,40,0,-46,0,0],B2=[8,-108,-.2,-4,-2,-.14,60,-308,40,-300,40,0,-44,0,0];return t<9?mix(I,A,ease(t/9)):t<29?A:t<42?mix(A,B2,ease(clamp((t-29)/5,0,1))):mix(B2,I,ease(clamp((t-42)/12,0,1)))};
 const p0=poseOf;poseOf=function(f,time,ph){const s=f.st==='atk'&&/^sp[0-2]/.test(f.mv||'')&&f.c.sp?.[+f.mv[2]];if(s?.v==='ululato'||s?.v==='traente')return(s.v==='ululato'?urlo:tira)(f.t,idlePose(f,time));
  if(s?.v==='raffica'){const I=idlePose(f,time),t=f.t;if(t<7)return mix(I,hitDi(f.c,'slp')[0],ease(t/7));if(t>38)return mix(hitDi(f.c,'shp')[1],I,ease(clamp((t-38)/12,0,1)));const n=((t-7)/6)|0,k=((t-7)%6)/6,h=hitDi(f.c,n%2?'shp':'slp');return mix(h[0],h[1],ease(clamp(k*2.2,0,1)))}
  return p0(f,time,ph)}}
// ---------- Doti nella simulazione ----------
{const M=Match.prototype,u0=M.upd,d0=M.damage,s0=M.strike,sh0=M.shoot,FORTI=/^(s|c)h[pk]$|^sp|^sup$/;
 M.upd=function(f,inp){const D=f.c.dummy?'':mestiereDi(f.c).d;
  if(f.y>=0)f.ds=0;else if(D==='salto'&&!f.ds&&f.hs<=0&&f.st==='air'&&f.t>7&&inp&B.U&&!(f.prev&B.U)){f.ds=1;f.t=0;f.vy=-19;f.vx=(inp&B.R?1:inp&B.L?-1:0)*8*Math.sqrt(f.c.spd);this.ev('jump',f.x,f.y)}
  const x=f.x;u0.call(this,f,inp);
  if(D==='schivata'&&f.st==='bdash'&&f.t<14)f.inv=Math.max(f.inv,1);
  if(f.freddo>0){f.freddo--;if(['walk','back','dash'].includes(f.st))f.x=x+(f.x-x)*.68}
  if(f.fuoco>0&&--f.fuoco%16===0&&f.hp>1)f.hp=Math.max(1,f.hp-3)};
 M.strike=function(f,o,p,hx,hy,dir){const r=s0.call(this,f,o,p,hx,hy,dir);if(!r&&!o.c.dummy&&mestiereDi(o.c).d==='contro')o.ctr=this.frame+48;return r};
 M.damage=function(f,o,d,dir,p,thr,hx,hy){const F=f.c.dummy?{}:mestiereDi(f.c),O=o.c.dummy?{}:mestiereDi(o.c),s=p.sp&&!p.pj&&this.sp&&/^sp/.test(f.mv)?f.c.sp?.[+f.mv[2]]:null;
  if(F.d==='furia'&&f.hp<350)d*=1.2;if(F.d==='contro'&&f.ctr>this.frame){d*=1.35;f.ctr=0}if(s)d*=F[s.k]||1;
  // la corazza regge un colpo leggero per ogni attacco forte
  if(O.d==='corazza'&&!thr&&!p.sp&&p.d<=52&&o.st==='atk'&&o.y>=0&&FORTI.test(o.mv)&&o.retto!==o.mvAt&&o.hp>d){o.retto=o.mvAt;o.hp=Math.max(1,o.hp-d*.7);f.dmg+=d*.7;this.ev('block',hx??o.x,hy??o.y-160,dir);return}
  d0.call(this,f,o,d,dir,p,thr,hx,hy);
  if(F.d==='carica'&&!p.sup)f.mp=Math.min(100,f.mp+d*.045);
  if(p.sp&&o.hp>0){if(F.d==='gelo')o.freddo=84;if(F.d==='brucia')o.fuoco=97}
  if(p.sp&&F.d==='ristoro'&&f.hp>0&&!(this.frame-(f.rist??-99)<45)){f.rist=this.frame;f.hp=Math.min(1000,f.hp+12)}};
 M.shoot=function(f,art,v,dy,d,sup,vy=0){const F=mestiereDi(f.c);sh0.call(this,f,art,vy?v:v*(F.vel||1),dy,d*(F.pro||1),sup,vy)}}
// il computer preferisce i colpi in cui il suo lottatore è bravo
{const a0=aiInput,CAMBIO={mani:[[B.LK,B.LP],[B.HK,B.HP]],piedi:[[B.LP,B.LK],[B.HP,B.HK]]},DI={artigli:'mani',pugile:'mani',mani:'mani',arma:'mani',forza:'mani',calci:'piedi',danza:'piedi'};
 aiInput=function(m,f,lvl){let r=a0(m,f,lvl);const L=CAMBIO[DI[mestiereDi(f.c).k]],a=f.ai;if(L&&a?.fresh===2&&r&(B.LP|B.HP|B.LK|B.HK)&&!(r&(B.SP|B.D))&&f.y>=0&&m.r()<.55)for(const[da,al]of L)if(r&da){r=r&~da|al;a.press=a.press&~da|al;break}return r}}

// con quale arto arriva il colpo: chi graffia anche con i tasti dei calci lascia la scia dalla mano
const _arti=new Map();function artoColpo(c,mv){const k=(c.id||'')+(c.name||'')+(c.style||'')+mv;let r=_arti.get(k);if(r===undefined){if(_arti.size>2000)_arti.clear();const M=mossaDi(c,mv);r=artoDi(poseOf({c,mv,st:'atk',i:0,t:M.s+1,x:0,y:mv[0]==='j'?-60:0,vx:0,dir:1,hp:1},0,0));_arti.set(k,r)}return r}
// chi ha gli artigli attacca sempre a mano aperta
{const h0=handsOf;handsOf=function(f){const h=h0(f);if(f.st==='atk'&&!GLOVED(f.c)&&!f.c.dummy&&['artigli','tentacoli'].includes(mestiereDi(f.c).k))h[0]=h[1]='o';return h}}

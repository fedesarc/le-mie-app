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
 const FA={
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
  scoppio2(m,f,s,t){f.vx=0;if(t<44)f.inv=Math.max(f.inv,1);if(t===14||t===26||t===42){f.hit=[];m.ev('boom',f.x,-120,0)}if(t>=14&&t<50&&[14,26,42].some(q=>t>=q&&t<q+5)){const w=t>40?240:150;m.tryHit(f,{d:t>40?175:66,st:26,kb:t>40?13:1,up:t>40?-17:0,sp:1,sup:1},[-w,-300,w*2,300],0)}}};
 M.atk=function(f){const s=/^sp[34]/.test(f.mv)&&f.c.sp[+f.mv[2]];if(!s||!s.v)return a0.call(this,f);if(f.t===1)f.rb=0;if(f.mv==='sp3'&&f.conn===1&&f.mp>=100&&f.buf&&this.wantSpecial(f)==='sup'&&this.doSpecial(f))return;FA[s.v](this,f,s,f.t,this.target(f));if(f.st==='atk'&&f.t>s.len&&f.y>=0){f.st='idle';f.t=0;f.vx=0}};
 // oggetti che tornano indietro, che attraversano, che strisciano a terra
 M.projs=function(){for(const p of this.pj){if(p.rit){p.vx+=p.rit;if(p.t>96)p.dead=1}if(p.big){if(p.cd>0)p.cd--;if(!p.cd){for(const o of this.fs){if(o.team===p.team||o.hp<=0||o.inv>0||o.st==='down')continue;const h=this.hurt(o);if(p.x+74>h[0]&&p.x-74<h[0]+h[2]&&p.y+90>h[1]&&p.y-90<h[1]+h[3]){p.cd=9;p.big--;const l=p.big<=0;this.strike(this.fs[p.o],o,{d:p.d/o.c.def*(l?1.5:1),st:26,kb:l?13:3,sp:1,sup:1,pj:1,up:l?-14:0},p.x,p.y,p.vx>0?1:-1);if(l)p.dead=1;break}}}}}
  const G=this.pj.filter(p=>p.big);this.pj=this.pj.filter(p=>!p.big);p0.call(this);for(const p of G){p.t++;p.x+=p.vx;if(p.x<-90||p.x>STAGE_W+90||p.t>170||p.dead){if(p.dead)this.ev('boom',p.x,p.y);continue}this.pj.push(p)}};
 const k0=M.strike;M.strike=function(f,o,p,hx,hy,dir){if(p.pj&&!p.g){const q=this.pj.find(z=>z.low&&z.o===f.i&&Math.abs(z.x-hx)<2);if(q)p.g='l'}if(p.g==='x'){this.damage(f,o,p.d*f.c.pow/o.c.def,dir,p,0,hx,hy);return true}return k0.call(this,f,o,p,hx,hy,dir)}}
// il computer usa anche queste
{const ai0=aiInput;aiInput=function(m,f,lvl){const r=ai0(m,f,lvl),o=m.target(f);if(o&&m.phase==='fight'&&['idle','walk'].includes(f.st)&&f.hs<=0){const d=Math.abs(o.x-f.x);if(!f.vuole&&f.mp>=50&&f.mp<96&&d<360&&m.r()<.002+lvl*.006)f.vuole=1;else if(!r&&m.r()<.01+lvl*.02&&d<430)return(f.dir>0?B.L:B.R)|B.SP}return r}}
// pose: il tempo della mossa nuova si riporta su quello della famiglia
{const p0=poseOf,BASE={proj:42,lob:40,rush:46,upper:52,spin:50,dive:60};poseOf=function(f,time,ph){const s=f.st==='atk'&&/^sp[34]/.test(f.mv||'')&&f.c.sp?.[+f.mv[2]];if(!s||!s.v)return p0(f,time,ph);let t=f.t;const L=BASE[s.k];if(s.v==='fantasma')t=4+((Math.max(0,t-8)%16)/16)*24;else if(s.v==='pioggia'||s.v==='terremoto')t=t<8?t:t>s.len-14?L-(s.len-t):8+((t-8)%13)/13*14;else if(s.v==='tempesta'||s.v==='scoppio2')t=t<8?t:t>s.len-14?L-(s.len-t)*.7:8+((t-8)%24);else if(s.v==='cometa'||s.v==='rimbalzo')t=Math.min(t,L-1);else t=t/s.len*L;return p0(Object.create(f,{t:{value:t}}),time,ph)}}

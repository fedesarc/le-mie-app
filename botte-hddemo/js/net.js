// ---------- Rete: ogni partecipante pubblica il proprio stato, chi ospita simula l'incontro ----------
const slug=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30);
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
// Trasporto 1: stanza della pagina Claude
class RoomT{constructor(r){this.main=r;this.kind='room'}
 async open(name,host){const nr=this.nr=await this.main.join('g-'+name);this.off=nr.onPeers(()=>this.cb?.(),()=>this.lost?.());await new Promise(r=>setTimeout(r,1300));
  const hosts=nr.peers().filter(p=>p.presence.h&&!p.sameTab);if(host&&hosts.length){this.close();throw Error('taken')}if(!host&&!hosts.length){this.close();throw Error('missing')}this.hostId=host?null:hosts[0].peer}
 get me(){return this.nr.peers().find(p=>p.sameTab)?.peer}
 set(p){this.nr?.presence(p).catch(()=>{})}
 peers(){const m={};for(const p of this.nr?.peers()||[])m[p.peer]=p.presence;return m}
 close(){try{this.off?.();this.nr?.leave()}catch{}this.nr=null}}
// Trasporto 2: collegamento diretto WebRTC, con PeerJS per l'incontro iniziale
let peerLib;
function loadPeer(){if(window.Peer)return Promise.resolve();return peerLib||(peerLib=new Promise((ok,no)=>{const s=document.createElement('script'),src=$('peerjs-src');if(src)s.textContent=src.textContent;else s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';s.onload=ok;s.onerror=no;document.head.append(s);if(src)ok()}))}
class PeerT{constructor(){this.kind='peer';this.st={};this.conns={}}
 async open(name,host){await loadPeer();const id='bipp'+CANALE+'-'+name,opt=window.PEER_OPTS||{};
  await new Promise((ok,no)=>{const to=setTimeout(()=>no(Error('net')),12000);const p=this.p=host?new Peer(id,opt):new Peer(opt);
   p.on('error',e=>{clearTimeout(to);no(Error(e.type==='unavailable-id'?'taken':e.type==='peer-unavailable'?'missing':'net'))});
   p.on('open',my=>{this.me=my;this.st[my]={};if(host){this.host=true;clearTimeout(to);ok()}else{this.hostId=id;const c=p.connect(id,{serialization:'json',reliable:true});c.on('open',()=>{this.conns[id]=c;clearTimeout(to);ok()});c.on('data',d=>this.rx(id,d));c.on('close',()=>this.lost?.())}});
   p.on('connection',c=>{c.on('open',()=>{if(Object.keys(this.conns).length>11){c.close();return}this.conns[c.peer]=c;this.st[c.peer]={};c.send({all:this.st});this.cb?.()});c.on('data',d=>this.rx(c.peer,d));c.on('close',()=>{delete this.conns[c.peer];delete this.st[c.peer];this.tx({gone:c.peer});this.cb?.()})})})}
 rx(from,d){if(!d||typeof d!=='object')return;if(this.host){if(!d.p||typeof d.p!=='object'||JSON.stringify(d.p).length>9000)return;delete d.p.h;delete d.p.s;this.mg(from,d.p);this.tx({f:from,p:d.p},from)}else{if(d.all)for(const k in d.all)if(k!==this.me)this.st[k]=d.all[k];if(d.f)this.mg(d.f,d.p);if(d.gone)delete this.st[d.gone]}this.cb?.()}
 mg(id,p){const o=this.st[id]||(this.st[id]={});for(const k in p)if(p[k]===null)delete o[k];else o[k]=p[k]}
 tx(o,not){for(const id in this.conns)if(id!==not){const c=this.conns[id];if(o.p?.s&&(c.dataChannel?.bufferedAmount||0)>60000)continue;try{c.send(o)}catch{}}}
 set(p){this.mg(this.me,p);if(this.host)this.tx({f:this.me,p});else this.tx({p})}
 peers(){return this.st}
 close(){try{this.p?.destroy()}catch{}this.p=null}}
// I dati degli altri giocatori non sono fidati: si ricostruisce il personaggio campo per campo
const HAIR=['short','long','curly','bob','ponytail','bun','braids','quiff','spiky','comb','bald','foto',...Object.keys(H2)],BEARD=['none','stubble','moustache','handlebar','goatee','full',...Object.keys(B2).filter(k=>k!=='stubble')],GLASS=['none','round','square','thick','half','shades','aviator','cat','heart','star','visor','ski','monocle',...Object.keys(G2)],HATS=['none','cap','beanie','fedora','headband','toque','crown','cowboy','beret','tophat','viking','party','bucket','hardhat',...Object.keys(C2)],ACC=['earring','necklace','chain','pearls','pin','bowtie','scarf','headphones','medal','flower','cape','nosering',...Object.keys(A2)],OUT=['tee','suit','hoodie','jacket','sweater','tank','dress','tailleur','coat','chef','gi','boxer','vest','cardigan',...Object.keys(T2)];
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const okC=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)?c:d,okN=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,okE=(v,l,d)=>l.includes(v)?v:d;
const okImg=s=>typeof s==='string'&&s.length<170000&&/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(s);
function cleanChar(c,img,local){if(!c||typeof c!=='object')return null;const base=ROSTER.find(r=>r.id===c.id);if(base)return base;
 const st=own(CUSTOM_SP,c.style)?CUSTOM_SP[c.style]:CUSTOM_SP.spettacolo,o=c.out||{},p2=(a,d)=>Array.isArray(a)?[okN(a[0],-90,90,d[0]),okN(a[1],-90,110,d[1])]:d,ph=c.photo||c._ph||{};
 const r={id:String(c.id||'x').replace(/[^\w-]/g,'').slice(0,24),name:String(c.name||'Ospite').slice(0,18),role:'Personaggio da foto',custom:1,style:own(CUSTOM_SP,c.style)?c.style:'spettacolo',size:okN(c.size,.85,1.12,1),bulk:okN(c.bulk,.8,1.35,1),belly:okN(c.belly,0,1.2,0),fem:c.fem?1:0,build:own(BUILDS,c.build)?c.build:'',theme:own(THEMES,c.theme)?c.theme:'',skin:okC(c.skin,'#d8a07a'),toon:c.toon?1:0,nose:okN(c.nose,.7,1.7,1),jaw:okN(c.jaw,.75,1.35,1),brow:okN(c.brow,.6,1.8,1),eye:okN(c.eye,.75,1.35,1),lash:Math.round(okN(+c.lash,0,4,0)),sex:['m','f','x'].includes(c.sex)?c.sex:'',spec:own(SPEC,c.spec)?c.spec:'',specC:/^#[0-9a-f]{6}$/i.test(c.specC)?c.specC:'',lips:/^#[0-9a-f]{6}$/i.test(c.lips)?c.lips:'',motto:String(c.motto||'').slice(0,60),
  hair:{s:okE(c.hair?.s,HAIR,'short'),c:okC(c.hair?.c,'#3a2618')},beard:{s:okE(c.beard?.s,BEARD,'none'),c:okC(c.beard?.c,'#3a2618')},glasses:okE(c.glasses,GLASS,'none'),hat:{s:okE(c.hat?.s,HATS,'none'),c:okC(c.hat?.c,'#e0182d')},
  out:{t:okE(o.t,OUT,'tee'),c1:okC(o.c1,'#1d6fb8'),c2:okC(o.c2,'#ffffff'),c3:okC(o.c3,'#c21f2e'),pants:okC(o.pants,'#2b3a55'),shoes:okC(o.shoes,'#17130f'),glove:/^#[0-9a-f]{6}$/i.test(o.glove)?o.glove:'',print:o.print==='stripe'?'stripe':''},acc:(Array.isArray(c.acc)?c.acc:[]).filter(a=>ACC.includes(a)).slice(0,3),accC:okC(c.accC,'#e0182d'),obj:own(ARTS,c.obj)?c.obj:'',fx:cleanFx(c.fx),
  win:['Questa foto va in cornice.','Sono venuto bene, vero?','Tutto merito del mio lato migliore.']};Object.assign(r,styleMoves(r));const sr=c._src;if(local&&sr&&typeof sr.img==='string'&&sr.img.length<400000&&/^data:image\/(jpeg|webp|png);base64,/.test(sr.img)&&Array.isArray(sr.pts)&&sr.pts.length===68)r._src={img:sr.img,pts:sr.pts.map(p=>[+p[0]||0,+p[1]||0]),box:{x:+sr.box?.x||0,y:+sr.box?.y||0,width:+sr.box?.width||1,height:+sr.box?.height||1}};r.face=cleanFace(c.face);if(!r.face){delete r.face;if(r.hair.s==='foto')r.hair.s='short'}if(r.theme){r.role=r.sex==='m'&&THEMES[r.theme].nM||THEMES[r.theme].n;if(r.spec)r.role=SPEC[r.spec].n+', '+r.role.charAt(0).toLowerCase()+r.role.slice(1);r.win=THEMES[r.theme].win}else delete r.theme;if(!r.build)delete r.build;for(const k of['sex','spec','specC'])if(!r[k])delete r[k];if(!r.spec)delete r.specC;else r.sex='x';if(!r.fx)delete r.fx;if(!r.obj)delete r.obj;if(r.motto)r.win=[r.motto];if(!r.out.glove)delete r.out.glove;
 const im=img||ph.img;if(okImg(im)&&Array.isArray(ph.jaw)&&ph.jaw.length===17)r[r.toon?'_ph':'photo']={img:im,jaw:ph.jaw.map(a=>p2(a,[0,0])),eyes:[p2(ph.eyes?.[0],[-20,-10]),p2(ph.eyes?.[1],[20,-10])],mouth:p2(ph.mouth,[0,40]),chin:okN(ph.chin,40,100,66),w:okN(ph.w,38,62,50),top:okN(ph.top,-70,-24,-40),mw:okN(ph.mw,8,40,0)||undefined};return r}
const CH=1800;
const Net={t:null,role:null,nick:store.get('nick',''),faces:{},parts:{},room:null,
 async boot(){try{this.room=await window.claude?.use?.('room')||null}catch{this.room=null}if(this.room){this.room.onPeers(()=>UI.rooms());UI.rooms()}UI.netKind()},
 ads(){if(!this.room)return[];return this.room.peers().filter(p=>!p.sameTab&&p.presence.ad&&typeof p.presence.ad==='object').map(p=>p.presence.ad)},
 mk(){return this.room?new RoomT(this.room):new PeerT()},
 async host({name,pw,n}){const s=slug(name);if(!s)throw Error('name');const t=this.mk();await t.open(s,true);this.t=t;this.role='host';this.cfg={name:String(name).slice(0,30),slug:s,pw:pw||'',n};this.seats=Array(n).fill(null);this.seats[0]=t.me;this.stage='random';this.phase='lobby';this.begin();this.sync()},
 async join({name,pw}){const s=slug(name);if(!s)throw Error('name');const t=this.mk();await t.open(s,false);this.t=t;this.role='guest';this.pwd=pw||'';this.begin();t.set({k:hash((pw||'')+':'+t.me)})},
 begin(){this.faces={};this.parts={};this.joined=Date.now();const t=this.t;t.cb=()=>this.change();t.lost=()=>this.drop('Collegamento con la stanza perso');t.set({n:this.nick||'Giocatore'});this.setChar(this.char||ROSTER[0]);clearInterval(this.iv);this.iv=setInterval(()=>this.tick(),100);this.change()},
 setChar(c){this.char=c;const{photo,_ph,_src,sp,sup,win,role,...d}=c;for(const k in d)if(k[0]==='_')delete d[k];if(d.face)d.face=packFace(d.face);if(photo){const{img,...m}=photo;d.photo=m;this.chunks=[];const h=hash(img);d.fh=h;for(let i=0;i<img.length;i+=CH)this.chunks.push(img.slice(i,i+CH));this.faces[h]=img;this.fh=h}else{this.chunks=null;this.t?.set({f:null})}this.ci=0;this.t?.set({c:c.photo||c.custom?d:{id:c.id}})},
 tick(){const t=this.t;if(!t)return;const pl=this.phase==='play'||this.info?.ph==='play';if(pl&&this.fOn){this.fOn=0;t.set({f:null})}else if(!pl&&this.chunks)this.fOn=1;if(this.chunks&&this.phase!=='play'&&this.info?.ph!=='play')t.set({f:[this.fh,this.ci,this.chunks.length,this.chunks[this.ci]]}),this.ci=(this.ci+1)%this.chunks.length;
  if(this.role==='host'&&this.phase==='load'){const need=this.need(),ps=t.peers(),ok=this.seats.every(p=>!p||p===t.me||need.every(h=>(ps[p]?.hv||[]).includes(h)));if((ok&&need.every(h=>this.faces[h]))||Date.now()-this.loadAt>12000)this.go()}
  if(this.role==='guest'&&!this.info&&Date.now()-this.joined>9000)this.drop('La stanza non risponde')},
 need(){const ps=this.t.peers();return this.seats.filter(Boolean).map(p=>ps[p]?.c?.fh).filter(Boolean)},
 change(){const t=this.t;if(!t)return;const ps=t.peers();
  for(const id in ps){const f=ps[id].f;if(Array.isArray(f)&&typeof f[0]==='string'&&!this.faces[f[0]]&&f[2]>0&&f[2]<45&&typeof f[3]==='string'&&f[3].length<=CH&&Object.keys(this.faces).length<24){const q=this.parts[f[0]]||(this.parts[f[0]]=[]);q[f[1]|0]=f[3];let n=0;for(let i=0;i<f[2];i++)if(q[i])n++;if(n===f[2]){const s=q.join('');delete this.parts[f[0]];if(okImg(s)){this.faces[f[0]]=s;t.set({hv:Object.keys(this.faces).slice(-12)})}}}}
  if(this.role==='host'){let ch=false;this.no=this.no||[];this.seats.forEach((p,i)=>{if(p&&!ps[p]){this.seats[i]=null;ch=true;if(this.phase==='play')UI.seatLost(i)}});
   for(const id in ps){if(id===t.me||this.seats.includes(id)||!ps[id].k)continue;if(this.cfg.pw&&ps[id].k!==hash(this.cfg.pw+':'+id)){if(!this.no.includes(id)){this.no.push(id);ch=true}continue}this.no=this.no.filter(x=>x!==id);if(this.phase!=='lobby')continue;const i=this.seats.indexOf(null);if(i>=0){this.seats[i]=id;ch=true;Snd.play('ok')}}
   for(const id of this.seats){const w=ps[id]?.sw;if(id&&id!==t.me&&w&&w!==(this.sw||(this.sw={}))[id]){this.sw[id]=w;this.swap(this.seats.indexOf(id));ch=true}}
   if(ch)this.sync();if(this.phase==='play'){this.seats.forEach((p,i)=>{if(p&&p!==t.me)this.inp[i]=ps[p]?.i|0})}}
  else{const h=ps[t.hostId]?.h;if(h){const first=!this.info;this.info=h;if((h.no||[]).includes(t.me)){this.drop('Password errata');return}if(!(h.seats||[]).includes(t.me)&&h.ph==='lobby'&&(h.seats||[]).every(Boolean)&&Date.now()-this.joined>2500){this.drop('La stanza è piena');return}
    if(h.ph==='play'&&h.g!==this.gid&&(h.seats||[]).includes(t.me)){this.gid=h.g;UI.netStart(this.build(h))}else if(h.ph==='lobby'&&this.gid){this.gid=0;UI.netLobby()}else if(first)UI.netLobby()}
   else if(this.info&&!ps[t.hostId]){this.drop('Chi ospitava ha chiuso la stanza');return}
   const s=ps[t.hostId]?.s;if(s&&this.gid&&s!==this.ls){this.ls=s;UI.netSnap(s)}}
  UI.lobby()},
 swap(i){const s=this.seats,half=1,j=[...s.keys()].find(k=>k%2!==i%2&&!s[k]);if(j!=null){s[j]=s[i];s[i]=null}else if(i===0||this.t&&s[i]===this.t.me){[s[i],s[i^1]]=[s[i^1],s[i]]}},
 sync(){const t=this.t;if(!t)return;t.set({h:{name:this.cfg.name,n:this.cfg.n,seats:this.seats,ph:this.phase,no:(this.no||[]).slice(-8),stage:this.stage,cpu:this.cpu,g:this.gid,sd:this.seed,...(this.phase==='lobby'?{pv:this.sorti()}:{})}});if(this.room)this.room.presence({ad:this.phase==='lobby'&&this.seats.includes(null)?{name:this.cfg.name,lock:!!this.cfg.pw,n:this.cfg.n,u:this.seats.filter(Boolean).length}:null}).catch(()=>{});UI.lobby()},
 start(){if(this.phase!=='lobby')return;this.phase='load';this.loadAt=Date.now();this.sync()},
 // avversari del computer e arena a sorpresa decisi prima e detti a tutti: ognuno li prepara in attesa del via
 sorti(){return this.pv||(this.pv={cpu:Array(4).fill(0).map(()=>pick(ROSTER).id),st:pick(STAGES).id})},
 go(){const r=Math.random;const q=this.sorti();this.cpu=q.cpu;this.seed=r()*1e9|0;this.gid=Date.now();this.inp=this.seats.map(()=>0);this.playStage=this.stage==='random'?q.st:this.stage;this.pv=null;const st=this.stage;this.stage=this.playStage;this.phase='play';this.t.set({s:null,f:null});this.sync();const h={seats:[...this.seats],cpu:this.cpu,stage:this.playStage,sd:this.seed,n:this.cfg.n};this.stage=st;UI.netStart(this.build(h))},
 build(h){const ps=this.t.peers(),n=h.n===4?4:2,ids=(h.seats||[]).slice(0,n),names={};const chars=[...Array(n).keys()].map(i=>{const p=ids[i];if(!p)return ROSTER.find(c=>c.id===h.cpu?.[i])||ROSTER[0];names[i]=String(ps[p]?.n||'Giocatore').slice(0,14);const d=ps[p]?.c;return cleanChar(d,d?.fh&&this.faces[d.fh])||ROSTER[0]});
  return{chars,teamOf:[...Array(n).keys()].map(i=>i%2),names,stage:STAGES.some(s=>s.id===h.stage)?h.stage:'salotto',seed:h.sd|0,mine:ids.indexOf(this.t.me),seats:ids}},
 back(){if(this.role==='host'){this.phase='lobby';this.gid=0;this.t.set({s:null});this.sync()}},
 input(b){const now=performance.now();this.hold=this.hold||{};let o=b&15;for(const k of[16,32,64,128,256]){if(b&k)this.hold[k]=now+70;if(this.hold[k]>now)o|=k}if(o!==this.li){this.li=o;this.t?.set({i:o})}},
 leave(){clearInterval(this.iv);if(this.room)this.room.presence({ad:null}).catch(()=>{});this.t?.close();this.t=null;this.role=null;this.info=null;this.gid=0;this.phase='';this.no=[];this.ls=null;this.li=-1},
 drop(msg){this.leave();UI.netDrop(msg)}
};

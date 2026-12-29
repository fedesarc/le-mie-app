// ---------- Telefoni come controller ----------
// Il gioco apre un punto d'incontro con un codice; il telefono apre la stessa pagina e manda solo i tasti premuti.
// Fuori da Claude il collegamento è diretto (WebRTC), dentro Claude passa dalla stanza della pagina.
const TEL_MAX=4,TEL_COL=['#e0182d','#1d6fb8','#2f9e44','#7a3ea1'];
const telId=code=>'bipp'+CANALE+'-tel-'+code;
const telCode=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8);
// Lato gioco
const Phones={on:false,code:'',sl:[],err:'',
 async open(){if(this.on||this.opening)return;this.opening=1;this.err='';if(!this.code){const a='abcdefghjkmnpqrstuvwxyz23456789',r=crypto.getRandomValues(new Uint8Array(5));this.code=[...r].map(v=>a[v%a.length]).join('')}
  try{if(Net.room)await this.openRoom();else if(window.claude)throw Error('claude');else await this.openPeer();this.on=true}catch(e){this.err=e.message==='claude'?'In questa vista di Claude il collegamento non è disponibile: usa la versione del gioco su GitHub.':'Collegamento non riuscito: serve internet per far incontrare i dispositivi. Riprova.';this.close()}this.opening=0;UI.telUI()},
 close(){this.on=false;try{this.p?.destroy()}catch{}this.p=null;try{this.off?.();this.nr?.leave()}catch{}this.nr=this.off=null;clearInterval(this.iv);for(let i=0;i<TEL_MAX;i++)if(this.sl[i])this.drop(i,1);this.sl=[];UI.telUI()},
 async openPeer(){await loadPeer();await new Promise((ok,no)=>{const to=setTimeout(()=>no(Error('net')),12000),p=this.p=new Peer(telId(this.code),window.PEER_OPTS||{});
   p.on('error',e=>{if(!this.on){clearTimeout(to);no(Error(e.type||'net'))}});p.on('open',()=>{clearTimeout(to);ok()});p.on('disconnected',()=>{if(this.p===p&&!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch{}},1500)});
   p.on('connection',c=>{c.on('data',d=>{if(!d||typeof d!=='object')return;if(typeof d.hi==='string'){const i=this.join(d.hi.slice(0,16),{c,send:o=>{try{c.open&&c.send(o)}catch{}},close:()=>c.close()});c._i=i;c.send(i<0?{full:1}:{me:i});return}if(c._i>=0&&Array.isArray(d.k))this.rx(c._i,d.k[0],d.k[1],c)});c.on('close',()=>{const s=this.sl[c._i];if(s&&s.t.c===c){s.gone=performance.now();s.b=0}})})});this.watch()},
 async openRoom(){const nr=this.nr=await Net.room.join('tel-'+this.code);const up=()=>{if(!this.nr)return;const here=new Set,m={};for(const q of nr.peers()){if(q.sameTab||typeof q.presence.id!=='string')continue;const id=q.presence.id.slice(0,16);let i=this.sl.findIndex(s=>s&&s.id===id);if(i<0)i=this.join(id,{send:o=>{if(o.r){this.rq=(this.rq||0)+1;nr.presence({r:[i,o.r,this.rq]}).catch(()=>{})}},close(){}});if(i<0)continue;here.add(i);m[id]=i;this.rx(i,q.presence.b,q.presence.q)}
   for(let i=0;i<TEL_MAX;i++)if(this.sl[i]&&!here.has(i))this.sl[i].gone=this.sl[i].gone||performance.now();const j=JSON.stringify(m);if(j!==this.mj){this.mj=j;nr.presence({tel:1,m}).catch(()=>{})}};this.up=up;this.off=nr.onPeers(up);nr.presence({tel:1,m:{}}).catch(()=>{});this.watch()},
 // Chi si ricollega ritrova il suo posto
 join(id,t){let i=this.sl.findIndex(s=>s&&s.id===id);if(i>=0){Object.assign(this.sl[i],{t,gone:0,q:-1,at:performance.now()});return i}for(i=0;i<TEL_MAX&&this.sl[i];i++);if(i>=TEL_MAX)return -1;this.sl[i]={id,t,b:0,q:-1,at:performance.now(),gone:0};Input.ext(true);UI.toast(`Telefono ${i+1} collegato: comandi pronti`);Snd.play('ok');UI.telUI();UI.devs();return i},
 rx(i,b,q){const s=this.sl[i];if(!s)return;q=+q||0;if(q<=s.q&&s.q-q<1e5)return;s.at=performance.now();s.gone=0;s.q=q;s.b=(b|0)&1023},
 drop(i,quiet){const s=this.sl[i];if(!s)return;this.sl[i]=null;try{s.t.close()}catch{}if(!quiet)UI.toast(`Telefono ${i+1} scollegato`);UI.padLost('tel'+i);UI.telUI();UI.devs()},
 watch(){clearInterval(this.iv);this.iv=setInterval(()=>{const n=performance.now();for(let i=0;i<TEL_MAX;i++){const s=this.sl[i];if(!s)continue;if(n-s.at>9000||s.gone&&n-s.gone>6000)this.drop(i);else if(s.gone||n-s.at>(this.nr?2600:900))s.b=0}},300)},
 ids(){const a=[];for(let i=0;i<TEL_MAX;i++)if(this.sl[i])a.push('tel'+i);return a},
 bits(d){return this.sl[+d.slice(3)]?.b||0},
 rumble(h){for(const s of this.sl)s?.t.send({r:20+h*25})},
 link(){return/^https?:$/.test(location.protocol)&&!window.claude?location.href.split('#')[0]+'#telefono-'+this.code:''}
};
// Lato telefono
const Tel={touch:0,last:-1,q:0,
 async start(code){code=telCode(code);if(!code){UI.toast('Scrivi il codice che vedi sul gioco');return}this.stop();this.code=code;this.live=1;this.id=store.get('tel','')||Math.random().toString(36).slice(2,14);store.set('tel',this.id);document.activeElement?.blur?.();UI.show('phone');Snd.music('');this.say('Mi collego…');this.wake();this.iv=setInterval(()=>this.tick(),40);this.connect()},
 stop(){this.live=0;clearInterval(this.iv);clearTimeout(this.rt);try{this.p?.destroy()}catch{}try{this.off?.();this.nr?.leave()}catch{}this.p=this.c=this.nr=this.off=null;this.slot=-1;this.touch=0;try{this.lock?.release()}catch{}this.lock=null},
 say(s,i=-1){$('telst').textContent=s;$('phone').style.setProperty('--tc',i>=0?TEL_COL[i]:'#17130f');$('phone').classList.toggle('live',i>=0)},
 ok(i){if(this.slot!==i)try{navigator.vibrate?.(40)}catch{}this.slot=i;this.say('Telefono '+(i+1)+' collegato',i)},
 async connect(){if(!this.live)return;clearTimeout(this.rt);const again=(m,w=1600)=>{if(!this.live)return;this.slot=-1;this.say(m);clearTimeout(this.rt);this.rt=setTimeout(()=>this.connect(),w)};
  try{if(Net.room){if(this.nr)return;const nr=this.nr=await Net.room.join('tel-'+this.code);nr.presence({id:this.id,b:0,q:0}).catch(()=>{});let rq=null;this.off=nr.onPeers(()=>{const h=nr.peers().find(p=>!p.sameTab&&p.presence.tel);if(!h){this.slot=-1;this.say('Non trovo il gioco: controlla il codice '+this.code.toUpperCase());return}const i=h.presence.m?.[this.id];if(i>=0&&i<TEL_MAX)this.ok(i);const r=h.presence.r;if(Array.isArray(r)&&r[0]===i){if(rq!=null&&r[2]!==rq)try{navigator.vibrate?.(Math.min(90,+r[1]||0))}catch{}rq=r[2]}});return}
   if(window.claude){again('In questa vista di Claude il collegamento non è disponibile.',3000);return}
   await loadPeer();try{this.p?.destroy()}catch{}const p=this.p=new Peer(window.PEER_OPTS||{});
   p.on('error',e=>{if(this.p===p)again(e.type==='peer-unavailable'?'Non trovo il gioco: controlla il codice '+this.code.toUpperCase():'Collegamento non riuscito, riprovo…')});
   p.on('open',()=>{if(this.p!==p)return;const c=this.c=p.connect(telId(this.code),{serialization:'json',reliable:false});c.on('open',()=>c.send({hi:this.id}));c.on('data',d=>{if(!d||typeof d!=='object')return;if(d.full){this.say('Ci sono già quattro telefoni collegati.');return}if(d.me>=0&&d.me<TEL_MAX)this.ok(d.me);if(d.r)try{navigator.vibrate?.(Math.min(90,+d.r||0))}catch{}});c.on('close',()=>{if(this.c===c){this.c=null;again('Collegamento perso, riprovo…')}})})}
  catch{again('Collegamento non riuscito, riprovo…',3000)}},
 // Ogni cambio parte subito, più un segnale regolare: se un pacchetto si perde il tasto non resta bloccato
 tick(){this.n=(this.n||0)+1;const ch=this.touch!==this.last;if(ch){this.last=this.touch;this.rep=3}if(!ch&&!(this.rep-->0)&&this.n%5)return;this.q++;
  if(this.nr){if(ch||this.n%25===0)this.nr.presence({b:this.touch,q:this.q}).catch(()=>{})}else if(this.c?.open&&this.slot>=0)try{this.c.send({k:[this.touch,this.q]})}catch{}},
 push(){if(this.live)this.tick()},
 async wake(){try{this.lock=await navigator.wakeLock?.request('screen')}catch{}},
 full(){const el=document.documentElement;if(document.fullscreenElement)return;try{(el.requestFullscreen||el.webkitRequestFullscreen)?.call(el)?.then?.(()=>screen.orientation?.lock?.('landscape').catch(()=>{}))?.catch(()=>{})}catch{}}
};
document.addEventListener('visibilitychange',()=>{if(!Tel.live)return;if(document.hidden){Tel.touch=0;Tel.tick()}else{Tel.wake();if(!Net.room&&!Tel.c?.open)Tel.connect()}});

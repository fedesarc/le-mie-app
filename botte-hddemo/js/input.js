// ---------- Comandi: tastiere, gamepad, arcade stick, tocco ----------
const KB={
 kb1:{KeyA:B.L,KeyD:B.R,KeyW:B.U,KeyS:B.D,KeyF:B.LP,KeyG:B.HP,KeyV:B.LK,KeyB:B.HK,Space:B.SP,KeyH:B.SP|B.HP},
 kb2:{ArrowLeft:B.L,ArrowRight:B.R,ArrowUp:B.U,ArrowDown:B.D,KeyK:B.LP,KeyL:B.HP,Comma:B.LK,Period:B.HK,Slash:B.SP,ShiftRight:B.SP,KeyP:B.SP|B.HP,Numpad4:B.LP,Numpad5:B.HP,Numpad1:B.LK,Numpad2:B.HK,Numpad0:B.SP,NumpadDecimal:B.SP|B.HP}};
const PADS=[
 {re:/054c|dualsense|dualshock|playstation|wireless controller|ps[345]/i,n:'PlayStation',l:['□','△','✕','○','R1','L1']},
 {re:/057e|nintendo|joy-?con|pro controller|switch/i,n:'Nintendo',l:['Y','X','B','A','R','L']},
 {re:/arcade|stick|hori|fight|mayflash|qanba|0f0d/i,n:'Arcade stick',l:['Alto 1','Alto 2','Basso 1','Basso 2','Alto 3','Alto 4']},
 {re:/xbox|045e|xinput|microsoft|360|xpad/i,n:'Xbox',l:['X','Y','A','B','RB','LB']},
 {re:/8bitdo|2dc8/i,n:'8BitDo',l:['Y','X','B','A','R','L']}];
const ACTS=[['LP','Pugno veloce'],['HP','Pugno forte'],['LK','Calcio veloce'],['HK','Calcio forte'],['SP','Speciale'],['SU','Super']];
// Volanti, pedaliere, freni a mano, cambi e pulsantiere da guida: il gioco li ignora
const GUIDA=[
 [/pedal/i,'Pedaliera'],[/hand ?brake|e-?brake|freno/i,'Freno a mano'],[/shifter|gear ?(stick|box)|\bth8|sequential|cambio/i,'Cambio'],
 [/wheel|volante|steering|driving force|racing|sim ?rac(e|ing)|button ?box|\bg(25|27|29|920|923)\b|\bmomo\b|\bt(80|100|128|150|248|300|500|598|818)(rs|x|p)?\b|\bt-?gt|\btmx\b|\bts-(pc|xw)|\bt-?lcm|\bt3pa|fanatec|clubsport|\bcsl\b|podium|\bmoza\b|simucube|simagic|simjack|heusinkveld|cammus|asetek|simsonn|conspit|cube controls|\bpxn\b/i,'Volante'],
 [/(0eb7|346e|2433)-|vendor: ?(0eb7|346e|2433)/i,'Volante'],
 [/046d.{0,12}(c294|c295|c298|c299|c29a|c29b|c24f|c260|c261|c262|c266|c267|c268|c269|c26d|c26e|c272|ca03)/i,'Volante'],
 [/044f.{0,12}(b65d|b65e|b664|b65f|b66d|b66e|b66f|b677|b67f|b689|b692|b696)/i,'Volante']];
const Input={
 // tasti a schermo nascosti quando si gioca con controller o tastiera, di nuovo visibili al primo tocco
 ext(on){if(on===this.extOn)return;this.extOn=on;document.body.classList.toggle('ext',on)},keys:new Set(),touch:0,pads:{},lastPad:{},hasTouch:false,maps:store.get('maps',{}),last:'kb1',
 init(){
  addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.key!=='Escape'){UI.campo(e);return}if(!e.repeat)this.keys.add(e.code);if(UI.inGame&&(e.code.startsWith('Arrow')||e.code==='Space'||e.code==='Slash'||e.code==='Quote'))e.preventDefault();
   this.last=KB.kb2[e.code]?'kb2':'kb1';if(!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))this.ext(true);this.sawKb=true;if(!e.repeat||e.code.startsWith('Arrow'))UI.key(e)});
  addEventListener('keyup',e=>this.keys.delete(e.code));addEventListener('blur',()=>{this.keys.clear();this.touch=0});
  addEventListener('gamepadconnected',e=>{if(this.skip(e.gamepad)){UI.devs();return}this.scan();this.ext(true);UI.toast(`${this.padType(e.gamepad).n} collegato: comandi pronti`);UI.devs()});
  addEventListener('gamepaddisconnected',e=>{if(this.skip(e.gamepad)){UI.devs();return}delete this.pads[e.gamepad.index];if(!this.raw().length)this.ext(false);UI.toast('Controller scollegato');UI.padLost('pad'+e.gamepad.index);UI.devs()});
  const t=()=>{if(!this.hasTouch){this.hasTouch=true;document.body.classList.add('touch');UI.devs()}};
  if(matchMedia('(pointer:coarse)').matches)t();addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){t();if(!e.target.closest?.('#tc'))this.ext(false)}Snd.init()},true);addEventListener('keydown',()=>Snd.init(),true);this.touchUI()},
 all(){try{return[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected)}catch{return[]}},
 raw(){return this.all().filter(p=>!this.skip(p))},
 // '' se si può usare, altrimenti il motivo per cui viene ignorato. La scelta a mano vince sempre
 ov:store.get('periferiche',{}),sk:{},
 skip(p){const o=this.ov[p.id];if(o===1)return'';if(o===0)return'Escluso da te';const k=p.id+'|'+p.buttons.length+p.mapping;if(k in this.sk)return this.sk[k];const g=GUIDA.find(x=>x[0].test(p.id));
  return this.sk[k]=g?g[1]:p.mapping!=='standard'&&p.buttons.length<6?'Pochi tasti per giocare':''},
 allow(id,v){this.ov[id]=v;store.set('periferiche',this.ov);this.pads={};this.scan();UI.devs()},
 scan(){for(const p of this.raw())if(!this.pads[p.index]){this.pads[p.index]={id:p.id,t:this.padType(p)};UI.devs()}},
 padType(p){return PADS.find(x=>x.re.test(p.id))||{n:'Controller',l:p.mapping==='standard'?['X','Y','A','B','RB','LB']:['1','4','2','3','6','5']}},
 padBits(p){const b=i=>p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5);let r=0;const x=p.axes[0]||0,y=p.axes[1]||0;
  if(x<-.45||b(14))r|=B.L;if(x>.45||b(15))r|=B.R;if(y<-.5||b(12))r|=B.U;if(y>.5||b(13))r|=B.D;
  if(p.mapping!=='standard'&&p.axes.length>9){const h=p.axes[9];if(h<=1.01){const k=Math.round((h+1)*3.5);if([7,0,1].includes(k))r|=B.U;if([1,2,3].includes(k))r|=B.R;if([3,4,5].includes(k))r|=B.D;if([5,6,7].includes(k))r|=B.L}}
  const m=this.maps[p.id]||(p.mapping==='standard'?[2,3,0,1,5,4,9]:[0,3,1,2,5,4,9]);
  if(b(m[0]))r|=B.LP;if(b(m[1]))r|=B.HP;if(b(m[2]))r|=B.LK;if(b(m[3]))r|=B.HK;if(b(m[4])||(!this.maps[p.id]&&b(7)))r|=B.SP;if(b(m[5])||(!this.maps[p.id]&&b(6)))r|=B.SP|B.HP;if(b(m[6]??9))r|=B.START;return r},
 bits(d){let r=0;if(d==='any'){for(const x of this.ids())r|=this.bits(x);return r}
  if(KB[d]){for(const k of this.keys)r|=KB[d][k]||0;if(d==='kb2'&&this.keys.has('Enter'))r|=B.START;return r}if(d==='touch')return this.touch;if(d?.startsWith('tel'))return Phones.bits(d);
  if(d?.startsWith('pad')){const p=this.raw().find(p=>'pad'+p.index===d);return p?this.padBits(p):0}return 0},
 ids(){const a=['kb1','kb2'];if(this.hasTouch)a.push('touch');for(const p of this.raw())a.push('pad'+p.index);return a.concat(Phones.ids())},
 name(d){return d==='any'?'Tutti i comandi':d==='kb1'?'Tastiera sinistra':d==='kb2'?'Tastiera destra':d==='touch'?'Schermo tattile':d.startsWith('tel')?'Telefono '+(+d.slice(3)+1):(()=>{const p=this.raw().find(p=>'pad'+p.index===d);return p?`${this.padType(p).n} ${p.index+1}`:'Controller'})()},
 labels(d){if(d==='kb1')return['F','G','V','B','Spazio','H'];if(d==='kb2')return['K / 4','L / 5',', / 1','. / 2','- / 0','P'];if(d==='touch'||d.startsWith('tel'))return['P','PP','C','CC','S','SUPER'];const p=this.raw().find(p=>'pad'+p.index===d);return p?this.padType(p).l:[]},
 // nomi dei tasti da mostrare: conferma, annulla, opzione, avvio
 tasti(d){if(d==='any')d=this.raw().length?'pad'+(this.ultimo??this.raw()[0].index):Phones.ids()[0]||(this.last==='kb2'?'kb2':'kb1');const l=this.labels(d),kb=d.startsWith('kb'),n=/^pad/.test(d)?this.padType(this.raw().find(p=>'pad'+p.index===d)||{id:''}).n:'';return{ok:(kb||!n?l[0]:l[2])||'A',no:l[3]||'B',op:l[1]||'',via:kb?'Invio':n==='PlayStation'?'OPTIONS':n==='Nintendo'?'+':'START',kb}},
 rumble(h){Phones.rumble(h);for(const p of this.raw())p.vibrationActuator?.playEffect?.('dual-rumble',{duration:70+h*60,strongMagnitude:.3+h*.3,weakMagnitude:.4}).catch(()=>{})},
 touchUI(){NoZoom.init();this.bind(this,$('tpad'),$('tknob'),'#tbtn button');this.bind(Tel,$('ppad'),$('pknob'),'#pbtn button,#pstart',()=>Tel.push())},
 bind(o,pad,knob,sel,ch=()=>{}){let id=null;const mv=e=>{const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;let b=0;if(Math.hypot(x,y)>.26){const a=Math.atan2(y,x);if(Math.cos(a)>.38)b|=B.R;if(Math.cos(a)<-.38)b|=B.L;if(Math.sin(a)<-.5)b|=B.U;if(Math.sin(a)>.42)b|=B.D}o.touch=o.touch&~15|b;knob.style.transform=`translate(${clamp(x,-1,1)*r.width*.24}px,${clamp(y,-1,1)*r.height*.24}px)`;ch()};
  pad.addEventListener('pointerdown',e=>{id=e.pointerId;try{pad.setPointerCapture(id)}catch{}mv(e);e.preventDefault()});pad.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});const up=e=>{if(e.pointerId===id){id=null;o.touch&=~15;knob.style.transform='';ch()}};pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
  for(const b of document.querySelectorAll(sel)){const v=+b.dataset.b;let t0=0,down=0;const on=e=>{down=1;t0=performance.now();o.touch|=v;b.classList.add('on');ch();e.preventDefault()},off=()=>{if(!down)return;down=0;const w=90-(performance.now()-t0),clr=()=>{if(!down){o.touch&=~v;b.classList.remove('on');ch()}};w>0?setTimeout(clr,w):clr()};b.addEventListener('pointerdown',on);for(const k of['pointerup','pointercancel','pointerleave'])b.addEventListener(k,off);b.addEventListener('contextmenu',e=>e.preventDefault())}}
};
// ---------- Niente zoom mentre si gioca col tocco ----------
// Safari su iPhone ignora «user-scalable=no»: pizzico e doppio tocco vanno fermati a mano. Se la pagina resta comunque ingrandita, la schermata si adatta alla parte visibile.
const NoZoom={on(){return UI.scr==='phone'||UI.scr==='game'},
 init(){const o={passive:false,capture:true},stop=e=>{if(this.on()&&e.cancelable)e.preventDefault()};
  for(const k of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(k,stop,o);
  document.addEventListener('touchmove',e=>{if(e.touches.length>1||!e.target.closest?.('.modal'))stop(e)},o);
  // I pulsanti normali (Esci, Pausa, finestre) devono ancora ricevere il clic
  for(const k of['touchstart','touchend'])document.addEventListener(k,e=>{if(!e.target.closest?.('.modal,#pexit,#pz'))stop(e)},o);
  const v=window.visualViewport;if(v)for(const k of['resize','scroll'])v.addEventListener(k,()=>this.fit());addEventListener('orientationchange',()=>setTimeout(()=>this.fit(),350))},
 fit(){const v=window.visualViewport;if(!v)return;for(const id of['phone','game']){const s=$(id).style,z=UI.scr===id&&v.scale>1.01;s.transformOrigin=z?'0 0':'';s.transform=z?`translate(${v.offsetLeft}px,${v.offsetTop}px) scale(${1/v.scale})`:''}}
};
// ---------- Schermi esterni ----------
const Displays={list:[],wireless:null,
 async init(){try{if('isExtended'in screen){let was=screen.isExtended;screen.addEventListener?.('change',()=>{if(screen.isExtended!==was){was=screen.isExtended;UI.toast(was?'Schermo esterno rilevato: scegli dove giocare nelle Impostazioni':'Schermo esterno scollegato');this.render()}})}}catch{}
  if('PresentationRequest'in window&&location.protocol==='https:'&&!window.claude){try{this.req=new PresentationRequest([location.href.split('#')[0]+'#tv']);navigator.presentation.defaultRequest=this.req;const a=await this.req.getAvailability();const up=()=>{if(a.value&&!this.wireless)UI.toast('Schermo senza fili trovato sulla rete');this.wireless=a.value;this.render()};a.onchange=up;up()}catch{}}},
 async find(){if(!window.getScreenDetails){this.msg='Questo browser non può elencare gli schermi: sposta la finestra sul monitor esterno e premi Schermo intero. Chrome ed Edge su computer lo fanno in automatico.';this.render();return}
  try{const d=await window.getScreenDetails();const up=()=>{this.list=[...d.screens];this.msg=this.list.length<2?'Trovato un solo schermo. Collega il monitor (cavo, AirPlay o Miracast) e comparirà qui.':'';this.render()};d.addEventListener('screenschange',()=>{up();UI.toast(`Schermi collegati: ${d.screens.length}`)});up()}catch{this.msg='Accesso agli schermi non consentito dal browser.';this.render()}},
 async cast(){try{const c=await this.req.start();this.conn=c;c.onclose=c.onterminate=()=>{this.conn=null;UI.toast('Trasmissione terminata')};UI.toast('Trasmissione avviata sullo schermo senza fili')}catch{UI.toast('Nessuno schermo scelto')}},
 send(o){if(this.conn?.state==='connected')try{this.conn.send(JSON.stringify(o))}catch{}},
 // il browser concede lo schermo intero solo dopo un gesto: si prende il primo clic, tocco o tasto. Chi esce con Esc resta fuori
 subito(){const D=document,ok=D.fullscreenEnabled||D.webkitFullscreenEnabled;$('schermo').classList.toggle('hid',!ok||matchMedia('(display-mode: fullscreen)').matches);if(!ok||navigator.presentation?.receiver)return;const via=()=>{for(const e of['pointerup','keydown'])removeEventListener(e,f,true)},f=e=>{if(!store.get('pieno',1)||D.fullscreenElement||matchMedia('(display-mode: fullscreen)').matches||/^#telefono/.test(location.hash)){via();return}if(e.type==='keydown'&&/^(Escape|F\d+|Alt|Control|Meta|Shift|Tab)$/.test(e.key)||e.target.closest?.('#schermo,#full,#screens,input[type=file],#pickf'))return;via();const el=D.documentElement;try{(el.requestFullscreen||el.webkitRequestFullscreen)?.call(el,{navigationUI:'hide'})?.then?.(()=>{if(Input.hasTouch)screen.orientation?.lock?.('landscape')?.catch(()=>{})})?.catch(()=>{})}catch{}};for(const e of['pointerup','keydown'])addEventListener(e,f,true)},
 // a schermo intero Esc resta al gioco (indietro, pausa) e non chiude lo schermo intero: Chrome ed Edge lo permettono, tenendolo premuto si esce comunque
 tieni(f){try{if(f)navigator.keyboard?.lock?.(['Escape'])?.catch?.(()=>{});else navigator.keyboard?.unlock?.()}catch{}},
 full(i){const el=document.documentElement,o=this.list[i]?{screen:this.list[i]}:undefined;const r=document.fullscreenElement&&!o?document.exitFullscreen():(el.requestFullscreen||el.webkitRequestFullscreen)?.call(el,o);if(!r)UI.toast('Schermo intero non disponibile su questo dispositivo');else r.then?.(()=>screen.orientation?.lock?.('landscape').catch(()=>{}))?.catch(()=>UI.toast('Il browser accetta lo schermo intero solo da mouse, tocco o tastiera (F11), non dal joypad'))},
 // punti reali del monitor: il browser dà misure già ridotte dall'ingrandimento di Windows (e dallo zoom della pagina)
 punti(s){const Z=[.5,.67,.75,.8,.9,1,1.1,1.25,1.5,1.75,2,2.5,3],z0=outerWidth/innerWidth,zm=matchMedia('(pointer:coarse)').matches?1:Z.reduce((a,b)=>Math.abs(b-z0)<Math.abs(a-z0)?b:a),k=s.devicePixelRatio||devicePixelRatio/zm,N=[720,768,800,864,900,1024,1050,1080,1200,1280,1366,1440,1600,1680,1800,1920,2048,2160,2560,2880,3072,3200,3440,3456,3840,5120],f=v=>{const r=v*k,n=N.find(q=>Math.abs(q-r)<3);return n||Math.round(r)};return f(s.width)+'×'+f(s.height)},
 render(){const b=$('screens');if(!b)return;let ext=null;try{ext=screen.isExtended}catch{}
  b.innerHTML=(this.list.length?this.list.map((s,i)=>`<li><b>${esc(s.label||'Schermo '+(i+1))}</b><span>${this.punti(s)}${s.isInternal?', integrato':', esterno'}</span><button data-scr="${i}">Gioca qui</button></li>`).join(''):`<li><b>Schermo attuale</b><span>${this.punti(screen)}${ext===true?', altri schermi collegati':ext===false?', nessun altro schermo':''}</span></li>`)+(this.req?`<li><b>Schermi senza fili</b><span>${this.wireless?'Disponibile sulla rete':'Nessuno trovato per ora'}</span><button data-cast ${this.wireless?'':'disabled'}>Trasmetti</button></li>`:'');$('scrmsg').textContent=this.msg||''}
};

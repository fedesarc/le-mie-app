// ---------- Scorta: mentre si è nei menu si carica tutto, cominciando da quello che servirà prima ----------
// Tre file di lavoro: gli incontri previsti (modelli, arena, voci, prova generale), i file, le superfici dei lottatori.
// Durante un combattimento non parte niente: quello che serve è già in memoria, oppure lo si aspetta prima del via.
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
const entro=(p,ms)=>Promise.race([Promise.resolve(p).catch(()=>0),pausa(ms)]);
const Scorta={fatti:new Set(),lav:new Map(),tocco:0,
 tatto:matchMedia('(pointer:coarse)').matches,
 // si lavora nei menu e sulla copertina di fine incontro, mai durante il gioco o in pausa
 /* i primi istanti della home sono tutti per la home */libera(){return performance.now()-(Avvio.entrata||-1e9)>2500&&!!UI.scr&&!UI.daPausa&&(!UI.inGame||$('cover').classList.contains('on'))},
 // connessione a consumo: si scarica solo quello che serve al prossimo incontro
 parca(){const c=navigator.connection;return!!c&&(c.saveData||c.type==='cellular'||/2g/.test(c.effectiveType||''))},
 get tela(){const a=$('cv');let c=this._t;if(!c||c.width!==a.width||c.height!==a.height){c=this._t=mk(a.width,a.height);this._g=c.getContext('2d')}return this._g},
 // --- suoni di un incontro: voci, cronista, colpi, ambiente ---
 suoni(ch,st){const L=[],c=!!Snd.ctx;if(Voci.modo!=='no')for(const q of new Set(ch)){const w=Voci.chi(q);if(!w)continue;L.push(Voci.url(w.k));if(w.casa&&Voci.parole()?.[w.k])L.push(Voci.url(w.k,1))}if(Cronista.attivo())L.push(Cronista.url());
  const V=()=>L.every(u=>{const n=Voci.b.get(u);return n&&(n.no||n.buf||!c&&n.dati)});
  return{ok:()=>V()&&(Snd.fx||Snd.fxno||!c&&Snd.fxd)&&(typeof AMBIENTI==='undefined'||!AMBIENTI[st]||(n=>n&&(n.no||n.buf||!c&&n.dati))(Ambienza.b.get(st))),
   f:()=>Promise.all([...L.map(u=>c?Voci.file(u).p.then(()=>Voci.b.get(u)?.fa):Voci.scarica(u).p),Snd.scarica(),typeof AMBIENTI!=='undefined'&&AMBIENTI[st]?Ambienza.file(st).p:0])}},
 // --- tutto il lavoro di un incontro, a passi; ogni passo sa dire se è già fatto ---
 incontro(ch,tm,st){const tre=TRE.attivo(),k=[tre,QUAL.tre,QUAL.ombra3,cvR(),st,tm.join(''),...ch.map(chiaveM)].join('/');let o=this.lav.get(k);if(o){this.lav.delete(k);this.lav.set(k,o);return o}
  const P=[],su=()=>this.suoni(ch,st);
  P.push({audio:1,ok:()=>su().ok(),f:()=>{if(tre)for(const c of ch)Scolpi.prepara(c);return entro(su().f(),7000)}});
  if(tre){const n={};for(const c of ch){if(c.out?.t==='tv'){P.push({ok:()=>_mod.has('tv'),f:()=>{modelloDi(c)}});continue}const q=chiaveM(c),i=n[q]=(n[q]??-1)+1;P.push({ok:()=>{const m=_mod.get(q+'#'+i);return adatto(m)&&(!m.vecchio||tenta(m))},f:async()=>{const m=_mod.get(q+'#'+i);/* un modello vecchio fatto in fretta non vale: prima dell'incontro si aspetta quello nuovo */if(m?.vecchio&&!m.inUso){_mod.delete(q+'#'+i);m.butta()}return modelloPiano(c,i)}})}
   /* gli attrezzi di chi combatte: prima i modelli veri, poi i pezzi */const at=[...new Set(ch.flatMap(c=>{const u=unicoDi(c);return u?[u.m,u.w[0],...Object.values(u.a||{}),...u.o.map(s=>s.split(' ')[1]),...u.u.map(s=>s.split(' ')[1])]:[]}))];
   P.push({ok:()=>Veri3.pronti(at),f:()=>entro(Promise.all(at.map(k=>Veri3.carica(k))),7000)});
   P.push({ok:()=>o.pz,f:()=>{o.pz=1;for(const z of at)Cose3.pezzi(z)}});
   P.push({pes:1,ok:()=>Palco.ar.has(st),f:()=>Palco.piano(st).then(()=>{Palco.arena(st)})});
   P.push({pes:1,ok:()=>Palco.ar.get(st)?.pronta===QUAL.tre,f:()=>Palco.completa(st)});
   P.push({pes:1,ok:()=>o.sc,f:()=>{o.sc=1;Palco.metti(st);Palco.luci([],900);return Palco.scalda([..._mod.values()].filter(m=>ch.some(c=>m.k?.startsWith(chiaveM(c)+'#'))))}})
  }else P.push({ok:()=>Trame2.pronte(st)||o.tr,f:()=>entro(Trame2.per(st),4000).then(()=>{if(!Trame2.pronte(st))o.tr=1})},{ok:()=>{const s=_scena[st];return s&&s.scala===scalaScena()&&(s.foto||o.tr)},f:()=>{const s=_scena[st];if(s&&!s.foto)delete _scena[st];scenaGiusta(st)}});
  // la prova generale: un pezzetto alla volta
  P.push({ok:()=>Prova.fatte.has(Prova.chiave(ch,st)),prova:1,f:g=>{const q=Prova.chiave(ch,st);if(o.pq!==q){o.pq=q;o.L=Prova.passi(ch,tm,st,g);o.i=0;o.T=0}
   const L=o.L,ult=L.length-1;if(o.i<ult&&!(o.fretta&&performance.now()-o.fretta>7000)){const M=tre?ch.map(c=>_mod.get(chiaveM(c)+'#0')).filter(m=>m?.volto?.E).map(m=>[m,m.mor,{...m.volto.E}]):[];try{L[o.i]()}finally{o.i++;for(const[m,r,e]of M){m.mor=r;Object.assign(m.volto.E,e)}}}else{L[ult]();Prova.fatte.add(q);if(Prova.fatte.size>200)Prova.fatte.clear(),Prova.fatte.add(q);o.L=null}}});
  o={k,P,passo(muto){for(const p of P){if(muto&&p.audio||(p.n||0)>(p.prova?90:3)||p.ok())continue;return p}return null},
   quanto(){let n=0;for(const p of P)if((p.n||0)>3&&!p.prova||p.ok())n++;return(n+(o.L?o.i/o.L.length:0))/P.length},
   fai(p,g){if(!p.prova||!o.L)p.n=(p.n||0)+1;g.save();let r;/* la prova generale è muta */const sg=Snd.sg;if(p.prova&&sg)Snd.sg=this.muto=this.muto||Snd.ctx.createGain();try{r=p.f(g)}catch(e){console.error('preparazione',e.message,e.stack?.split('\n')[1]);if(p.prova&&o.L)o.i++}Snd.sg=sg;g.restore();return r?.then?r.catch(e=>console.warn('preparazione',e?.message)):null}};
  this.lav.set(k,o);for(const q of this.lav.keys()){if(this.lav.size<=8)break;this.lav.delete(q)}return o},
 // --- quali incontri possono cominciare da qui, dal più probabile ---
 piani(){const L=[],a=(c,t,s)=>{if(c?.length&&c.every(Boolean)&&s)L.push([c,t,s])},S=UI.sel;
  if(UI.inGame){const p=UI.poi?.();if(p)a(p.chars,p.teamOf,p.stage)}
  else if(UI.scr==='select'&&S?.cs){const c=S.cur.map((q,i)=>S.cs[q]?.id==='?'?S.cs[S.caso[i]]:S.cs[q]);if(S.piano){const p=S.piano(c);a(p.chars,p.teamOf,p.stage||UI.arenaDi(S.stage))}else a(c,S.pickers.map(p=>p.team),UI.arenaDi(S.stage))}
  else if(UI.scr==='lobby'&&Net.t){try{const h=Net.role==='host'?{seats:Net.seats,stage:Net.stage,n:Net.cfg.n,...Net.sorti()}:Net.info&&{...Net.info,...Net.info.pv};if(h){const st=h.stage==='random'?h.st:h.stage;if(st){const b=Net.build({seats:h.seats,cpu:h.cpu,stage:st,sd:0,n:h.n});a(b.chars,b.chars.map((_,i)=>i%2),st)}}}catch{}}
  else{const C=allChars();a([C[0],C[3%C.length]],[0,1],UI.arenaDi('random'));const p=UI.corsa(C[0]);a([C[0],p.run[0]],[0,1],p.st[0])}
  // incontri veri: vestiti adatti al posto, come farà la partita
  return L.slice(0,Avvio.forte?3:1).map(([c,t,s])=>[TRE.attivo()?c.map(q=>Abiti.per(q,s)):c,t,s])},
 async incontri(){let k='',da=0;for(;;){if(!this.libera()||document.hidden&&TRE.attivo()){await pausa(250);continue}let P=[];try{P=this.piani()}catch(e){console.warn('piani',e.message)}
   let o=null,p=null;const q=P.map(x=>x[2]+x[0].map(c=>c.id)).join();if(q!==k){k=q;da=performance.now()}
   // chi sta ancora scorrendo i lottatori non deve sentire rallentamenti: si aspetta che si fermi
   for(const x of P){o=this.incontro(...x);p=o.passo();if(p)break}
   if(!p){if(!await this.tuttiPronti(da))await pausa(300);continue}/* mentre si sceglie contano solo le anteprime: arena e prova aspettano che ci si fermi davvero */const quieto=performance.now()-Math.max(da,this.tocco),sceglie=UI.scr==='select'&&UI.active()>=0;if(!Avvio.corre&&quieto<(sceglie?p.pes||p.prova?3500:1300:450)){await pausa(120);continue}
   Grafica.quiete(1500);const t=performance.now(),r=o.fai(p,this.tela);if(r)await r;else await pausa(Avvio.corre?0:sceglie?clamp((performance.now()-t)*5,90,600):clamp(performance.now()-t,16,160))}},
 // sui computer potenti i modelli ci sono già tutti: con calma si mandano alla scheda grafica, così ogni anteprima parte all'istante
 async tuttiPronti(da){if(typeof Prova3!=='undefined'&&Prova3.asp)return false;if(!Avvio.forte||!TRE.attivo()||!['menu','select'].includes(UI.scr)||performance.now()-Math.max(da,this.tocco)<700||Foto3.inp.size)return false;const c=allChars().find(c=>c.out?.t!=='tv'&&haModello(c)&&!Foto3.vivo(c));if(!c)return false;await Foto3.pronta(c);await pausa(UI.scr==='select'?400:60);return true},
 // --- tutti gli altri file, nell'ordine in cui si useranno ---
 tiepido:u=>fetch(u).then(r=>r.arrayBuffer()).catch(()=>0),
 elenco(){const L=[],a=(k,f)=>L.push([k,f]),tre=TRE.attivo();a('suoni',()=>Snd.scarica());if(this.parca())return L;const m=Voci.modo;if(Cronista.attivo())a('v:'+Cronista.url(),()=>Voci.scarica(Cronista.url()).p);
  if(tre){for(const k in TX.fo)a('tr:'+k,()=>TX.foto(k));for(const k in CIELI)a('cielo:'+k,()=>cieloFoto(k));a('erbe',()=>{OG3.foglio();return TX.fi['ogg:erbe']});for(const k of new Set(Object.values(OG3.Q).map(q=>q[1])))a('qp:'+k,()=>OG3.pacco(k));a('piante',()=>{OG3.verdi();return TX.fi['ogg:piante']});a('palma',()=>{OG3.palma();return TX.fi['ogg:palma']});for(const k in Veri3.d)a('pez:'+k,()=>Veri3.carica(k));for(const k in OG3.d)if(!k.startsWith('p_'))a('ogg:'+k,()=>OG3.scarica(k));
   if(Grafica.liv>1)for(const k of['citta','western','mare','neve','operai','gala','disco','cuochi','ufficio','pirati','spazio'])a('gente:'+k,()=>Avvio.forte||k==='citta'?Gente.prendi(k).pronta:this.tiepido('img/gente/'+k+'.bin').then(()=>this.tiepido('img/gente/'+k+'.webp')))}
  else{for(const s of STAGES){const S=SUPERFICI[s.id];if(!S)continue;for(const q of[S.m,S.s])if(q)a('t2:'+q[0],()=>Trame2.carica(q[0],'img/tr/'+q[0]+'.webp',1));if(S.c)a('c2:'+s.id,()=>this.tiepido('img/cieli/'+s.id+'.webp'))}}
  if(typeof AMBIENTI!=='undefined')a('amb:giostra',()=>Ambienza.scarica('giostra').p);
  if(typeof AMBIENTI!=='undefined')for(const s of STAGES)if(AMBIENTI[s.id])a('amb:'+s.id,()=>Ambienza.scarica(s.id).p);
  if(m!=='no')for(const c of allChars()){const w=Voci.chi(c);if(!w)continue;const l=[Voci.url(w.k)];if(w.casa&&Voci.parole()?.[w.k])l.unshift(Voci.url(w.k,1));for(const u of l)a('v:'+u,()=>Voci.scarica(u).p)}return L},
 async file(){for(;;){if(!this.libera()){await pausa(300);continue}let j=null;try{j=this.elenco().find(x=>!this.fatti.has(x[0]))}catch(e){console.warn('scorta',e.message)}if(!j){await pausa(1500);continue}this.fatti.add(j[0]);try{await entro(j[1](),20000)}catch{}await pausa(12)}},
 // --- superfici di tutti i lottatori, salvate sul dispositivo ---
 async scolpi(){for(;;){if(!this.libera()||!TRE.attivo()||document.hidden||Scolpi.att.size||!await Scolpi.db()){await pausa(700);continue}
   const C=allChars().filter(c=>c.out?.t!=='tv'),V=Avvio.forte?['neve','lido'].flatMap(s=>C.map(c=>Abiti.per(c,s))).filter(c=>!C.includes(c)):[],c=[...C,...V].find(c=>!this.fatti.has('s:'+Scolpi.chiave(c)));if(!c){await pausa(2000);continue}this.fatti.add('s:'+Scolpi.chiave(c));if(!haModello(c))await entro(Scolpi.scorta(c),60000);await pausa(20)}},
 via(){if(this.on)return;this.on=1;const t=()=>{this.tocco=performance.now()};for(const e of['keydown','pointerdown','wheel'])addEventListener(e,t,{passive:true,capture:true});this.incontri();for(let i=0;i<(this.tatto?2:4);i++)this.file();const n=this.tatto?1:clamp((navigator.hardwareConcurrency||4)-3,1,4);for(let i=0;i<n;i++)this.scolpi()}};
// programmi della scheda grafica compilati senza fermare la pagina, con dentro anche i lottatori che entreranno
Palco.scalda=async function(M=[],rif){const R=TRE.R;if(!R.compileAsync)return;const su=M.filter(m=>m&&!m.inUso&&m.g.parent!==this.S);let p;try{for(const m of su)this.S.add(m.g);/* i riflessi si disegnano su una tela diversa: servono programmi loro */if(rif){const v=this.LF.visible,t=R.toneMapping,b=R.getRenderTarget();this.rtR=this.rtR||new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType});this.LF.visible=false;R.toneMapping=T3.NoToneMapping;R.setRenderTarget(this.rtR);try{p=R.compileAsync(this.S,this.cam)}finally{R.setRenderTarget(b);R.toneMapping=t;this.LF.visible=v}}else p=R.compileAsync(this.S,this.cam)}catch(e){console.warn('compila',e.message)}finally{for(const m of su)this.S.remove(m.g)}await entro(p,5000)};
// arena costruita a fettine; se intanto serve subito, chi la chiede la fa da sé e questa si ferma
Palco.inp=new Map();Palco.piano=function(id){this.init();if(this.ar.has(id))return Promise.resolve();if(this.inp.has(id))return this.inp.get(id);const p=(async()=>{const a=new Arena3(id,1);if(await aFette(a.costruisci(),()=>!this.ar.has(id))&&!this.ar.has(id))this.arena(id,a)})().catch(e=>{console.warn('arena',id,e.message)}).finally(()=>this.inp.delete(id));this.inp.set(id,p);return p};
// Arena completa: tutte le immagini arrivate, riflessi rifatti una volta sola, ogni materiale già passato dalla scheda grafica
Palco.completa=async function(st){const a=this.arena(st),viva=()=>this.ar.get(st)===a;a.aspetta=!a.env;try{this.metti(st);await entro(Promise.allSettled([...Object.values(TX.fi),...Object.values(Gente.G).map(e=>e.pronta)]),9000);await pausa(0);if(!viva())return;this.metti(st);this.luci([],900);await this.scalda();if(!viva())return;
 // le immagini passano alla scheda grafica una alla volta, un fotogramma ciascuna: tutte insieme fermavano la home per quasi un secondo
 if(QUAL.tre>1){this.metti(st);this.luci([],900);await this.scalda([],1);if(!viva())return}const X=new Set(),pr=TRE.R.properties;a.G.traverse(o=>{for(const m of[].concat(o.material||[]))for(const k in m){const x=m[k];if(x?.isTexture&&x.image&&!x.isRenderTargetTexture&&pr.get(x).__version!==x.version)X.add(x)}});for(const x of X){try{TRE.R.initTexture(x)}catch{}if(!Avvio.via&&UI.scr!=='game')await fotogramma()}if(!viva())return;if(!Avvio.via&&UI.scr!=='game'){await this.invia(st);if(!viva())return}
 this.metti(st);if(QUAL.tre>1){this.luci([],900);for(const f of a.an)f(0,0);this.ritratto(a)}a.rifai=0;a.pronta=QUAL.tre}finally{a.aspetta=0}};
// le forme di un'arena passano alla scheda grafica pochi pezzi per fotogramma, disegnandole di nascosto su una tela minuscola
Palco.invia=async function(st){const a=this.ar.get(st),R=TRE.R,K=30,M=[];a.G.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine)M.push(o)});this.rtR=this.rtR||new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType});
 for(let i=0;i<M.length;){if(this.ar.get(st)!==a)return;this.metti(st);const L=[],c=this.cam,m0=c.layers.mask,b=R.getRenderTarget(),t=R.toneMapping,nu=R.shadowMap.needsUpdate,au=R.shadowMap.autoUpdate,lf=this.LF.visible;this.S.traverse(o=>{if(o.isLight)L.push(o)});for(const l of L)l.layers.enable(K);c.layers.set(K);R.shadowMap.needsUpdate=R.shadowMap.autoUpdate=false;this.LF.visible=false;R.toneMapping=T3.NoToneMapping;R.setRenderTarget(this.rtR);
  try{const T=performance.now();while(i<M.length&&performance.now()-T<5){const q=M.slice(i,i+=14),f=q.map(o=>o.frustumCulled);for(const o of q){o.layers.enable(K);o.frustumCulled=false}try{R.render(this.S,c)}finally{q.forEach((o,j)=>{o.layers.disable(K);o.frustumCulled=f[j]})}}}catch(e){console.warn('invio',e.message);i=M.length}
  finally{for(const l of L)l.layers.disable(K);c.layers.mask=m0;R.setRenderTarget(b);R.toneMapping=t;R.shadowMap.needsUpdate=nu;R.shadowMap.autoUpdate=au;this.LF.visible=lf}await fotogramma()}};

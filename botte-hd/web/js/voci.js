// ---------- Voci: battute recitate (italiano o inglese) e versi, un file per lottatore ----------
// Dove comincia ogni suono è scritto in tagli.js: VERSI, PAROLE.it, PAROLE.en
// TONO_VARIO: la stessa battuta ripetuta torna ogni volta con un'altezza e una cadenza un poco diverse. Mettere 0 per toglierlo
const TONO_VARIO=.15; // da 0 a 1: quanto è ampia la variazione
const Voci={giri:{},tono(id){const[a,b]=this.tono_(id),q=v=>1+(v-1)*TONO_VARIO;return[q(a),q(b)]},tono_(id){const n=this.giri[id]=(this.giri[id]??-1)+1;if(!n)return[.992+Math.random()*.016,1];const T=[[1.06,1.03],[.945,.98],[1.02,.95],[1.095,.99],[.915,1.04],[.985,1.06],[1.04,.96]][(n-1)%7];return[T[0]*(.992+Math.random()*.016),T[1]]},b:new Map(),sacco:{},vivi:new Map(),frasi:new Map(),
 modo:(m=>['it','en','versi','no'].includes(m)?m:'it')(store.get('voci','it')),
 metti(m){this.modo=m;store.set('voci',m);for(const v of this.vivi.values())try{v.s.stop()}catch{}this.vivi.clear()},
 parole(){return PAROLE[this.modo]||null},
 // chi usa quale file: i lottatori creati non hanno battute, solo versi, da una delle voci comuni con un'altezza tutta loro
 chi(c){if(!c||c.out?.t==='tv')return null;if(VERSI[c.id]&&ROSTER.some(r=>r.id===c.id))return{k:c.id,r:1,casa:1};let h=7;for(const q of (c.id||'')+c.name)h=Math.imul(h^q.charCodeAt(0),16777619)>>>0;const s=sexOf(c),z=(h>>>9)%100/100;
  const uno=q=>q+(1+(h>>>3)%4);
  if(s==='x')return{k:uno('mf'[h%2]),r:(h&16?.8:1.14)+z*.08};return{k:uno(s==='f'?'f':'m'),r:.94+z*.12-((c.size||1)-1)*.4}},
 scarica(u){const o=this.b.get(u);if(o)return o;const n={p:null,dati:null,buf:null,no:0};n.p=fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>{n.dati=d;if(n.vuole)return this.decodifica(n)}).catch(()=>{n.no=1;setTimeout(()=>this.b.get(u)===n&&this.b.delete(u),8000)});this.b.set(u,n);return n},
 // tutti i file restano in memoria compressi; aperti, solo gli ultimi usati
 file(u){const n=this.scarica(u);n.vuole=1;this.b.delete(u);this.b.set(u,n);this.decodifica(n);let q=0;for(const o of this.b.values())if(o.buf)q++;const mx=matchMedia('(pointer:coarse)').matches?10:16;for(const o of this.b.values()){if(q<=mx)break;if(o.buf&&o!==n){o.buf=o.fa=null;o.vuole=0;q--}}return n},
 url(k,p){return p?`parole/${this.modo}/${k}.mp3`:`versi/${k}.mp3`},
 carica(c){const w=this.chi(c);if(!w||this.modo==='no')return;const l=[this.file(this.url(w.k)).p];if(w.casa&&this.parole()?.[w.k])l.push(this.file(this.url(w.k,1)).p);return Promise.all(l)},
 decodifica(n){if(n.buf||!n.dati||!Snd.ctx||n.fa)return n.fa;const d=n.dati;return n.fa=new Promise((ok,no)=>{const p=Snd.ctx.decodeAudioData(d.slice(0),ok,no);p?.catch?.(()=>{})}).then(b=>{n.off=inizioSuono(b);n.buf=b}).catch(()=>{n.no=1})},
 // mai due volte la stessa battuta di fila: si pesca da un sacchetto finché è vuoto
 pesca(k,g,l){const id=k+g;let s=this.sacco[id];if(!s||!s.l.length){const u=s?.u;s=this.sacco[id]={l:l.slice().sort(()=>Math.random()-.5),u};if(s.l.length>1&&String(s.l[s.l.length-1])===String(u))s.l.unshift(s.l.pop())}return s.u=s.l.pop()},
 // quante volte su cento parla invece di fare un verso, occasione per occasione
 QUOTA:[.3,.5,.3,1,1,.65,1],
 // i 0 leggero, 1 forte, 2 colpito, 3 super, 4 vittoria, 5 KO, 6 presentazione; sp = numero della speciale. Torna false se manca il file
 di(c,i,forza=1,pan=0,sp=-1){if(this.modo==='no')return true;const w=this.chi(c),x=Snd.ctx;if(!w||!x)return true;
  const now=x.currentTime,imp=sp>=0||i>2,mio=this.vivi.get(w.k);
  if(!imp){let q=0;for(const v of this.vivi.values())if(v.f>now)q++;if(q||mio&&now-mio.t<[2.4,1.7,1.8][i])return true}
  if(sp>=0&&sp<3&&Math.random()<.2)sp=-1;
  // parola o verso: se il file delle parole non è pronto si ripiega sul verso
  const T=w.casa&&this.parole()?.[w.k],np=T&&this.file(this.url(w.k,1)),nv=this.file(this.url(w.k)),p=!!(np?.buf&&T[i].length&&(sp>=0||Math.random()<this.QUOTA[i]||!nv.buf)),n=p?np:nv,B=p?T:VERSI[w.k];
  if(!n.buf){if(n.no)return false;this.decodifica(n);return true}if(!B[i].length)return true;
  if(mio&&mio.f>now){mio.g.gain.cancelScheduledValues(now);mio.g.gain.setTargetAtTime(0,now,.018);mio.s.stop(now+.12)}
  let l=B[i].map((_,j)=>[i,j]);if(i===1&&sp<0){if(p&&w.casa)l=l.slice(3).concat(B[0].map((_,j)=>[0,j]))}else if(i===1&&p&&w.casa)l=sp>2?(B[7]?.[sp-3]?[[7,sp-3]]:l.slice(3)):[[1,sp]];
  const[gr,j]=this.pesca(w.k,(p?this.modo:'v')+i+(sp>=0&&p?'s'+sp:''),l),[a,d]=B[gr][j];if(i===4)p?this.frasi.set(c.id,j):this.frasi.delete(c.id);
  const s=x.createBufferSource(),g=x.createGain(),V_=TONO_VARIO?this.tono(w.k+(p?this.modo:'v')+gr+'.'+j):[p?.985+Math.random()*.03:.95+Math.random()*.1,1],r=w.r*V_[0];s.buffer=n.buf;s.playbackRate.value=r;if(V_[1]!==1){s.playbackRate.setValueAtTime(r,now+.005);s.playbackRate.linearRampToValueAtTime(r*V_[1],now+.005+d/r)}g.gain.value=1.55*forza;s.connect(g);const P=x.createStereoPanner?.();if(P){P.pan.value=clamp(pan,-.6,.6);g.connect(P).connect(Snd.sg)}else g.connect(Snd.sg);s.start(now+.005,Math.max(0,a+n.off-.01),d+.08);this.vivi.set(w.k,{s,g,t:now,f:now+d/r,p});return true},
 // la frase scritta in copertina è quella appena detta
 frase(c){const j=this.chi(c)?.casa?this.frasi.get(c.id):undefined;return c.win[j]||pick(c.win)}};
{const u0=unicoDi;unicoDi=function(c){const u=u0(c);if(u)u._c=c;return u};const v0=Snd.voce;Snd.voce=function(u,i,forza=1,pan=0,sp=-1){if(!u||!this.ctx)return;if(u._c&&Voci.di(u._c,i,forza,pan,sp)!==false)return;v0.call(this,u,i,forza,pan)}}

// ---------- Effetti registrati: suoni.mp3 (posizioni in tagli.js). Se manca, restano quelli sintetizzati ----------
// gli mp3 aggiungono un piccolo silenzio in testa, diverso da un browser all'altro: il primo suono è sempre a 0,12 s
function inizioSuono(b){const x=b.getChannelData(0),m=b.sampleRate*.4;let i=0;while(i<m&&Math.abs(x[i])<.012)i++;return clamp(i/b.sampleRate-.122,0,.09)}
{const i0=Snd.init,p0=Snd.play,m0=Snd.materia;let ult={};
Object.assign(Snd,{
 // il file si scarica subito, si apre appena il browser concede l'audio
 scarica(){if(!this.fxp)this.fxp=fetch('suoni.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>{this.fxd=d;return this.apri()}).catch(()=>{this.fxno=1;setTimeout(()=>{this.fxp=null;this.fxno=0},8000)});return this.fxp.then(()=>this.apri())},
 apri(){if(this.fx||!this.fxd||!this.ctx)return this.fxa;return this.fxa=this.fxa||new Promise((ok,no)=>{const p=this.ctx.decodeAudioData(this.fxd,ok,no);p?.catch?.(()=>{})}).then(b=>{this.fxo=inizioSuono(b);this.fx=b}).catch(()=>{this.fxno=1})},
 init(){i0.call(this);if(this.ctx&&!this.fx&&!this.fxno)this.scarica()},
 // suona una delle varianti di k, mai la stessa due volte di fila; r altezza, v volume, t ritardo
 campione(k,{r=1,v=1,t=0,caso=.07}={}){const L=SUONI[k],x=this.ctx;if(!this.fx||!L)return false;let j=Math.random()*L.length|0;if(L.length>1&&j===ult[k])j=(j+1)%L.length;ult[k]=j;const[a,d]=L[j],s=x.createBufferSource(),g=x.createGain();s.buffer=this.fx;s.playbackRate.value=r*(1-caso+Math.random()*caso*2);g.gain.value=v;s.connect(g).connect(this.sg);s.start(x.currentTime+t,Math.max(0,a+this.fxo-.004),d+.03);return true},
 play(k,v){if(!this.ctx)return;const c=(q,o)=>this.campione(q,o);switch(k){
  case'hit0':if(c('hit0'))return;break;
  case'hit1':if(c('hit1')){this.tone(150,42,.16,'triangle',.35);return}break;
  case'hit2':if(c('hit2')){this.tone(120,32,.28,'triangle',.5);return}break;
  case'boom':if(c(Math.random()<.5?'boom':'esplosione'))return;break;
  case'ko':if(c('colpofinale')){c('ko',{v:.9,caso:.02});c('folla',{v:.55,t:.7,caso:.04});return}break;
  case'super':if(c('super',{caso:.03}))return;break;
  case'thud':if(c('thud')){if(Math.random()<.4)c('ooh',{v:.5,t:.12});return}break;
  case'bell':if(c('bell',{caso:0}))return;break;
  case'move':case'ok':case'no':if(c(k,{caso:.015}))return;break;
  default:if(c(k))return}p0.call(this,k,v)},
 // la materia personale del colpo: stesso timbro, altezza di ogni lottatore
 materia(u,f=1){if(!u||!this.campione(u.h[0]==='boom'?'boom':'m_'+u.h[0],{r:clamp(u.h[1],.6,1.6)*[1.06,1,.93][f],v:[.4,.65,.95][f]}))m0.call(this,u,f)}})}

// Musiche delle arene nuove: seme, velocità, tonalità, accordi, stile
const BRANI={metro:[81,132,41,[0,5,3,6],'drive'],ring:[83,140,45,[0,3,4,4],'drive'],cucina:[87,142,43,[0,4,5,3],'polka'],castello:[89,96,38,[0,5,6,4],'march'],luna:[97,104,40,[0,6,5,3],'drive'],neve:[101,122,47,[0,3,4,3],'polka'],giungla:[103,126,41,[0,6,0,4],'funk'],galeone:[107,136,43,[0,6,5,4],'polka'],disco:[109,124,45,[0,5,3,4],'drive'],lunapark:[113,144,48,[0,4,3,4],'polka'],cantiere:[127,112,40,[0,3,6,4],'march'],fondale:[131,92,45,[0,5,3,4],'shuffle'],cimitero:[137,100,37,[0,1,5,4],'march'],ufficio:[139,108,43,[0,4,0,3],'shuffle'],vulcano:[149,146,36,[0,1,6,4],'drive'],western:[151,130,40,[0,6,3,4],'shuffle'],stadio:[157,128,46,[0,3,4,0],'march'],super:[163,106,48,[0,5,1,4],'funk']};
// ---------- Audio sintetizzato: nessun campione esterno ----------
const Snd={ctx:null,/* i suoni si aprono a 32 kHz invece che alla frequenza della scheda audio (48 o più): un terzo di memoria in meno, nessuna differenza all'ascolto per file fatti così */
 apriDati(d){const f=c=>new Promise((ok,no)=>{const p=c.decodeAudioData(d.slice(0),ok,no);p?.catch?.(()=>{})});if(this.lento===undefined)try{this.lento=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,32000)}catch{this.lento=null}return(this.lento?f(this.lento).catch(()=>f(this.ctx)):f(this.ctx))},
 vol:store.get('vol',{m:.5,s:.8}),
 init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{const c=this.ctx=new A();this.comp=c.createDynamicsCompressor();this.comp.threshold.value=-14;this.comp.connect(c.destination);this.mg=c.createGain();this.sg=c.createGain();this.mg.connect(this.comp);this.sg.connect(this.comp);this.apply();
  const n=c.sampleRate,b=this.nb=c.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;if(this.want)this.music(this.want)}catch{this.ctx=null}},
 apply(){if(this.ctx){this.mg.gain.value=this.vol.m*.5;this.sg.gain.value=this.vol.s}store.set('vol',this.vol)},
 tone(f0,f1,d,ty='square',v=.3,t=0,out){const c=this.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),n=t||c.currentTime;o.type=ty;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(out||this.sg);o.start(n);o.stop(n+d+.02)},
 noise(f,d,v=.4,q=.8,ty='bandpass',t=0,out){const c=this.ctx;if(!c)return;const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),n=t||c.currentTime;s.buffer=this.nb;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);s.connect(b).connect(g).connect(out||this.sg);s.start(n,Math.random()*.5);s.stop(n+d+.02)},
 play(k,v=0){if(!this.ctx)return;const r=.92+Math.random()*.16;switch(k){
  case'hit0':this.noise(1500*r,.1,.7);this.tone(230*r,80,.1,'triangle',.5);break;
  case'hit1':this.noise(750*r,.2,1);this.tone(170*r,42,.22,'triangle',.9);break;
  case'hit2':this.noise(520*r,.32,1);this.tone(130*r,32,.34,'sawtooth',.5);this.tone(900,120,.2,'square',.12);break;
  case'block':this.noise(2600*r,.07,.4,2);this.tone(420*r,300,.07,'square',.12);break;
  case'swing':this.noise(1100*r,.09,.16,1.5);break;case'jump':this.tone(190,360,.1,'triangle',.16);break;
  case'land':case'thud':this.noise(170,.16,.7,.7,'lowpass');break;case'shoot':this.tone(320*r,980,.17,'square',.16);this.noise(3000,.1,.16);break;
  case'boom':this.noise(400,.34,.9,.5,'lowpass');this.tone(110,30,.3,'triangle',.6);break;
  case'special':this.tone(260,820,.16,'sawtooth',.16);break;
  case'super':[0,.07,.14,.21].forEach((d,i)=>this.tone(220*2**(i*5/12),440*2**(i*5/12),.34,'sawtooth',.17,this.ctx.currentTime+d));this.noise(5000,.6,.18);break;
  case'ko':this.tone(520,40,1,'sawtooth',.4);this.noise(300,.8,1,.5,'lowpass');break;
  case'bell':for(const d of[0,.22])for(const f of[1180,1770,2490])this.tone(f,f*.985,.7,'sine',.16,this.ctx.currentTime+d);break;
  case'move':this.tone(520,560,.04,'square',.1);break;case'ok':this.tone(520,1040,.1,'square',.15);break;case'no':this.tone(260,150,.14,'square',.15);break;
  case'shutter':this.noise(4200,.05,.6,1);this.noise(2200,.07,.5,1,'bandpass',this.ctx.currentTime+.07);break;case'beep':this.tone(880,880,.12,'sine',.25);break;}},
 // La stessa musica non riparte; quella della home riprende da dove era rimasta
 music(id){if(id===this.want&&this.iv)return;this.want=id;clearInterval(this.iv);this.iv=0;if(this.brano){const g=this.brano,t=this.ctx.currentTime;this.brano=null;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.03);setTimeout(()=>g.disconnect(),400)}if(!this.ctx||!id)return;const M=this.brano=this.ctx.createGain();M.connect(this.mg);if(id==='lunapark'&&this.organo(id,M))return;this.sintetica(id,M)},
 // al Luna Park suona l'organo della giostra: un valzer registrato, che gira a tempo; se il file manca resta la musica di sempre
 organo(id,M){if(typeof Ambienza==='undefined')return 0;const n=Ambienza.scarica('giostra'),c=this.ctx;n.vuole=1;this.iv=setInterval(()=>{},1e6);n.p.then(()=>Ambienza.apri(n)).then(()=>{if(this.brano!==M||this.want!==id){n.buf=n.fa=null;return}if(!n.buf){clearInterval(this.iv);this.iv=0;this.sintetica(id,M);return}const s=c.createBufferSource();s.buffer=n.buf;s.loop=true;s.loopStart=.12+n.off;s.loopEnd=s.loopStart+33.3243;M.gain.value=0;M.gain.setTargetAtTime(.8,c.currentTime+.05,.4);s.connect(M);s.start(c.currentTime+.03,s.loopStart);s.onended=()=>{n.buf=n.fa=null};const iv=this.iv,ferma=setInterval(()=>{if(this.brano===M)return;clearInterval(ferma);try{s.stop(c.currentTime+.4)}catch{}},300)});return 1},
 sintetica(id,M){
  const S={menu:[3,112,45,[0,5,3,4],'shuffle'],salotto:[11,124,43,[0,3,4,3],'funk'],aula:[23,104,40,[0,5,6,4],'march'],tappeto:[31,128,45,[0,3,5,4],'funk'],lido:[47,118,48,[0,5,1,4],'shuffle'],piazza:[53,138,45,[0,4,3,4],'polka'],tetti:[67,130,40,[0,5,2,6],'drive'],end:[71,96,48,[0,3,4,0],'shuffle']}[id]||BRANI[id]||[1,120,45,[0,3,4,0],'funk'];
  const[seed,bpm,root,ch,sty]=S,r=rng(seed*977),maj=['lido','piazza','salotto','end','neve','lunapark','fondale','stadio','super','ring'].includes(id),sc=maj?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
  const N=d=>root+12*Math.floor(d/7)+sc[((d%7)+7)%7],hz=m=>440*2**((m-69)/12);
  const mel=[...Array(64)].map((_,i)=>r()<(i%4===0?.8:i%2===0?.5:.22)?Math.round(r()*6)+(i%16<8?0:2):null);for(let i=32;i<48;i++)mel[i]=mel[i-32];
  const bass=[...Array(16)].map((_,i)=>sty==='polka'||sty==='march'?(i%4===0?(i%8?4:0):null):i%4===0||r()<.4?(r()<.25?4:r()<.3?7:0):null);
  let st=id==='menu'?this.pos||0:0,next=this.ctx.currentTime+.08;const sp=60/bpm/4;
  /* le note si preparano con molto anticipo: se il computer è occupato la musica non si ferma */const AV=document.hidden?.2:1.6;const run=()=>{const c=this.ctx;if(next<c.currentTime){const n=Math.ceil((c.currentTime-next)/sp);st=(st+n)%512;next+=n*sp}while(next<c.currentTime+AV){const bar=st>>4,q=st&15,C=ch[bar%4],sw=(sty==='shuffle'||sty==='funk')&&q%2?sp*.24:0,t=next+sw;
    if(bass[q]!=null)this.tone(hz(N(C+bass[q])-12),hz(N(C+bass[q])-12),sp*1.7,'sawtooth',.2,t,M);
    const m=mel[(st)%64];if(m!=null&&bar%8>1){this.tone(hz(N(C+m)+24),hz(N(C+m)+24),sp*1.8,'square',.06,t,M);this.tone(hz(N(C+m)+24)*1.005,hz(N(C+m)+24),sp*2.4,'triangle',.08,t+sp*.02,M)}
    if((sty==='polka'||sty==='shuffle')?q%4===2:q===4||q===7||q===12)for(const i of[0,2,4])this.tone(hz(N(C+i)+12),hz(N(C+i)+12),sp*1.1,'triangle',.07,t,M);
    if(sty==='drive'||sty==='funk'?q%4===0:q%8===0)this.tone(130,38,.15,'sine',.6,t,M);if(q%8===4)this.noise(1900,.13,.3,.6,'bandpass',t,M);if(q%2===0||sty==='drive')this.noise(8200,.035,.11,.8,'highpass',t,M);
    st=(st+1)%512;if(id==='menu')this.pos=(st-Math.round(AV/sp)+512)%512;next+=sp}};run();this.iv=setInterval(run,50)}
};
document.addEventListener('visibilitychange',()=>{const c=Snd.ctx;if(c)(document.hidden?c.suspend():c.resume()).catch(()=>{})});

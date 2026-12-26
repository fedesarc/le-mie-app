// nessun caricamento durante l'incontro: GRADO=1 (2D) o 2.. (3D); MODO=versus|arcade
const grado=+(process.env.GRADO||1),modo=process.env.MODO||'versus';
require('./shot.js')(async p=>{
const attesa=async(f,ms,n)=>{const t=Date.now();while(Date.now()-t<ms){const r=await p.evaluate(f);if(r)return r;await p.waitForTimeout(700)}console.log('SCADUTO',n);return null};
await attesa(()=>window.Scorta?.on||typeof Scorta!=='undefined'&&Scorta.on,250000,'menu');
await p.evaluate(()=>{const R=window.R=[],t0=performance.now(),nota=(k,d)=>{const m=UI.m;R.push([UI.inGame?(m?.phase||'-')+(UI.v?.pre===2?'':'*'):UI.scr,k,String(d).slice(0,70),performance.now()-t0|0])};window.nota=nota;
const f0=window.fetch;window.fetch=function(u){nota('fetch',u.url||u);return f0.apply(this,arguments)};const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{set(v){nota('img',v);d.set.call(this,v)},get:d.get});
const a0=BaseAudioContext.prototype.decodeAudioData;BaseAudioContext.prototype.decodeAudioData=function(b){nota('decodifica',b.byteLength);return a0.apply(this,arguments)};
const c0=cuoci;cuoci=function(id){nota('scena2d',id);return c0.apply(this,arguments)};const m0=creaModello;creaModello=function(c){nota('modello',c.name);return m0(c)};const q0=Scolpi.prepara;
for(const G of[WebGL2RenderingContext,WebGLRenderingContext]){const l=G.prototype.linkProgram;G.prototype.linkProgram=function(){nota('programma','');return l.apply(this,arguments)};for(const k of['texImage2D','texStorage2D']){const o=G.prototype[k];if(o)G.prototype[k]=function(...a){nota(k,k==='texStorage2D'?a[3]+'x'+a[4]:a.length>6?a[3]+'x'+a[4]:(a[5]?.width+'x'+a[5]?.height));return o.apply(this,a)}}const b=G.prototype.bufferData;G.prototype.bufferData=function(t,x){const n=x?.byteLength||0;if(n>20000)nota('buffer',n);return b.apply(this,arguments)}}
Grafica.scelta='x'});
await p.mouse.click(5,5);await p.evaluate(m=>{Snd.init();UI.go(m)},modo);await p.waitForTimeout(1500);
const pronto=()=>{const L=Scorta.piani();return L.length&&!Scorta.incontro(...L[0]).passo()&&L[0].slice(1).join()+' '+L[0][0].map(c=>c.name)};
let t=Date.now();console.log('previsto pronto:',await attesa(pronto,560000,'preparazione'),(Date.now()-t)/1000|0,'s');
console.log(await p.evaluate(()=>{const o=Scorta.incontro(...Scorta.piani()[0]);return'passi '+o.P.map(q=>q.ok()?1:0).join('')+' tentativi '+o.P.map(q=>q.n||0)}));await p.screenshot({path:'s_sel.jpg',type:'jpeg',quality:70});
const gioca=async()=>{await p.evaluate(()=>{window.T0=performance.now();window.vis=0;const d=UI.v.draw;const i=setInterval(()=>{if(UI.v?.pre===2){window.T1=performance.now()-T0;clearInterval(i)}},5);UI.cfg.ctrl[0]=.8});
 await attesa(()=>UI.m?.phase==='fight',200000,'via');console.log('attesa al via',await p.evaluate(()=>T1|0),'ms');await p.waitForTimeout(grado>1?50000:12000);await p.screenshot({path:'s_'+modo+grado+'.jpg',type:'jpeg',quality:75});await p.evaluate(()=>{const f=UI.m.fs[1];f.hp=30;UI.m.roundsToWin=1;UI.m.fs[0].mp=100});await attesa(()=>document.getElementById('cover').classList.contains('on'),300000,'fine')};
await p.evaluate(()=>{const S=UI.sel;S.pickers.forEach((_,i)=>{UI.confirm(i)});if(UI.scr==='select')UI.doneSel()});await gioca();
if(modo==='arcade'){t=Date.now();console.log('secondo pronto:',await attesa(pronto,400000,'secondo'),(Date.now()-t)/1000|0,'s');await p.evaluate(()=>document.querySelector('#cvb button').click());await gioca()}
const r=await p.evaluate(()=>R);const g={};for(const[f,k,d]of r){const q=f+' | '+k;(g[q]=g[q]||[]).push(d)}for(const q in g)if(!/^(menu|select)/.test(q))console.log(q,g[q].length,[...new Set(g[q])].slice(0,8).join(' ; '));const m={};for(const[f,k]of r)if(/^(menu|select)/.test(f))m[k]=(m[k]||0)+1;console.log('nei menu',JSON.stringify(m));
},{wait:500});

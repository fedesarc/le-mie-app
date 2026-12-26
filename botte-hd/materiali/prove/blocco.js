// la pagina resta viva mentre si scelgono i lottatori? Cuore ogni 10 ms: si segnano i vuoti. GRADO, DEBOLE=1 = computer senza scorta di modelli
require('./shot.js')(async p=>{
if(process.env.DEBOLE)await p.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{get:()=>4}));if(process.env.DEBOLE)await p.reload();
const t=Date.now();while(Date.now()-t<280000){if(await p.evaluate(()=>typeof Scorta!=='undefined'&&Scorta.on))break;await p.waitForTimeout(500)}
await p.evaluate(()=>{Grafica.scelta='x';window.T=[];for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','multiDrawElementsWEBGL'])if(WebGL2RenderingContext.prototype[k])WebGL2RenderingContext.prototype[k]=()=>{};let a=performance.now(),pila='';const av=(o,k,n)=>{const f=o[k];o[k]=function(...x){const t=performance.now();try{return f.apply(this,x)}finally{const d=performance.now()-t;if(d>40)T.push(n+' '+(d|0))}}};
av(Foto3,'scatta','  scatta');av(Palco,'ritratto','  riflessi');av(Palco,'metti','  metti');av(TRE.R,'compile','  compile');av(TRE.R,'compileAsync','  compileAsync');av(View.prototype,'draw','  fotogramma');av(TRE.R,'initTexture','  immagine');
const c0=creaModello;creaModello=c=>{const t=performance.now(),m=c0(c);T.push('  MODELLO IN UN COLPO '+c.name+' '+(performance.now()-t|0));return m};
setInterval(()=>{const n=performance.now();if(n-a>60)T.push('vuoto '+(n-a|0)+' ms, '+UI.scr);a=n},10)});
await p.mouse.click(5,5);await p.evaluate(()=>{Snd.init();UI.go('versus')});await p.waitForTimeout(1500);await p.screenshot({path:'bl0.jpg',type:'jpeg'});await p.waitForTimeout(4000);
for(const i of[9,14,21,35]){await p.evaluate(i=>{T.push('--- scelgo '+UI.sel.cs[i].name);window.T9=performance.now();UI.scegli(0,i);const k=setInterval(()=>{if(!document.querySelector('.who[data-p="0"]').dataset.attesa){T.push('=== anteprima dopo '+(performance.now()-T9|0));clearInterval(k)}},10)},i);await p.waitForTimeout(250);await p.screenshot({path:'bl'+i+'.jpg',type:'jpeg'});await p.waitForTimeout(+(process.env.W||12000))}
await p.screenshot({path:'blf.jpg',type:'jpeg'});console.log((await p.evaluate(()=>T)).join('\n'))},{wait:500});

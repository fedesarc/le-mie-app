// lottatori tenuti in memoria: home -> selezione -> indietro -> altra selezione -> incontro. Conta costruzioni e cerchi
require('./shot.js')(async p=>{if(process.env.DEBOLE){await p.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{get:()=>4}));await p.reload()}
await p.evaluate(()=>{const w=setInterval(()=>{if(typeof creaPiano!=='function'||typeof Avvio==='undefined'||typeof Scorta==='undefined')return;clearInterval(w);window.C=[];const nota=s=>C.push((performance.now()/1000).toFixed(1)+' '+s);window.nota=nota;const a=creaModello;creaModello=c=>{nota('modello '+c.name);return a(c)};const b=creaPiano;creaPiano=(c,v)=>{nota('modello a fettine '+c.name);return b(c,v)};
const f=Avvio.mostra;Avvio.mostra=function(){nota('mostra');const i=Scorta.incontro;Scorta.incontro=function(...x){const o=i.apply(this,x);if(!o.spia){o.spia=1;const fa=o.fai;o.fai=function(p,g){const q=o.P.indexOf(p);if(!p.no){p.no=1;nota('passo '+q+(p.prova?' prova':'')+' '+x[2])}const t=performance.now(),r=fa.call(this,p,g);if(r?.then)r.then(()=>nota('  passo '+q+' finito in '+(performance.now()-t|0)));return r}}return o};return f.call(this).then(()=>nota('HOME'))}},5)});
const t=Date.now();while(Date.now()-t<400000){if(await p.evaluate(()=>window.C?.some(x=>/HOME/.test(x))))break;await p.waitForTimeout(500)}
const att=()=>p.evaluate(()=>document.querySelectorAll('.who[data-attesa]').length);
const finche=async(n)=>{const t=Date.now();while(Date.now()-t<90000&&await att())await p.waitForTimeout(50);await p.evaluate(s=>nota(s),n+': anteprime pronte dopo '+(Date.now()-t)+' ms')};
await p.mouse.click(5,5);await p.evaluate(()=>{Grafica.scelta='x';Snd.init();nota('>> selezione computer');UI.go('versus')});await p.waitForTimeout(400);await finche('prima volta');
await p.waitForTimeout(3000);await p.evaluate(()=>{nota('>> menu');UI.back()});await p.waitForTimeout(3000);await p.evaluate(()=>{nota('>> selezione arcade');UI.go('arcade')});await p.waitForTimeout(100);await finche('arcade');
await p.evaluate(()=>{UI.back();UI.go('versus')});await p.waitForTimeout(100);await finche('di nuovo computer');
console.log((await p.evaluate(()=>C)).join('\n'));process.exit()},{wait:100});

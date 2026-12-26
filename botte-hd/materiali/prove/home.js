// quando sparisce il caricamento, la home è già viva? 
require('./shot.js')(async p=>{const t=Date.now();let v=0;while(Date.now()-t<400000){v=await p.evaluate(()=>{const c=document.getElementById('carico');return !c||c.classList.contains('via')?JSON.stringify({scr:UI.scr,pre:UI.dv?.pre,car:!!UI.dv?.car,home:Avvio.attesaHome,tre:TRE.attivo(),pronte:Foto3.ok.size}):0}).catch(()=>0);if(v)break;await p.waitForTimeout(60)}
console.log((Date.now()-t)/1000|0,'s',v);await p.screenshot({path:'home'+process.env.GRADO+'.jpg',type:'jpeg'})},{wait:200});

require('./shot.js')(async p=>{console.log((await p.evaluate(()=>ROSTER.map(c=>c.id))).join(','))},{wait:1500})

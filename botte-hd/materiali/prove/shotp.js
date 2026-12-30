const s=require('./shot.js');module.exports=(f,o)=>s(async p=>{await p.evaluate(()=>{window.PROVA=1});await f(p)},o);

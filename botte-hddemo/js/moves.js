// ---------- Movimenti personali: ogni stile di lotta ha i suoi pugni, i suoi calci e la sua vittoria ----------
// Stesso formato delle pose di art.js. Ogni colpo: [caricamento, impatto, mano davanti, mano dietro] (f pugno, o aperta, p indice)
const HITS={
 jab:[P.wJab,P.jab],hook:[P.wHook,P.hook],
 cross:[[-14,-100,-.2,-4,0,-.05,46,-184,-48,-176,34,0,-46,0,0],[16,-98,.32,12,3,.05,14,-174,132,-194,54,0,-50,0,0]],
 manrov:[[-8,-102,.12,4,0,.04,-26,-184,26,-154,36,0,-40,0,0],[8,-102,-.1,2,0,-.04,126,-200,-26,-150,46,0,-42,0,0]],
 sberla:[[-10,-102,-.16,-4,0,-.05,-34,-222,34,-154,36,0,-42,0,0],[10,-101,.2,8,2,.05,120,-200,4,-146,46,0,-42,0,0],'o','o'],
 dito:[[-6,-102,-.06,0,0,0,26,-190,-26,-112,36,0,-40,0,0],[10,-102,.2,10,0,.02,126,-198,-26,-112,46,0,-40,0,0],'p','f'],
 taglio:[[-10,-102,-.14,-2,-2,-.04,6,-292,36,-154,36,0,-42,0,0],[14,-98,.3,12,3,.05,122,-182,24,-146,52,0,-46,0,0],'o','f'],
 palmo:[[-8,-100,-.08,0,0,0,12,-166,34,-158,36,0,-40,0,0],[12,-98,.26,10,2,.02,122,-190,-14,-140,52,0,-46,0,0],'o','o'],
 sventola:[[-20,-98,-.34,-6,0,-.08,54,-172,-84,-196,32,0,-50,0,0],[28,-95,.52,14,4,.1,-18,-160,132,-182,66,0,-50,0,0]],
 martello:[[-8,-106,-.32,-6,-2,-.1,16,-306,-14,-298,36,0,-44,0,0],[20,-90,.6,16,8,.15,126,-162,112,-150,60,0,-48,0,0]],
 testata:[[-20,-100,-.46,-10,-4,-.25,6,-146,-40,-150,34,0,-46,0,0],[42,-92,.72,26,6,.12,4,-126,-34,-140,74,0,-44,0,0]],
 spinta:[[-16,-96,-.16,-4,0,-.03,26,-170,10,-158,38,0,-48,0,0],[18,-94,.36,12,2,.03,128,-190,120,-166,62,0,-52,0,0],'o','o'],
 chitarra:[[-14,-100,-.2,-6,0,-.06,-46,-170,-62,-150,38,0,-46,0,0],[18,-98,.26,10,2,.04,124,-216,108,-196,56,0,-48,0,0]],
 timbro:[[-10,-104,-.22,-4,0,-.06,8,-298,34,-150,36,0,-44,0,0],[20,-92,.5,14,6,.12,122,-164,14,-128,58,0,-46,0,0]],
 ventaglio:[[-8,-102,.3,6,2,.08,-52,-168,30,-160,38,0,-42,0,0],[6,-102,-.22,-2,0,-.06,130,-212,-70,-190,48,0,-46,0,0],'o','o'],
 // calci
 dritto:[P.wLk,P.lk],alto:[P.wHk,P.hk],
 laterale:[[-6,-102,-.1,0,0,0,40,-176,20,-160,26,-72,-32,0,0],[-2,-106,-.42,-6,2,-.08,14,-174,-46,-148,132,-116,-30,0,0]],
 ginocchio:[[-8,-100,.05,2,0,0,50,-196,30,-180,-8,-34,-34,0,0],[34,-110,-.14,0,0,0,52,-158,34,-146,64,-66,-10,0,0]],
 stinco:[[-6,-100,-.06,0,0,0,40,-176,16,-160,-14,-34,-30,0,0],[4,-101,-.22,-4,0,0,24,-176,-42,-160,122,-58,-32,0,0]],
 ascia:[[-6,-108,-.3,-6,2,-.08,24,-170,-40,-150,58,-226,-30,0,0],[8,-102,-.16,0,2,.02,30,-160,-54,-168,128,-150,-28,0,0]],
 spintone:[[-10,-100,.12,2,2,.02,36,-172,14,-158,34,-86,-34,0,0],[0,-106,-.5,-10,4,-.1,18,-168,-54,-146,136,-168,-28,0,0]],
 mulo:[[-4,-100,.42,10,6,.1,20,-140,-10,-130,20,-60,-28,0,0],[8,-108,-.86,-16,10,-.22,-42,-140,-74,-112,138,-176,-12,0,0]],
 cancan:[[-4,-102,.06,2,0,.02,24,-116,-34,-114,8,-56,-28,0,0],[2,-108,-.24,-4,0,-.08,22,-122,-42,-118,112,-228,-26,0,0],'o','o'],
 tiro:[[-6,-100,.16,4,2,.04,62,-190,-54,-176,-62,-56,-22,0,0],[6,-106,-.42,-8,4,-.08,-46,-186,60,-168,132,-164,-26,0,0],'o','o']
};
const SCHOOLS={
 spettacolo:{slp:'sberla',shp:'ventaglio',slk:'dritto',shk:'cancan',win:'inchino'},
 forza:{slp:'cross',shp:'martello',slk:'ginocchio',shk:'spintone',win:'muscoli'},
 cuore:{slp:'palmo',shp:'spinta',slk:'stinco',shk:'laterale',win:'baci'},
 musica:{slp:'manrov',shp:'sventola',slk:'laterale',shk:'ascia',win:'ballo'},
 ufficio:{slp:'dito',shp:'timbro',slk:'stinco',shk:'spintone',win:'braccia'},
 cucina:{slp:'taglio',shp:'sventola',slk:'stinco',shk:'tiro',win:'assaggio'},
 velocita:{slp:'jab',shp:'cross',slk:'dritto',shk:'laterale',win:'corsa'},
 tecnica:{slp:'taglio',shp:'spinta',slk:'laterale',shk:'alto',win:'saluto'},
 magia:{slp:'palmo',shp:'ventaglio',slk:'dritto',shk:'ascia',win:'magia'},
 sport:{slp:'cross',shp:'hook',slk:'ginocchio',shk:'tiro',win:'esulta'},
 tecno:{slp:'dito',shp:'testata',slk:'dritto',shk:'mulo',win:'selfie'},
 gelo:{slp:'sberla',shp:'timbro',slk:'laterale',shk:'alto',win:'capelli'},
 rock:{slp:'manrov',shp:'chitarra',slk:'ginocchio',shk:'mulo',win:'assolo'}
};
const SCHOOL_OF={bruno:'forza',poltroni:'ufficio',fulvia:'spettacolo',kevin:'tecno',furio:'cucina',nives:'gelo',rombo:'musica',ada:'tecnica',tonino:'sport',cavillo:'ufficio',lola:'cuore',teresa:'cucina',ercole:'forza',max:'spettacolo',pixel:'velocita',bislacco:'magia',ringo:'rock',galassia:'magia',gelida:'gelo',direttore:'ufficio'};
const schoolOf=c=>SCHOOLS[c.style]||SCHOOLS[SCHOOL_OF[c.id]]||SCHOOLS.velocita;
const hitOf=(c,mv)=>HITS[schoolOf(c)[mv]];
// Vittorie: posa in funzione del tempo + forma delle mani
const WINS={
 inchino:t=>{const k=(Math.sin(t*.06-1.2)+1)/2;return[mix([0,-104,-.06,0,-2,-.02,76,-262,-74,-258,34,0,-32,0,0],[-6,-100,.72,14,12,.3,-2,-104,-72,-196,34,0,-32,0,0],ease(k)),'o','o']},
 muscoli:t=>{const s=Math.sin(t*.13)*5;return[[0,-104,-.04,0,-2,0,88,-246+s,-78,-246+s,40,0,-40,0,0],'f','f']},
 baci:t=>{const k=(Math.sin(t*.12)+1)/2;return[mix([0,-104,.04,4,0,.03,46,-196,-30,-116,30,0,-30,0,0],[2,-104,.1,8,0,.05,104,-206,-30,-116,30,0,-30,0,0],ease(k)),'o','f']},
 ballo:t=>{const s=Math.sin(t*.17),c=Math.cos(t*.17);return[[s*9,-100+Math.abs(c)*-6,s*.12,s*4,Math.abs(c)*4,s*.08,64+s*8,-206-s*34,-62+s*8,-190+s*34,36,0,-34,0,0],'f','o']},
 braccia:t=>{const s=Math.sin(t*.06)*2;return[[-2,-104,-.1,0,s,-.03,14,-158+s,34,-150+s,30,0,-30,0,0],'f','o']},
 assaggio:t=>{const k=(Math.sin(t*.1)+1)/2;return[mix([0,-104,-.02,0,0,0,40,-190,-34,-114,30,0,-32,0,0],[0,-104,-.1,0,-4,-.06,78,-246,-34,-114,30,0,-32,0,0],ease(k)),'o','f']},
 corsa:t=>{const a=t*.3,s=Math.sin(a);return[[0,-108-Math.abs(s)*6,.1,2,0,.02,44+s*26,-160-s*18,-22-s*26,-160+s*18,20+s*16,Math.min(0,-s*40),-14-s*16,Math.min(0,s*40),0],'f','f']},
 saluto:t=>{const k=clamp(Math.sin(t*.05-1)*1.6,0,1);return[mix([0,-104,0,0,0,0,50,-168,42,-164,22,0,-22,0,0],[-4,-102,.46,8,8,.24,62,-150,54,-146,22,0,-22,0,0],ease(k)),'o','f']},
 magia:t=>{const s=Math.sin(t*.08);return[[0,-110-s*6,-.08,0,-2,-.05,84,-236+s*12,-80,-236+s*12,24,-4-s*4,-20,-4-s*4,0],'o','o']},
 esulta:t=>{const s=Math.abs(Math.sin(t*.14));return[[0,-106-s*22,-.05,0,-3,-.04,82,-262-s*24,-68,-262-s*24,34-s*6,-s*22,-32+s*6,-s*26,0],'f','f']},
 selfie:t=>{const s=Math.sin(t*.09);return[[-4,-103,-.12,-2,s*2,-.1+s*.05,96,-238,-34,-114,34,0,-30,0,0],'t','f']},
 capelli:t=>{const k=(Math.sin(t*.08)+1)/2;return[mix([-2,-104,-.12,0,0,-.08,44,-150,-34,-114,28,0,-30,0,0],[-2,-104,-.18,-2,-2,-.14,-6,-300,-34,-114,28,0,-30,0,0],ease(k)),'o','f']},
 assolo:t=>{const s=Math.sin(t*.32);return[[-4,-96+Math.abs(Math.sin(t*.16))*5,-.2,-4,Math.abs(s)*5,-.1+s*.06,22+s*7,-116+s*12,-60,-196,46,0,-44,0,0],'f','o']}
};
const winOf=c=>WINS[schoolOf(c).win];
const GLOVED=c=>c.out.t==='boxer';
function handsOf(f){const c=f.c,h=[ 'f','f'];
 if(f.st==='win'){const w=winOf(c)(0);h[0]=w[1];h[1]=w[2]}
 else if(f.st==='atk'){const q=f.mv[0]==='s'&&hitOf(c,f.mv);if(q){h[0]=q[2]||'f';h[1]=q[3]||'f'}else if(f.mv==='thr'||f.mv[2]&&/^sp/.test(f.mv)&&['proj','lob'].includes(c.sp[+f.mv[2]]?.k)||f.mv==='sup'&&c.sup.k==='barrage')h[0]=h[1]='o'}
 else if(['hit','launch','down','ko','lose','air'].includes(f.st))h[0]=h[1]='o';
 if(GLOVED(c))h[0]=h[1]='g';return h}

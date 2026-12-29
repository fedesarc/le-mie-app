// ---------- Stili di lotta, vittorie e oggetti in più ----------
Object.assign(CUSTOM_SP,{
 lotta:{n:'Wrestling',sp:[{k:'dive',name:'Volo dalla Terza Corda'},{k:'rush',name:'Braccio Teso'},{k:'spin',name:'Mulino Rotante'}],sup:{k:'frenzy',name:'Finale di Stagione'},spd:.94,pow:1.12,def:1.08},
 ninja:{n:'Ninja',sp:[{k:'proj',art:'stella',name:'Stelle da Lancio'},{k:'dive',name:'Discesa Silenziosa'},{k:'spin',name:'Vortice d’Ombra'}],sup:{k:'frenzy',name:'Mille Ombre'},spd:1.17,pow:.92,def:.9},
 scherma:{n:'Scherma',sp:[{k:'rush',name:'Affondo'},{k:'upper',name:'Stoccata Alta'},{k:'proj',art:'rosa',name:'Omaggio Floreale'}],sup:{k:'frenzy',name:'Cento Stoccate'},spd:1.09,pow:.99,def:.96},
 danza:{n:'Lotta danzata',sp:[{k:'spin',name:'Ruota Aperta'},{k:'dive',name:'Salto Mortale'},{k:'upper',name:'Verticale Calciante'}],sup:{k:'frenzy',name:'Ritmo Travolgente'},spd:1.13,pow:.96,def:.93},
 strada:{n:'Rissa di strada',sp:[{k:'lob',art:'scarpa',name:'Scarpa Vecchia'},{k:'rush',name:'Spallata'},{k:'upper',name:'Montante Sporco'}],sup:{k:'frenzy',name:'Tutti contro Uno'},spd:1.01,pow:1.09,def:1},
 circo:{n:'Circo',sp:[{k:'lob',art:'torta',name:'Torta in Faccia'},{k:'spin',name:'Capriola'},{k:'upper',name:'Uomo Cannone'}],sup:{k:'barrage',art:'torta',name:'Gran Finale al Tendone'},spd:1.05,pow:1,def:.99},
 pirata:{n:'Pirata',sp:[{k:'lob',art:'ancora',name:'Àncora Pesante'},{k:'dive',name:'Arrembaggio'},{k:'rush',name:'Gamba di Legno'}],sup:{k:'barrage',art:'ancora',name:'Bordata'},spd:.95,pow:1.11,def:1.05},
 selvaggio:{n:'Selvaggio',sp:[{k:'dive',name:'Balzo'},{k:'spin',name:'Artigli Rotanti'},{k:'lob',art:'osso',name:'Riporto'}],sup:{k:'frenzy',name:'Istinto Primordiale'},spd:1.1,pow:1.06,def:.93},
 spazio:{n:'Spaziale',sp:[{k:'proj',art:'ufo',name:'Disco Volante'},{k:'upper',name:'Decollo'},{k:'dive',name:'Rientro'}],sup:{k:'barrage',art:'ufo',name:'Invasione'},spd:1.02,pow:1,def:1.02},
 horror:{n:'Brivido',sp:[{k:'lob',art:'zucca',name:'Zucca Vuota'},{k:'dive',name:'Pipistrello'},{k:'spin',name:'Danza Macabra'}],sup:{k:'barrage',art:'zucca',name:'Notte delle Streghe'},spd:.99,pow:1.05,def:1.01},
 natura:{n:'Forze della natura',sp:[{k:'proj',art:'cactus',name:'Spine'},{k:'upper',name:'Geyser'},{k:'spin',name:'Ciclone'}],sup:{k:'barrage',art:'anguria',name:'Raccolto Abbondante'},spd:.98,pow:1.03,def:1.07}
});
Object.assign(HITS,{
 stocco:[[-16,-100,-.12,-2,0,-.04,-30,-186,-46,-250,38,0,-48,0,0],[22,-90,.24,10,2,.03,134,-190,-58,-236,74,0,-52,0,0],'p','o'],
 artiglio:[[-10,-104,-.26,-6,-2,-.08,22,-290,-20,-250,38,0,-44,0,0],[18,-94,.48,16,6,.12,124,-172,86,-206,58,0,-48,0,0],'o','o'],
 gomito:[[-12,-102,-.1,0,0,0,-34,-196,30,-150,36,0,-44,0,0],[36,-98,.3,12,3,.05,74,-206,26,-140,68,0,-44,0,0]],
 montante:[[-8,-84,.42,12,8,.1,10,-70,34,-140,46,0,-44,0,0],[14,-112,-.12,-4,-2,-.12,92,-262,-20,-156,44,0,-42,0,0]],
 doppio:[[-12,-100,-.1,0,0,0,14,-190,-10,-184,38,0,-46,0,0],[18,-96,.3,10,2,.03,126,-206,118,-174,60,0,-50,0,0]],
 colpetto:[[-6,-104,-.1,-2,-1,-.03,20,-236,-30,-116,34,0,-38,0,0],[8,-103,.12,6,1,.02,124,-214,-34,-116,44,0,-38,0,0],'o','f'],
 rovescio:[[-4,-100,-.06,0,0,0,40,-180,-30,-150,-30,-60,-20,0,0],[4,-112,-.7,-14,8,-.16,-34,-120,-80,-190,130,-206,-14,-10,0],'o','o'],
 falce:[[-6,-96,.24,6,3,.06,50,-150,-30,-176,-44,-30,-24,0,0],[4,-100,-.34,-8,3,-.06,-20,-196,60,-176,130,-134,-32,0,0],'o','o'],
 balzo:[[-6,-88,.24,6,4,.04,36,-150,-20,-140,-20,-20,-36,0,0],[26,-122,-.22,-4,2,-.05,50,-196,-44,-190,128,-150,16,-40,0]],
 pestone:[[-6,-108,-.12,-4,0,-.04,50,-210,-40,-204,50,-120,-28,0,0],[10,-100,.06,4,2,.04,46,-180,-46,-170,118,-74,-28,0,0]]
});
Object.assign(SCHOOLS,{
 lotta:{slp:'gomito',shp:'martello',slk:'pestone',shk:'balzo',win:'cintura'},
 ninja:{slp:'taglio',shp:'artiglio',slk:'stinco',shk:'rovescio',win:'ombra'},
 scherma:{slp:'dito',shp:'stocco',slk:'dritto',shk:'spintone',win:'spada'},
 danza:{slp:'manrov',shp:'ventaglio',slk:'falce',shk:'rovescio',win:'ballo'},
 strada:{slp:'jab',shp:'montante',slk:'pestone',shk:'tiro',win:'muscoli'},
 circo:{slp:'colpetto',shp:'doppio',slk:'dritto',shk:'cancan',win:'giocoliere'},
 pirata:{slp:'gomito',shp:'stocco',slk:'pestone',shk:'spintone',win:'spada'},
 selvaggio:{slp:'colpetto',shp:'artiglio',slk:'ginocchio',shk:'balzo',win:'ruggito'},
 spazio:{slp:'palmo',shp:'doppio',slk:'laterale',shk:'balzo',win:'fluttua'},
 horror:{slp:'colpetto',shp:'artiglio',slk:'stinco',shk:'ascia',win:'zombi'},
 natura:{slp:'palmo',shp:'spinta',slk:'falce',shk:'ascia',win:'magia'}
});
Object.assign(WINS,{
 cintura:t=>{const s=Math.sin(t*.12)*7;return[[0,-105,-.05,0,-3,-.03,70,-276+s,-56,-276+s,40,0,-40,0,0],'f','f']},
 ombra:t=>{const s=Math.sin(t*.07)*3;return[[-2,-80,.2,6,4,.06,34,-150+s,20,-138+s,52,0,-50,0,0],'p','p']},
 spada:t=>{const k=(Math.sin(t*.07)+1)/2;return[mix([-2,-104,-.12,0,-1,-.06,70,-290,-40,-116,30,0,-34,0,0],[0,-102,.02,4,0,.02,112,-196,-40,-116,42,0,-36,0,0],ease(k)),'p','f']},
 giocoliere:t=>{const a=t*.2;return[[Math.sin(a*.5)*5,-104,-.02,0,-2,Math.sin(a)*.06,66,-206+Math.sin(a)*26,-46,-206-Math.sin(a)*26,30,0,-30,0,0],'o','o']},
 ruggito:t=>{const k=(Math.sin(t*.1)+1)/2;return[mix([-4,-94,.3,8,6,.16,66,-140,-52,-138,46,0,-44,0,0],[0,-106,-.24,-6,-3,-.24,86,-244,-76,-244,44,0,-44,0,0],ease(k)),'o','o']},
 fluttua:t=>{const s=Math.sin(t*.06);return[[s*8,-136-s*12,.06*s,0,-2,.06*s,78,-208+s*16,-70,-190-s*16,34,-30-s*8,-26,-44+s*8,0],'o','o']},
 zombi:t=>{const s=Math.sin(t*.09);return[[s*5,-102,.06+s*.05,3,3,.12*s,104,-198+s*9,92,-184-s*9,32,0,-34,0,0],'o','o']}
});
Object.assign(ARTS,{banana:'Banane',torta:'Torte in faccia',anguria:'Angurie',boomerang:'Boomerang',ancora:'Àncore',teiera:'Teiere',scarpa:'Scarpe vecchie',pollo:'Polli di gomma',ombrello:'Ombrelli',cactus:'Cactus',osso:'Ossa',ufo:'Dischi volanti',pizza:'Pizze',zucca:'Zucche'});
const ART2={
 banana(g,t){g.rotate(t*.35);path(g,[[-28,-14],[-12,30,30,8],[34,0],[28,-4],[2,10,-16,-20],[-24,-24]]);ink(g,'#ffd92e');path(g,[[-28,-14],[-24,-24],[-16,-20],[-19,-11]]);g.fillStyle='#6b4a2f';g.fill();ell(g,31,2,4,4,'#6b4a2f')},
 torta(g,t){g.rotate(Math.sin(t*.3)*.3);path(g,[[-32,2],[32,2],[24,20],[-24,20]]);ink(g,'#d99a4e');for(let p=0;p<2;p++)for(const[x,y,r]of[[-20,-4,13],[0,-10,17],[20,-4,13]])ell(g,x,y,r,r,'#fff8ee',0,p?0:OL);ell(g,2,-26,7,7,'#e0182d',0,3)},
 anguria(g,t){g.rotate(t*.3);g.beginPath();g.arc(0,-6,32,0,Math.PI);g.closePath();ink(g,'#2f9e44');g.beginPath();g.arc(0,-6,25,0,Math.PI);g.closePath();g.fillStyle='#fff';g.fill();g.beginPath();g.arc(0,-6,22,0,Math.PI);g.closePath();g.fillStyle='#f2414f';g.fill();for(const[x,y]of[[-11,2],[0,8],[11,2]])ell(g,x,y,2.4,3.6,INK)},
 boomerang(g,t){g.rotate(t*.6);path(g,[[-30,14],[-10,-30,6,-26],[24,-16,32,20],[20,22],[12,-6,2,-8],[-8,-6,-18,22]]);ink(g,'#c9762e');g.strokeStyle='#ffd400';g.lineWidth=4;g.beginPath();g.moveTo(-24,8);g.lineTo(-13,13);g.moveTo(26,8);g.lineTo(16,11);g.stroke()},
 ancora(g,t){g.rotate(t*.25);for(const[c,w]of[[INK,16],['#7d8794',8]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(0,-20);g.lineTo(0,26);g.moveTo(-14,-10);g.lineTo(14,-10);g.moveTo(-28,6);g.quadraticCurveTo(-22,28,0,28);g.quadraticCurveTo(22,28,28,6);g.stroke();g.beginPath();g.arc(0,-27,7,0,TAU);g.stroke()}},
 teiera(g,t){g.rotate(Math.sin(t*.3)*.5);g.strokeStyle=INK;g.lineWidth=11;g.beginPath();g.arc(-24,0,12,1.4,4.9);g.stroke();g.strokeStyle='#7fb7e8';g.lineWidth=4.5;g.stroke();path(g,[[18,-2],[34,-4,34,-20],[42,-22],[42,8,18,14]]);ink(g,'#7fb7e8');ell(g,0,2,25,21,'#7fb7e8',0,OL);path(g,[[-15,-15],[0,-28,15,-15]]);ink(g,'#fff',3.5);ell(g,0,-25,4.5,4.5,'#e0182d',0,2.5);ell(g,0,4,8,8,'#fff')},
 scarpa(g,t){g.rotate(t*.35);path(g,[[-24,-22],[0,-22],[4,-4,30,0],[34,14],[-26,14]]);ink(g,'#8a5a2c');g.beginPath();g.rect(-28,12,63,7);ink(g,'#3a2a1a',3);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();for(const i of[0,1,2]){g.moveTo(0+i*6,-16+i*5);g.lineTo(9+i*6,-13+i*4)}g.stroke();path(g,[[26,2],[40,-6],[34,10]]);ink(g,'#ffb8a0',2.6)},
 pollo(g,t){g.rotate(t*.3);path(g,[[-26,6],[-20,-20,6,-14],[14,-34,26,-28],[34,-20,26,-10],[24,18,0,18],[-20,20,-26,6]]);ink(g,'#ffd92e');path(g,[[30,-22],[44,-19],[30,-13]]);ink(g,'#ff7a1f',3);ell(g,24,-22,3,3,INK);path(g,[[14,-31],[16,-42],[21,-35],[26,-41],[27,-31]]);ink(g,'#e0182d',3);g.strokeStyle='#ff7a1f';g.lineWidth=5;g.beginPath();g.moveTo(-8,18);g.lineTo(-14,34);g.moveTo(6,18);g.lineTo(4,35);g.stroke()},
 ombrello(g,t){g.rotate(t*.32);g.strokeStyle=INK;g.lineWidth=8;g.beginPath();g.moveTo(0,-10);g.lineTo(0,26);g.arc(7,26,7,Math.PI,0,true);g.stroke();g.strokeStyle='#c98a5e';g.lineWidth=3.4;g.stroke();for(let i=0;i<4;i++){path(g,[[0,-32],[-32+i*16,-30+Math.abs(i-1.5)*5,-34+i*17,-4],[-25+i*17,-11,-17+i*17,-4],[-15+i*15,-28+Math.abs(i-1.5)*5,0,-32]]);ink(g,i%2?'#fff':'#e0182d',3)}},
 cactus(g,t){g.rotate(Math.sin(t*.3)*.4);for(const[c,e]of[[INK,OL],['#3f9e4a',0]]){g.fillStyle=c;cap(g,[0,-24],[0,14],12+e,12+e);cap(g,[-22,-14],[-22,-2],6+e,6+e);cap(g,[-22,-1],[-4,1],6+e,6+e);cap(g,[22,-20],[22,-6],6+e,6+e);cap(g,[22,-5],[4,-3],6+e,6+e)}g.strokeStyle='#e8ffe0';g.lineWidth=2.2;g.beginPath();for(const y of[-26,-14,-2,8])for(const x of[-5,5]){g.moveTo(x,y);g.lineTo(x+3,y-3)}g.stroke();path(g,[[-15,14],[15,14],[11,32],[-11,32]]);ink(g,'#c2623a');for(let i=0;i<5;i++)ell(g,Math.cos(i*1.26)*5,-37+Math.sin(i*1.26)*5,4,4,'#ff5fa2')},
 osso(g,t){g.rotate(t*.42);for(const[c,e]of[[INK,OL],['#fbf4e2',0]]){g.fillStyle=c;cap(g,[-22,0],[22,0],6+e,6+e);for(const x of[-26,26])for(const y of[-8,8]){g.beginPath();g.arc(x,y,9+e,0,TAU);g.fill()}}},
 ufo(g,t){g.rotate(Math.sin(t*.35)*.2);g.fillStyle='rgba(180,255,160,.35)';path(g,[[-12,10],[12,10],[24,44],[-24,44]]);g.fill();g.beginPath();g.ellipse(0,-8,17,17,0,Math.PI,TAU);ink(g,'#bff3ff',4);ell(g,2,-14,5,6,'#8fd16a',0,2.4);ell(g,0,0,37,12,'#9aa7b8',0,OL);for(let i=0;i<5;i++)ell(g,-24+i*12,2,3.6,3.6,(i+Math.floor(t/4))%2?'#ffe32e':'#e0182d',0,1.6)},
 pizza(g,t){g.rotate(t*.38);ell(g,0,0,30,30,'#d99a4e',0,OL);ell(g,0,0,23,23,'#ffd25a');for(const[x,y]of[[-9,-8],[9,-11],[12,8],[-7,11]])ell(g,x,y,5.6,5.6,'#d13a2f',0,1.8);g.strokeStyle='#2f9e44';g.lineWidth=3.4;g.beginPath();g.moveTo(-2,-2);g.lineTo(4,3);g.moveTo(-16,3);g.lineTo(-12,-1);g.stroke();g.strokeStyle='rgba(107,58,20,.6)';g.lineWidth=2;g.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;g.moveTo(Math.cos(a)*29,Math.sin(a)*29);g.lineTo(-Math.cos(a)*29,-Math.sin(a)*29)}g.stroke()},
 zucca(g,t){g.rotate(Math.sin(t*.35)*.5);g.scale(.52,.52);path(g,[[-6,-52],[-10,-76],[8,-78],[10,-52]]);ink(g,'#4f7a2f',8);for(const[x,r]of[[-34,24],[34,24],[-16,28],[18,28],[0,26]])ell(g,x,0,r,54,x<0?'#d96a12':'#ef7f1f',0,8);g.fillStyle='#ffe32e';for(const x of[-18,20]){path(g,[[x-12,-6],[x+12,-6],[x,-26]]);g.fill()}path(g,[[-26,12],[0,24,28,12],[16,34],[8,26],[-2,36],[-12,27]]);g.fill()}
};
{const base=drawProj;drawProj=function(g,p){const f=ART2[p.art];if(!f){base(g,p);return}g.save();g.translate(p.x,p.y);const s=p.sup?1.25:1;g.scale((p.vx>0?1:-1)*s,s);g.lineCap=g.lineJoin='round';f(g,p.t);g.restore()}}

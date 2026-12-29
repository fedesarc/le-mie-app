// ---------- Nuovi arrivati in redazione: personaggi inventati, nessuna persona reale ----------
const NUOVI=[
{id:'gino',name:'Gino Gancio',role:'Il pugile in pensione',build:'colosso',size:1.02,bulk:1.2,belly:0,skin:'#c98a5e',hair:{s:'short',c:'#8d8a86'},beard:{s:'moustache',c:'#8d8a86'},nose:1.6,jaw:1.3,brow:1.5,style:'forza',
 out:{t:'boxer',c1:'#e0182d',c2:'#1d2b5a',c3:'#f0b92c',pants:'#1d2b5a',shoes:'#17130f'},
 sp:[{k:'rush',name:'Uno-Due'},{k:'upper',name:'Montante della Nonna'},{k:'spin',name:'Gancio Girevole'}],sup:{k:'frenzy',name:'Quindicesimo Round'},spd:.94,pow:1.16,def:1.06,
 win:['Suona ancora la campana?','Mi alleno solo la domenica.','Ai punti? No, al tappeto.']},
{id:'mattonella',name:'Maestra Mattonella',role:'La cintura nerissima',fem:1,build:'atleta',size:.98,bulk:1,belly:0,skin:'#b97a50',hair:{s:'ponytail',c:'#17130f'},hat:{s:'headband',c:'#e0182d'},nose:.9,jaw:.95,brow:1.3,style:'tecnica',
 out:{t:'gi',c1:'#fbfbf7',c2:'#17130f',c3:'#e0182d',pants:'#f3efe4',shoes:'#c98a5e'},
 sp:[{k:'lob',art:'mattone',name:'Tavoletta di Riserva'},{k:'spin',name:'Calcio a Elica'},{k:'upper',name:'Gru con le Borse'}],sup:{k:'frenzy',name:'Cento Mattonelle'},spd:1.1,pow:1.02,def:.97,
 win:['Respira. Poi rialzati.','Lezione di prova gratuita.','Inchino. Doccia. Cena.']},
{id:'olaf',name:'Olaf Spaccaporte',role:'Il vichingo della sagra',build:'colosso',size:1.07,bulk:1.3,belly:.2,skin:'#f0c3a4',hair:{s:'long',c:'#b4451c'},beard:{s:'full',c:'#b4451c'},hat:{s:'viking',c:'#6b4a2f'},nose:1.35,jaw:1.25,brow:1.7,style:'forza',
 out:{t:'vest',c1:'#5a3a22',c2:'#c9a24a',pants:'#4b5563',shoes:'#4a2a18'},acc:['cape'],accC:'#a3123f',
 sp:[{k:'lob',art:'pesce',name:'Aringa del Nord'},{k:'dive',name:'Assalto dal Drakkar'},{k:'rush',name:'Testa di Ariete'}],sup:{k:'frenzy',name:'Furia del Fiordo'},spd:.86,pow:1.2,def:1.1,
 win:['Stasera cinghiale per tutti!','Ho remato fin qui per questo?','Portami un corno più grande.']},
{id:'katia',name:'Katia Ponteggio',role:'La capocantiere',fem:1,build:'tondo',size:.97,bulk:1.12,belly:.6,skin:'#e3a983',hair:{s:'ponytail',c:'#6a4023'},hat:{s:'hardhat',c:'#ffd400'},nose:1,jaw:1.05,brow:1.2,style:'forza',
 out:{t:'tee',c1:'#ff7a1f',c2:'#fff8e8',pants:'#3f5f8a',shoes:'#6b4a2f',glove:'#f0b92c'},
 sp:[{k:'lob',art:'mattone',name:'Consegna a Domicilio'},{k:'rush',name:'Martello Pneumatico'},{k:'dive',name:'Collaudo Statico'}],sup:{k:'barrage',art:'mattone',name:'Crollo Controllato'},spd:.92,pow:1.12,def:1.12,
 win:['Lavoro finito, resta la fattura.','Attento allo scalino.','Si consegna quando si consegna.']},
{id:'nevio',name:'Nevio Slavina',role:'Il campione di sci',build:'atleta',size:1.02,bulk:1,belly:0,skin:'#d99a74',hair:{s:'quiff',c:'#c9a24a'},hat:{s:'beanie',c:'#e0182d'},glasses:'ski',nose:1,jaw:1.1,brow:1,style:'gelo',
 out:{t:'jacket',c1:'#1d6fb8',c2:'#ffffff',pants:'#e0182d',shoes:'#ffffff'},acc:['scarf'],accC:'#ffd400',
 sp:[{k:'rush',name:'Discesa Libera'},{k:'proj',art:'ghiaccio',name:'Palla di Neve'},{k:'spin',name:'Slalom Gigante'}],sup:{k:'frenzy',name:'Seconda Manche'},spd:1.14,pow:.96,def:.93,
 win:['Pista libera!','Cioccolata calda per tutti.','Ti ho lasciato a monte.']},
{id:'cerotti',name:'Dott.ssa Cerotti',role:'La dottoressa della tv',fem:1,build:'mingherlino',size:1.03,bulk:.9,belly:0,skin:'#8a5a3c',hair:{s:'bun',c:'#231512'},glasses:'round',nose:.95,jaw:.88,brow:1,lips:'#c2123f',style:'tecno',
 out:{t:'coat',nohood:1,c1:'#f7fbff',c2:'#22c1c3',pants:'#22c1c3',shoes:'#ffffff'},acc:['necklace'],
 sp:[{k:'proj',art:'cerotto',name:'Cerotto Volante'},{k:'upper',name:'Riflesso del Ginocchio'},{k:'dive',name:'Visita a Domicilio'}],sup:{k:'barrage',art:'cerotto',name:'Pronto Intervento'},spd:1.03,pow:.96,def:1.03,
 win:['Riposo assoluto. Il tuo.','Dica trentatré.','La ricetta è semplice: schivare.']},
{id:'tex',name:'Tex Polverone',role:'Lo sceriffo da fiera',build:'mingherlino',size:1.05,bulk:.88,belly:0,skin:'#c98a5e',hair:{s:'short',c:'#6a4023'},beard:{s:'handlebar',c:'#6a4023'},hat:{s:'cowboy',c:'#6b4a2f'},nose:1.4,jaw:1.1,brow:1.3,style:'velocita',
 out:{t:'vest',c1:'#7a4a26',c2:'#ffd400',pants:'#2b3a55',shoes:'#4a2a18'},acc:['scarf'],accC:'#e0182d',
 sp:[{k:'lob',art:'ferro',name:'Ferro di Cavallo'},{k:'rush',name:'Galoppo'},{k:'spin',name:'Porta del Saloon'}],sup:{k:'frenzy',name:'Mezzogiorno in Punto'},spd:1.12,pow:.98,def:.93,
 win:['Questa piazza è troppo piccola per due.','Il cavallo l’avrebbe fatto meglio.','Si cavalca al tramonto.']},
{id:'wanda',name:'Wanda Lustrini',role:'La regina del liscio',fem:1,build:'tondo',size:.96,bulk:1.14,belly:.7,skin:'#f0c3a4',hair:{s:'curly',c:'#c2300f'},nose:1.1,jaw:.95,brow:1.2,lips:'#e0182d',style:'spettacolo',
 out:{t:'dress',c1:'#0f7d7a',c2:'#ffd400',pants:'#0f7d7a',shoes:'#ffd400'},acc:['pearls','earring'],
 sp:[{k:'spin',name:'Mazurka Rovente'},{k:'proj',art:'rosa',name:'Rosa tra i Denti'},{k:'dive',name:'Casqué'}],sup:{k:'frenzy',name:'Gran Galà del Liscio'},spd:1.02,pow:1.06,def:1.04,
 win:['Un altro giro, giovanotto?','La pista è mia.','Chi mi accompagna al buffet?']},
{id:'ciro',name:'Ciro Soffiata',role:"Il reporter d'assalto",build:'atleta',size:1,bulk:.98,belly:.1,skin:'#d99a74',hair:{s:'short',c:'#231512'},hat:{s:'fedora',c:'#8a7a5a'},nose:1.25,jaw:1,brow:1.2,style:'ufficio',
 out:{t:'coat',nohood:1,c1:'#c2a878',c2:'#6b4a2f',pants:'#4a3e2c',shoes:'#2a211c'},
 sp:[{k:'proj',art:'giornale',name:'Fonte Anonima'},{k:'dive',name:'Piedi nella Porta'},{k:'upper',name:'Scoop Montante'}],sup:{k:'barrage',art:'telefono',name:'Rassegna Stampa'},spd:1.06,pow:1,def:.98,
 win:['Posso citarla?','Domani in edicola.','Nessun commento? Lo scrivo io.']},
{id:'greta',name:'Greta Spoiler',role:'La critica di cinema',fem:1,build:'mingherlino',size:1.01,bulk:.86,belly:0,skin:'#f6d9c6',hair:{s:'bob',c:'#17130f'},hat:{s:'beret',c:'#a3123f'},glasses:'thick',nose:1.15,jaw:.85,brow:1.1,lips:'#a3123f',style:'gelo',
 out:{t:'sweater',c1:'#2b2b33',c2:'#e9e6e0',pants:'#a3123f',shoes:'#17130f'},acc:['scarf'],accC:'#f0b92c',
 sp:[{k:'proj',art:'cornice',name:'Mezza Stella'},{k:'upper',name:'Stroncatura'},{k:'spin',name:'Piano Sequenza'}],sup:{k:'barrage',art:'stella',name:'Finale Svelato'},spd:1.05,pow:.97,def:.98,
 win:['Trama debole, finale scontato.','Muore il cattivo. Cioè tu.','Due stelle, e sono generosa.']},
{id:'remo',name:'Remo Bonaccia',role:'Il pescatore in diretta',build:'tondo',size:.98,bulk:1.12,belly:.8,skin:'#b97a50',hair:{s:'short',c:'#e9e6e0'},beard:{s:'full',c:'#e9e6e0'},hat:{s:'bucket',c:'#ffcf1f'},nose:1.45,jaw:1.05,brow:1.4,style:'cucina',
 out:{t:'sweater',c1:'#1d3a5a',c2:'#ffffff',pants:'#3a3f47',shoes:'#ffcf1f'},
 sp:[{k:'proj',art:'pesce',name:'Pescato del Giorno'},{k:'rush',name:'Onda Anomala'},{k:'upper',name:'Amo Traditore'}],sup:{k:'barrage',art:'pesce',name:'Rete Piena'},spd:.9,pow:1.06,def:1.12,
 win:['Questo lo ributto in mare.','Era grande così, giuro.','Abboccato.']},
{id:'zoe',name:'Zoe Sottovuoto',role:'La dj del lido',fem:1,build:'atleta',size:.95,bulk:.94,belly:0,skin:'#6f4630',hair:{s:'curly',c:'#ff5fa2'},glasses:'heart',nose:.95,jaw:.9,brow:.9,lips:'#ff3f7f',style:'musica',
 out:{t:'tank',c1:'#22c1c3',c2:'#ffd400',pants:'#17130f',shoes:'#ff5fa2'},acc:['headphones'],accC:'#ffd400',
 sp:[{k:'proj',art:'vinile',name:'Lato C'},{k:'spin',name:'Loop Infinito'},{k:'upper',name:'Il Drop'}],sup:{k:'barrage',art:'nota',name:'Cassa Dritta'},spd:1.12,pow:.94,def:.93,
 win:['Traccia finita. Anche tu.','Mani in alto! Le tue.','Prossimo pezzo.']}
];
ROSTER.splice(ROSTER.findIndex(c=>c.boss),0,...NUOVI);
Object.assign(ARTS,{mattone:'Mattoni',pesce:'Pesci',ferro:'Ferri di cavallo',cerotto:'Cerotti'});
Object.assign(STANCE,{gino:[.14,-14,-10,-6,-16,5,.13],mattonella:[-.04,14,14,-30,30,1.6,.06],olaf:[.12,8,6,8,10,2.6,.07],katia:[.06,2,10,2,14,3,.08],nevio:[.18,4,26,-12,34,4.5,.12],cerotti:[-.12,-4,-10,-34,50,2,.07],tex:[-.08,-26,46,-30,50,2.4,.07],wanda:[-.1,8,-34,-38,48,4.5,.1],ciro:[.1,0,10,-10,26,4,.11],greta:[-.18,-30,-6,-20,30,1.6,.05],remo:[-.06,-4,30,-4,36,2.4,.06],zoe:[-.02,8,-14,-26,24,6,.15]});
{const base=drawProj;drawProj=function(g,p){if(!['mattone','pesce','ferro','cerotto'].includes(p.art)){base(g,p);return}
 g.save();g.translate(p.x,p.y);const s=p.sup?1.25:1,t=p.t;g.scale((p.vx>0?1:-1)*s,s);
 if(p.art==='mattone'){g.rotate(t*.28);g.beginPath();g.rect(-30,-17,60,34);ink(g,'#c2542d');g.fillStyle=shade('#c2542d',-.25);g.fillRect(-28,7,56,8);g.fillStyle=INK;for(const x of[-15,0,15]){g.beginPath();g.arc(x,-4,4.5,0,TAU);g.fill()}}
 if(p.art==='pesce'){g.rotate(Math.sin(t*.5)*.35);path(g,[[-22,0],[-46,-18],[-40,0],[-46,18]]);ink(g,'#3f7fae');path(g,[[-26,0],[-6,-24,34,-3],[38,2],[-6,25,-26,0]]);ink(g,'#6db3dd');g.fillStyle='#eaf6ff';path(g,[[-18,5],[4,20,30,5],[4,9,-18,5]]);g.fill();ell(g,20,-4,5,5,'#fff',0,2.5);ell(g,21.5,-4,2.2,2.2,INK);g.lineWidth=2.5;g.strokeStyle=INK;g.beginPath();g.arc(8,1,9,-1,1);g.stroke()}
 if(p.art==='ferro'){g.rotate(t*.4);for(const[c,w]of[[INK,20],['#9aa3ad',11]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.beginPath();g.arc(0,0,20,2.2,.94+TAU);g.stroke()}g.fillStyle=INK;for(const a of[2.7,3.7,4.7,5.7,6.7]){g.beginPath();g.arc(Math.cos(a)*20,Math.sin(a)*20,2.4,0,TAU);g.fill()}}
 if(p.art==='cerotto'){g.rotate(t*.22);g.beginPath();g.roundRect(-36,-13,72,26,13);ink(g,'#f0b98e');g.beginPath();g.rect(-13,-13,26,26);ink(g,'#fff3e2',3);g.fillStyle=shade('#f0b98e',-.3);for(const x of[-27,-20,20,27])for(const y of[-5,5]){g.beginPath();g.arc(x,y,1.9,0,TAU);g.fill()}}
 g.restore()}}

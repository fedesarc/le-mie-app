// ---------- Nuovi lottatori fissi: Otto Sifone, Pino Semaforo, Preside Bacchetta, Nina Turbina, Gran Colombella ----------
// Personaggi inventati, nessuna persona reale. Qui scheda, cappelli e accessori in 2D; il resto (movenze, oggetti, visi) in arrivi3.js
{const E=(k,c,c2,aura,scia,imp,w='',q=2)=>({k,c,c2,aura,scia,imp,q,w});
ROSTER.splice(ROSTER.findIndex(c=>c.boss),0,
{id:'otto',name:'Otto Sifone',role:"L'idraulico d'emergenza",build:'tondo',size:.97,bulk:1.16,belly:.85,skin:'#dba27c',hair:{s:'frate',c:'#8a7a6a'},beard:{s:'basettoni',c:'#8a7a6a'},nose:1.22,jaw:1.1,brow:1.4,style:'forza',
 out:{t:'tee',print:'stripe',c1:'#f1ead8',c2:'#2f7f8a',pants:'#5b6472',shoes:'#e8b51f',glove:'#d8582a'},acc:['attrezzi'],accC:'#6b4a2f',fx:E('bolle','#3aa8e0','#e8f8ff','vortice','doppia','schizzo','STURA!',3),
 sp:[{k:'rush',name:'Colpo di Sturalavandini'},{k:'proj',art:'bolla',name:'Doccia Gelata'},{k:'upper',name:'Chiave Inglese'}],sup:{k:'barrage',art:'bolla',name:'Rottura della Condotta'},spd:.9,pow:1.1,def:1.1,
 win:['Fanno trecento euro. Più la chiamata.','Ti ho sturato per bene.','Il preventivo era sbagliato, le botte no.']},
{id:'pino',name:'Pino Semaforo',role:'Il vigile urbano',build:'mingherlino',size:1.05,bulk:.92,belly:.25,skin:'#e6b491',hair:{s:'short',c:'#2a1f1a'},beard:{s:'moustache',c:'#2a1f1a'},hat:{s:'vigile',c:'#ffffff'},nose:1.3,jaw:.95,brow:1.2,style:'ufficio',
 out:{t:'suit',c1:'#22355c',c2:'#f4f6fa',c3:'#22355c',pants:'#1b2a48',shoes:'#17130f',glove:'#ffffff'},acc:['bandoliera'],accC:'#f4f4f0',fx:E('scintille','#ff3a2a','#38d46a','raggi','eco','esclama','ALT!'),
 sp:[{k:'proj',art:'carte',name:'Raffica di Multe'},{k:'spin',name:'Rotatoria'},{k:'upper',name:"Paletta d'Ordinanza"}],sup:{k:'barrage',art:'carte',name:'Zona a Traffico Limitato'},spd:1.04,pow:.98,def:1.02,
 win:['Conciliamo? No, troppo tardi.','Tre punti dalla patente, dieci in fronte.',"Circolare, non c'è niente da vedere."]},
{id:'bacchetta',name:'Preside Bacchetta',role:'La preside di ferro',fem:1,build:'mingherlino',size:1.03,bulk:.88,belly:0,skin:'#efc9ae',hair:{s:'bun',c:'#a7a2a0'},glasses:'half',nose:1.4,jaw:.86,brow:1.3,lips:'#8f2340',style:'ufficio',
 out:{t:'tailleur',c1:'#6a2342',c2:'#f3ead8',pants:'#6a2342',shoes:'#2a1a20'},acc:['necklace','pin'],accC:'#e0b84a',lash:1,fx:E('scintille','#8f2340','#f4e4b8','retino','inchiostro','vetro','BOCCIATO!'),
 sp:[{k:'rush',name:'Nota sul Registro'},{k:'lob',art:'timbro',name:'Lancio del Cancellino'},{k:'dive',name:'Interrogazione a Sorpresa'}],sup:{k:'frenzy',name:'Consiglio di Disciplina'},spd:1.02,pow:1.03,def:1,
 win:['Bocciato. Senza appello.',"Ripeti l'anno. E anche il mento.",'La campanella la suono io.']},
{id:'nina',name:'Nina Turbina',role:'La pilota acrobatica',fem:1,build:'atleta',size:.98,bulk:.96,belly:0,skin:'#e3a983',hair:{s:'braids',c:'#a8481c'},hat:{s:'aviatore',c:'#6b3f22'},nose:.95,jaw:.92,brow:1,lips:'#c2453a',lash:2,style:'velocita',
 out:{t:'jacket',c1:'#8a5630',c2:'#f3e2b8',pants:'#b59a6a',shoes:'#4a2a18',glove:'#5a3520'},acc:['scarf'],accC:'#f7f1e2',fx:E('fumo','#ff7a3a','#ffffff','vento','doppia','nuvola','DECOLLO!',3),
 sp:[{k:'dive',name:'Picchiata'},{k:'spin',name:'Giro della Morte'},{k:'proj',art:'boomerang',name:'Elica Rovente'}],sup:{k:'barrage',art:'boomerang',name:'Squadriglia Acrobatica'},spd:1.14,pow:.96,def:.93,
 win:["Atterraggio perfetto. Il tuo un po' meno.",'Grazie per aver volato con me.','Dal cielo sembravi già steso.']},
{id:'colombella',name:'Gran Colombella',role:"L'illusionista da crociera",build:'mingherlino',size:1.03,bulk:.92,belly:0,skin:'#f0c3a4',hair:{s:'treccia',c:'#231512'},beard:{s:'handlebar',c:'#231512'},hat:{s:'tophat',c:'#2b1230'},glasses:'monocle',nose:1.2,jaw:.98,brow:1.3,style:'magia',
 out:{t:'suit',c1:'#4a2378',c2:'#fff6dc',c3:'#ffd400',pants:'#2b1230',shoes:'#17130f',glove:'#ffffff'},acc:['cape','colomba'],accC:'#c9962a',fx:E('stelle','#b58cff','#ffd400','orbite','stelline','girandola','VOILÀ!',3),
 sp:[{k:'proj',art:'asso',name:'Carta Magica'},{k:'dive',name:'Scomparsa'},{k:'upper',name:'Levitazione'}],sup:{k:'barrage',art:'stella',name:'Gran Finale'},spd:1.02,pow:1,def:.99,
 win:['Ora lo vedi, ora dormi.','Niente trucco, solo lividi.','Il coniglio ringrazia.']})}
Object.assign(STANCE,{otto:[.06,2,16,-6,22,2.6,.06],pino:[-.1,-8,-30,-26,36,3,.08],bacchetta:[-.14,-20,10,-30,46,1.6,.05],nina:[.08,6,-20,-20,20,5,.13],colombella:[-.08,-10,-26,-34,40,2.4,.07]});
Object.assign(NOMI,{vigile:'Da vigile urbano',aviatore:'Da aviatore',colomba:'Colomba sulla spalla',attrezzi:'Cintura degli attrezzi'});
Object.assign(C2,{
 vigile(g,k,w){path(g,[[-w-14,-58],[-w-16,-104,2,-106],[w+18,-104,w+16,-58],[0,-48,-w-14,-58]]);ink(g,k);path(g,[[-w-6,-40],[-w-6,-62],[0,-54,w+6,-62],[w+6,-42],[0,-36,-w-6,-40]]);ink(g,'#22355c');path(g,[[4,-42],[w+20,-46,w+28,-32],[w,-30,4,-36]]);ink(g,'#17171d');ell(g,12,-78,8,10,'#f0b92c',0,3)},
 aviatore(g,k,w){path(g,[[-w-8,14],[-w-14,-98,2,-100],[w+14,-98,w+7,-40],[0,-46,-w+6,-34],[-w+4,14]]);ink(g,k);for(const x of[-14,30])ell(g,x,-62,17,14,'#9fdcf0',0,5)}});
Object.assign(A2,{
 colomba:{f(g,m){g.save();g.translate(-m.S*.8,-m.tl-24+Math.sin(m.time*.12)*2);path(g,[[-6,8],[-26,30],[-8,28],[4,16]]);ink(g,'#f4f4fa',3);ell(g,0,0,16,13,'#ffffff',-.3,3.4);ell(g,10,-14,8.5,8.5,'#ffffff',0,3.4);path(g,[[17,-15],[26,-12],[17,-9]]);ink(g,'#f0a030',2.4);ell(g,12,-16,1.8,1.8,INK);g.restore()}},
 attrezzi:{t(g,m,k){m.line(17,INK,[-m.H-1,-10,m.H+m.be*.7+1,-13]);m.line(11,k,[-m.H-1,-10,m.H+m.be*.7+1,-13]);g.beginPath();g.rect(m.cx+14,-12,16,24);ink(g,shade(k,-.2),3)}}});

// ---------- Cast originale: tipi umani inventati, nessuna persona reale ----------
// Mosse speciali: k = proj | lob | rush | upper | spin | dive
const ROSTER=[
{id:'bruno',name:'Bruno Tritolo',role:"Il divo d'azione",size:1.04,bulk:1.28,belly:0,skin:'#c98a5e',hair:{s:'ponytail',c:'#4a2a18'},beard:{s:'handlebar',c:'#4a2a18'},nose:1.2,jaw:1.25,brow:1.5,
 out:{t:'tank',c1:'#12a5a0',c2:'#f4e9d0',pants:'#6b4a2f',shoes:'#2a211c',glove:'#8f2f1e'},hat:{s:'headband',c:'#e0182d'},
 sp:[{k:'lob',art:'petardo',name:'Effetto Speciale'},{k:'upper',name:'Senza Controfigura'},{k:'rush',name:'Entrata in Scena'}],sup:{k:'frenzy',name:'Montaggio Frenetico'},spd:.95,pow:1.1,def:1.05,
 win:['Buona la prima!','Questa scena la tengo.','Il copione diceva così.']},
{id:'poltroni',name:'On. Poltroni',role:'Il politico di lungo corso',size:.96,bulk:1.2,belly:1,skin:'#e9b896',hair:{s:'comb',c:'#8d8a86'},glasses:'round',nose:1.5,jaw:1.1,brow:.9,
 out:{t:'suit',c1:'#26406e',c2:'#f5f3ee',c3:'#c21f2e',pants:'#22365c',shoes:'#17130f'},acc:['pin'],
 sp:[{k:'proj',art:'carte',name:'Valanga di Scartoffie'},{k:'dive',name:'Salto della Poltrona'},{k:'rush',name:'Voto di Fiducia'}],sup:{k:'barrage',art:'carte',name:'Decreto Omnibus'},spd:.86,pow:1.05,def:1.15,
 win:['Sono stato frainteso dal suo mento.','Ringrazio gli elettori.','Da qui non mi alzo.']},
{id:'fulvia',name:'Fulvia Sipario',role:'La diva del teatro',size:1.06,bulk:.9,belly:0,fem:1,skin:'#f0c3a4',hair:{s:'bun',c:'#6a2b86'},nose:1.1,jaw:.82,brow:1.1,lips:'#c2123f',
 out:{t:'dress',c1:'#a3123f',c2:'#f0b92c',pants:'#a3123f',shoes:'#f0b92c',glove:'#2b1230'},acc:['earring','necklace'],
 sp:[{k:'proj',art:'rosa',name:'Applausi e Spine'},{k:'upper',name:'Acuto Finale'},{k:'spin',name:'Giro di Sipario'}],sup:{k:'barrage',art:'rosa',name:'Standing Ovation'},spd:1.02,pow:1,def:.96,
 win:['Il pubblico è in piedi. Lei no.','Bis? Volentieri.','Chiudete il sipario.']},
{id:'kevin',name:'Kevin Virale',role:"L'influencer",size:.94,bulk:.84,belly:0,skin:'#e3a983',hair:{s:'quiff',c:'#ff5fa2'},nose:.8,jaw:.85,brow:.8,
 out:{t:'hoodie',c1:'#7ad13b',c2:'#17130f',pants:'#2b2b33',shoes:'#f4f4f4'},glasses:'shades',
 sp:[{k:'proj',art:'cuore',name:'Pioggia di Like'},{k:'spin',name:'Balletto Virale'},{k:'dive',name:'Trend in Salita'}],sup:{k:'frenzy',name:'Diretta Senza Filtri'},spd:1.16,pow:.9,def:.9,
 win:['Lasciate un like al KO.','Link in bio, dolore qui.','Contenuto sponsorizzato.']},
{id:'furio',name:'Chef Furio',role:'Lo chef della tv',size:1,bulk:1.32,belly:.8,skin:'#d99a74',hair:{s:'short',c:'#b4451c'},beard:{s:'full',c:'#b4451c'},hat:{s:'toque',c:'#ffffff'},nose:1.35,jaw:1.2,brow:1.6,
 out:{t:'chef',c1:'#fbfbf7',c2:'#e0182d',pants:'#4b5563',shoes:'#17130f'},
 sp:[{k:'lob',art:'padella',name:'Padella Volante'},{k:'upper',name:'Flambé'},{k:'rush',name:'Fuori dalla Cucina'}],sup:{k:'frenzy',name:'Servizio per Cento'},spd:.88,pow:1.16,def:1.08,
 win:['Cotto a puntino.','Manca di sale. E di guardia.','Il prossimo!']},
{id:'nives',name:'Nives Tempesta',role:'La signora del meteo',size:1,bulk:.92,belly:0,fem:1,skin:'#8a5a3c',hair:{s:'curly',c:'#231512'},nose:1,jaw:.86,brow:1,lips:'#e2572b',
 out:{t:'coat',c1:'#ffcf1f',c2:'#1d6fb8',pants:'#1d6fb8',shoes:'#e0182d'},
 sp:[{k:'proj',art:'fulmine',name:'Allerta Arancione'},{k:'upper',name:'Alta Pressione'},{k:'spin',name:"Tromba d'Aria"}],sup:{k:'barrage',art:'fulmine',name:'Temporale in Arrivo'},spd:1.06,pow:.98,def:.95,
 win:['Domani: lividi sparsi.','Vi avevo detto di coprirvi.','Schiarite solo per me.']},
{id:'rombo',name:'MC Rombo',role:'Il re della trap',size:1.02,bulk:1.02,belly:.2,skin:'#6f4630',hair:{s:'braids',c:'#1a1210'},beard:{s:'goatee',c:'#1a1210'},nose:1.15,jaw:1,brow:1.1,
 out:{t:'jacket',c1:'#e0182d',c2:'#ffffff',pants:'#e0182d',shoes:'#ffffff'},hat:{s:'cap',c:'#17130f'},acc:['chain'],
 sp:[{k:'proj',art:'vinile',name:'Disco Rotto'},{k:'upper',name:'Bassi Pesanti'},{k:'spin',name:'Windmill'}],sup:{k:'barrage',art:'vinile',name:'Disco di Piombo'},spd:1.04,pow:1.02,def:1,
 win:["Questo era solo l'intro.",'Rima baciata, faccia pestata.','Alza il volume.']},
{id:'ada',name:'Ministra Decreti',role:'La ministra di ferro',size:.98,bulk:.96,belly:.1,fem:1,skin:'#f3cdb3',hair:{s:'bob',c:'#d8d6d2'},glasses:'square',nose:1.15,jaw:.95,brow:1.3,lips:'#a82b3b',
 out:{t:'tailleur',c1:'#187a5b',c2:'#f5f3ee',pants:'#187a5b',shoes:'#17130f'},acc:['earring','pearls'],
 sp:[{k:'lob',art:'timbro',name:'Respinto!'},{k:'dive',name:'Ordine del Giorno'},{k:'rush',name:'Linea Dura'}],sup:{k:'frenzy',name:'Maggioranza Assoluta'},spd:.98,pow:1.06,def:1.04,
 win:['Seduta tolta.','Emendamento approvato.','Protocollato.']},
{id:'tonino',name:'Tonino Rovesciata',role:'Il campione di calcio',size:1,bulk:1.04,belly:0,skin:'#d99a74',hair:{s:'spiky',c:'#1a1210'},nose:.95,jaw:1.05,brow:1.2,
 out:{t:'tee',c1:'#1d6fb8',c2:'#ffffff',num:10,pants:'#ffffff',shorts:1,shoes:'#ffd400'},
 sp:[{k:'lob',art:'pallone',name:'Tiro a Giro'},{k:'upper',name:'Rovesciata'},{k:'rush',name:'Contropiede'}],sup:{k:'frenzy',name:'Gol al Novantesimo'},spd:1.1,pow:.96,def:.94,
 win:['Era rigore netto.','Dedico la vittoria alla mamma.','Il VAR conferma.']},
{id:'cavillo',name:'Avv. Cavillo',role:"L'avvocato dei vip",size:1,bulk:.95,belly:.3,skin:'#eac0a0',hair:{s:'comb',c:'#2a2622'},glasses:'half',nose:1.3,jaw:1.15,brow:1.2,
 out:{t:'suit',c1:'#5b6270',c2:'#f5f3ee',c3:'#7a3ea1',pants:'#4b5160',shoes:'#17130f'},acc:['pin'],
 sp:[{k:'proj',art:'carte',name:'Ricorso Urgente'},{k:'dive',name:'Cavillo Volante'},{k:'rush',name:'Obiezione!'}],sup:{k:'barrage',art:'carte',name:'Sentenza Definitiva'},spd:.96,pow:1,def:1.08,
 win:['La parcella arriva domani.','Obiezione accolta.','Il mio cliente è innocente. Io no.']},
{id:'lola',name:'Lola Melodia',role:'La popstar',size:.98,bulk:.86,belly:0,fem:1,skin:'#f0c3a4',hair:{s:'long',c:'#f2c94c'},glasses:'star',nose:.85,jaw:.8,brow:.9,lips:'#ff3f7f',
 out:{t:'dress',c1:'#ff5fa2',c2:'#22c1c3',pants:'#ff5fa2',shoes:'#22c1c3',glove:'#ffffff'},acc:['earring'],
 sp:[{k:'proj',art:'nota',name:'Ritornello'},{k:'spin',name:'Coreografia'},{k:'upper',name:'Nota Alta'}],sup:{k:'barrage',art:'nota',name:'Tormentone Estivo'},spd:1.08,pow:.95,def:.94,
 win:['Grazie, siete stati un pubblico meraviglioso!','Questa era la versione acustica.','Lo trovate su tutte le piattaforme.']},
{id:'teresa',name:'Nonna Teresa',role:'La nonna dei quiz',size:.9,bulk:1.05,belly:.5,fem:1,skin:'#efc2a6',hair:{s:'bun',c:'#e9e6e0'},glasses:'round',nose:1.25,jaw:.95,brow:.9,
 out:{t:'sweater',c1:'#8f2f4e',c2:'#f3e2b8',pants:'#5b4a3a',skirt:'#5b4a3a',shoes:'#3a2a1a'},acc:['pearls'],
 sp:[{k:'lob',art:'mestolo',name:'Mestolo Rotante'},{k:'upper',name:'Scappellotto'},{k:'rush',name:'Corsa al Mercato'}],sup:{k:'frenzy',name:'Pranzo della Domenica'},spd:.92,pow:1.05,def:1.08,
 win:['Mangia, che sei sciupato.','Ai miei tempi si picchiava meglio.','Risposta esatta!']},
{id:'ercole',name:'Ercole Panca',role:'Il personal trainer',size:1.04,bulk:1.4,belly:0,skin:'#b97a50',hair:{s:'short',c:'#2b1a12'},hat:{s:'headband',c:'#2f9e44'},nose:1.1,jaw:1.35,brow:1.4,
 out:{t:'tank',c1:'#ff7a1f',c2:'#17130f',pants:'#17130f',shoes:'#ff7a1f',glove:'#17130f'},
 sp:[{k:'lob',art:'manubrio',name:'Lancio del Manubrio'},{k:'upper',name:'Stacco da Terra'},{k:'rush',name:'Ultima Ripetuta'}],sup:{k:'frenzy',name:'Allenamento Brutale'},spd:.9,pow:1.18,def:1.1,
 win:['Ancora dieci!','Niente scuse, solo risultati.','Bevi acqua e stretching.']},
{id:'max',name:'Max Sorriso',role:'Il conduttore del quiz',size:1,bulk:1,belly:.2,skin:'#f0b98e',hair:{s:'quiff',c:'#c9a24a'},nose:1,jaw:1.15,brow:1,
 out:{t:'suit',c1:'#7a3ea1',c2:'#ffffff',c3:'#ffd400',pants:'#5c2e7a',shoes:'#ffffff'},acc:['bowtie'],accC:'#ffd400',
 sp:[{k:'proj',art:'microfono',name:'Domanda da un Milione'},{k:'dive',name:'Pubblicità!'},{k:'spin',name:'Ruota della Fortuna'}],sup:{k:'barrage',art:'stella',name:'Montepremi'},spd:1.02,pow:1,def:1,
 win:['È la sua risposta definitiva?','Ci vediamo dopo la pubblicità!','Applausi!']},
{id:'pixel',name:'Pixel',role:'La streamer',size:.92,bulk:.86,belly:0,fem:1,skin:'#e8b48e',hair:{s:'bob',c:'#22c1c3'},glasses:'visor',nose:.8,jaw:.8,brow:.9,
 out:{t:'hoodie',c1:'#7a3ea1',c2:'#ffd400',pants:'#17130f',shoes:'#ff5fa2'},acc:['headphones'],accC:'#ff5fa2',
 sp:[{k:'proj',art:'telefono',name:'Notifica'},{k:'spin',name:'Combo da Tastiera'},{k:'dive',name:'Salto di Livello'}],sup:{k:'barrage',art:'faccina',name:'Chat Impazzita'},spd:1.15,pow:.9,def:.9,
 win:['GG, niente di personale.','Clip salvata.','Iscrivetevi, ce n\'è per tutti.']},
{id:'bislacco',name:'Mago Bislacco',role:'Il mago della tv',size:1.02,bulk:.96,belly:.2,skin:'#e7b796',hair:{s:'short',c:'#3a2618'},beard:{s:'goatee',c:'#3a2618'},hat:{s:'tophat',c:'#17130f'},nose:1.35,jaw:1.05,brow:1.5,
 out:{t:'suit',c1:'#17130f',c2:'#ffffff',c3:'#e0182d',pants:'#17130f',shoes:'#17130f',glove:'#ffffff'},acc:['cape'],accC:'#a3123f',
 sp:[{k:'proj',art:'asso',name:'Scegli una Carta'},{k:'dive',name:'Sparizione'},{k:'upper',name:'Abracadabra'}],sup:{k:'barrage',art:'asso',name:'Mazzo Truccato'},spd:1,pow:1,def:1,
 win:['Era nella sua tasca, guardi.','Il trucco c\'è e si vede.','E ora, il coniglio.']},
{id:'ringo',name:'Ringo Ruggine',role:'Il rocker di provincia',size:1.02,bulk:.98,belly:.3,skin:'#e0a982',hair:{s:'long',c:'#3a2618'},beard:{s:'moustache',c:'#3a2618'},glasses:'aviator',nose:1.2,jaw:1.1,brow:1.2,
 out:{t:'jacket',c1:'#17130f',c2:'#e0182d',pants:'#2b3a55',shoes:'#6b4a2f'},acc:['chain'],
 sp:[{k:'proj',art:'fiamma',name:'Assolo Infuocato'},{k:'spin',name:'Headbanging'},{k:'rush',name:'Pogo'}],sup:{k:'barrage',art:'fiamma',name:'Bis Infernale'},spd:1,pow:1.06,def:.98,
 win:['Rock is not dead!','Grazie Borgo San Nessuno!','Un altro giro di basso.']},
{id:'galassia',name:'Gianni Galassia',role:"L'astrologo della tv",size:1,bulk:1.02,belly:.6,skin:'#e9b896',hair:{s:'long',c:'#b9b6c9'},beard:{s:'full',c:'#b9b6c9'},nose:1.3,jaw:1,brow:1.2,
 out:{t:'coat',c1:'#2b2266',c2:'#ffd400',pants:'#2b2266',shoes:'#ffd400'},acc:['medal'],
 sp:[{k:'proj',art:'stella',name:'Oroscopo'},{k:'dive',name:'Luna Storta'},{k:'upper',name:'Ascendente'}],sup:{k:'barrage',art:'stella',name:'Allineamento dei Pianeti'},spd:.94,pow:1.04,def:1.02,
 win:['Le stelle me l\'avevano detto.','Mercurio era contro di te.','Settimana difficile per il tuo segno.']},
{id:'gelida',name:'Contessa Gelida',role:"L'ereditiera",size:1.04,bulk:.88,belly:0,fem:1,skin:'#f6d9c6',hair:{s:'bob',c:'#f0eeea'},glasses:'cat',nose:1.05,jaw:.9,brow:1.2,lips:'#5a7fd8',
 out:{t:'dress',c1:'#9fd8f5',c2:'#ffffff',pants:'#9fd8f5',shoes:'#ffffff',glove:'#ffffff'},acc:['pearls','earring'],
 sp:[{k:'proj',art:'ghiaccio',name:'Sguardo Glaciale'},{k:'spin',name:'Valzer di Ghiaccio'},{k:'upper',name:"Naso all'Insù"}],sup:{k:'barrage',art:'ghiaccio',name:'Eredità Gelata'},spd:1.02,pow:.98,def:1,
 win:['Che volgarità.','Lo dirò al maggiordomo.','Il resto mancia.']},
{id:'direttore',name:'Il Direttore',role:'Il padrone delle notizie',boss:1,size:1.12,bulk:1.25,belly:.5,skin:'#d8a88a',hair:{s:'bald',c:'#f0eeea'},beard:{s:'moustache',c:'#f0eeea'},glasses:'monocle',nose:1.4,jaw:1.2,brow:1.7,
 out:{t:'suit',c1:'#2b2622',c2:'#ffd400',c3:'#17130f',pants:'#2b2622',shoes:'#e0182d',glove:'#ffffff'},
 sp:[{k:'proj',art:'giornale',name:'Edizione Straordinaria'},{k:'upper',name:'Titolo a Nove Colonne'},{k:'rush',name:'In Stampa!'}],sup:{k:'barrage',art:'giornale',name:'Fermate le Rotative'},spd:1,pow:1.15,def:1.12,
 win:['Titolo: «Umiliato». Corpo 120.','La notizia la faccio io.','Domani ti hanno già dimenticato.']}
];
const CUSTOM_SP={
 spettacolo:{n:'Spettacolo',sp:[{k:'proj',art:'stella',name:'Cinque Stelle'},{k:'upper',name:'Colpo di Scena'},{k:'spin',name:'Piroetta'}],sup:{k:'barrage',art:'stella',name:'Notte di Gala'},spd:1.05,pow:1,def:.97},
 forza:{n:'Forza bruta',sp:[{k:'lob',art:'petardo',name:'Botto'},{k:'dive',name:'Panzata'},{k:'rush',name:'Carica'}],sup:{k:'frenzy',name:'Furia Cieca'},spd:.9,pow:1.14,def:1.1},
 cuore:{n:'Simpatia',sp:[{k:'proj',art:'cuore',name:'Bacione'},{k:'upper',name:'Salto di Gioia'},{k:'rush',name:'Abbraccio Forte'}],sup:{k:'barrage',art:'cuore',name:'Troppo Amore'},spd:1.02,pow:.98,def:1.04},
 musica:{n:'Musica',sp:[{k:'proj',art:'vinile',name:'Lato B'},{k:'spin',name:'Controtempo'},{k:'dive',name:'Stage Diving'}],sup:{k:'frenzy',name:'Assolo Infinito'},spd:1.08,pow:.97,def:.95},
 ufficio:{n:'Burocrazia',sp:[{k:'proj',art:'carte',name:'Modulo F-24 e Mezzo'},{k:'upper',name:'Promozione'},{k:'rush',name:'Timbro il Cartellino'}],sup:{k:'barrage',art:'carte',name:'Pratica Urgente'},spd:.96,pow:1.04,def:1.06}
,
 cucina:{n:'Ai fornelli',sp:[{k:'lob',art:'mestolo',name:'Mestolata'},{k:'upper',name:'Fiammata'},{k:'rush',name:'Servizio al Tavolo'}],sup:{k:'frenzy',name:'Menù Degustazione'},spd:.95,pow:1.08,def:1.04},
 velocita:{n:'Velocità',sp:[{k:'proj',art:'fulmine',name:'Lampo'},{k:'dive',name:'Picchiata'},{k:'spin',name:'Tornado'}],sup:{k:'frenzy',name:'Mille Colpi'},spd:1.16,pow:.9,def:.9},
 tecnica:{n:'Arti marziali',sp:[{k:'rush',name:'Pugno del Drago Pigro'},{k:'upper',name:'Gru Volante'},{k:'spin',name:'Calcio Rotante'}],sup:{k:'frenzy',name:'Cento Mani'},spd:1.06,pow:1.04,def:.98},
 magia:{n:'Illusionista',sp:[{k:'proj',art:'asso',name:'Carta Magica'},{k:'dive',name:'Scomparsa'},{k:'upper',name:'Levitazione'}],sup:{k:'barrage',art:'asso',name:'Gran Finale'},spd:1,pow:1,def:1},
 sport:{n:'Sportivo',sp:[{k:'lob',art:'pallone',name:'Pallonetto'},{k:'upper',name:'Schiacciata'},{k:'rush',name:'Scatto Finale'}],sup:{k:'frenzy',name:'Tempi Supplementari'},spd:1.08,pow:1,def:.96},
 tecno:{n:'Tecnologia',sp:[{k:'proj',art:'telefono',name:'Notifica Push'},{k:'dive',name:'Aggiornamento'},{k:'upper',name:'Riavvio'}],sup:{k:'barrage',art:'faccina',name:'Gruppo di Famiglia'},spd:1.04,pow:.96,def:.98},
 gelo:{n:'Gelo',sp:[{k:'proj',art:'ghiaccio',name:'Brina'},{k:'spin',name:'Bufera'},{k:'upper',name:'Stalattite'}],sup:{k:'barrage',art:'ghiaccio',name:'Era Glaciale'},spd:1,pow:1,def:1.04},
 rock:{n:'Rock',sp:[{k:'proj',art:'nota',name:'Accordo Potente'},{k:'dive',name:'Stage Diving'},{k:'rush',name:'Pogo'}],sup:{k:'barrage',art:'fiamma',name:'Amplificatore al Massimo'},spd:1.02,pow:1.04,def:.96}
};
// Oggetti delle mosse ed effetti visivi per i personaggi da foto
const ARTS={stella:'Stelle',cuore:'Cuori',pallone:'Palloni',telefono:'Telefoni',faccina:'Faccine',nota:'Note musicali',fiamma:'Palle di fuoco',bolla:'Bolle',ghiaccio:'Cristalli di ghiaccio',asso:'Carte da gioco',cornice:'Cornici',microfono:'Microfoni',mestolo:'Mestoli',manubrio:'Manubri',padella:'Padelle',petardo:'Petardi',fulmine:'Fulmini',vinile:'Dischi',carte:'Scartoffie',rosa:'Rose',timbro:'Timbri',giornale:'Giornali'};
const FX={fiamme:'Fiamme',fulmini:'Fulmini',stelle:'Stelle',coriandoli:'Coriandoli',bolle:'Bolle',cuori:'Cuori',glitch:'Glitch',note:'Note musicali',neve:'Fiocchi di neve',petali:'Petali',fumo:'Fumo',scintille:'Scintille',pixel:'Pixel',banconote:'Banconote',inchiostro:'Gocce di inchiostro',foglie:'Foglie',no:'Nessuna'};
const FXC=['#ff7a1f','#22c1c3','#ffd400','#ff5fa2','#7ad13b','#7a3ea1','#e0182d','#5a7fd8'];
function styleMoves(c){const st=CUSTOM_SP[c.style]||CUSTOM_SP.spettacolo,o=ARTS[c.obj]?c.obj:null,a=s=>o&&s.art?{...s,art:o}:s;return{sp:st.sp.map(a),sup:a(st.sup),spd:st.spd,pow:st.pow,def:st.def}}
const TV={id:'tv',name:'Il Televisore',role:'Bonus',size:1,bulk:1.6,dummy:1,skin:'#888888',hair:{s:'bald',c:'#000000'},out:{t:'tv',c1:'#b5552b',pants:'#333333',shoes:'#333333'},sp:ROSTER[0].sp,sup:ROSTER[0].sup,spd:0,pow:0,def:1,win:['...']};
let customs=store.get('customs',[]);
// I lottatori salvati stanno nel database del browser (spazio ampio); la memoria locale resta come copia
const IDB={open(){return this.p||(this.p=new Promise((ok,no)=>{try{const r=indexedDB.open('bpp'+CANALE,1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}))},
 async get(k){const d=await this.open();return new Promise((ok,no)=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})},
 async set(k,v){const d=await this.open();return new Promise((ok,no)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>ok(true);t.onerror=t.onabort=()=>no(t.error)})}};
// Prima apertura della beta: copia i lottatori della versione normale, che restano dove sono
// Alla prima apertura la HD riprende i lottatori della beta e del gioco normale
async function copiaDa(db){const ls=()=>{try{const v=JSON.parse(localStorage.getItem(db+'_customs'));return Array.isArray(v)?v:[]}catch{return[]}};try{const v=await new Promise((ok,no)=>{const r=indexedDB.open(db,1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,q=d.transaction('kv').objectStore('kv').get('customs');q.onsuccess=()=>{ok(q.result);d.close()};q.onerror=()=>{no(q.error);d.close()}}});return Array.isArray(v)?v:ls()}catch{return ls()}}
async function copiaNormali(){const v=[],id=new Set();for(const db of['bppbeta','bpp'])for(const c of await copiaDa(db))if(c&&!id.has(c.id)){id.add(c.id);v.push(c)}return v}
async function loadCustoms(){try{const v=await Promise.race([IDB.get('customs'),new Promise((_,n)=>setTimeout(()=>n(0),2500))]);if(Array.isArray(v))customs=v;else if(CANALE&&!store.get('importati',0)){customs=await copiaNormali();store.set('importati',1);if(customs.length)await saveCustoms()}}catch{}try{navigator.storage?.persist?.().catch(()=>{})}catch{}}
async function saveCustoms(){let ok=false;try{ok=await IDB.set('customs',JSON.parse(JSON.stringify(customs)))}catch{}const ls=store.set('customs',customs);return ok||ls}
const allChars=()=>[...ROSTER,...customs];
const charById=id=>allChars().find(c=>c.id===id)||ROSTER[0];

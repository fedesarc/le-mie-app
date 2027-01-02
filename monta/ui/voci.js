'use strict';
/* Le voci sonore di Monta: ogni riga unisce quello che l'AI vede (frasi per TinyCLIP), quello che sente (classi YAMNet)
   e come si chiamano i file nelle librerie (italiano, inglese, sigle UCS). tipo: a ambiente, f foley, e effetto, p passi */
(function (r, f) { const m = f(); if (typeof module === 'object' && module.exports) module.exports = m; else r.Voci = m; })(typeof self !== 'undefined' ? self : this, () => {
  const T = `
stanza|Stanza silenziosa|a|^(Inside, small room|Silence)$|room ?tone|ambroom|roomtone|stanza|silenzio|interno casa|a living room;a bedroom;an empty room indoors|stanza
cucina|Cucina|a|^(Dishes, pots, and pans|Microwave oven)$|ambkitchen|kitchen amb|cucina|a kitchen|frigo
ufficio|Ufficio|a|^(Typing|Computer keyboard|Printer)$|ambofc|office|ufficio|an office with desks and computers|stanza
ristorante|Bar o ristorante|a|^(Chatter|Cutlery, silverware)$|ambrest|restaurant|ristorante|cafe|caffe|pub\\b|bar\\b|trattoria|people sitting in a restaurant;a bar counter|folla
citta|Città|a|^(Outside, urban or manmade)$|ambcity|amburb|city|citta|urban|street amb|strada|piazza|a city street with buildings;a town square|traffico
traffico|Traffico|a|^(Traffic noise, roadway noise)$|ambtraf|traffic|traffico|autostrada|highway|a busy road with many cars;a highway|traffico
parco|Parco e uccellini|a|^(Bird vocalization, bird call, bird song|Chirp, tweet)$|ambpark|ambbird|morning birds|dawn chorus|birdsong|park|parco|uccell|birds? amb|a city park with trees;a garden with green grass|uccelli
bosco|Bosco|a|^(Rustling leaves|Outside, rural or natural)$|ambfrst|ambforst|forest|bosco|foresta|woods|a forest;trees in the woods|bosco
campagna|Campagna e cicale|a|^(Cricket|Insect)$|ambrurl|ambsumm|countryside|campagna|cicad|cicale|rural|open countryside fields;a farm field in summer|cicale
notte|Notte e grilli|a|^(Cricket)$|ambnght|night|notte|notturn|cricket|grill[oi]|outdoors at night in the dark;a dark street at night|grilli
mare|Mare|a|^(Ocean|Waves, surf)$|watrwave|ambsea|ocean|sea\\b|waves|mare\\b|spiaggia|beach|onde|surf|the sea with waves;a beach by the ocean|mare
fiume|Fiume o ruscello|a|^(Stream|Gurgling|Waterfall)$|watrflow|river|stream|creek|fiume|ruscello|cascata|a river;a stream flowing in nature|ruscello
pioggia|Pioggia|a|^(Rain|Raindrop|Rain on surface)$|rain|piogg|drizzle|rainfall|heavy rain falling;people with umbrellas in the rain;raindrops on a window|pioggia
temporale|Temporale|a|^(Thunder|Thunderstorm)$|thun|storm|tempor|tuon|a thunderstorm with lightning|temporale
vento|Vento|a|^(Wind|Wind noise \\(microphone\\))$|wind(?!ow)|vento|windy|trees bent by strong wind;a windy landscape|vento
montagna|Montagna e neve|a||ambalpn|mountain|montagna|snow amb|neve|alpine|a snowy mountain;a mountain landscape|vento
stazione|Stazione|a|^(Railroad car, train wagon|Subway, metro, underground)$|ambtran|station|stazione|a train station platform|folla
treno-interno|Dentro un treno|a|^(Train|Rail transport|Clickety-clack)$|train int|interno treno|treninter|inside a train carriage|treno
aeroporto|Aeroporto|a||airport|aeroporto|ambairp|an airport terminal|folla
auto-interno|Dentro un'auto|a|^(Motor vehicle \\(road\\)|Car)$|vehint|car int|interno auto|car interior|abitacolo|inside a car, view of the dashboard;a person driving a car|auto
ospedale|Ospedale|a|^(Beep, bleep)$|ambhosp|hospital|ospedale|a hospital room|stanza
scuola|Scuola o corridoio|a|^(Inside, public space)$|ambschl|school|scuola|corridor|corridoio|hallway|a school classroom;a long corridor|stanza-grande
chiesa|Chiesa|a|^(Inside, large room or hall|Echo|Reverberation)$|ambrlgn|church|chiesa|cathedral|cattedrale|the inside of a church|stanza-grande
palestra|Palestra|a||gym|palestra|ambspor|a gym with exercise equipment|stanza-grande
piscina|Piscina|a|^(Splash, splatter)$|pool|piscina|a swimming pool|stanza-grande
cantiere|Cantiere|a|^(Jackhammer|Power tool|Tools)$|ambcnst|construct|cantiere|a construction site|traffico
fabbrica|Fabbrica o officina|a|^(Mechanisms|Engine|Idling)$|ambind|factory|fabbrica|industr|officina|workshop|garage amb|a factory with machinery;a mechanic workshop|macchina
mercato|Mercato o negozio|a|^(Hubbub, speech noise, speech babble)$|ambmrkt|market|mercato|supermarket|supermercato|shop amb|mall|a street market;a supermarket aisle|folla
folla|Folla|a|^(Crowd|Hubbub, speech noise, speech babble|Chatter)$|crwd|crowd|folla|walla|brusio|people talking|a large crowd of people;a party with many people|folla
stadio|Stadio|a|^(Cheering|Crowd)$|stadium|stadio|crwdsprt|tifosi|a stadium full of fans|folla
discoteca|Discoteca|a|^(Techno|House music|Dance music)$|club|disco|nightclub|people dancing in a nightclub with lights|
scantinato|Cantina o garage|a||basement|cantina|scantinato|parking|parcheggio|underground|a dark basement;an underground parking garage|stanza-grande
porto|Porto|a|^(Ship|Boat, Water vehicle)$|ambport|harbor|harbour|porto\\b|marina|boats in a harbor|mare
camino|Fuoco|a|^(Fire|Crackle)$|fire(?!arm|work)|fuoco|camino|fireplace|crackl|falò|a fireplace with burning fire;a campfire|fuoco
spazio|Atmosfera di tensione|a|^(Scary music)$|dsgndron|drone|tension|ominous|scifi|dark amb||tensione
passi-legno|Passi su legno|p|^(Walk, footsteps)$|(?=.*(foot|feet|step|passi|passo|walk))(?=.*(wood|legno|parquet))|a wooden floor;parquet floor|legno
passi-piastrelle|Passi su pavimento duro|p|^(Walk, footsteps)$|(?=.*(foot|feet|step|passi|passo|walk))(?=.*(tile|marble|marmo|piastrell|ceramic|linoleum|pavimento))|a tiled floor;a marble floor|duro
passi-cemento|Passi su asfalto o cemento|p|^(Walk, footsteps)$|(?=.*(foot|feet|step|passi|passo|walk))(?=.*(concrete|cement|asphalt|asfalto|street|strada|pavement|stone|pietra))|an asphalt road;a concrete sidewalk|cemento
passi-ghiaia|Passi su ghiaia|p|^(Walk, footsteps|Crunch)$|(?=.*(foot|feet|step|passi|passo|walk))(?=.*(gravel|ghiaia|dirt|terra|sentiero|path))|a gravel path;a dirt road|ghiaia
passi-erba|Passi su erba o foglie|p|^(Walk, footsteps|Rustling leaves)$|(?=.*(foot|feet|step|passi|passo|walk))(?=.*(grass|erba|leaves|foglie|prato))|green grass on the ground;fallen leaves on the ground|erba
passi-sabbia|Passi su sabbia|p|^(Walk, footsteps)$|(?=.*(foot|feet|step|passi|passo|walk))(?=.*(sand|sabbia|beach))|sand on the ground|sabbia
passi-neve|Passi su neve|p|^(Walk, footsteps|Crunch)$|(?=.*(foot|feet|step|passi|passo|walk))(?=.*(snow|neve|ice))|snow on the ground|neve
passi-tappeto|Passi su tappeto|p|^(Walk, footsteps)$|(?=.*(foot|feet|step|passi|passo|walk))(?=.*(carpet|tappeto|moquette|rug))|a carpet on the floor|tappeto
passi|Passi|p|^(Walk, footsteps|Run|Shuffle)$|foot|feet(?!dback)|passi\\b|passo\\b|walk||duro
porta|Porta|f|^(Door|Sliding door|Slam|Squeak)$|^door|door|porta\\b|porte\\b|cigol|creak|a person opening a door;a closed door|porta
porta-auto|Portiera|f|^(Vehicle|Door)$|(?=.*(car|auto|veh))(?=.*(door|portier|sportell))|a person opening a car door|porta
chiavi|Chiavi|f|^(Keys jangling)$|keys?\\b|chiav|hands holding keys|metallo
bussare|Bussare|f|^(Knock|Tap)$|knock|buss(are|ata)|a person knocking on a door|legno
campanello|Campanello|f|^(Doorbell|Ding-dong|Buzzer)$|doorbell|campanell|buzzer|citofon||campana
cassetto|Cassetto o armadio|f|^(Drawer open or close|Cupboard open or close)$|drawer|cassett|cabinet|armadio|cupboard|a person opening a drawer|legno
finestra|Finestra|f||window|finestr|a person opening a window|legno
sedia|Sedia|f|^(Scrape)$|chair|sedia|stool|furniture|mobil[ei]\\b|a person sitting down on a chair|legno
bicchiere|Bicchieri|f|^(Glass|Chink, clink)$|glass(?!es)|bicchier|brindis|toast|clink|a person holding a drinking glass;people toasting with glasses|vetro
posate|Piatti e posate|f|^(Dishes, pots, and pans|Cutlery, silverware)$|dish|plate|cutlery|fork|piatt|posate|forchett|a person eating with a fork;dishes on a table|metallo
bottiglia|Bottiglia|f|^(Chink, clink)$|bottle|bottigl|cork|tappo|a person holding a bottle|vetro
versare|Versare da bere|f|^(Pour|Liquid|Fill \\(with liquid\\))$|pour|versa|a person pouring a drink|acqua
rubinetto|Rubinetto|f|^(Water tap, faucet|Sink \\(filling or washing\\))$|faucet|tap water|sink|rubinett|lavandin|a person washing hands in a sink|acqua
doccia|Doccia|f|^(Bathtub \\(filling or washing\\))$|shower|doccia|bathtub|vasca|a person in the shower|pioggia
friggere|Cucinare|f|^(Frying \\(food\\)|Sizzle|Boiling)$|fry|sizzl|cook|cucin(are|a cibo)|pentola|a person cooking food in a pan|fuoco
tagliare|Coltello e tagliere|f|^(Chopping \\(food\\))$|chop|knife|coltell|taglier|a person cutting vegetables with a knife|legno
telefono|Telefono|f|^(Telephone|Telephone bell ringing|Ringtone)$|phone|telefon|ringtone|suoneria|cellular|a person talking on a phone;a hand holding a smartphone|telefono
tastiera|Tastiera|f|^(Typing|Computer keyboard)$|keyboard|typing|tastier|digit(are|azione)|a person typing on a computer keyboard|tasti
carta|Carta e libri|f|^(Crumpling, crinkling|Tearing)$|paper|carta\\b|page|book|libro|pagin|giornale|a person reading a book;hands holding paper documents|carta
scrivere|Scrivere|f|^(Writing)$|writing|pen\\b|pencil|penna|matita|scriver|a person writing with a pen|carta
accendino|Accendino e sigaretta|f||lighter|accendin|cigar|sigarett|match strike|fiammifer|a person smoking a cigarette|fuoco
borsa|Borsa e cerniera|f|^(Zipper \\(clothing\\))$|zip|bag\\b|borsa|zaino|backpack|a person carrying a bag;a person with a backpack|stoffa
vestiti|Fruscio di vestiti|f|^(Rustle|Shuffle)$|cloth|fabric|vestit|stoffa|rustl|fruscio|a person putting on a jacket;people hugging|stoffa
pacca|Pacca e mani|f|^(Hands|Clapping|Finger snapping)$|pat\\b|hand grab|grab|handle|pacca|presa|mano|people shaking hands;a hand touching a shoulder|stoffa
applauso|Applauso|e|^(Applause|Clapping)$|applau|clap|people clapping their hands|folla
pugno|Pugno o schiaffo|f|^(Slap, smack|Whack, thwack|Thump, thud)$|punch|slap|pugno|schiaff|fight|colpo corpo|two people fighting|colpo
caduta|Caduta|f|^(Thump, thud|Crushing)$|fall|drop|caduta|cade|body ?fall|a person falling to the ground|colpo
vetro-rotto|Vetro che si rompe|e|^(Shatter|Breaking)$|glass break|shatter|vetro rott|broken glass|vetro rotto|broken glass|vetro
sparo|Sparo|e|^(Gunshot, gunfire|Machine gun|Cap gun)$|gun|shot\\b|sparo|pistol|rifle|a person pointing a gun|colpo
auto-passa|Auto che passa|e|^(Car passing by|Vehicle)$|car pass|pass ?by|passaggio auto|vehcar|macchina|automobile|a car driving on the road|auto
motore|Motore che parte|e|^(Engine starting|Accelerating, revving, vroom)$|engine|start ?up|motore|accension|a parked car|auto
frenata|Frenata|e|^(Skidding|Tire squeal)$|skid|brake|frenat|tire|gomme||
clacson|Clacson|e|^(Vehicle horn, car horn, honking|Toot)$|horn|clacson|honk||
moto|Moto|e|^(Motorcycle)$|motorcy|motorbik|moto\\b|scooter|vespa|a person riding a motorcycle|auto
bici|Bicicletta|e|^(Bicycle)$|bicyc|bike\\b|bici|a person riding a bicycle|
autobus|Autobus|e|^(Bus|Truck)$|\\bbus\\b|autobus|truck|camion|a bus on the street|auto
treno|Treno|e|^(Train|Train horn|Railroad car, train wagon)$|train|treno|tren|tram|metro|a train passing|treno
aereo|Aereo|e|^(Aircraft|Jet engine|Fixed-wing aircraft, airplane)$|airplane|aircraft|aereo|jet\\b|plane|an airplane in the sky|vento
elicottero|Elicottero|e|^(Helicopter)$|helicop|elicott|a helicopter flying|
barca|Barca|e|^(Boat, Water vehicle|Rowboat, canoe, kayak)$|boat|barca|ship|nave|a boat on the water|mare
sirena|Sirena|e|^(Siren|Police car \\(siren\\)|Ambulance \\(siren\\))$|siren|ambulanz|polizia|police|an ambulance or police car with lights|
cane|Cane|e|^(Dog|Bark|Growling|Bow-wow)$|dog|cane\\b|cani\\b|bark|a dog|cane
gatto|Gatto|e|^(Cat|Meow|Purr)$|\\bcat\\b|gatto|meow|a cat|
cavallo|Cavallo|e|^(Horse|Clip-clop|Neigh, whinny)$|horse|cavall|a horse|
uccello|Uccelli|e|^(Bird|Bird flight, flapping wings|Crow|Pigeon, dove)$|bird|uccel|gabbian|seagull|piccion|corvo|a bird flying|uccelli
animali-fattoria|Animali della fattoria|e|^(Cattle, bovinae|Chicken, rooster|Sheep|Pig|Goat)$|cow|mucca|chicken|gallo|gallin|sheep|pecor|pig\\b|farm animals|
orologio|Orologio|f|^(Clock|Tick-tock|Tick)$|clock|orologi|tick|a wall clock|tasti
campana|Campane|e|^(Bell|Church bell)$|bell|campan|a church bell tower|campana
tv|TV o radio|f|^(Television|Radio)$|\\btv\\b|televis|radio|a television screen turned on|
elettrodomestico|Elettrodomestico|f|^(Vacuum cleaner|Blender|Hair dryer|Mechanical fan|Air conditioning)$|vacuum|aspirapolv|washing|lavatric|fan\\b|ventilat|fridge|frigo|a washing machine;a person using a vacuum cleaner|frigo
attrezzi|Attrezzi|f|^(Hammer|Drill|Sawing|Sanding)$|hammer|martell|saw\\b|sega\\b|drill|trapan|tool|a person using a hammer;a person using a power drill|metallo
metallo|Metallo|f|^(Clang|Coin \\(dropping\\)|Jingle, tinkle)$|metal|ferro|moneta|coin|catena|chain||metallo
legno|Legno|f|^(Wood|Crack|Splinter)$|wood|legno|plank||legno
splash|Tuffo e schizzi|e|^(Splash, splatter|Slosh)$|splash|dive|tuff|schizz|a person swimming in water|acqua
respiro|Respiro|f|^(Breathing|Gasp|Sigh)$|breath|respir|sospir||respiro
risata|Risata|e|^(Laughter|Giggle|Chuckle, chortle)$|laugh|risat|ride\\b||
pianto|Pianto|e|^(Crying, sobbing|Baby cry, infant cry)$|cry|piang|pianto|sob||
bambini|Bambini|e|^(Children playing|Children shouting)$|child|kids|bambin|children playing outdoors|folla
fuochi|Fuochi e esplosioni|e|^(Fireworks|Explosion|Boom|Firecracker)$|explo|esplos|firework|fuochi|blast|fireworks in the sky;an explosion|colpo
whoosh|Passaggio d'aria|e|^(Whoosh, swoosh, swish)$|whoosh|swoosh|swish|transition|whsh||aria
impatto|Impatto cinematografico|e|^(Bang|Boom)$|impact|hit\\b|braam|stinger|trailer|sub ?drop||colpo
interfaccia|Suoni elettronici|e|^(Beep, bleep|Ding|Ping)$|beep|bip|interface|ui\\b|notific|click||tasti`.trim().split('\n');
  const SIN = /^(stanza(-grande)?|frigo|folla|traffico|uccelli|bosco|cicale|grilli|mare|ruscello|pioggia|temporale|vento|treno|auto|macchina|fuoco|tensione|legno|duro|cemento|ghiaia|erba|sabbia|neve|tappeto|porta|metallo|campana|vetro|acqua|telefono|tasti|carta|stoffa|colpo|cane|respiro|aria)$/;
  const V = T.map(r => { // id|nome|tipo|yamnet|parole...|frasi|sintesi  (le parole contengono "|", quindi si leggono dai bordi; anche le classi YAMNet tra ^( e )$)
    const m = /^([^|]+)\|([^|]+)\|([afep])\|(\^\(.*?\)\$)?\|(.*)$/.exec(r); if (!m) throw new Error('voce: ' + r); const resto = m[5].split('|'), sint = resto.pop(); if (sint && !SIN.test(sint)) throw new Error('sintesi: ' + r); let frasi = ''; while (resto.length > 1 && resto[resto.length - 1] === '') resto.pop(); if (/ /.test(resto[resto.length - 1]) && /^(a|an|the|people|trees|raindrops|outdoors|open|inside|heavy|parquet|green|sand|snow|hands|two|children|farm|fallen|boats|broken|fireworks) /.test(resto[resto.length - 1]) || resto[resto.length - 1] === '') frasi = resto.pop();
    return { id: m[1], nome: m[2], tipo: { a: 'ambiente', f: 'foley', e: 'effetto', p: 'passi' }[m[3]], yam: m[4] ? new RegExp(m[4]) : null, parole: resto.join('|') ? new RegExp(resto.join('|'), 'i') : null, frasi: frasi ? frasi.split(';') : [], sintesi: sint || null }; });
  const per = new Map(V.map(v => [v.id, v])), TIPI = { ambiente: 'Ambiente', foley: 'Foley', effetto: 'Effetto', passi: 'Passi', musica: 'Musica', voce: 'Voce' };
  return { V, per, TIPI };
});

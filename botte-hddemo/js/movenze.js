// ---------- Movenze: ogni lottatore ha guardia, passo, salto, parata, mosse ed entrata in scena tutte sue ----------
// Cambia solo il disegno: tempi, danni e aree dei colpi restano in sim.js, quindi l'equilibrio è lo stesso.
// Pose nel formato di art.js: [anca x,y, inclinazione, testa x,y,rot, mano avanti x,y, mano dietro x,y, piede avanti x,y, piede dietro x,y, rotazione]
const spo=(p,x,y)=>{const o=p.slice();for(const i of[0,6,8,10,12])o[i]+=x;for(const i of[1,7,9,11,13])o[i]+=y;return o};
const osc=(b,a,s,c)=>b.map((v,i)=>v+(s[i]||0)*Math.sin(a)+(c?.[i]||0)*Math.cos(a));
// Guardie: [ritmo, posa, ampiezza del seno, ampiezza del coseno, mani]
const GUARDIE={
 pugile:[.17,[-2,-96,.18,6,5,.04,62,-190,44,-178,38,-3,-40,-3,0],[7,4,.03,4,3,.02,7,6,5,-6,0,5,0,-5,0],[0,5]],
 gru:[.05,[-6,-108,-.05,2,-2,0,86,-258,-70,-246,24,-52,-10,0,0],[2,2,.03,2,1,.02,4,8,-4,-8,3,5],[0,0,0,0,0,0,3,-3,3,3],'oo'],
 sumo:[.045,[0,-74,.14,6,4,0,56,-92,-44,-92,66,0,-66,0,0],[6,4,.05,4,2,.03,3,3,3,3],0],
 fianchi:[.06,[0,-105,-.1,-3,0,-.05,44,-118,-42,-118,34,0,-32,0,0],[4,2,.02,3,1,.05,3,2,3,2],0],
 conserte:[.05,[-3,-104,-.1,-2,0,-.05,-4,-150,20,-162,30,0,-34,0,0],[1,2,.01,2,2,.03,1,2,1,2,0,-3],0],
 scherma:[.09,[-10,-90,-.08,6,0,.02,98,-184,-74,-232,60,0,-50,0,0],[6,4,.02,2,1,0,10,5,-2,4],[0,0,0,0,0,0,0,7],'fo'],
 barcolla:[.065,[0,-100,.1,2,2,.06,62,-150,-34,-136,34,0,-30,0,0],[15,3,.16,8,2,.14,16,14,14,-16],[0,4,.04,0,3,0,8,8,-8,8],'oo'],
 ancheggia:[.13,[0,-101,-.02,0,0,0,66,-196,-60,-190,30,0,-32,0,0],[13,4,-.12,-4,2,.1,-8,24,-8,-24,0,-6],[0,3],'oo'],
 zombi:[.05,[0,-101,.16,6,6,.2,102,-190,86,-172,26,0,-34,0,0],[5,2,.06,4,3,.16,5,9,5,-9],[0,2],'oo'],
 robot:[.07,[0,-104,0,0,0,0,62,-150,-46,-150,34,0,-34,0,0],[3,4,.06,0,0,.16,0,26,0,-26],0,'ff',1],
 fluttua:[.055,[0,-124,.05,0,0,0,74,-160,-62,-150,20,-24,-20,-38,0],[4,9,.05,2,1,.05,4,20,-4,4,3,12,3,12],[0,0,.03,0,0,0,9,0,-9,12],'oo'],
 belva:[.1,[-14,-78,.5,20,8,-.24,70,-92,26,-84,48,0,-48,0,0],[5,5,.04,4,3,.05,8,10,6,-8],[0,2],'oo'],
 corsetta:[.2,[0,-108,.1,4,0,.02,52,-178,20,-176,18,-12,-18,-12,0],[3,4,.02,2,1,.02,10,18,-10,-18,0,14,0,-14],[0,4]],
 diva:[.06,[4,-105,-.12,-2,0,-.08,46,-118,-52,-226,40,0,-20,0,0],[7,2,.03,3,1,.07,2,2,3,5],0,'fo'],
 gorilla:[.06,[0,-94,.3,12,6,-.08,78,-108,-44,-98,48,0,-46,0,0],[9,4,.05,5,2,.05,12,9,12,-9],[0,3]],
 cinese:[.05,[-10,-80,-.03,4,1,0,100,-196,34,-128,62,0,-54,0,0],[3,3,.02,2,1,.01,5,12,-5,-10],[0,0,0,0,0,0,8,0,-8],'oo'],
 ginga:[.075,[0,-86,.14,8,3,0,58,-184,-44,-160,40,0,-44,0,0],[20,6,.14,10,2,.06,-26,14,30,14,-22,-5,22,-5],[0,6],'oo'],
 sceriffo:[.055,[-4,-103,-.1,2,1,.04,54,-122,-50,-120,46,0,-42,0,0],[2,2,.02,2,1,.03,6,4,-6,4],[0,0,0,0,0,0,2,3,2,3],'oo'],
 mago:[.07,[0,-105,-.04,1,0,0,86,-206,-62,-212,26,0,-28,0,0],[3,2,.03,3,1,.04,-6,34,6,-34],[0,0,0,0,0,0,16,0,16],'oo'],
 anziana:[.05,[-6,-98,.36,14,8,-.18,62,-138,-50,-126,28,0,-28,0,0],[2,2,.03,3,2,.05,2,4,1,1],0,'of'],
 sciatore:[.12,[-8,-80,.44,14,4,-.22,58,-128,20,-112,24,0,-20,0,0],[11,8,.05,4,1,.03,9,8,9,8],[0,4]],
 dj:[.15,[0,-101,.06,3,1,.04,72,-150,-40,-218,34,0,-32,0,0],[4,5,.05,5,5,.09,16,3,3,5,0,-9],[0,3],'oo'],
 politico:[.08,[-2,-104,-.1,-2,0,-.03,64,-222,4,-152,32,0,-34,0,0],[3,1,.02,2,1,.04,9,4,1,2],0,'oo'],
 cuoco:[.1,[0,-101,.08,4,2,.02,68,-158,-42,-120,38,0,-36,0,0],[3,2,.02,3,1,.03,16,0,2,2],[0,0,0,0,0,0,0,10],'ff'],
 nuoto:[.08,[0,-103,.04,2,0,0,80,-180,-70,-180,32,0,-32,0,0],[5,4,.07,4,2,.08,10,40,10,40],[0,0,0,0,0,0,18,0,-18],'oo'],
 marinaio:[.055,[0,-100,.02,0,0,0,48,-140,-46,-140,50,0,-50,0,0],[12,3,.16,-6,1,-.12,9,10,9,-10],0],
 selfie:[.06,[-2,-105,-.08,0,0,-.06,72,-204,-42,-118,32,0,-26,0,0],[4,2,.02,3,1,.07,6,7,2,2],0,'tf'],
 muscoli:[.08,[0,-103,-.06,0,-1,0,86,-238,-80,-238,42,0,-42,0,0],[3,3,.03,3,1,.04,-5,9,5,9],[0,2]],
 karate:[.055,[-6,-88,.02,4,1,0,74,-172,22,-142,52,0,-48,0,0],[3,3,.01,2,1,0,4,3,2,3],[0,2]],
 timida:[.09,[-6,-98,.2,-4,6,.1,30,-196,18,-188,18,0,-26,0,0],[3,3,.03,2,2,.08,4,5,-4,5],[0,2],'oo'],
 regale:[.045,[0,-106,-.12,-2,-2,-.1,54,-176,-46,-122,22,0,-24,0,0],[1,1,.01,2,1,.05,5,8,1,1],0,'of'],
 spavaldo:[.11,[2,-100,-.16,-2,0,-.05,72,-140,-58,-128,42,0,-40,0,0],[9,5,.07,4,2,.08,12,10,-12,10],[0,3],'of'],
 cavaliere:[.13,[-4,-88,.14,8,2,0,74,-162,-14,-150,48,0,-48,0,0],[3,10,.05,4,3,.02,5,12,5,12],0],
 pendolo:[.06,[0,-102,.06,2,0,0,40,-104,-30,-104,30,0,-30,0,0],[8,2,.12,4,1,.1,34,3,34,-3],[0,2],'oo']
};
// Passi: s ampiezza, l piede alzato, y anca, b sobbalzo, le inclinazione, sw dondolio, a braccia
const PASSI={
 deciso:{s:1,l:30,b:5,le:.13,a:'guardia'},pesante:{s:1.2,l:24,y:6,b:9,le:.2,sw:.06,a:'gorilla'},saltelli:{s:.72,l:20,b:9,le:.12,a:'pugile'},passerella:{s:1.12,l:24,b:4,le:-.14,sw:.1,a:'anca'},
 marcia:{s:1.12,l:58,b:5,le:-.1,a:'marcia'},furtivo:{s:.95,l:40,y:22,b:3,le:.42,a:'zampe'},trascina:{s:.66,l:4,b:3,le:.16,sw:.12,a:'zombi'},robot:{s:.86,l:24,b:1,le:0,a:'robot'},
 corsa:{s:1.42,l:46,y:3,b:9,le:.32,a:'corsa'},danza:{s:.86,l:26,b:7,le:0,sw:.2,a:'onda'},papera:{s:.62,l:18,y:8,b:4,le:-.04,sw:.24,a:'papera'},molleggiato:{s:1.12,l:24,b:11,le:-.14,sw:.1,a:'swag'},
 scivolata:{s:1.06,l:4,b:1,le:-.1,a:'alto'},galoppo:{s:1.3,l:40,b:14,le:.12,a:'redini'},funambolo:{s:.78,l:28,b:3,le:0,sw:.1,a:'funambolo'},affondo:{s:1.3,l:16,y:12,b:4,le:-.02,a:'spada'},
 fluttua:{s:1,l:0,b:0,le:.26,fl:1,a:'nuoto'},anziana:{s:.56,l:10,y:5,b:3,le:.38,a:'schiena'},karate:{s:1.06,l:6,y:18,b:1,le:.02,a:'karate'},quattro:{s:1.3,l:30,y:28,b:9,le:.72,a:'belva'},
 granchio:{s:.8,l:22,y:24,b:5,le:.02,sw:.1,a:'chele'},turista:{s:.92,l:26,b:6,le:-.06,sw:.08,a:'saluta'}
};
const BRACCIA={
 guardia:(s,c)=>[70-s*18,-172,44+s*18,-152],gorilla:(s,c)=>[72-s*34,-112-Math.abs(s)*10,-34+s*34,-106-Math.abs(s)*10],pugile:(s,c)=>[50+c*7,-206+s*6,32-c*7,-196-s*6],anca:(s,c)=>[44,-120,-34+s*30,-128-Math.abs(s)*20],
 marcia:(s,c)=>[24-s*52,-148-Math.max(0,-s)*56,-6+s*52,-148-Math.max(0,s)*56],zampe:(s,c)=>[78-s*18,-150-c*16,48+s*18,-148+c*16],zombi:(s,c)=>[96,-186+s*10,84,-172-s*10],robot:(s,c)=>[60,-150-Math.sign(s)*28,-40,-150+Math.sign(s)*28],
 corsa:(s,c)=>[44-s*44,-170-Math.max(0,-s)*22,8+s*44,-170-Math.max(0,s)*22],onda:(s,c)=>[74,-206+s*44,-66,-206-s*44],papera:(s,c)=>[54,-112+c*8,-54,-112-c*8],swag:(s,c)=>[66-s*30,-132+c*10,-52+s*18,-122],
 alto:(s,c)=>[86,-222+s*8,-74,-214-s*8],redini:(s,c)=>[76,-160+s*14,58,-150+s*14],funambolo:(s,c)=>[92,-186+s*26,-90,-186-s*26],spada:(s,c)=>[88+c*7,-176,-58,-214+s*6],nuoto:(s,c)=>[92,-176+s*26,-52,-140-s*26],
 schiena:(s,c)=>[66-s*8,-134,-46,-124],karate:(s,c)=>[84-s*10,-168,22+s*20,-142],belva:(s,c)=>[86-s*46,-56-Math.max(0,c)*30,48+s*46,-56-Math.max(0,-c)*30],chele:(s,c)=>[80+c*6,-208,-66-c*6,-208],saluta:(s,c)=>[64+s*9,-224,-34+s*24,-124]
};
const passoOf=c=>PASSI[movOf(c).walk]||PASSI.deciso,/* falcata: chi va a passettini li allunga un poco, altrimenti a questa velocità sembra che tremi */strideOf=c=>1.3+(passoOf(c).s-.56)*.5;
const ACCOVACCI={
 base:P.crouch,ginocchio:[-6,-58,.18,8,4,0,60,-128,20,-104,46,0,-46,0,0],belva:[-12,-56,.72,20,12,-.34,74,-18,34,-22,34,0,-50,0,0],palla:[-4,-54,.5,10,10,.1,34,-94,18,-84,26,0,-24,0,0],
 sumo:[0,-54,.1,4,5,0,58,-74,-46,-74,66,0,-66,0,0],ragno:[-10,-50,.02,8,6,0,88,-110,-62,-150,84,0,-32,0,0],inchino:[-10,-64,.5,10,8,.1,60,-150,-52,-124,36,0,-44,0,0],rana:[0,-50,.34,10,6,-.16,20,-12,-6,-12,54,0,-54,0,0]
};
const SALTI={ // salita, culmine, discesa
 raccolto:[[2,-126,.16,4,-4,0,66,-246,-30,-170,24,-18,-30,-6,0],[0,-112,.3,8,2,.06,74,-172,-34,-168,40,-66,-6,-52,0],[0,-120,-.04,2,-2,0,76,-222,-56,-216,30,-22,-18,-10,0]],
 stella:[[0,-126,.02,0,-4,0,40,-276,-30,-276,12,-6,-14,-4,0],[0,-122,0,0,-4,0,92,-236,-90,-236,72,-44,-70,-44,0],[0,-120,0,0,0,0,66,-190,-62,-190,36,-14,-34,-12,0]],
 spaccata:[[4,-124,.1,4,-2,0,80,-200,-60,-220,30,-24,-28,-8,0],[0,-120,-.02,2,-3,0,84,-216,-80,-216,100,-112,-94,-104,0],[0,-120,.04,2,-2,0,76,-206,-66,-200,34,-20,-30,-14,0]],
 volo:[[8,-122,.3,8,-4,-.1,96,-268,-20,-140,16,-10,-34,-2,0],[6,-118,.95,22,-2,-.5,126,-214,-10,-118,-54,-74,-76,-60,0],[0,-118,.3,6,0,-.1,92,-200,-44,-190,20,-20,-34,-22,0]],
 capriola:[[2,-124,.1,4,-2,0,60,-260,-10,-250,24,-20,-26,-8,0],[0,-104,.6,8,10,.3,40,-110,22,-104,34,-66,14,-60,1],[0,-118,.05,2,-2,0,70,-210,-50,-206,30,-20,-20,-12,0]],
 bomba:[[0,-126,.05,2,-3,0,40,-250,30,-244,14,-14,-12,-8,0],[0,-96,.34,8,10,.1,56,-90,40,-86,44,-58,28,-54,0],[0,-104,.1,2,0,0,80,-206,-66,-206,46,-26,-34,-22,0]],
 soldato:[[0,-128,0,0,-4,0,16,-300,-6,-300,8,-4,-10,0,0],[0,-126,-.02,0,-4,0,30,-130,-34,-130,8,-16,-10,-14,0],[0,-122,.02,0,0,0,40,-140,-44,-140,20,-8,-18,-4,0]],
 corsa:[[6,-122,.2,6,-2,0,70,-210,-34,-140,56,-60,-46,-10,0],[4,-122,.16,6,-2,0,-10,-150,60,-206,-44,-46,54,-66,0],[0,-120,.1,4,0,0,74,-196,-40,-160,46,-30,-34,-26,0]],
 gru:[[0,-126,-.04,0,-4,0,84,-272,-74,-272,20,-60,-10,-4,0],[0,-124,-.08,0,-4,0,100,-216,-92,-216,30,-82,-8,-8,0],[0,-120,.02,2,-2,0,80,-256,-70,-256,22,-50,-8,-6,0]],
 spettro:[[0,-126,.1,2,-2,.05,70,-150,-50,-150,-6,-10,-24,-2,0],[0,-122,.22,4,0,.1,104,-206,88,-190,-26,-30,-44,-20,0],[0,-120,.1,2,0,.05,80,-240,-70,-240,-4,-16,-26,-10,0]],
 rana:[[0,-128,.2,4,-4,-.1,50,-280,20,-280,-6,-6,-26,0,0],[0,-100,.4,12,4,-.2,40,-90,10,-86,66,-60,-54,-56,0],[0,-108,.2,6,0,-.1,64,-150,-30,-150,60,-30,-50,-28,0]],
 avvitato:[[0,-126,.04,0,-4,0,20,-212,-10,-206,10,-10,-10,-4,0],[0,-120,0,0,-2,0,14,-168,24,-160,10,-30,-6,-44,0],[0,-120,0,0,0,0,86,-198,-80,-198,26,-16,-24,-10,0]]
};
const PARATE={
 classica:P.block,croce:[-14,-98,-.08,-4,6,0,48,-232,56,-216,32,0,-44,0,0],guantoni:[-10,-92,.24,-2,12,.1,40,-226,30,-218,36,0,-40,0,0],palmo:[-20,-98,-.26,-8,0,-.1,100,-206,-34,-150,40,0,-52,0,0],
 spalla:[-14,-96,.12,-14,8,-.2,-10,-190,34,-178,46,0,-40,0,0],ginocchio:[-18,-104,-.12,-4,2,0,56,-196,34,-180,46,-86,-20,0,0],schiena:[-22,-100,-.5,-14,4,-.3,36,-240,-60,-160,40,0,-36,0,0],testa:[-10,-84,.34,0,14,.2,34,-262,2,-268,38,0,-38,0,0],
 lama:[-14,-96,-.1,-2,2,0,70,-262,64,-158,46,0,-46,0,0],fermo:[-10,-104,-.16,-4,0,-.06,18,-166,38,-158,30,0,-38,0,0]
};
const COLPITI={
 indietro:P.hit,vite:[-14,-100,-.2,-20,2,-.6,-46,-170,-70,-136,26,0,-44,0,0],piegato:[-18,-96,.5,8,12,.4,30,-120,8,-116,40,0,-30,0,0],braccia:[-18,-104,-.56,-14,-4,-.34,60,-262,-40,-272,48,-14,-34,0,0],
 saltello:[-12,-112,-.24,-10,-2,-.24,54,-216,-60,-216,34,-26,-24,-18,0],barcolla:[-22,-96,-.36,-18,4,-.5,24,-104,-60,-110,60,-10,-40,0,0]
};
// Lanci: [carica, lancio, mani]
const LANCI={
 duemani:[P.wCast,P.cast],spinta1:[[-14,-98,-.22,-4,0,-.05,-30,-180,30,-160,38,0,-46,0,0],[14,-96,.24,10,1,0,128,-188,-60,-170,60,0,-50,0,0]],calcio:[[-10,-102,.12,2,0,0,60,-190,-50,-180,-66,-44,-22,0,0],[2,-106,-.4,-8,3,-.08,-40,-186,56,-176,132,-150,-26,0,0]],
 alto:[[-10,-104,-.26,-6,-3,-.12,10,-300,-20,-296,34,0,-40,0,0],[16,-94,.46,14,5,.08,120,-170,96,-158,56,0,-48,0,0]],basso:[[-14,-88,.1,0,4,0,-56,-110,-20,-150,44,0,-46,0,0],[14,-92,.2,10,0,-.08,122,-196,-40,-150,56,0,-50,0,0]],
 bacio:[[-4,-104,-.06,2,0,0,36,-222,-42,-120,28,0,-30,0,0],[6,-104,.14,10,1,.04,124,-214,-42,-120,30,-10,-26,0,0]],piroetta:[[0,-104,0,0,0,0,20,-170,-8,-166,8,0,-10,0,0],[4,-108,-.06,2,-2,0,124,-204,-96,-216,40,-46,-8,0,0]],
 dito:[[-10,-104,-.14,-2,0,-.04,18,-288,-40,-118,32,0,-38,0,0],[8,-103,.12,8,1,.02,130,-192,-40,-118,44,0,-42,0,0],'p'],urlo:[[-14,-98,-.36,-8,-4,-.3,-20,-150,-60,-146,42,0,-46,0,0],[14,-92,.56,24,4,-.1,-24,-190,-74,-196,60,0,-54,0,0]],
 stregone:[[-6,-106,-.1,-2,-2,-.08,70,-280,-66,-280,28,0,-30,0,0],[12,-98,.26,8,3,.04,124,-210,110,-142,52,0,-46,0,0]]
};
const PARABOLE={
 sopra:[P.wLob,P.lob],gancio:[[-14,-98,-.3,-4,0,-.1,-70,-190,40,-180,40,0,-46,0,0],[12,-98,.1,6,2,0,96,-270,-56,-150,46,0,-44,0,0]],sotto:[[-10,-84,.3,8,4,.1,-54,-90,30,-150,48,0,-44,0,0],[14,-100,-.14,2,-3,-.14,110,-246,-40,-150,50,0,-46,0,0]],
 calcio:[[-6,-100,.2,6,2,0,56,-186,-50,-170,-70,-50,-20,0,0],[4,-110,-.5,-10,2,-.16,-30,-190,64,-190,116,-216,-24,0,0]],spalle:[[4,-90,.6,16,8,.2,50,-90,30,-86,42,0,-44,0,0],[-6,-104,-.5,-10,-2,-.36,40,-300,16,-296,46,0,-40,0,0]],vortice:[[-6,-96,.06,0,0,0,-90,-176,-96,-160,44,0,-40,0,0],[10,-98,.16,8,2,0,120,-206,104,-190,56,-10,-46,0,0]]
};
const CARICHE={
 pugno:t=>P.rush,spalla:t=>[26,-88,.5,2,10,.2,30,-130,-20,-120,40+18*Math.sin(t*.9),-10,-50-18*Math.sin(t*.9),-8,0],ariete:t=>[30,-84,1.02,30,10,.1,-20,-110,-60,-130,30+26*Math.sin(t*.8),-12,-46-26*Math.sin(t*.8),-10,0],
 scivolata:t=>[-14,-34,-.72,-6,6,.3,-20,-60,-70,-20,118,-14,40,-24,0],calciovolo:t=>[8,-118,-.62,-10,4,-.05,24,-176,-60,-160,136,-132,16,-86,0],doppio:t=>[22,-90,.62,22,4,-.2,128,-196,120,-168,34,-10,-78,-18,0],
 rotola:t=>[0,-70,.7,12,14,.3,40,-80,20,-76,34,-36,10,-30,(t-8)*.42],corsa:t=>{const s=Math.sin(t*.75);return[20,-96,.4,14,2,-.1,70-s*52,-176,20+s*52,-160,s*70,Math.min(0,-30-s*20),-s*70,Math.min(0,-30+s*20),0]},siluro:t=>[0,-104,.1,0,-8,-.1,30,-330,-6,-326,10,-10,-10,-4,1.32],
 mulinello:t=>{const a=t*.85;return[20,-94,.34,12,3,0,40+Math.cos(a)*86,-196+Math.sin(a)*80,20-Math.cos(a)*70,-196-Math.sin(a)*70,40,-8,-54,-8,0]},stoccata:t=>[34,-78,.3,14,2,-.04,142,-184,-84,-230,86,0,-76,0,0],pattini:t=>[14,-88,.5,14,0,-.2,104,-190,-90,-196,30,0,-94,-52,0],
 zampata:t=>{const s=Math.sin(t*.7);return[20,-84,.66,26,6,-.36,106+s*16,-160-s*60,96-s*16,-160+s*60,44+s*20,-10,-54-s*20,-10,0]}
};
const MONTANTI={
 pugno:t=>[...P.up.slice(0,10),34,-40,-20,-6,0],ginocchio:t=>[10,-122,-.14,-2,-2,-.1,74,-228,-52,-170,60,-132,-14,-8,0],testata:t=>[4,-124,-.02,2,-14,-.3,-34,-140,-50,-136,10,-16,-14,-6,0],calcio:t=>[6,-116,-.9,-8,0,-.2,-30,-170,-80,-150,96,-248,18,-50,0],
 bicicletta:t=>[0,-112,-.2,-2,0,-.2,60,-210,-60,-206,70,-170,-20,-60,TAU-clamp((t-4)/20,0,1)*TAU],vite:t=>[4,-122,0,0,-4,0,16+Math.cos(t*.8)*20,-306,Math.cos(t*.8)*-60,-206,12,-30,-8,-20,0],doppio:t=>[12,-118,-.06,0,2,-.2,64,-314,40,-318,30,-46,-22,-10,0],
 razzo:t=>[2,-126,0,0,-6,0,24,-330,-32,-128,8,-14,-8,-8,.12],cornata:t=>[10,-116,.2,16,-12,-.44,60,-130,-30,-126,20,-30,-26,-24,0]
};
const VORTICI={
 calcio:t=>P.spin,mulino:t=>[0,-108,.02,0,0,0,104,-196,-100,-196,26,0,-26,0,0],verticale:t=>[0,-50,0,0,6,0,64,-222,-58,-222,104,-26+Math.sin(t*.5)*14,-100,-26-Math.sin(t*.5)*14,Math.PI],piroetta:t=>[0,-112,-.03,0,-3,0,22,-296,-16,-296,64,-104,-4,0,0],
 basso:t=>[-6,-54,-.2,-4,4,0,30,-70,-60,-30,126,-20,-24,0,0],ruota:t=>[0,-88,0,0,4,0,60,-226,-56,-226,60,-6,-58,-6,(t-6)/32*TAU],artigli:t=>[4,-88,.3,12,4,-.1,108,-160,-94,-176,50,0,-46,-20,0],trottola:t=>[0,-100,.04,0,2,0,24,-176,10,-172,12,0,-10,0,0],
 gonna:t=>[0,-104,-.12,0,-2,-.1,96,-228,-84,-150,72,-52,-14,0,0]
};
const PICCHIATE={
 capriola:(t,u)=>{const p=P.dive.slice();p[14]=(t-6)*.19;return p},panzata:(t,u)=>[0,-104,.1,2,-4,-.2,92,-224,-86,-224,34,-10,-32,-10,1.2],calcio:(t,u)=>[-6,-122,-.34,-6,2,-.06,20,-206,-66,-196,82,-24,-2,-84,0],gomito:(t,u)=>[6,-112,.62,10,8,.1,52,-128,-50,-220,-10,-40,-50,-60,0],
 sedere:(t,u)=>[0,-84,-.34,-2,4,-.1,40,-236,-50,-236,86,-78,78,-64,0],testa:(t,u)=>[0,-108,.04,0,-6,0,20,-316,-8,-316,8,-8,-8,-4,2.1],forbice:(t,u)=>{const s=Math.sin(t*.7);return[0,-122,-.2,-2,0,0,70,-206,-70,-206,76*Math.max(.3,s),-60-s*30,-60*Math.max(.3,s),-60+s*30,0]},
 trapano:(t,u)=>[0,-122,0,0,0,0,14+Math.cos(t*.9)*40,-196,-6-Math.cos(t*.9)*40,-190,6,0,-4,-26,0],falco:(t,u)=>[0,-112,.8,18,2,-.3,40,-280,-100,-250,64,-40,34,-26,0]
};
// Colpi bassi e in aria: quattro famiglie. slp e gli altri in piedi stanno in HITS
const BASSI=[
 {clp:'cjab',chp:'up',clk:'clk',chk:'swp'},
 {clp:[0,-56,.5,14,6,0,118,-104,40,-90,50,0,-42,0,0],chp:[14,-118,-.06,-2,2,-.16,58,-312,40,-316,36,0,-36,0,0],clk:[-16,-46,-.5,-8,6,0,-30,-20,-62,-20,126,-22,20,0,0],chk:[-20,-40,-.7,-10,6,.1,-46,-12,-76,-10,146,-26,36,-10,0]},
 {clp:[4,-60,.6,18,6,-.1,122,-126,96,-100,46,0,-46,0,0],chp:[8,-118,-.5,-10,2,-.24,-20,-190,-66,-176,92,-260,-20,0,0],clk:[-4,-56,.24,6,4,0,50,-140,-30,-130,122,-8,-46,0,0],chk:[0,-52,.6,16,6,0,70,-16,34,-14,-20,0,140,-12,0]},
 {clp:[2,-62,.2,8,3,0,124,-140,-60,-150,58,0,-44,0,0],chp:[12,-120,.04,8,-12,-.44,54,-150,-46,-150,42,0,-40,0,0],clk:[-8,-60,.1,4,4,0,60,-150,-50,-150,120,-34,-36,0,0],chk:[-10,-50,.02,-2,4,0,92,-120,-86,-120,144,-10,-54,0,0]}
];
const AEREI=[
 {jlp:'jp',jhp:'jhp',jlk:'jlk',jhk:'jhk'},
 {jlp:[4,-118,.3,12,2,0,102,-158,-60,-206,24,-54,-24,-40,0],jhp:[10,-116,.9,20,8,.2,112,-116,100,-96,-10,-60,-50,-64,0],jlk:[0,-116,-.14,0,0,0,60,-196,-50,-190,66,-24,48,-20,0],jhk:[-4,-118,-.7,-12,2,0,10,-180,-70,-160,118,-104,100,-86,0]},
 {jlp:[6,-116,.7,16,4,0,60,-116,-46,-230,10,-60,-30,-56,0],jhp:[4,-122,.4,10,4,.1,118,-150,-96,-196,40,-60,-40,-50,0],jlk:[0,-122,-.02,2,-2,0,70,-216,-66,-216,84,-88,-76,-86,0],jhk:[4,-120,.3,10,2,0,60,-206,-60,-206,-40,-74,112,-64,0]},
 {jlp:[4,-122,.16,6,0,0,98,-196,84,-140,30,-46,-20,-40,0],jhp:[6,-112,.62,8,14,.3,-30,-150,-60,-160,30,-64,-14,-60,0],jlk:[0,-120,.12,4,0,0,40,-206,-30,-190,72,-40,-20,-80,0],jhk:[2,-116,-.36,-4,2,0,40,-250,-40,-250,110,-46,-30,-36,0]}
];
const SCATTI={
 slancio:f=>mix(idlePose(f,0),P.rush,.6),corsa:f=>CARICHE.corsa(f.t+6),rotola:f=>[0,-66,.7,12,14,.3,40,-80,20,-76,34,-34,10,-28,clamp(f.t/14,0,1)*TAU],scia:f=>[18,-70,.62,20,4,-.3,-40,-150,-70,-130,50,0,-70,-6,0],pattino:f=>CARICHE.pattini(f.t),balzo:f=>[8,-110,.3,10,0,-.1,80,-190,-60,-180,60,-34,-50,-26,0],quattro:f=>[10,-76,.86,26,8,-.5,84+Math.sin(f.t*.6)*20,-40,50,-40,20,-14,-60,-20,0],fluttuo:f=>[14,-124,.6,16,0,-.3,-30,-170,-60,-150,-40,-60,-60,-50,0]
};
const RITIRATE={
 salto:k=>[-22,-100-k*10,-.32,-12,0,-.1,34,-206,-38,-184,22,-8-k*22,-50,-4-k*20,0],flic:k=>[-10,-100-k*24,-.3,-6,0,-.2,20,-290,-20,-290,30,-20*k,-20,-20*k,k<.02?0:TAU*(1-k)],scivolo:k=>[-24,-88,-.2,-8,2,-.05,70,-190,-20,-180,60,0,-40,0,0],inchino:k=>[-18,-98,.4*k,4,6*k,.1,40,-140,-60,-200,34,0,-46,-10*k,0],spavento:k=>[-20,-108-k*14,-.4,-14,-2,-.1,50,-266,-40,-266,40,-30*k,-30,-20*k,0]
};
const RIALZI={
 calmo:[-10,-40,.9,10,10,.2,40,-14,-30,-10,30,0,-46,0,0],reni:[0,-70,-.4,-6,0,-.2,20,-240,-40,-236,60,-20,30,-10,-.5],ginocchio:[-6,-50,.4,8,6,.1,44,-90,-10,-60,44,0,-40,0,0],molla:[0,-108,-.1,0,-2,0,66,-250,-60,-250,30,-34,-26,-30,0],belva:[-14,-44,.9,22,10,-.4,66,-10,30,-10,30,0,-54,0,0]
};
const SCONFITTE={
 mogio:P.lose,ginocchia:[0,-52,.4,12,12,.4,30,-20,-10,-18,34,0,-40,0,0],disperato:[-4,-92,-.2,-4,2,-.2,34,-270,-6,-274,30,0,-32,0,0],seduto:[-20,-22,-.1,2,10,.4,34,-30,-50,-6,70,0,56,-4,0],offeso:[-10,-104,-.24,-20,-4,-.4,16,-160,38,-152,28,0,-34,0,0],affanno:[-6,-82,.8,16,14,.1,34,-76,14,-74,34,0,-34,0,0]
};
// Entrate in scena, prima del via. t va da 0 a circa 95
const ENTRATE={
 nessuna:(t,q)=>q,
 caduta:(t,q)=>t<16?spo([0,-112,.1,2,0,0,80,-250,-70,-250,30,-20,-26,-10,0],0,-Math.max(0,520-t*36)):t<34?[-4,-56,.4,10,8,.1,60,-10,-40,-130,50,0,-44,0,0]:q,
 capriola:(t,q)=>t<36?spo([0,-70,.7,12,14,.3,40,-80,20,-76,34,-36,10,-30,t/36*TAU*2%TAU],-220+t*6.1,0):q,
 ruota:(t,q)=>t<34?spo([0,-88,0,0,4,0,60,-226,-56,-226,60,-6,-58,-6,t/34*TAU],-200+t*5.9,0):t<56?P.win:q,
 inchino:(t,q)=>t<78?mix(q,[-6,-98,.84,14,12,.3,4,-116,-76,-190,34,0,-34,0,0],Math.sin(clamp((t-10)/66,0,1)*Math.PI)):q,
 stiracchio:(t,q)=>{const s=Math.sin(t*.14);return t<84?[s*8,-106,s*.24,s*6,-2,s*.2,30+s*20,-306,-20+s*20,-304,34,0,-34,0,0]:q},
 saltelli:(t,q)=>{const s=Math.abs(Math.sin(t*.16));return t<84?[0,-106-s*18,0,0,-2,0,30+(1-s)*50,-150-s*140,-26-(1-s)*46,-150-s*140,16+s*34,-s*16,-16-s*34,-s*16,0]:q},
 ombra:(t,q)=>t<84?HITS[t%24<12?'jab':'cross'][t%12>5?1:0]:q,
 sfida:(t,q)=>{const s=Math.sin(t*.32);return t<84?[4,-103,-.08,2,0,-.04,112,-200-s*16,-42,-118,40,0,-36,0,0]:q},
 applauso:(t,q)=>{const s=Math.abs(Math.sin(t*.3));return t<84?[0,-104,.04,2,0,.04,56+s*18,-192,52-s*26,-184,30,0,-32,0,0]:q},
 urlo:(t,q)=>t<20?[-6,-78,.5,12,10,.3,30,-96,6,-90,46,0,-46,0,0]:t<80?[Math.sin(t*1.4)*2,-98,-.24,-4,-3,-.34,92,-226,-86,-226,54,0,-54,0,0]:q,
 passeggio:(t,q)=>{const a=t*.2,s=Math.sin(a);return t<62?spo([0,-103+Math.abs(s)*4,.04,2,0,.03,40-s*26,-130,-26+s*26,-130,s*40,-Math.max(0,Math.cos(a))*24,-s*40,-Math.max(0,-Math.cos(a))*24,0],-190+t*3.05,0):q},
 discesa:(t,q)=>spo(q,0,-Math.max(0,280-t*4.4)),
 meditazione:(t,q)=>t<70?spo([0,-34,0,0,2,.06,56,-74,-52,-74,34,-6,-30,-6,0],0,-14-Math.sin(t*.1)*10):q,
 spolvero:(t,q)=>{const s=Math.sin(t*.4);return t<76?[-2,-104,-.1,0,2,.12,-24+s*14,-196,-36,-120,30,0,-32,0,0]:q},
 finta:(t,q)=>t<40?[-22,-90,-.2,-16,6,-.4,40,-230,10,-226,20,0,-50,0,0]:t<70?P.rush:q,
 vittoria:(t,q)=>t<80?P.win:q,
 piroetta:(t,q)=>t<72?[0,-110,0,0,-3,0,Math.cos(t*.26)*80,-220,-Math.cos(t*.26)*80,-220,30,-60,-6,0,0]:q
};
Object.assign(HITS,{
 schiaffi:[[-6,-102,-.1,0,0,0,30,-240,-50,-200,36,0,-38,0,0],[10,-100,.24,10,2,.05,118,-214,96,-176,46,0,-42,0,0],'o','o'],
 frusta:[[-14,-98,-.34,-8,0,-.1,-80,-230,30,-150,40,0,-46,0,0],[16,-98,.34,12,2,.02,132,-180,-60,-130,56,0,-46,0,0],'o','f'],
 pancia:[[-18,-96,-.1,-6,0,0,40,-160,-40,-160,40,0,-50,0,0],[34,-100,-.42,-14,4,-.1,86,-206,-40,-216,70,0,-44,0,0],'o','o'],
 anca:[[-18,-98,.1,2,0,0,40,-190,-40,-190,34,0,-46,0,0],[40,-96,-.3,-16,2,-.2,64,-240,-30,-236,70,0,-34,0,0],'o','o'],
 pinza:[[-8,-98,.04,0,0,0,56,-250,-70,-240,40,0,-42,0,0],[16,-96,.34,12,3,.04,124,-216,122,-150,56,0,-48,0,0],'o','o'],
 gancioalto:[[-10,-96,.2,4,4,0,-40,-130,34,-170,42,0,-44,0,0],[14,-104,-.02,4,0,-.06,118,-236,20,-150,50,0,-44,0,0]],
 saltato:[[-6,-86,.24,6,4,0,40,-140,-30,-140,20,-10,-36,0,0],[8,-124,.02,4,0,0,60,-220,-60,-220,128,-112,-40,-60,0]],
 tacco:[[-4,-102,.1,2,0,0,40,-186,-30,-170,-30,-70,-20,0,0],[6,-104,.2,10,0,.05,70,-196,-60,-200,124,-88,-24,0,0],'o','o'],
 doppiapedata:[[-10,-84,.3,6,6,0,40,-120,-30,-120,30,0,-30,0,0],[-6,-112,-.9,-16,8,-.05,-30,-130,-84,-110,132,-132,118,-104,0]],
 girato:[[0,-102,-.06,-4,0,-.1,-30,-180,30,-190,14,0,-26,0,0],[4,-110,-.52,-12,6,-.2,50,-150,-86,-190,136,-178,-16,0,0],'o','o']
});
// Ogni riga: guardia passo accovacciato salto parata colpito lancio parabola carica montante vortice picchiata bassi aerei scatto ritirata rialzo sconfitta entrata | pugno pugno+ calcio calcio+ vittoria
const VOCI=['idle','walk','crouch','jump','block','hit','cast','lob','rush','upper','spin','dive','low','air','dash','back','rise','lose','intro'];
const TAB={idle:GUARDIE,walk:PASSI,crouch:ACCOVACCI,jump:SALTI,block:PARATE,hit:COLPITI,cast:LANCI,lob:PARABOLE,rush:CARICHE,upper:MONTANTI,spin:VORTICI,dive:PICCHIATE,low:BASSI,air:AEREI,dash:SCATTI,back:RITIRATE,rise:RIALZI,lose:SCONFITTE,intro:ENTRATE};
const riga=s=>{const[a,b]=s.split('|'),r={};a.trim().split(/\s+/).forEach((v,i)=>r[VOCI[i]]=v);if(b){const q=b.trim().split(/\s+/);r.h={slp:q[0],shp:q[1],slk:q[2],shk:q[3]};r.win=q[4]}return r};
// Personaggi creati: ogni stile ha più scelte, il lottatore ne prende una combinazione fissa ricavata da nome e identità
const MOV_STILE={
 spettacolo:'diva/ancheggia/politico passerella/danza inchino/base stella/spaccata/avvitato fermo/lama braccia/vite bacio/piroetta gancio/sopra mulinello/pattini vite/calcio gonna/piroetta capriola/falco 2 2 balzo/pattino inchino/flic molla disperato/seduto inchino/piroetta/vittoria',
 forza:'gorilla/muscoli/sumo pesante/deciso sumo/base bomba/soldato testa/croce indietro/barcolla alto/spinta1 sopra/spalle spalla/ariete doppio/testata mulino/trottola panzata/sedere 0/3 3 scia/slancio scivolo calmo/ginocchio ginocchia/affanno urlo/caduta',
 cuore:'timida/ancheggia/muscoli turista/saltelli inchino/palla stella/bomba palmo/testa saltello/piegato bacio/duemani sotto/vortice corsa/doppio vite/pugno piroetta/trottola panzata/sedere 3/0 0/2 balzo/corsa spavento molla disperato/seduto applauso/saltelli',
 musica:'dj/ancheggia/spavaldo molleggiato/danza ginocchio/ragno avvitato/spaccata spalla/schiena vite/saltello piroetta/stregone gancio/vortice pattini/mulinello bicicletta/vite verticale/basso trapano/forbice 1/2 2/1 pattino flic/scivolo reni/molla seduto/offeso piroetta/stiracchio',
 ufficio:'conserte/politico/fianchi deciso/marcia ginocchio/base soldato/corsa fermo/classica indietro/piegato dito/basso sopra stoccata/spalla doppio/pugno mulino/trottola gomito/sedere 0/3 0/3 slancio scivolo/inchino calmo offeso/affanno spolvero/passeggio',
 cucina:'cuoco/fianchi/gorilla papera/pesante sumo/base bomba/raccolto croce/palmo piegato/barcolla basso/duemani sotto/sopra corsa/spalla ginocchio/pugno mulino/gonna sedere/gomito 3/0 1/3 corsa scivolo ginocchio affanno/disperato spolvero/sfida',
 velocita:'corsetta/pugile/sciatore corsa/saltelli palla/ragno corsa/capriola/volo guantoni/schiena saltello/vite spinta1/calcio calcio/gancio calciovolo/rotola/corsa vite/bicicletta calcio/ruota trapano/calcio 1/2 2/1 rotola/corsa flic reni/molla seduto/affanno capriola/saltelli',
 tecnica:'karate/cinese/gru karate/furtivo ragno/ginocchio gru/spaccata lama/ginocchio indietro/vite duemani/spinta1 calcio/vortice calciovolo/stoccata ginocchio/calcio calcio/basso calcio/capriola 2/1 1/2 balzo/scia salto/flic reni/molla ginocchia/affanno inchino/meditazione',
 magia:'mago/regale/fluttua scivolata/fluttua inchino/ginocchio spettro/gru palmo/fermo vite/braccia stregone/alto vortice/gancio siluro/mulinello razzo/vite trottola/gonna falco/trapano 3/1 3 fluttuo/pattino inchino/scivolo molla disperato/offeso discesa/meditazione',
 sport:'corsetta/muscoli/sciatore corsa/saltelli base/palla corsa/stella ginocchio/spalla saltello/barcolla calcio/spinta1 calcio/sotto scivolata/corsa calcio/bicicletta calcio/ruota forbice/calcio 1/2 0/2 corsa/rotola salto/flic molla/reni ginocchia/disperato saltelli/stiracchio',
 tecno:'selfie/robot/timida robot/turista palla/ginocchio soldato/avvitato schiena/croce vite/saltello dito/duemani sopra/sotto siluro/rotola razzo/doppio trottola/mulino trapano/testa 3/0 3/1 scia/rotola spavento/scivolo molla/calmo seduto/offeso discesa/sfida',
 gelo:'regale/sciatore/conserte scivolata/passerella inchino/ragno avvitato/gru lama/fermo braccia/indietro stregone/spinta1 vortice/gancio pattini/scivolata vite/calcio piroetta/basso forbice/falco 2/3 2/3 pattino scivolo/inchino molla/calmo offeso discesa/piroetta',
 rock:'spavaldo/dj/barcolla molleggiato/trascina ginocchio/belva spaccata/stella spalla/schiena barcolla/braccia urlo/calcio gancio/spalle ariete/mulinello cornata/calcio artigli/mulino panzata/forbice 0/2 3/2 slancio/scia salto reni disperato/ginocchia urlo/stiracchio',
 lotta:'gorilla/muscoli/sumo pesante/galoppo sumo/belva bomba/stella testa/spalla barcolla/braccia alto/urlo spalle/gancio spalla/doppio/ariete testata/doppio mulino/trottola gomito/panzata/sedere 0/3 1/3 slancio/corsa spavento/salto reni/ginocchio disperato/ginocchia vittoria/urlo',
 ninja:'cinese/karate/belva furtivo/karate ragno/belva capriola/volo lama/schiena vite/piegato spinta1/basso gancio/vortice rotola/calciovolo bicicletta/vite calcio/basso trapano/falco 2/1 1/2 rotola/scia flic reni/belva ginocchia/affanno capriola/caduta',
 scherma:'scherma/regale affondo/passerella ginocchio/inchino spaccata/raccolto lama/palmo indietro/saltello dito/spinta1 gancio/vortice stoccata pugno/vite piroetta/mulino calcio/gomito 3/0 0/3 slancio/balzo scivolo/inchino calmo/molla offeso/ginocchia inchino/sfida',
 danza:'ginga/ancheggia danza/molleggiato ragno/rana spaccata/capriola schiena/ginocchio vite/saltello piroetta/calcio vortice/calcio calciovolo/pattini calcio/bicicletta verticale/ruota/basso forbice/capriola 1/2 2 balzo/pattino flic molla/reni seduto/disperato ruota/piroetta',
 strada:'spavaldo/pugile molleggiato/deciso belva/base raccolto/corsa guantoni/spalla barcolla/indietro calcio/urlo sotto/sopra spalla/ariete/corsa ginocchio/cornata artigli/mulino calcio/gomito 0/2 0/1 slancio/corsa salto/spavento ginocchio/reni affanno/offeso sfida/ombra',
 circo:'barcolla/mago/marinaio funambolo/papera rana/palla capriola/stella/bomba testa/schiena saltello/braccia piroetta/bacio vortice/spalle rotola/siluro razzo/bicicletta ruota/verticale sedere/capriola 1/3 1/2 rotola/balzo spavento/flic molla seduto/disperato ruota/applauso/capriola',
 pirata:'marinaio/scherma/barcolla funambolo/molleggiato ginocchio/belva raccolto/volo lama/spalla barcolla/indietro urlo/basso spalle/gancio stoccata/spalla cornata/pugno mulino/artigli falco/calcio 0/3 3/0 slancio/balzo salto/scivolo ginocchio/calmo affanno/offeso caduta/sfida',
 selvaggio:'belva/gorilla quattro/furtivo belva/rana rana/volo schiena/testa barcolla/piegato urlo/alto spalle/sotto zampata/ariete cornata/ginocchio artigli/basso falco/panzata 2/1 1/2 quattro salto/spavento belva ginocchia/affanno urlo/caduta',
 spazio:'fluttua/nuoto/robot fluttua/scivolata palla/ragno spettro/avvitato palmo/fermo braccia/saltello dito/duemani vortice/sopra siluro/mulinello razzo/doppio trottola/ruota testa/trapano 3/1 3/2 fluttuo scivolo/spavento molla seduto/offeso discesa',
 horror:'zombi/pendolo/barcolla trascina/furtivo belva/ragno spettro/bomba testa/schiena piegato/barcolla alto/stregone spalle/sopra zampata/siluro doppio/cornata artigli/trottola falco/testa 2/0 1/3 scia/fluttuo spavento/scivolo belva/ginocchio ginocchia/seduto stiracchio/finta',
 natura:'nuoto/cinese/cavaliere granchio/karate rana/sumo gru/rana ginocchio/palmo indietro/piegato basso/stregone sotto/vortice corsa/zampata ginocchio/doppio gonna/ruota panzata/capriola 2/3 2/3 balzo salto calmo/molla affanno/seduto meditazione/stiracchio'
};
const MOV_CASA={
 bruno:'muscoli deciso ginocchio volo croce barcolla spinta1 sopra spalla pugno artigli calcio 0 3 slancio salto reni ginocchia caduta | cross martello pestone balzo muscoli',
 poltroni:'politico papera base soldato fermo piegato basso sotto stoccata doppio trottola sedere 3 0 corsa spavento calmo affanno applauso | dito pancia stinco spintone braccia',
 fulvia:'diva passerella inchino spaccata lama braccia bacio gancio pattini vite gonna falco 2 2 pattino inchino molla disperato inchino | sberla ventaglio dritto cancan inchino',
 kevin:'selfie molleggiato palla avvitato schiena saltello dito sotto rotola bicicletta verticale trapano 1 1 rotola flic molla seduto piroetta | schiaffi doppio falce rovescio selfie',
 furio:'cuoco pesante sumo bomba croce barcolla alto gancio ariete cornata mulino panzata 0 3 slancio scivolo ginocchio affanno urlo | taglio martello pestone tiro assaggio',
 nives:'nuoto danza ragno stella palmo vite stregone vortice mulinello razzo gonna forbice 3 2 balzo salto molla offeso discesa | palmo frusta falce ascia magia',
 rombo:'dj molleggiato ginocchio corsa spalla indietro piroetta sotto corsa doppio verticale gomito 1 0 scia scivolo reni seduto sfida | manrov sventola laterale girato ballo',
 ada:'conserte marcia base soldato fermo indietro dito sopra stoccata pugno mulino gomito 3 3 slancio inchino calmo offeso spolvero | stocco timbro stinco spintone braccia',
 tonino:'corsetta corsa palla corsa ginocchio saltello calcio calcio scivolata bicicletta calcio calcio 1 2 corsa salto molla ginocchia saltelli | gomito gancioalto ginocchio tiro esulta',
 cavillo:'fianchi affondo inchino raccolto lama piegato spinta1 vortice stoccata vite trottola sedere 3 1 scia inchino calmo disperato passeggio | dito pinza laterale tacco cintura',
 lola:'ancheggia danza inchino avvitato palmo braccia bacio gancio pattini doppio piroetta forbice 2 2 pattino flic molla disperato vittoria | colpetto anca falce cancan baci',
 teresa:'anziana anziana ginocchio bomba testa saltello basso sopra corsa ginocchio trottola sedere 0 0 corsa spavento calmo affanno spolvero | sberla timbro stinco tacco assaggio',
 ercole:'sumo pesante sumo bomba guantoni indietro alto spalle doppio testata mulino panzata 0 3 slancio scivolo ginocchio ginocchia urlo | cross doppio ginocchio spintone muscoli',
 max:'spavaldo turista inchino stella schiena braccia piroetta vortice siluro razzo ruota capriola 1 1 balzo inchino molla seduto applauso | colpetto sventola dritto saltato giocoliere',
 pixel:'timida saltelli palla raccolto croce vite duemani sotto rotola bicicletta basso testa 2 1 rotola flic reni seduto capriola | jab pinza stinco rovescio corsa',
 bislacco:'mago scivolata inchino spettro palmo braccia stregone vortice siluro vite trottola trapano 3 3 fluttuo inchino molla offeso piroetta | palmo ventaglio dritto ascia magia',
 ringo:'barcolla trascina belva spaccata spalla barcolla urlo gancio mulinello calcio artigli panzata 2 2 scia salto reni disperato stiracchio | rovesciop chitarra ginocchio mulo assolo',
 galassia:'fluttua fluttua ginocchio gru fermo vite alto vortice siluro razzo gonna falco 3 3 fluttuo scivolo molla mogio meditazione | palmo spinta falce ascia fluttua',
 gelida:'regale passerella inchino avvitato lama indietro spinta1 gancio pattini calcio piroetta forbice 2 2 pattino scivolo calmo offeso passeggio | sberla stocco laterale alto capelli',
 direttore:'conserte deciso ginocchio volo fermo indietro dito sopra spalla cornata mulino falco 3 0 slancio scivolo ginocchio offeso applauso | timbro martello laterale spintone braccia',
 gino:'pugile saltelli base raccolto guantoni barcolla spinta1 gancio corsa pugno mulino gomito 0 0 slancio salto ginocchio affanno ombra | jab hook stinco ginocchio muscoli',
 mattonella:'gru karate ragno gru lama indietro duemani calcio calciovolo ginocchio basso calcio 2 1 balzo flic reni ginocchia inchino | taglio palmo laterale girato saluto',
 olaf:'gorilla pesante belva volo testa barcolla urlo spalle ariete testata trottola panzata 0 3 corsa spavento ginocchio disperato caduta | gomito martello pestone doppiapedata ruggito',
 katia:'cavaliere deciso sumo soldato spalla piegato basso sotto spalla doppio mulino sedere 3 0 slancio scivolo calmo affanno stiracchio | gancioalto timbro pestone spintone cintura',
 nevio:'sciatore scivolata palla spaccata schiena saltello calcio vortice pattini vite calcio forbice 1 2 pattino flic molla seduto finta | frusta cross saltato laterale corsa',
 cerotti:'fianchi turista ginocchio corsa palmo vite dito sopra stoccata ginocchio piroetta gomito 3 1 corsa inchino molla mogio sfida | dito schiaffi ginocchio alto baci',
 tex:'sceriffo galoppo ginocchio raccolto schiena indietro basso gancio corsa cornata mulino calcio 0 1 corsa salto reni mogio passeggio | colpetto frusta tacco tiro spada',
 wanda:'ancheggia danza inchino spaccata lama vite piroetta vortice mulinello vite gonna capriola 2 2 pattino inchino molla disperato piroetta | manrov anca falce cancan ballo',
 ciro:'karate furtivo base corsa croce saltello bacio sotto rotola pugno trottola sedere 1 0 scia spavento molla affanno finta | jab gancioalto dritto tacco selfie',
 greta:'regale affondo ragno gru fermo braccia alto gancio stoccata calcio piroetta falco 3 2 balzo inchino calmo offeso spolvero | sberla pinza laterale rovescio capelli',
 remo:'marinaio papera sumo bomba testa barcolla duemani sopra ariete cornata mulino panzata 0 0 slancio scivolo ginocchio seduto stiracchio | palmo spinta stinco spintone assaggio',
 zoe:'dj saltelli ragno capriola spalla saltello stregone calcio pattini bicicletta verticale trapano 1 1 balzo flic reni seduto ruota | manrov sventola saltato girato ballo',
 lavastov:'robot robot palla soldato croce vite duemani sopra siluro razzo trottola testa 3 3 scia scivolo calmo mogio discesa | cross testata dritto mulo cintura',
 zorp:'fluttua fluttua ragno spettro palmo braccia dito vortice siluro razzo ruota trapano 3 2 fluttuo spavento molla seduto discesa | pinza spinta laterale saltato fluttua',
 mascella:'belva furtivo belva capriola schiena saltello basso sotto rotola calcio artigli falco 2 1 rotola flic reni offeso caduta | colpetto artiglio ginocchio balzo ombra',
 mannaggia:'belva quattro belva volo spalla barcolla urlo spalle zampata cornata artigli panzata 2 3 slancio salto belva ginocchia urlo | gomito artiglio pestone doppiapedata ruggito',
 costola:'pendolo trascina ragno spettro lama vite piroetta vortice mulinello doppio verticale testa 1 2 scia spavento molla disperato stiracchio | frusta ventaglio falce cancan zombi',
 piumino:'gorilla pesante sumo rana testa piegato alto spalle doppio ginocchio mulino panzata 0 3 slancio scivolo ginocchio affanno urlo | sberla martello pestone ascia ruggito',
 brace:'spavaldo papera sumo rana ginocchio saltello urlo gancio ariete cornata artigli sedere 3 0 balzo salto calmo ginocchia sfida | colpetto pancia tacco tiro assaggio',
 tentacoli:'nuoto granchio rana avvitato palmo braccia stregone vortice mulinello doppio mulino trapano 1 2 pattino inchino molla seduto meditazione | schiaffi pinza falce doppiapedata giocoliere'
};
HITS.rovesciop=[[-10,-102,.2,4,0,.02,-50,-196,36,-160,38,0,-42,0,0],[12,-102,-.2,0,0,-.06,130,-206,-30,-176,50,0,-44,0,0]];
const CASA={};for(const k in MOV_CASA)CASA[k]=riga(MOV_CASA[k]);
const STILE={};for(const k in MOV_STILE)STILE[k]=riga(MOV_STILE[k]);
const movCache=new Map;
function movOf(c){const casa=CASA[c.id];if(casa)return casa;const key=(c.style||'')+'|'+(c.name||'')+'|'+(c.id||'');let r=movCache.get(key);if(r)return r;const S=STILE[c.style]||STILE.velocita;let h=2166136261;for(const q of key)h=Math.imul(h^q.charCodeAt(0),16777619)>>>0;r={};VOCI.forEach((v,i)=>{const a=S[v].split('/');r[v]=a[(Math.imul(h,i*2+3)>>>8)%a.length]});if(movCache.size>400)movCache.clear();movCache.set(key,r);return r}
{const s0=schoolOf,w0=winOf;hitDi=(c,mv)=>HITS[CASA[c.id]?.h?.[mv]||s0(c)[mv]];vinceDi=c=>WINS[CASA[c.id]?.win]||w0(c)}
var hitDi,vinceDi,famigliaDi;
idlePose=function(f,time){const G=GUARDIE[movOf(f.c).idle]||GUARDIE.pugile;let a=time*G[0]+(f.i||0)*2;if(G[5])a=Math.round(a/.8)*.8;const p=osc(G[1],a,G[2],G[3]);p[11]=Math.min(0,p[11]);p[13]=Math.min(0,p[13]);return p};
walkPose=function(f,time,ph,fwd){const G=passoOf(f.c),a=ph*TAU,h=(fwd?STRIDE*.58:STRIDE*.5)*strideOf(f.c),l=fwd?G.l:G.l*.6,p=P.idle.slice(),s=Math.cos(a),c=Math.sin(a),B4=(BRACCIA[G.a]||BRACCIA.guardia)(fwd?s:s*.55,c);
 if(G.fl){const w=Math.sin(time*.08);p[10]=-22+w*4;p[11]=-34-w*6;p[12]=-46;p[13]=-26+w*8;p[1]=-122+w*7;p.fa=[.7,.8]}else{const A=footAt(ph,h,l),C=footAt(ph+.5,h,l);p[10]=A[0]+5;p[11]=A[1];p[12]=C[0]-5;p[13]=C[1];p.fa=[A[2],C[2]];p[1]=-102+(G.y||0)+Math.cos(a*2+.7)*G.b*.55}
 p[0]=-2+c*(G.sw||0)*30;p[2]=G.le*(fwd?1:-.4)+c*(G.sw||0);p[3]=4+p[2]*14;p[4]=Math.cos(a*2)*2;p[5]=c*.035-(G.sw||0)*c*.7-Math.max(0,G.le-.3)*.5;[p[6],p[7],p[8],p[9]]=B4;if(G.a==='robot')p[5]=Math.sign(c)*.08;return p};
{const vai=(P1,mv)=>typeof P1==='string'?P[P1]:P1,p0=poseOf,ult=(m,t)=>{const o=['slp','shk','shp','slk'][Math.floor(t/5)%4];return o};
// colpo basso o in volo della famiglia di ciascuno: [posa di partenza del gioco, posa sua]. Serve al corpo vero (moto3.js)
famigliaDi=(c,mv)=>{const m=movOf(c),t=mv[0]==='c'?BASSI:AEREI,n=+(mv[0]==='c'?m.low:m.air)||0;return[vai(t[0][mv]),vai(t[n]?.[mv])||vai(t[0][mv]),n]};
poseOf=function(f,time,ph=0){const t=f.t,c=f.c,m=movOf(c),I=()=>idlePose(f,time);if(c.dummy)return p0(f,time,ph);
 switch(f.st){
  case'idle':return f.intro>0&&f.intro<96?(ENTRATE[m.intro]||ENTRATE.nessuna)(f.intro,I()):I();
  case'walk':return walkPose(f,time,ph,true);case'back':return walkPose(f,time,ph,false);
  case'crouch':{const p=(ACCOVACCI[m.crouch]||P.crouch).slice(),s=Math.sin(time*.09);p[1]+=s*1.8;p[4]+=s;if(p[7]<-40){p[7]+=s*4;p[9]-=s*4}return p}
  case'air':{const S=SALTI[m.jump]||SALTI.raccolto,k=clamp(t/46,0,1),q=(k<.45?mix(S[0],S[1],ease(k/.45)):mix(S[1],S[2],ease((k-.45)/.55)));if(m.jump==='capriola'){/* si gira dalla parte in cui si salta: all'indietro la capriola e' al contrario */const g=f.giro||(f.giro={t:99,s:0});if(t<g.t){g.x=f.x;g.s=0}g.t=t;if(!g.s){const d=(f.vx||f.x-g.x)*f.dir;if(Math.abs(d)>.6)g.s=Math.sign(d)}const u=ease(clamp((k-.12)/.72,0,1));q[14]=(g.s<0?1-u:u)*TAU}else q[14]=0;if(m.jump==='avvitato'&&k>.15&&k<.85){const w=Math.cos(k*16)*60;q[6]+=w*.5;q[8]-=w*.5}return q}
  case'block':return PARATE[m.block]||P.block;
  case'hit':return f.low?P.low:COLPITI[m.hit]||P.hit;
  case'launch':{const p=P.fly.slice();p[14]=-clamp(t*.09,0,1.45);if(m.hit==='vite'||m.hit==='saltello'){p[6]=80;p[7]=-236;p[8]=-86;p[9]=-196;p[10]=44;p[11]=-20;p[12]=-30;p[13]=-40}if(m.hit==='piegato'){p[2]=.6;p[6]=60;p[7]=-90;p[8]=40;p[9]=-80}return p}
  case'dash':return(SCATTI[m.dash]||SCATTI.slancio)(f);
  case'bdash':{const k=Math.sin(clamp(t/17,0,1)*Math.PI);if(m.back==='flic'){const p=RITIRATE.flic(k);p[14]=TAU*(1-clamp(t/15,0,1));return p}return mix(I(),(RITIRATE[m.back]||RITIRATE.salto)(k),.9)}
  case'rise':{const R=RIALZI[m.rise]||RIALZI.calmo;return t<7?mix(R,m.rise==='molla'?R:ACCOVACCI[m.crouch]||P.crouch,ease(t/7)):mix(m.rise==='molla'?R:P.crouch,I(),ease(clamp((t-7)/10,0,1)))}
  case'win':return vinceDi(c)(time)[0];
  case'lose':{const p=(SCONFITTE[m.lose]||P.lose).slice(),s=Math.sin(time*.08);p[1]+=s*1.5;p[2]+=s*.03;p[5]+=s*.06;return p}
  case'atk':{const mv=f.mv,M=mossaDi(c,mv);
   if(M&&M.s&&MVP[mv]){const set=mv[0]==='c'?BASSI[+m.low]:mv[0]==='j'?AEREI[+m.air]:null,h=mv[0]==='s'&&hitDi(c,mv),base=mv[0]==='c'?ACCOVACCI[m.crouch]||P.crouch:mv[0]==='j'?(SALTI[m.jump]||SALTI.raccolto)[2]:I(),w=h?h[0]:P[MVP[mv][0]],a=h?h[1]:vai(set?.[mv])||P[MVP[mv][1]];
    const st=Math.max(2,M.s-2);if(t<=st)return mix(base,w,ease(clamp(t/st*1.25,0,1))*(M.lt?1.05:1.16));const hold=M.s+M.a+(M.lt?1:3);if(t<=hold){const o=a.slice(),k=clamp((t-M.s)/(hold-M.s+1),0,1),e=(1-k)*(M.lt?.5:1);o[0]+=5*k+7*e;o[2]+=.05*k+.07*e*Math.sign(a[2]||1);return o}return mix(a,base,ease(clamp((t-hold)/(M.r-2),0,1)))}
   if(mv==='thr')return p0(f,time,ph);
   const s=mv==='sup'?c.sup:c.sp[+mv[2]],L=LANCI[m.cast]||LANCI.duemani;
   if(mv==='sup'){if(t<3)return vinceDi(c)(time)[0];if(s.k==='barrage')return t>74?mix(L[1],I(),ease(clamp((t-74)/16,0,1))):(t%8)<4?L[1]:L[0];if(t>=70)return t<84?MONTANTI[m.upper](t-62):I();if(t<8)return CARICHE[m.rush](t+8);if(!f.conn&&t%3===0)return CARICHE[m.rush](t);return hitDi(c,ult(m,t))[1]}
   switch(s.k){case'proj':return t<12?mix(I(),L[0],clamp(t/8,0,1)):t<30?L[1]:mix(L[1],I(),ease(clamp((t-30)/12,0,1)));
    case'lob':{const B1=PARABOLE[m.lob]||PARABOLE.sopra;return t<11?mix(I(),B1[0],clamp(t/8,0,1)):t<26?B1[1]:mix(B1[1],I(),ease(clamp((t-26)/14,0,1)))}
    case'rush':{const R=CARICHE[m.rush]||CARICHE.pugno;if(t<8)return hitDi(c,'shp')[0];if(t<30)return R(t);const e=R(30).slice();e[14]=0;return mix(e,I(),ease(clamp((t-30)/16,0,1)))}
    case'upper':return t<4?P.wUp:t<24?(MONTANTI[m.upper]||MONTANTI.pugno)(t):(SALTI[m.jump]||SALTI.raccolto)[2];
    case'spin':{const V=VORTICI[m.spin]||VORTICI.calcio;if(t<6)return P.wHk;if(t<38)return V(t);const e=V(38).slice();e[14]=0;return mix(e,I(),ease(clamp((t-38)/12,0,1)))}
    case'dive':{if(t<6)return P.pre;if(f.y>=0)return ACCOVACCI[m.crouch]||P.crouch;return(PICCHIATE[m.dive]||PICCHIATE.capriola)(t)}}}
 }
 return p0(f,time,ph)}}
handsOf=function(f){const c=f.c,m=movOf(c),h=['f','f'],di=s=>{if(s){h[0]=s[0];h[1]=s[1]}};
 if(f.st==='win'){const w=vinceDi(c)(0);h[0]=w[1];h[1]=w[2]}
 else if(f.st==='idle')di(GUARDIE[m.idle]?.[4]);
 else if(f.st==='walk'||f.st==='back'){if(['anca','zampe','zombi','onda','papera','swag','alto','funambolo','nuoto','belva','chele','saluta'].includes(PASSI[m.walk]?.a))di('oo')}
 else if(f.st==='atk'){const q=f.mv[0]==='s'&&hitDi(c,f.mv);if(q){h[0]=q[2]||'f';h[1]=q[3]||'f'}else if(f.mv==='thr')di('oo');else{const s=f.mv==='sup'?c.sup:f.mv.startsWith('sp')?c.sp[+f.mv[2]]:null;if(s&&['proj','lob','barrage'].includes(s.k))di(LANCI[m.cast]?.[2]?'pf':'oo');else if(s?.k==='rush'&&['zampata','stoccata','pattini'].includes(m.rush)||s?.k==='spin'&&m.spin!=='mulino'||s?.k==='dive')di('oo')}}
 else if(f.st==='block'&&['palmo','lama'].includes(m.block))di('oo');
 else if(['hit','launch','down','ko','lose','air'].includes(f.st))di('oo');
 if(GLOVED(c))h[0]=h[1]='g';return h};
// Durante le capriole la testa non deve finire sotto il pavimento: quanto alzare il corpo, data l'altezza da terra
let alzata=(p,alt)=>{const a=p[14];if(!(a>.05))return 0;const c=Math.cos(a),s=Math.sin(a),sx=p[0]+Math.sin(p[2])*96,sy=p[1]-Math.cos(p[2])*96;let m=0;for(const[x,y,r]of[[sx+p[3]+8,sy+p[4]-52,56],[p[0],p[1],26],[p[10],p[11],6],[p[12],p[13],6]])m=Math.max(m,x*s+(y+90)*c-90-24*Math.min(1,a)+r);return Math.max(0,m+alt)};
// Le prove cercano qui eventuali nomi sbagliati nelle tabelle
const movErrori=()=>{const e=[],T1=(id,r)=>{for(const v of VOCI)for(const x of String(r[v]).split('/'))if(!TAB[v][x])e.push(id+' '+v+' '+x);if(r.h)for(const k in r.h)if(!HITS[r.h[k]])e.push(id+' '+k+' '+r.h[k]);if(r.win&&!WINS[r.win])e.push(id+' win '+r.win)};for(const k in CASA)T1(k,CASA[k]);for(const k in STILE)T1(k,STILE[k]);return e};

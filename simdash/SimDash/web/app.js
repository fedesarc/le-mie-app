"use strict";
// ===================== utilità =====================
const $ = id => document.getElementById(id);
const COLS = 24, ROWS = 16;
function post(url, body){ return fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body||{})}).then(r=>r.json()).catch(()=>({})); }
function hint(t,ms){ const h=$("hint"); h.textContent=t; h.style.display="block";
  // in Modifica: subito sotto la barra in alto (che sul telefono può andare su due righe), lontano da quella in basso
  h.style.top = document.body.classList.contains("editing") && $("top") ? Math.round($("top").getBoundingClientRect().bottom+8)+"px" : ""; clearTimeout(h._t); h._t=setTimeout(()=>h.style.display="none",ms||2500); }
function escapeHtml(s){ return String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
const n = (v,d=0) => (v===null||v===undefined||v===""||isNaN(v)) ? null : Number(v).toFixed(d);
function store(k,v){ try{ if(v===undefined) return localStorage.getItem("simdash."+k); if(v===null) localStorage.removeItem("simdash."+k); else localStorage.setItem("simdash."+k,v); }catch(e){ return null; } }
function openM(id){ $(id).classList.add("on"); }
function closeM(id){ $(id).classList.remove("on"); }
function uid(){ return "w"+Math.random().toString(36).slice(2,8); }
function tempColor(t, lo, hi){ if(t==null || t<=0) return "#1c2129"; if(t<lo) return "#1d3a66"; if(t>hi) return "#7a1f1f"; return "#1b5a33"; }

// ===================== tutti i dati del gioco =====================
// chiave: [etichetta, unità, decimali, tipo]  tipo: n numero, b sì/no, t testo, p percentuale 0-1
const FIELDS = {
  game:["Gioco","",0,"t"], car:["Auto","",0,"t"], carClass:["Classe","",0,"t"],
  gear:["Marcia","",0,"t"], speed:["Velocità","km/h",0,"n"], rpm:["Giri motore","giri/min",0,"n"], maxRpm:["Giri massimi","giri/min",0,"n"],
  shiftRpm:["Giri cambio marcia","giri/min",0,"n"], throttle:["Acceleratore","%",0,"p"], brake:["Freno","%",0,"p"], clutch:["Frizione","%",0,"p"],
  steer:["Sterzo","%",0,"p"], fuel:["Carburante","L",1,"n"], fuelMax:["Serbatoio","L",0,"n"], fuelPerLap:["Consumo al giro","L",2,"n"],
  fuelLaps:["Giri con il carburante","",1,"n"], fuelRange:["Autonomia","km",0,"n"], fuelAvg:["Consumo medio","L/100km",1,"n"],
  brakeBias:["Ripartitore (anteriore)","%",1,"n"], tc:["TC","",0,"t"], abs:["ABS","",0,"t"], engineMap:["Mappa motore","",0,"t"],
  drs:["DRS aperto","",0,"b"], drsAvail:["DRS disponibile","",0,"b"], p2p:["Overtake attivo","",0,"b"], pitRequest:["Sosta ai box chiesta","",0,"b"], tcOn:["TC inserito","",0,"b"], absOn:["ABS inserito","",0,"b"], p2pLeft:["Overtake rimasti","",0,"n"], pitLimiter:["Limitatore box","",0,"b"], ers:["Batteria ERS","%",0,"p"],
  lights:["Luci","",0,"b"], highBeam:["Abbaglianti","",0,"b"], flashLights:["Lampeggio fari","",0,"b"], rainLights:["Luci pioggia","",0,"b"],
  signalL:["Freccia sinistra","",0,"b"], signalR:["Freccia destra","",0,"b"], hazard:["Quattro frecce","",0,"b"], wipers:["Tergicristalli","",0,"b"],
  handbrake:["Freno a mano / stazionamento","",0,"b"], engineOn:["Motore acceso","",0,"b"], ignition:["Quadro acceso","",0,"b"],
  tcActive:["TC in azione","",0,"b"], absActive:["ABS in azione","",0,"b"], revLimiter:["Limitatore giri","",0,"b"], shiftUp:["Cambia marcia ora","",0,"b"],
  warnFuel:["Spia carburante","",0,"b"], warnOil:["Spia olio","",0,"b"], warnWater:["Spia acqua","",0,"b"], warnBattery:["Spia batteria","",0,"b"], warnAir:["Spia aria freni","",0,"b"],
  waterTemp:["Temperatura acqua","°C",0,"n"], oilTemp:["Temperatura olio","°C",0,"n"], turbo:["Turbo","bar",2,"n"],
  gLat:["Forza G laterale","G",2,"n"], gLon:["Forza G longitudinale","G",2,"n"],
  lap:["Giro","",0,"n"], position:["Posizione","",0,"n"], lapCur:["Giro attuale","",0,"t"], lapLast:["Ultimo giro","",0,"t"], lapBest:["Giro migliore","",0,"t"],
  delta:["Delta sul migliore","s",2,"n"], lapInvalid:["Giro non valido","",0,"b"],
  speedLimit:["Limite di velocità","km/h",0,"n"], cruise:["Cruise control","",0,"b"], cruiseSpeed:["Velocità cruise","km/h",0,"n"],
  retarder:["Retarder","",0,"n"], retarderMax:["Livelli retarder","",0,"n"], engineBrake:["Freno motore","",0,"b"], airPressure:["Aria freni","psi",0,"n"],
  diffLock:["Blocco differenziale","",0,"b"], parkLights:["Luci di posizione","",0,"b"], brakeLight:["Luci di stop","",0,"b"], reverse:["Retromarcia","",0,"b"], airEmergency:["Aria freni in emergenza","",0,"b"], warnAdblue:["Spia AdBlue","",0,"b"],
  retarderOn:["Retarder attivo","",0,"b"], trailerLift:["Asse rimorchio sollevato","",0,"b"], trailerOn:["Rimorchio agganciato","",0,"b"], rangeLow:["Marce ridotte","",0,"b"], awdOn:["Trazione integrale","",0,"b"], doorOpen:["Portiera aperta","",0,"b"],
  beacon:["Lampeggianti","",0,"b"], fogLights:["Fendinebbia","",0,"b"], checkEngine:["Spia motore","",0,"b"], twoStep:["Launch control","",0,"b"], liftAxle:["Asse sollevato","",0,"b"],
};
const HIDDEN = new Set(["ts","cfgVer","updState","appDir","appLabel","appVer","has","autoClass","clients","hint","manualScreen","carScreen","autoWhy","logging","demo","connected","autoProfile","profile","gameId","carKey","tyreTemp","brakeTemp","tyrePress","pressUnit","fuelPct","sw","underglow","bngActions"]);
function derived(k){ if(k==="fuelLaps") return (S.fuelPerLap && S.fuel!=null) ? S.fuel/S.fuelPerLap : null; return S[k]; }
function fmtField(k, v){
  const f=FIELDS[k]; if(v===null||v===undefined||v==="") return null;
  if(!f) return typeof v==="number" ? n(v,2) : String(v);
  if(f[3]==="b") return v ? "ON" : "OFF";
  if(f[3]==="p") return n(v*100,f[2]);
  if(f[3]==="t") return String(v);
  return n(v,f[2]);
}
const BOOL_FIELDS = Object.keys(FIELDS).filter(k=>FIELDS[k][3]==="b");
const ICON_LAMP = {"high-beam":"highBeam","low-beam":"lights","signal-left":"signalL","signal-right":"signalR","hazard":"hazard","wiper":"wipers",
  "handbrake":"handbrake","parking":"handbrake","limiter":"pitLimiter","drs":"drs","cruise":"cruise","engine-brake":"engineBrake","diff-lock":"diffLock",
  "lift-axle":"liftAxle","beacon":"beacon","rain-light":"rainLights","flash":"flashLights","ignition":"ignition","starter":"engineOn","engine":"engineOn","boost":"p2p","pit":"pitRequest","tc":"tcOn","abs":"absOn"};
const BLINK = new Set(["signalL","signalR","hazard"]);
// frecce: alcuni giochi mandano la luce già intermittente, altri solo "attiva".
// Tengo la spia attiva per un attimo dopo l'ultimo "acceso" e il ritmo lo do io,
// così il lampeggio è regolare e non serve un'animazione CSS (su Safari faceva sparire altri elementi).
const LATCH={};
function lampState(k){
  if(k.startsWith("sw:")) return (S.sw||{})[k.slice(3)]?1:0;      // stato vero di un comando del veicolo (BeamNG)
  if(!BLINK.has(k)) return S[k]?1:0;
  const now=Date.now(); if(S[k]) LATCH[k]=now;
  if(now-(LATCH[k]||0)>800) return 0;
  return ((now/400|0)%2===0) ? 1 : 2;   // 1 = acceso, 2 = momento spento del lampeggio
}
function lampOf(w){
  if(w.lamp!=="auto") return w.lamp||"";
  const ic=w.icon && w.icon.startsWith("lib:") ? w.icon.slice(4) : "";
  if(ic==="limiter" && S.pitLimiter==null && S.twoStep!=null) return "twoStep";
  return ICON_LAMP[ic]||"";
}
// colore vero della spia (come sulle auto): verde, blu, giallo ambra, rosso
const LAMP_CLR={"c-g":"verde","c-b":"blu","c-y":"giallo","c-r":"rosso"};
function lampColor(k){ if(k.startsWith("sw:")||k==="latch") return "giallo"; return LAMP_CLR[LAMP_COLORS[k]]||"giallo"; }

// ===================== stato =====================
let CFG=null, KEYS=[], GAMES={}, S={}, view="dash", editing=false, selId=null, screenId=null, curScreenKey=null, cfgVer=null;
let devMode = store("mode") || "all";
const TYPES = {formula:"Formula", gara:"Gara / GT", rally:"Rally", stradale:"Stradale", camion:"Camion"};
function scr(){ return CFG && CFG.screens[screenId]; }
// Schermata automatica: la grafica adatta al tipo, alla classe e al gioco del veicolo.
// grafiche di qualità (plance fatte con Higgsfield) e display digitali, per tipo e categoria del veicolo
const MATCH_SCREENS={formula:"stile-monoposto", gara:"stile-sportiva", rally:"stile-rally", stradale:"stile-lusso", camion:"stile-camion"};
const MATCH_BY_CLASS={gara:{prototipo:"stile-prototipo", turismo:"display-pista", storica:"stile-classica", gt:"stile-sportiva", supercar:"stile-supercar", drift:"stile-drift"},
  stradale:{drift:"stile-drift", fuoristrada:"stile-fuoristrada", supercar:"stile-supercar", storica:"stile-ottanta"},
  formula:{storica:"stile-classica"}};
const MATCH_BY_GAME={ats:{camion:"stile-usa"}};
let fromAuto=false, fromVehicle=false, pendingVehicle=null;
function vehicleKey(){ return S.gameId && S.carKey ? S.gameId+"|"+S.carKey : ""; }
function isVehicleScr(id){ return !!(CFG && CFG.screens[id] && CFG.screens[id].vehicle); }
function pickScreen(){
  if(!CFG) return null;
  const has = id => id && CFG.screens[id];
  if(editing && has(screenId)) return screenId;
  fromAuto=false; fromVehicle=false;
  const dev=store("screen");
  if(has(dev)) return dev;
  if(has(S.manualScreen)) return S.manualScreen;
  if(!S.connected && !S.held){   // nessun gioco: schermata di attesa (o il cruscotto che hai toccato per provarlo)
    if(FREE && has(FREE.scr)) return FREE.scr;
    if(has("attesa")){ fromAuto=true; return "attesa"; } }
  FREE=null;
  const v=curSetup(); if(v){ fromVehicle=true; return v.scr; }
  fromAuto=true;
  const cc=curCat(); return cc ? autoScreenForCat(cc) : autoScreenRec();
}
// cruscotto consigliato per il veicolo che stai guidando (gioco, classe, tipo)
function autoScreenRec(){
  const type=S.autoProfile, id=(MATCH_BY_GAME[S.gameId]||{})[type] || (MATCH_BY_CLASS[type]||{})[S.autoClass] || MATCH_SCREENS[type];
  return CFG.screens[id] ? id : autoScreenBase();
}
function themeOf(s){ return (s&&s.theme)||{}; }
function autoScreenBase(){
  const g = S.gameId && CFG.gameScreens[S.gameId];
  if(g && CFG.screens[g[S.autoProfile]]) return g[S.autoProfile];
  if(CFG.screens[S.autoProfile]) return S.autoProfile;
  const t=Object.keys(CFG.screens).find(k=>CFG.screens[k].type===S.autoProfile);
  return t || Object.keys(CFG.screens)[0];
}
function screenName(id){ const s=CFG.screens[id]; return s ? s.name : id; }

// ===================== tipi di elementi =====================
// sfondo dello schermo rosso lampeggiante: al limitatore (predefinito), alla soglia di cambio, o mai
const FLASH_PROP={k:"flash",label:"Sfondo rosso lampeggiante",type:"select",opts:[["limitatore","Al limitatore di giri"],["cambio","Dalla soglia di cambio marcia"],["no","No"]]};
const CASE_PROP={k:"case",label:"Cornice (spenta = solo lo schermo)",type:"check",def:true};
function flashOn(w,st){ const m=w.flash||"limitatore"; if(m==="no") return false; return (m==="cambio"?st>=1:st===2) && (Date.now()/110|0)%2===0; }
// ----- display digitale stile MoTeC/AiM: marcia al centro, 6 dati ai lati, fino a 3 pagine (tocca per cambiare) -----
const DIGI_DEFAULT=[["lapCur","lapLast","delta","brakeBias","tc","abs"],["waterTemp","oilTemp","fuel","fuelLaps","engineMap","position"],["lapBest","lap","turbo","ers","gLat","gLon"]];
const DIGI_SHORT={lapCur:"GIRO",lapLast:"ULTIMO",lapBest:"MIGLIORE",delta:"DELTA",brakeBias:"BIAS",tc:"TC",abs:"ABS",engineMap:"MAPPA",
  waterTemp:"ACQUA",oilTemp:"OLIO",fuel:"BENZINA",fuelLaps:"GIRI BENZ.",position:"POS",lap:"GIRO N°",turbo:"TURBO",ers:"ERS",gLat:"G LAT",gLon:"G LONG",
  speed:"VEL",rpm:"GIRI",throttle:"GAS",brake:"FRENO",fuelRange:"AUTONOMIA",fuelPerLap:"CONSUMO",airPressure:"ARIA",retarder:"RETARDER",steer:"STERZO"};
// il display digitale di base non ha LED né spie sulla cornice: di partenza senza cornice
const DIGI_PROPS=[{...CASE_PROP, def:false},FLASH_PROP,{k:"color",label:"Colore del display",type:"select",opts:[["verde","Verde"],["ambra","Ambra"],["ciano","Ciano"],["bianco","Bianco"]]},
  {k:"showSpeed",label:"Velocità sotto la marcia",type:"check",def:true},
  ...[0,1,2].flatMap(p=>[0,1,2,3,4,5].map(i=>({k:"p"+(p+1)+"f"+(i+1),label:`Pagina ${p+1} · ${i<3?"sinistra":"destra"} ${i%3+1}`,type:"field",empty:true,def:DIGI_DEFAULT[p][i]})))];
function digiPages(w,D){ D=D||(w.type==="tft"?TFT_DEFAULT:DIGI_DEFAULT);
  const pages=[0,1,2].map(p=>[0,1,2,3,4,5].map(i=>{ const v=w["p"+(p+1)+"f"+(i+1)]; return v===undefined?D[p][i]:v; }));
  const used=pages.filter(pg=>pg.some(Boolean)); return used.length?used:[D[0]];
}
// ----- schermata di attesa (nessun gioco aperto): strumento che fa il "controllo spie" come all'accensione,
//       orologio, LED che scorrono, simulatori trovati sul PC -----
let STANDBY_GAMES=null;
function standbyHTML(){
  if(STANDBY_GAMES===null){ STANDBY_GAMES=[]; fetch("/giochi-installati").then(r=>r.json()).then(j=>{ STANDBY_GAMES=(j.giochi||[]).map(g=>g.name); document.querySelectorAll(".sb-games").forEach(e=>e.innerHTML=sbGames()); }).catch(()=>{}); }
  const ticks=Array.from({length:41},(_,i)=>{ const a=-135+i*270/40, big=i%5===0, r1=big?40:42, r2=46;
    const rad=a*Math.PI/180, x1=50+r1*Math.sin(rad), y1=50-r1*Math.cos(rad), x2=50+r2*Math.sin(rad), y2=50-r2*Math.cos(rad);
    return `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" class="${i>=34?'sb-red':''}" stroke-width="${big?1.4:.6}"/>`; }).join("");
  return `<div class="sb">
    <div class="sb-leds">${Array.from({length:15},(_,i)=>`<i style="--i:${i}" class="${i<5?'g':i<10?'y':'r'}"></i>`).join("")}</div>
    <div class="sb-main">
      <div class="sb-gauge"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" class="sb-bez"/><circle cx="50" cy="50" r="46.5" class="sb-face"/>
        <path d="M ${50+47*Math.sin(-135*Math.PI/180)} ${50-47*Math.cos(-135*Math.PI/180)} A 47 47 0 1 1 ${50+47*Math.sin(135*Math.PI/180)} ${50-47*Math.cos(135*Math.PI/180)}" class="sb-arc"/>
        <g class="sb-ticks">${ticks}</g><g class="sb-needle"><path d="M49.2 52 L50 9 L50.8 52 Z"/><circle cx="50" cy="50" r="4.2"/></g></svg>
        <div class="sb-clock"><b data-sbt>--:--</b><span data-sbd></span></div></div>
      <div class="sb-side"><div class="sb-logo">SIM<span>DASH</span></div>
        <div class="sb-status"><i></i><span data-sbs>Pronto</span></div>
        <div class="sb-hint">Avvia un simulatore: il cruscotto e i tasti giusti compaiono da soli.</div>
        <div class="sb-games">${sbGames()}</div></div>
    </div></div>`;
}
function sbGames(){ return (STANDBY_GAMES||[]).slice(0,12).map(n=>`<span>${escapeHtml(n)}</span>`).join(""); }
function updStandby(el){
  const d=new Date(), t=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
  const tb=el.querySelector("[data-sbt]"); if(tb.textContent!==t) tb.textContent=t;
  const ds=d.toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long"}); const db=el.querySelector("[data-sbd]"); if(db.textContent!==ds) db.textContent=ds;
  const st=S.connected?"Collegato a SimDash sul PC":(S.hint||"In attesa di un gioco"); const sb=el.querySelector("[data-sbs]"); if(sb.textContent!==st) sb.textContent=st;
}
// ----- display racing a colori (stile MXS/MXG/PDM): banda dei giri curva, celle con etichetta sotto,
//       LED a pillola in alto, LED o spie ai lati, spie stradali e riga info in basso -----
const MX_DEFAULT=[["lap","lapCur","delta","waterTemp","oilTemp"],["position","lapLast","brakeBias","tc","abs"],["fuelLaps","lapBest","fuel","turbo","gLat"]];
const MX_LEDS={road:["g","g","g","y","y","y","y","r","r","r"], race:["w","w","o","o","r","r","m","m","c","c"]};
const MX_SIDE={road:[[["signals","signals","w"],["lights","low-beam","g"],["engineWarn","engine","y"]],[["warnFuel","fuel","y"],["warnOil","oil","r"],["warnWater","water","r"]]],
  race:[[["drs","","m"],["revLimiter","","r"],["tcActive","","o"]],[["pitLimiter","","b"],["absActive","","c"],["drsAvail","","g"]]]};
const MX_ICONS=[["warnBattery","battery","r"],["engineWarn","engine","y"],["warnOil","oil","r"],["handbrake","parking","r"],["absActive","abs","y"],["warnWater","water","r"],
  ["tcActive","tc","y"],["pitLimiter","limiter","y"],["wipers","wiper","g"],["warnFuel","fuel","y"],["lights","low-beam","g"],["highBeam","high-beam","b"],["signalL","signal-left","g"],["signalR","signal-right","g"]];
const MX_PROPS=[CASE_PROP,FLASH_PROP,{k:"layout",label:"Disposizione",type:"select",opts:[["road","Stradale (marcia in alto a sinistra, spie)"],["race","Pista (marcia a destra, LED colorati)"]]},
  {k:"theme",label:"Colore dello schermo",type:"select",opts:[["nero","Nero"],["acciaio","Acciaio chiaro"],["verde","Verde"],["notte","Blu notte"]]},
  {k:"icons",label:"Spie stradali in basso",type:"check",def:true},
  ...[0,1,2].flatMap(p=>["piccola sinistra","grande","in basso a sinistra","in basso al centro","in basso a destra"].map((n,i)=>({k:"p"+(p+1)+"c"+(i+1),label:`Pagina ${p+1} · cella ${n}`,type:"field",empty:true,def:MX_DEFAULT[p][i]})))];
function mxPages(w){
  const pages=[0,1,2].map(p=>[0,1,2,3,4].map(i=>{ const v=w["p"+(p+1)+"c"+(i+1)]; return v===undefined?MX_DEFAULT[p][i]:v; }));
  const used=pages.filter(pg=>pg.some(Boolean)); return used.length?used:[MX_DEFAULT[0]];
}
function mxLamp(k){ if(k==="signals") return lampState("signalL")===1||lampState("signalR")===1; if(k==="engineWarn") return !!(S.checkEngine||(S.ignition&&S.engineOn===false)); return lampState(k)===1; }
function mxHTML(w){
  const L=w.layout||"road", T=w.theme||(L==="road"?"nero":"acciaio");
  const cell=(i,cls)=>`<div class="mx-cell ${cls}" data-mc="${i}"><div class="mx-box"><span class="mx-v">—</span></div><span class="mx-l"></span></div>`;
  const side=list=>`<div class="mx-sidel">${list.map(([k,ic,c])=>ic? `<span class="mx-si mx-${c}" data-ml="${k}">${k==="signals"?iconHTML("lib:signal-left")+iconHTML("lib:signal-right"):iconHTML("lib:"+ic)}</span>`
      : `<i class="mx-pill mx-${c}" data-ml="${k}"></i>`).join("")}</div>`;
  const icons=(w.icons!==false && L==="road") ? `<div class="mx-icons">${MX_ICONS.map(([k,ic,c])=>`<span class="mx-ic mx-${c}" data-ml="${k}">${iconHTML("lib:"+ic)}</span>`).join("")}</div>` : "";
  return `<div class="mx mx-${L} mx-t-${T}${w.case===false?" mx-nocase":""}"><div class="mx-case">
    <div class="mx-leds">${MX_LEDS[L].map(c=>`<i class="mx-${c}"></i>`).join("")}</div>
    <div class="mx-left">${side(MX_SIDE[L][0])}<div class="mx-btns"><span>MENU<br>&laquo;</span><span>&raquo;</span></div></div>
    <div class="mx-right">${side(MX_SIDE[L][1])}<div class="mx-btns"><span>MEM<br>OK</span><span>VIEW<br>QUIT</span></div></div>
    <div class="mx-scr">
      <svg class="mx-band" viewBox="0 0 100 100" preserveAspectRatio="none"><defs>
        <clipPath id="mxc-${w.id}"><rect data-mclip x="0" y="0" width="0" height="100"/></clipPath>
        <pattern id="mxp-${w.id}" width="1.2" height="100" patternUnits="userSpaceOnUse"><rect width="1.2" height="100" fill="#f4f6f8"/><rect x="1" width=".2" height="100" fill="#c9cfd6"/></pattern></defs>
        <path class="mx-track" d="${L==="road"?MX_PATH.road:MX_PATH.race}"/>
        <path class="mx-fill" d="${L==="road"?MX_PATH.road:MX_PATH.race}" fill="url(#mxp-${w.id})" clip-path="url(#mxc-${w.id})"/>
        ${L==="road"?`<path class="mx-red" d="${MX_PATH.roadLine}"/>`:`<path class="mx-edge" d="${MX_PATH.raceLine}"/>`}</svg>
      <div class="mx-nums"></div>
      <div class="mx-gear"><b data-mg>N</b></div>
      <div class="mx-spd"><b data-ms>0</b><small>km/h</small></div>
      <div class="mx-rpm"><b data-mr>0</b>${L==="race"?"<small>rpm</small>":""}</div>
      ${cell(0,"mx-c0")+cell(1,"mx-c1")+cell(2,"mx-c2")+cell(3,"mx-c3")+cell(4,"mx-c4")}
      ${icons}
      <div class="mx-info"><span data-mi1></span><span data-mi2></span></div>
    </div></div></div>`;
}
const MX_PATH={
  road:"M0,46 C6,28 12,15 28,15 L100,15 L100,29 L34,29 C22,29 12,40 5,52 L0,56 Z",
  roadLine:"M5,52 C12,40 22,29 34,29 L100,29 L100,31 L34.3,31 C23,31 13.6,42 6.6,54 L0,58.5 L0,56 Z",
  race:"M0,60 C5,42 10,12 26,12 L100,12 L100,22 L32,22 C20,22 13,44 6,65 L0,68 Z",
  raceLine:"M6,65 C13,44 20,22 32,22 L100,22 L100,24.2 L32.3,24.2 C21.3,24.2 14.5,46 7.6,67 L0,70.5 L0,68 Z"};
function mxNumPos(L,f){ const x=f*100;   // posizione dei numeri lungo la banda
  if(L==="road") return [x, x>=34 ? 32.5 : 32.5+(34-x)*0.95];
  return [x, x>=26 ? 4 : 4+(26-x)*1.9]; }
function updMx(el,w){
  const L=w.layout||"road", pages=mxPages(w), pg=(el._pg||0)%pages.length, f=pages[pg];
  el.querySelectorAll("[data-mc]").forEach(c=>{ const k=f[+c.dataset.mc]; c.style.visibility=k?"":"hidden"; if(!k) return;
    const l=c.lastChild, v=c.querySelector(".mx-v"), lab=(DIGI_SHORT[k]||(FIELDS[k]?FIELDS[k][0]:k)).toUpperCase(); if(l.textContent!==lab) l.textContent=lab;
    const val=derived(k), t=fmtField(k,val), u=FIELDS[k]&&FIELDS[k][1]&&FIELDS[k][3]!=="t"&&FIELDS[k][3]!=="b"?FIELDS[k][1]:"";
    v.innerHTML = t==null ? "—" : escapeHtml(t)+(u?`<small>${escapeHtml(u)}</small>`:"");
    const alarm=(k==="waterTemp"&&val>108)||(k==="oilTemp"&&val>130)||(k==="fuelLaps"&&val!=null&&val<2);
    c.classList.toggle("mx-alarm",!!alarm);
    v.classList.toggle("mx-good",k==="delta"&&typeof val==="number"&&val<0); v.classList.toggle("mx-bad",k==="delta"&&typeof val==="number"&&val>0); });
  const g=el.querySelector("[data-mg]"), gt=S.gear==null?"N":String(S.gear); if(g.textContent!==gt) g.textContent=gt;
  const st=shiftState(w); el.querySelector(".mx-gear").classList.toggle("mx-shift",st>0);
  el.querySelector("[data-ms]").textContent=S.speed==null?"—":Math.round(S.speed);
  el.querySelector("[data-mr]").textContent=S.rpm==null?"—":Math.round(S.rpm);
  const mx=S.maxRpm||8000, r=Math.max(0,Math.min(1,(S.rpm||0)/mx));
  el.querySelector("[data-mclip]").setAttribute("width",(r*100).toFixed(1));
  el.querySelector(".mx-fill").classList.toggle("mx-hot",st>0);
  el.querySelector(".mx-scr").classList.toggle("scr-flash",flashOn(w,st));
  const step=[1000,2000,2500,5000].find(x=>mx/x<=9)||5000, nb=el.querySelector(".mx-nums"), sig=mx+"|"+step+"|"+L;
  if(nb.dataset.sig!==sig){ nb.dataset.sig=sig; let h=""; for(let v=step;v<=mx+1;v+=step){ const [x,y]=mxNumPos(L,v/mx); h+=`<span style="left:${Math.min(97,x)}%;top:${y}%">${v/1000}</span>`; } nb.innerHTML=h; }
  const lit=r<0.7?0:Math.ceil((r-0.7)/0.3*10);
  el.querySelectorAll(".mx-leds i").forEach((i,n)=>i.classList.toggle("on", st===2 ? (Date.now()/120|0)%2===0 : n<lit));
  el.querySelectorAll("[data-ml]").forEach(i=>i.classList.toggle("on",mxLamp(i.dataset.ml)));
  const i1=el.querySelector("[data-mi1]"), t1=((S.game||"SimDash")+(S.car?" · "+S.car:"")).toUpperCase()+(pages.length>1?"   ·   PAGINA "+(pg+1)+"/"+pages.length:"");
  if(i1.textContent!==t1) i1.textContent=t1;
  const d=new Date(), t2=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); const i2=el.querySelector("[data-mi2]"); if(i2.textContent!==t2) i2.textContent=t2;
}
// ----- display TFT a colori (stile AiM / PDM con spie "road"): cornice in alluminio, 10 LED cambio RGB,
//       LED di stato ai lati, barra giri a colori, 6 riquadri dati configurabili, spie stradali in basso -----
const TFT_DEFAULT=[["speed","waterTemp","oilTemp","fuel","turbo","lapCur"],["lapLast","lapBest","delta","brakeBias","tc","abs"],["fuelRange","fuelAvg","airPressure","engineMap","gLat","gLon"]];
const TFT_ICONS=["signalL","lights","highBeam","warnFuel","warnOil","warnWater","warnBattery","handbrake","absActive","tcActive","pitLimiter","signalR"];
const TFT_SIDE=[["signalL","pitLimiter","tcActive"],["signalR","absActive","revLimiter"]];
const TFT_PROPS=[FLASH_PROP,{k:"accent",label:"Colore dei riquadri",type:"select",opts:[["blu","Blu"],["rosso","Rosso"],["verde","Verde"],["arancio","Arancio"],["bianco","Bianco"]]},
  {k:"icons",label:"Spie stradali in basso",type:"check",def:true},
  {k:"case",label:"Cornice in alluminio con LED (spenta = solo lo schermo)",type:"check",def:true},
  ...[0,1,2].flatMap(p=>[0,1,2,3,4,5].map(i=>({k:"p"+(p+1)+"f"+(i+1),label:`Pagina ${p+1} · ${i<3?"sinistra":"destra"} ${i%3+1}`,type:"field",empty:true,def:TFT_DEFAULT[p][i]})))];
function tftHTML(w){
  const box=i=>`<div class="tf-box" data-ds="${i}"><span class="tf-l"></span><span class="tf-v">—</span></div>`;
  const side=a=>`<div class="tf-side">${a.map(k=>`<i class="tf-st ${LAMP_COLORS[k]||""}" data-lamp="${k}"></i>`).join("")}</div>`;
  const icons=w.icons!==false ? `<div class="tf-icons">${TFT_ICONS.map(k=>iconHTML("lib:"+LAMP_ICONS[k]).replace('class="ic"',`class="ic ${LAMP_COLORS[k]||""}" data-lamp="${k}"`)).join("")}</div>` : "";
  return `<div class="tft tf-${w.accent||"blu"} ${w.case===false?"tf-nocase":""}">
    ${w.case!==false?`<div class="tf-leds">${'<i></i>'.repeat(10)}</div>`:""}
    <div class="tf-body">${w.case!==false?side(TFT_SIDE[0]):""}
      <div class="tf-screen">
        <div class="tf-rpm"><div class="tf-rpmbar"><i data-rf></i></div><div class="tf-ticks"></div></div>
        <div class="tf-mid"><div class="tf-col">${box(0)+box(1)+box(2)}</div>
          <div class="tf-center"><div class="tf-gear" data-tg>N</div><div class="tf-rpmn"><b data-tr>0</b> rpm</div></div>
          <div class="tf-col">${box(3)+box(4)+box(5)}</div></div>
        ${icons}<div class="tf-pg" data-dgp>1/1</div>
      </div>${w.case!==false?side(TFT_SIDE[1]):""}</div></div>`;
}
function updTft(el,w){
  const pages=digiPages(w), pg=(el._pg||0)%pages.length, f=pages[pg];
  el.querySelectorAll("[data-ds]").forEach(bx=>{ const k=f[+bx.dataset.ds], l=bx.firstChild, v=bx.lastChild;
    bx.style.visibility=k?"":"hidden"; if(!k) return;
    const lab=(FIELDS[k]?FIELDS[k][0]:k); if(l.textContent!==lab) l.textContent=lab;
    const val=derived(k), t=fmtField(k,val), u=FIELDS[k]&&FIELDS[k][1]&&FIELDS[k][3]!=="t"&&FIELDS[k][3]!=="b"?FIELDS[k][1]:"";
    v.innerHTML = t==null ? "—" : escapeHtml(t)+(u?`<small> ${escapeHtml(u)}</small>`:"");
    const alarm=(k==="waterTemp"&&val>108)||(k==="oilTemp"&&val>130)||(k==="fuelLaps"&&val!=null&&val<2)||(k==="fuel"&&S.fuelMax&&val!=null&&val/S.fuelMax<0.1);
    bx.classList.toggle("tf-alarm",!!alarm);
    v.classList.toggle("tf-good",k==="delta"&&typeof val==="number"&&val<0); v.classList.toggle("tf-bad",k==="delta"&&typeof val==="number"&&val>0); });
  const g=el.querySelector("[data-tg]"), gt=S.gear==null?"N":String(S.gear); if(g.textContent!==gt) g.textContent=gt;
  const st=shiftState(w); g.classList.toggle("tf-shift",st>0);
  el.querySelector("[data-tr]").textContent=S.rpm==null?"—":Math.round(S.rpm);
  const mx=S.maxRpm||8000, r=Math.max(0,Math.min(1,(S.rpm||0)/mx));
  el.querySelector(".tf-screen").classList.toggle("scr-flash",flashOn(w,st));
  const bar=el.querySelector("[data-rf]"); bar.style.width=(r*100)+"%"; bar.style.backgroundSize=(bar.parentNode.clientWidth||1)+"px 100%"; bar.classList.toggle("tf-redline",st>0);
  const step=[1000,2000,2500,5000].find(x=>mx/x<=9)||5000, tk=el.querySelector(".tf-ticks"), sig=mx+"|"+step;
  if(tk.dataset.sig!==sig){ tk.dataset.sig=sig; let h=""; for(let v=0;v<=mx+1;v+=step) h+=`<span style="left:${v/mx*100}%">${v/1000}</span>`; tk.innerHTML=h; }
  el.querySelector("[data-dgp]").textContent = pages.length>1 ? (pg+1)+"/"+pages.length : "";
  const lit=r<0.75?0:Math.ceil((r-0.75)/0.25*10);
  el.querySelectorAll(".tf-leds i").forEach((i,n)=>{ i.className = st===2 ? ((Date.now()/120|0)%2?"on b":"") : n<lit ? (n<4?"on g":n<7?"on y":"on r") : ""; });
  el.querySelectorAll("[data-lamp]").forEach(i=>i.classList.toggle("on",lampState(i.dataset.lamp)===1));
}
function digiHTML(w){
  const slot=i=>`<div class="dg-slot" data-ds="${i}"><span class="dg-l"></span><span class="dg-v">—</span></div>`;
  return `<div class="digi dg-${w.color||"verde"}${w.case===true?"":" dg-nocase"}"><div class="dg-bar">${'<i></i>'.repeat(20)}</div>
    <div class="dg-main"><div class="dg-col">${slot(0)+slot(1)+slot(2)}</div>
    <div class="dg-center"><div class="dg-gear" data-dgg>N</div>${w.showSpeed!==false?'<div class="dg-speed"><b data-dgs>0</b> km/h</div>':""}</div>
    <div class="dg-col">${slot(3)+slot(4)+slot(5)}</div></div>
    <div class="dg-foot"><span data-dgp>1/1</span><span>tocca per cambiare pagina</span></div></div>`;
}
function updDigi(el,w){
  const pages=digiPages(w), pg=(el._pg||0)%pages.length, f=pages[pg];
  el.querySelectorAll("[data-ds]").forEach(sl=>{ const k=f[+sl.dataset.ds];
    const l=sl.firstChild, v=sl.lastChild;
    if(!k){ l.textContent=""; v.textContent=""; return; }
    const lab=DIGI_SHORT[k]||(FIELDS[k]?FIELDS[k][0]:k).toUpperCase(); if(l.textContent!==lab) l.textContent=lab;
    const val=derived(k), t=fmtField(k,val); v.textContent = t==null ? "—" : t+((FIELDS[k]&&FIELDS[k][1]&&FIELDS[k][3]!=="t"&&FIELDS[k][3]!=="b")?" "+FIELDS[k][1]:"");
    let c=""; if(k==="delta"&&typeof val==="number") c=val<0?"dg-good":val>0?"dg-bad":"";
    if((k==="waterTemp"&&val>108)||(k==="oilTemp"&&val>130)||(k==="fuelLaps"&&val!=null&&val<2)) c="dg-bad";
    v.className="dg-v "+c; });
  const g=el.querySelector("[data-dgg]"); const gt=S.gear==null?"N":String(S.gear); if(g.textContent!==gt) g.textContent=gt;
  const st=shiftState(w); g.classList.toggle("dg-shift",st>0); g.classList.toggle("shiftblink",st===2);
  const sp=el.querySelector("[data-dgs]"); if(sp) sp.textContent=S.speed==null?"—":Math.round(S.speed);
  el.querySelector("[data-dgp]").textContent=(pg+1)+"/"+pages.length;
  el.querySelector(".digi").classList.toggle("scr-flash",flashOn(w,st));
  const r=S.maxRpm?Math.max(0,Math.min(1,(S.rpm||0)/S.maxRpm)):0, lit=r<0.7?0:Math.ceil((r-0.7)/0.3*20);
  el.querySelectorAll(".dg-bar i").forEach((i,n)=>{ i.className = n<lit ? (st===2?"on b":n<8?"on g":n<15?"on y":"on r") : ""; });
}
const KV = (rows) => `<div class="kvs" style="--rows:${rows.length}">${rows.map(r=>`<div class="kv"><span>${r[0]}</span><b ${r[1]}>—</b></div>`).join("")}</div>`;
const LAMP_SETS = {
  luci:["signalL","lights","highBeam","handbrake","signalR"], motore:["engineOn","warnOil","warnWater","warnBattery","warnFuel"],
  assistenze:["absActive","tcActive","pitLimiter","revLimiter","drs"], camion:["cruise","engineBrake","diffLock","beacon","warnAir"]};
const LAMP_COLORS = {signalL:"c-g",signalR:"c-g",hazard:"c-r",highBeam:"c-b",lights:"c-g",handbrake:"c-r",warnOil:"c-r",warnWater:"c-r",warnBattery:"c-r",warnFuel:"c-y",
  absActive:"c-y",tcActive:"c-y",pitLimiter:"c-y",revLimiter:"c-r",drs:"c-g",p2p:"c-r",pitRequest:"c-y",tcOn:"c-g",absOn:"c-g",cruise:"c-g",engineBrake:"c-g",diffLock:"c-y",beacon:"c-y",warnAir:"c-r",engineOn:"c-g",
  flashLights:"c-b",fogLights:"c-g",rainLights:"c-y",wipers:"c-g",ignition:"c-y",liftAxle:"c-y",twoStep:"c-y",checkEngine:"c-y",underglow:"c-g",
  parkLights:"c-g",brakeLight:"c-r",reverse:"c-y",airEmergency:"c-r",warnAdblue:"c-y",retarderOn:"c-g",trailerLift:"c-y",trailerOn:"c-g",rangeLow:"c-y",awdOn:"c-g",doorOpen:"c-r"};
// ----- pannello spie: tante spie con il nome; mostra solo quelle che il gioco può accendere -----
const SPIE_GUIDA=["signalL","signalR","hazard","parkLights","lights","highBeam","fogLights","beacon","brakeLight","reverse","wipers","cruise","engineBrake","retarderOn"];
const SPIE_AVVISI=["handbrake","warnAir","airEmergency","engineOn","checkEngine","warnOil","warnWater","warnBattery","warnFuel","warnAdblue","doorOpen","absActive","tcActive"];
const SPIE_TRASM=["diffLock","rangeLow","awdOn","liftAxle","trailerLift","trailerOn"];
const SPIE_SETS={tutte:[...SPIE_GUIDA,...SPIE_AVVISI,...SPIE_TRASM], guida:SPIE_GUIDA, avvisi:[...SPIE_AVVISI,...SPIE_TRASM]};
const SPIE_NOMI={it:{signalL:"Sinistra",signalR:"Destra",hazard:"4 frecce",parkLights:"Posizione",lights:"Luci",highBeam:"Abbagl.",fogLights:"Nebbia",beacon:"Girofari",brakeLight:"Stop",reverse:"Retro",wipers:"Tergi",cruise:"Cruise",
  engineBrake:"Freno mot.",retarderOn:"Retarder",handbrake:"Freno",warnAir:"Aria",airEmergency:"Aria STOP",engineOn:"Motore",checkEngine:"Avaria",warnOil:"Olio",warnWater:"Acqua",warnBattery:"Batteria",warnFuel:"Riserva",warnAdblue:"AdBlue",
  doorOpen:"Portiera",absActive:"ABS",tcActive:"TC",diffLock:"Diff.",rangeLow:"Ridotte",awdOn:"4x4",liftAxle:"Asse su",trailerLift:"Asse rim.",trailerOn:"Rimorchio"},
  en:{signalL:"Left",signalR:"Right",hazard:"Hazard",parkLights:"Side",lights:"Lights",highBeam:"High",fogLights:"Fog",beacon:"Beacon",brakeLight:"Brake",reverse:"Reverse",wipers:"Wipers",cruise:"Cruise",
  engineBrake:"Eng. brake",retarderOn:"Retarder",handbrake:"Parking",warnAir:"Air",airEmergency:"Air STOP",engineOn:"Engine",checkEngine:"Check",warnOil:"Oil",warnWater:"Water",warnBattery:"Battery",warnFuel:"Fuel",warnAdblue:"AdBlue",
  doorOpen:"Door",absActive:"ABS",tcActive:"TC",diffLock:"Diff",rangeLow:"Low range",awdOn:"4x4",liftAxle:"Lift axle",trailerLift:"Trl. axle",trailerOn:"Trailer"}};
function updSpie(el,w){
  const box=el.querySelector(".spie"), all=SPIE_SETS[w.set]||SPIE_SETS.tutte, known=S.connected&&!editing ? all.filter(k=>S[k]!==null&&S[k]!==undefined) : all;
  const ks=known.length?known:all, key=ks.join()+"|"+lang()+"|"+innerWidth+"x"+innerHeight;
  if(box._k!==key && box.clientWidth){ box._k=key; const names=w.nomi!==false, W=box.clientWidth, H=box.clientHeight, asp=names?1.18:1;
    let best=1, size=0; for(let c=1;c<=ks.length;c++){ const z=Math.min(W/c, H/Math.ceil(ks.length/c)/asp); if(z>size+.5){ size=z; best=c; } }
    box.style.gridTemplateColumns=`repeat(${best},minmax(0,1fr))`; box.style.setProperty("--sp",size+"px");
    box.innerHTML=ks.map(k=>`<div class="sp ${LAMP_COLORS[k]||"c-y"}" data-lamp="${k}">${iconHTML("lib:"+LAMP_ICONS[k])}${names?`<span>${SPIE_NOMI[lang()][k]}</span>`:""}</div>`).join(""); }
  for(const i of box.children) i.classList.toggle("on",lampState(i.dataset.lamp)===1);
}
const P_KEY = (pre,lab) => ({k:pre,label:lab,type:"key"});
// marcia rossa vicino al limitatore: 0 = no, 1 = soglia superata, 2 = sul limitatore (lampeggia)
const P_SHIFT = [{k:"shiftMode",label:"Diventa rossa vicino al limitatore",type:"select",opts:[["pct","Sì, alla percentuale qui sotto"],["game","Sì, quando lo dice il gioco"],["off","No"]]},
  {k:"shiftPct",label:"Soglia in % dei giri massimi (di solito 96)",type:"text",def:"96"}];
function shiftState(w){
  const mode=w.shiftMode||"pct"; if(mode==="off"||!S.rpm) return 0;
  const mx=S.maxRpm||0, pct=Math.min(100,Math.max(50,parseFloat(String(w.shiftPct||"96").replace(",","."))||96));
  const thr = mode==="game" ? (S.shiftRpm||mx*pct/100) : mx*pct/100;
  if(!thr || S.rpm<thr) return 0;
  return (S.revLimiter || (mx && S.rpm>=mx*0.995)) ? 2 : 1;
}
const WT = {
  leds:{name:"Luci cambio marcia",size:[24,2],html:()=>`<div class="leds">${'<div class="led"></div>'.repeat(15)}</div>`,bare:true,upd:updLeds},
  gear:{name:"Marcia",size:[6,8],props:[{k:"showSpeed",label:"Mostra velocità e giri",type:"check",def:true},...P_SHIFT,
      {k:"shiftLook",label:"Cosa si illumina",type:"select",opts:[["box","Tutto il riquadro"],["text","Solo il numero della marcia"]]}],
    html:w=>{ const sp=w.showSpeed!==false; return `<div class="big" data-f="gear" style="font-size:${sp?"min(52cqh,80cqw)":"min(78cqh,90cqw)"}"></div>`+
      (sp?`<div class="big" style="font-size:min(13cqh,16cqw);margin-top:3%"><span data-f="speed"></span> <span style="font-size:.45em;color:var(--dim)">km/h</span></div><div style="text-align:center;color:var(--dim);font-size:min(7cqh,8cqw)"><span data-f="rpm"></span> giri/min</div>`:""); },
    upd:(el,w)=>{ const st=shiftState(w), box=(w.shiftLook||"box")==="box", t=el.querySelector(".tile"), g=el.querySelector('[data-f="gear"]');
      if(t){ t.classList.toggle("shiftbox",box&&st>0); t.classList.toggle("shiftblink",st===2); }
      if(g) g.style.color=(!box&&st)?"var(--red)":""; }},
  speed:{name:"Velocità",size:[8,6],html:()=>`<div class="lbl" style="text-align:center">Velocità</div><div class="big" data-f="speed" style="font-size:min(60cqh,38cqw)"></div><div class="lbl" style="text-align:center">km/h</div>`},
  rpmbar:{name:"Barra giri motore",size:[24,2],props:[{k:"eco",label:"Fascia verde di risparmio (camion)",type:"check"}],
    html:w=>`<div class="kv"><span class="lbl">Giri motore</span><b class="mono" data-f="rpm" style="font-size:min(32cqh,6cqw)"></b></div><div class="bar" style="height:max(10px,30cqh);margin-top:2%"><i class="rpmfill"></i>${w.eco?"<s></s>":""}</div>`,
    upd:(el)=>{ const mx=S.maxRpm||8000; el.querySelector(".bar i").style.width=Math.min(100,(S.rpm||0)/mx*100)+"%"; const s=el.querySelector(".bar s"); if(s){ s.style.left=(1000/mx*100)+"%"; s.style.width=(600/mx*100)+"%"; } }},
  laps:{name:"Tempi sul giro",size:[5,4],html:()=>KV([["Giro",'data-f="lap"'],["Pos.",'data-f="position" data-pre="P"'],["Attuale",'data-f="lapCur"'],["Ultimo",'data-f="lapLast"'],["Migliore",'data-f="lapBest" style="color:var(--purple)"'],["Delta",'data-f="delta" data-sign="1"']])},
  bias:{name:"Ripartitore freni",size:[5,4],props:[P_KEY("up","Tasto per spostarlo avanti"),P_KEY("down","Tasto per spostarlo dietro")],
    html:w=>`<div class="lbl">Ripartitore freni</div><div class="kv"><b class="mono" data-b="v" style="font-size:min(30cqh,16cqw)">—</b><span data-b="r" style="font-size:min(9cqh,10px);color:var(--dim);text-align:right"></span></div><div class="bar" style="margin-top:3%;overflow:visible"><i data-b="m" style="width:4px;left:50%;background:var(--blue)"></i></div><div class="bias2"><button data-bias="down">▼ dietro</button><button data-bias="up">▲ avanti</button></div>`,
    upd:(el)=>{ const v=el.querySelector('[data-b="v"]'), r=el.querySelector('[data-b="r"]'), m=el.querySelector('[data-b="m"]');
      if(S.brakeBias!=null){ v.textContent=n(S.brakeBias,1)+"%"; v.classList.remove("na"); r.innerHTML="ant. "+n(S.brakeBias,1)+"<br>post. "+n(100-S.brakeBias,1); m.style.left=Math.max(0,Math.min(100,(S.brakeBias-40)/30*100))+"%"; }
      else { v.textContent="—"; v.classList.add("na"); r.textContent="non disponibile"; }
      const b2=el.querySelector(".bias2"); if(b2){ const hide=autoLayoutOn() && keysKnown(); 
        b2.querySelectorAll("[data-bias]").forEach(b=>{ b.style.display = hide && !roleUsable("bias-"+b.dataset.bias) ? "none" : ""; });
        b2.style.display = [...b2.children].every(b=>b.style.display==="none") ? "none" : ""; } }},
  fuel:{name:"Carburante",size:[4,4],html:()=>`<div class="lbl">Carburante</div><div class="big" style="text-align:left;font-size:min(26cqh,18cqw)" data-fu="v">—</div><div class="bar" style="margin:3% 0"><i data-fu="b"></i></div><div class="kv" style="font-size:min(12cqh,11cqw)"><span class="lbl" data-fu="l">Giri rimasti</span><b data-fu="x">—</b></div>`,
    upd:(el)=>{ const f=S.fuel,mx=S.fuelMax, v=el.querySelector('[data-fu="v"]'), b=el.querySelector('[data-fu="b"]'), x=el.querySelector('[data-fu="x"]'), l=el.querySelector('[data-fu="l"]');
      v.textContent = f==null ? "—" : (S.fuelPct ? n(f)+" %" : n(f,1)+" L"); v.classList.toggle("na",f==null);
      b.style.width=(f!=null&&mx?Math.min(100,f/mx*100):0)+"%"; b.style.background=(f!=null&&mx&&f/mx<0.12)?"var(--red)":"var(--accent)";
      if(S.fuelRange){ l.textContent="Autonomia"; x.textContent=n(S.fuelRange)+" km"; } else { l.textContent="Giri rimasti"; x.textContent=(S.fuelPerLap&&f!=null)?n(f/S.fuelPerLap,1):"—"; } }},
  tyres:{name:"Temperatura gomme",size:[5,4],html:()=>`<div class="lbl">Gomme °C</div><div class="cells">${'<div class="cell">—</div>'.repeat(4)}</div>`,upd:(el)=>cells(el,S.tyreTemp,70,105,0)},
  brakes:{name:"Temperatura freni",size:[5,4],html:()=>`<div class="lbl">Freni °C</div><div class="cells">${'<div class="cell">—</div>'.repeat(4)}</div>`,upd:(el)=>cells(el,S.brakeTemp,250,750,0)},
  press:{name:"Pressione gomme",size:[5,4],html:()=>`<div class="lbl">Pressioni</div><div class="cells">${'<div class="cell">—</div>'.repeat(4)}</div>`,upd:(el)=>cells(el,S.tyrePress,0,0,S.pressUnit==="bar"?2:1)},
  temps:{name:"Temperature motore",size:[5,4],html:()=>KV([["Acqua",'data-f="waterTemp" data-suf="°"'],["Olio",'data-f="oilTemp" data-suf="°"'],["Turbo",'data-f="turbo" data-suf=" bar"']])},
  aids:{name:"TC, ABS, mappa, limitatore",size:[4,4],html:()=>`<div style="flex:1">${KV([["TC",'data-f="tc"'],["ABS",'data-f="abs"'],["Mappa",'data-f="engineMap"']])}</div><div class="pill lim" data-p="pitLimiter">LIMITATORE</div>`},
  drs:{name:"DRS ed ERS",size:[4,4],html:()=>`<div class="pill" data-drs="1" style="font-size:min(26cqh,18cqw)">DRS</div><div class="lbl" style="margin-top:6%">ERS</div><div class="bar"><i data-ers="1" style="background:var(--purple)"></i></div>`,
    upd:(el)=>{ el.querySelector("[data-drs]").className="pill"+(S.drs?" on":S.drsAvail?" av":""); el.querySelector("[data-ers]").style.width=(S.ers!=null?Math.min(100,S.ers*100):0)+"%"; }},
  truck:{name:"Dati camion",size:[5,6],html:()=>KV([["Limite",'data-f="speedLimit" data-suf=" km/h"'],["Cruise",'data-f="cruiseSpeed" data-suf=" km/h"'],["Retarder",'data-ret="1"'],["Freno motore",'data-f="engineBrake"'],["Aria freni",'data-f="airPressure" data-suf=" psi"']]),
    upd:(el)=>{ const r=el.querySelector("[data-ret]"); r.textContent=S.retarderMax? S.retarder+" / "+S.retarderMax : "—"; r.classList.toggle("na",!S.retarderMax); }},
  lights:{name:"Spie",size:[6,2],props:[{k:"set",label:"Quali spie",type:"select",opts:[["luci","Luci e frecce"],["motore","Motore e avvisi"],["assistenze","Assistenze e box"],["camion","Camion"]]}],
    html:w=>`<div class="lamps">${(LAMP_SETS[w.set||"luci"]).map(k=>iconHTML("lib:"+LAMP_ICONS[k]).replace('class="ic"',`class="ic ${LAMP_COLORS[k]||""}" data-lamp="${k}"`)).join("")}</div>`,
    upd:(el)=>{ el.querySelectorAll("[data-lamp]").forEach(i=>{ i.classList.toggle("on",lampState(i.dataset.lamp)===1); }); }},
  spie:{name:"Pannello spie (tante, col nome)",size:[10,8],props:[{k:"set",label:"Quali spie",type:"select",opts:[["tutte","Tutte"],["guida","Luci e guida"],["avvisi","Avvisi e trasmissione"]]},{k:"nomi",label:"Scrivi il nome sotto ogni spia",type:"check",def:true}],
    html:()=>`<div class="spie"></div>`, upd:updSpie},
  digi:{name:"Display digitale (gara/rally)",size:[16,8],props:[...DIGI_PROPS,...P_SHIFT],html:digiHTML,upd:updDigi},
  standby:{name:"Schermata di attesa (nessun gioco)",size:[24,16],props:[],html:standbyHTML,upd:updStandby},
  mx:{name:"Display racing (banda giri curva)",size:[20,10],props:[...MX_PROPS.slice(0,2),...P_SHIFT,...MX_PROPS.slice(2)],html:mxHTML,upd:updMx},
  tft:{name:"Display a colori (TFT con spie)",size:[18,9],props:[TFT_PROPS[0],...P_SHIFT,...TFT_PROPS.slice(1)],html:tftHTML,upd:updTft},
  value:{name:"Un dato a scelta",size:[4,3],props:[{k:"field",label:"Dato",type:"field"},{k:"label",label:"Titolo (vuoto = automatico)",type:"text"},{k:"abs",label:"Senza segno meno",type:"check"}],
    html:w=>{ const f=FIELDS[w.field]||["?","",0]; return `<div class="lbl">${escapeHtml(w.label||f[0])}</div><div class="big" style="text-align:left;font-size:min(48cqh,${Math.max(14,80/Math.max(3,(f[1]||"").length+4))}cqw)"><span data-v="1"></span><span style="font-size:.4em;color:var(--dim)"> ${escapeHtml(f[1])}</span></div>`; },
    upd:(el,w)=>{ let v=derived(w.field); if(w.abs && typeof v==="number") v=Math.abs(v); const t=fmtField(w.field,v); const s=el.querySelector("[data-v]"); s.textContent=t==null?"—":t; s.classList.toggle("na",t==null); }},
  pedals:{name:"Pedali",size:[4,5],html:()=>`<div class="pedals"><div class="pedal"><i data-pd="clutch" style="background:var(--blue)"></i></div><div class="pedal"><i data-pd="brake" style="background:var(--red)"></i></div><div class="pedal"><i data-pd="throttle" style="background:var(--green)"></i></div></div>`,
    upd:(el)=>el.querySelectorAll("[data-pd]").forEach(i=>i.style.height=Math.max(0,Math.min(1,S[i.dataset.pd]||0))*100+"%")},
  gforce:{name:"Forze G",size:[4,5],html:()=>`<div style="position:relative;width:min(100%,100cqh);aspect-ratio:1;margin:auto"><div class="gring"></div><div class="gring" style="inset:28%"></div><div class="gdot"></div></div>`,
    upd:(el)=>{ const d=el.querySelector(".gdot"); d.style.left=(50+Math.max(-3,Math.min(3,S.gLat||0))/3*44)+"%"; d.style.top=(50-Math.max(-3,Math.min(3,S.gLon||0))/3*44)+"%"; }},
  label:{name:"Scritta",size:[6,1],props:[{k:"text",label:"Testo",type:"text"}],html:w=>`<div class="big" style="font-size:min(60cqh,12cqw)">${escapeHtml(w.text||"Testo")}</div>`},
  dial:{name:"Quadrante a lancetta",size:[9,9],bare:true,props:[{k:"field",label:"Cosa misura",type:"select",opts:[["rpm","Giri motore (contagiri)"],["speed","Velocità (tachimetro)"],["fuel","Carburante"],["waterTemp","Temperatura acqua"],["oilTemp","Temperatura olio"],["turbo","Turbo"],["airPressure","Aria freni (camion)"]]},
      {k:"showGear",label:"Marcia al centro",type:"check"},{k:"digital",label:"Valore in cifre al centro",type:"check",def:true},{k:"eco",label:"Fascia verde di risparmio (camion)",type:"check"},{k:"max",label:"Fondo scala (vuoto = automatico)",type:"text"},...P_SHIFT],
    html:()=>`<div class="dialbox"></div>`, upd:updDial},
  button:{name:"Tasto",size:[4,3]},
};
// ----- quadranti a lancetta (SVG) -----
const DIALS={rpm:{unit:"×1000 giri/min",min:0,scale:1000},speed:{unit:"km/h",min:0},fuel:{unit:"carburante",min:0,ef:true},
  waterTemp:{unit:"acqua °C",min:40,max:140},oilTemp:{unit:"olio °C",min:40,max:160},turbo:{unit:"turbo bar",min:0,max:3},airPressure:{unit:"aria freni psi",min:0,max:150}};
function dialRange(w){
  const f=w.field||"rpm", d=DIALS[f]||DIALS.rpm, typ=(scr()&&scr().type)||S.autoProfile;
  if(+w.max>0) return [d.min, +w.max];
  if(f==="rpm") return [0, Math.max(3000, Math.ceil(((S.maxRpm||0) || (typ==="camion"?2500:8000))/1000)*1000)];
  if(f==="speed") return [0, typ==="camion"?140:typ==="stradale"?240:typ==="formula"?360:300];
  if(f==="fuel") return [0, S.fuelMax||100];
  return [d.min, d.max];
}
const P2=(r,deg)=>{ const a=deg*Math.PI/180; return [100+r*Math.cos(a),100+r*Math.sin(a)]; };
const ANG=f=>135+270*Math.max(0,Math.min(1,f));
function arc(r,f0,f1,cls){ const [x0,y0]=P2(r,ANG(f0)), [x1,y1]=P2(r,ANG(f1)); return `<path class="${cls}" d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${(f1-f0)*270>180?1:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}"/>`; }
function dialSVG(w,mn,mx){
  const f=w.field||"rpm", d=DIALS[f]||DIALS.rpm, span=mx-mn, gid="g"+w.id;
  let step = f==="rpm"?(mx>14000?2000:1000) : f==="speed"?(mx>200?40:mx>100?20:10) : span/4;
  const major=[]; for(let v=mn; v<=mx+1e-6; v+=step) major.push(v);
  const minorN = f==="speed" ? (step>=40?4:2) : (f==="rpm"?(step>1000?4:2):2);
  let h=`<svg viewBox="0 0 200 200" class="dial"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="dr1"/><stop offset="1" class="dr2"/></linearGradient></defs>
    ${DIAL_IMG.has(document.body.dataset.style)?`<image href="${asset("pezzi/quadrante-"+document.body.dataset.style+".webp")}" x="1.5" y="1.5" width="197" height="197"/>`:`<circle cx="100" cy="100" r="95" class="dbezel" stroke="url(#${gid})"/><circle cx="100" cy="100" r="88" class="dface"/>`}`;
  if(f==="rpm"){ const red=(S.shiftRpm||mx*0.9)/mx; h+=arc(80,Math.min(red,0.97),1,"dred"); if(w.eco) h+=arc(80,1000/mx,1600/mx,"deco"); }
  if(f==="waterTemp"||f==="oilTemp") h+=arc(80,((f==="waterTemp"?115:135)-mn)/span,1,"dred");
  if(f==="fuel") h+=arc(80,0,0.12,"dred");
  major.forEach((v,i)=>{ const fr=(v-mn)/span, [x0,y0]=P2(84,ANG(fr)), [x1,y1]=P2(70,ANG(fr));
    h+=`<line class="dtick" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/>`;
    if(i<major.length-1) for(let k=1;k<minorN;k++){ const fm=fr+(step/span)*k/minorN, [a,b]=P2(84,ANG(fm)), [c,e]=P2(77,ANG(fm)); h+=`<line class="dtick2" x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${e.toFixed(1)}"/>`; }
    let lab = d.scale ? Math.round(v/d.scale) : Math.round(v*10)/10;
    if(d.ef) lab = i===0?"E":i===major.length-1?"F":i===2?"½":"";
    if(lab!==""){ const [tx,ty]=P2(57,ANG(fr)); h+=`<text class="dnum${String(lab).length>2?" d3":""}" x="${tx.toFixed(1)}" y="${(ty+5).toFixed(1)}">${lab}</text>`; } });
  h+=`<text class="dunit" x="100" y="80">${d.unit}</text>`;
  const both = w.showGear && w.digital!==false;
  if(w.showGear) h+=`<text class="dgear" x="100" y="${both?150:160}" data-dg="1"${both?' style="font-size:30px"':""}>N</text>`;
  if(w.digital!==false) h+=`<text class="ddig" x="100" y="${both?175:155}" data-dd="1"${both?' style="font-size:15px"':""}>0</text>`;
  h+=`<g data-needle="1" transform="rotate(135 100 100)"><line class="dneedle" x1="86" y1="100" x2="178" y2="100"/></g><circle cx="100" cy="100" r="9" class="dhub"/></svg>`;
  return h;
}
function updDial(el,w){
  const box=el.querySelector(".dialbox"); const [mn,mx]=dialRange(w); const key=mn+"|"+mx+"|"+(S.shiftRpm|0)+"|"+document.body.dataset.style;
  if(box._k!==key){ box.innerHTML=dialSVG(w,mn,mx); box._k=key; box._n=box.querySelector("[data-needle]"); box._d=box.querySelector("[data-dd]"); box._g=box.querySelector("[data-dg]"); box._v=mn; }
  const f=w.field||"rpm"; let v=S[f]; if(v==null||isNaN(v)) v=mn;
  box._v += (v-box._v)*0.5;  // lancetta morbida
  box._n.setAttribute("transform",`rotate(${ANG((box._v-mn)/(mx-mn)).toFixed(2)} 100 100)`);
  if(box._d){ const t=fmtField(f,S[f]); box._d.textContent = t==null?"—":(f==="fuel"&&!S.fuelPct?t+" L":t); }
  if(box._g){ box._g.textContent=S.gear||"N"; const st=shiftState(w); box._g.classList.toggle("shift",st>0); box._g.classList.toggle("shiftblink",st===2); }
}
function cells(el, arr, lo, hi, dec){ el.querySelectorAll(".cell").forEach((c,i)=>{ const v=arr&&arr[i]; c.textContent = v>0 ? Number(v).toFixed(dec) : "—"; c.style.background = lo ? tempColor(v,lo,hi) : "#1c2129"; }); }
function updLeds(el){
  const leds=el.querySelectorAll(".led"), shift=S.shiftRpm||(S.maxRpm||0)*0.96, rpm=S.rpm||0;
  const start=shift*(S.autoProfile==="camion"?0.6:0.80), frac=shift>0?Math.max(0,Math.min(1,(rpm-start)/(shift-start))):0, lit=Math.round(frac*leds.length);
  el.querySelector(".leds").classList.toggle("flash", shift>0 && rpm>=shift && (Date.now()/90|0)%2===0);
  leds.forEach((l,i)=>l.className="led"+(i<lit?(i<leds.length*0.4?" g":i<leds.length*0.75?" y":" r"):""));
}

// ===================== tasti =====================
function keyLabel(k){ const e=KEYS.find(x=>x.k===k); return e&&e.it ? k+" ("+e.it+")" : k; }
function keyName(key,mods){ if(!key) return ""; if(String(key).startsWith("@bng:")) return "BeamNG"; return [...(mods||[]).map(m=>m[0].toUpperCase()+m.slice(1)), keyLabel(key)].join(" + "); }
function buttonHTML(w){
  const ic=iconHTML(w.icon), showLab=w.showLabel!==false || !ic;
  const ek=effKey(w);
  const jn = w.joy ? "Volante "+w.joy.btn : "";
  const kn = ek.src==="wheel" ? `<span class="kn ok">${jn} → ${escapeHtml(keyName(ek.key,ek.mods))}</span>`
    : ek.src==="wheelmiss" ? `<span class="kn todo">${jn} · non trovato nel gioco</span>`
    : ek.key ? `<span class="kn${ek.src!=="own"?" ok":""}">${escapeHtml(keyName(ek.key,ek.mods))}${ek.src==="game"?" · dal gioco":ek.src==="def"?" · predefinito":""}</span>` : `<span class="kn todo">da assegnare</span>`;
  const ob = catOverride("btn");
  const bt = w.bt || (ob!==undefined ? ob : look(themeOf(scr()||{})).btn) || "";
  const knShow = editing || !ek.key || ek.src==="wheelmiss" ? kn : "";
  return `<div class="btn${w.color?" c-"+w.color:""}${ic?"":" noic"}${showLab?"":" iconly"}"${bt?` data-bt="${bt}"`:""}${w.bg?` style="background:${w.bg}"`:""}>${w.mode==="hold"&&editing?'<span class="hold">TIENI</span>':""}${ic}${showLab?`<span class="lab">${escapeHtml(w.label||"")}</span>`:""}${knShow}</div>`;
}
function sendKey(action,key,mods,role){ return post("/key",{action,key,mods,role}); }
// ----- comandi letti dal file del gioco sul PC -----
let BIND={game:"",roles:{},actions:[]}, bindGame=null, bindTime=0, bindVeh="";
function roleOf(w){
  if(String(w.id||"").startsWith("auto-bng-")) return "";      // comando proprio di BeamNG: l'icona è solo un disegno
  if(!w.icon||!w.icon.startsWith("lib:")) return ""; let r=w.icon.slice(4); const l=(w.label||"").trim();
  if(["retarder","engine-brake","tc","abs"].includes(r)){ if(/\+$/.test(l)) r+="-up"; else if(/[−-]$/.test(l)) r+="-down"; }
  return r;
}
// tasto da premere: quello impostato nel gioco, se il tasto dell'app è rimasto "predefinito" o vuoto
function joyMatch(a,J){ return (a.joy||[]).some(x=>x.btn===J.btn && (!x.vid||!J.vid||(x.vid===J.vid&&x.pid===J.pid))); }
function effKey(w){
  if(w.joy){   // pulsante del volante: premo il tasto della tastiera che nel gioco fa lo stesso comando
    const a=(BIND.actions||[]).find(a=>a.keys.length&&joyMatch(a,w.joy));
    if(a) return {key:a.keys[0][0],mods:a.keys[0][1]||[],src:"wheel"};
    return {key:w.key||"",mods:w.mods||[],src:w.key?"own":"wheelmiss"};
  }
  const r=roleOf(w), b=r&&BIND.roles&&BIND.roles[r];
  if(b && (w.def || !w.key)) return {key:b[0],mods:b[1]||[],src:"game"};
  return {key:w.key,mods:w.mods||[],src:w.def?"def":"own"};
}
function loadBind(g){
  bindGame=g; bindTime=Date.now();
  if(!g){ if(BIND.game){ BIND={game:"",roles:{},actions:[]}; if(CFG&&!editing) render(); } return Promise.resolve(); }
  try{ localStorage.setItem("sdLastGame",g); }catch(e){}
  return fetch("/comandi?game="+encodeURIComponent(g)).then(r=>r.json()).then(j=>{
    const sig=b=>JSON.stringify([b.roles||{},(b.actions||[]).map(a=>[a.id,a.keys])]);
    const changed=sig(j)!==sig(BIND); BIND=j; if(changed && CFG && !editing){ keyPage=0; render(); } }).catch(()=>{});
}
// Tutti i tasti partono al tocco. Quelli da tenere premuti (clacson, lampeggio) restano premuti finché tieni il dito.
const TOGGLED={};   // funzioni accese/spente con un tasto (veicolo|tasto -> acceso)
function pressButton(el,w,down){
  if(down){
    const ek=effKey(w);
    if(!ek.key){ hint("Questo tasto non ha ancora un tasto della tastiera: tocca ✎ Modifica, poi il tasto e Proprietà", 4000); return; }
    el.querySelector(".btn").classList.add("down"); el._dn=ek;
    if(w.mode==="hold"){ el._held=ek; sendKey("down",ek.key,ek.mods); }
    else { sendKey("tap",ek.key,ek.mods);
      if(w.lamp==="latch"){ const k=(S.carKey||"")+"|"+w.id; TOGGLED[k]=!TOGGLED[k]; el.querySelector(".btn").classList.toggle("lit",!!TOGGLED[k]); } }
  } else {
    el._dn=null; el.querySelector(".btn")?.classList.remove("down");
    if(el._held){ const h=el._held; el._held=false; sendKey("up",h.key,h.mods); }
  }
}

// ===================== disegno della schermata =====================
let RENDERED=[];
const STYLES={
  tecnico:{name:"Tecnico (quello di sempre)",bg:"#07080a",tile:"#111419",text:"#e9edf2",accent:"#2fd36b",button:"#181c23",font:"system",radius:14,gap:8},
  sportivo:{name:"Sportivo (auto da corsa e GT)",bg:"#0a0a0a",tile:"#121212",text:"#f2f2f2",accent:"#ff2a2a",button:"#161616",font:"condensed",radius:6,gap:6},
  lusso:{name:"Lusso (berlina di alta gamma)",bg:"#05070c",tile:"#0c1220",text:"#e8eef8",accent:"#4aa3ff",button:"#111a2b",font:"elegante",radius:22,gap:10},
  camion:{name:"Camion (strumenti da cabina)",bg:"#050505",tile:"#0e0e0e",text:"#f4f1ea",accent:"#ff9d1c",button:"#1c1c1c",font:"din",radius:10,gap:6},
  classico:{name:"Classico (auto d'epoca)",bg:"#1b120c",tile:"#24180f",text:"#f3e9d2",accent:"#d9a441",button:"#2c1d12",font:"classico",radius:12,gap:8},
  elettrica:{name:"Elettrica (schermo moderno chiaro)",bg:"#e6e9ee",tile:"#ffffff",text:"#14171c",accent:"#1e7cf2",button:"#ffffff",font:"system",radius:20,gap:10},
  rally:{name:"Rally (alluminio e nero opaco)",bg:"#0b0b0d",tile:"#101114",text:"#f1f3f5",accent:"#ff7a1a",button:"#17181b",font:"condensed",radius:6,gap:6},
  ottanta:{name:"Anni '80 (plastica nera e luce ambra)",bg:"#0c0b0a",tile:"#12100e",text:"#ffd9a8",accent:"#ff8a1e",button:"#1a1816",font:"din",radius:3,gap:6},
  usa:{name:"Camion americano (cromo e bordeaux)",bg:"#0c0807",tile:"#120e0d",text:"#f6efe6",accent:"#e5483a",button:"#1b1514",font:"din",radius:8,gap:7},
  monoposto:{name:"Formula moderna (titanio e ciano)",bg:"#06090b",tile:"#0b1013",text:"#eaf6fa",accent:"#35d3ff",button:"#10171b",font:"system",radius:8,gap:7},
  prototipo:{name:"Endurance (kevlar e oro)",bg:"#090907",tile:"#0f0f0c",text:"#f3efe2",accent:"#d8b45a",button:"#181812",font:"condensed",radius:8,gap:7},
  drift:{name:"Drift giapponese (viola e neon)",bg:"#0a070d",tile:"#120d17",text:"#f5eefb",accent:"#d04bff",button:"#1a1320",font:"condensed",radius:10,gap:7},
  fuoristrada:{name:"Fuoristrada (verde oliva e gomma)",bg:"#12140e",tile:"#14170f",text:"#f0f1e6",accent:"#ffb02e",button:"#1d2117",font:"din",radius:10,gap:8},
  supercar:{name:"Supercar (alcantara e giallo)",bg:"#080808",tile:"#0f0f0f",text:"#f6f6f2",accent:"#ffd21f",button:"#171717",font:"elegante",radius:6,gap:8},
};
// sfondi del cruscotto (texture in web/sfondi) e tipi di tasti
const WALLS={auto:[["pelle","Pelle nera"],["alluminio","Alluminio spazzolato"],["radica","Radica di legno"],["softtouch","Plastica soft-touch"]],
  gara:[["carbonio","Fibra di carbonio"],["alcantara","Alcantara"],["nidoape","Nido d'ape"],["forato","Alluminio forato"]],
  camion:[["mandorlata","Lamiera mandorlata"],["goffrata","Plastica goffrata"],["cabina","Plastica cabina"],["tessuto","Tessuto sedili"]]};
WALLS.plance=[["plancia-tecnico","Prototipo da gara"],["plancia-sportivo","GT: carbonio e cuciture rosse"],["plancia-lusso","Berlina di lusso"],["plancia-camion","Cabina del camion"],["plancia-classico","Auto d'epoca in radica"],["plancia-elettrica","Elettrica chiara"],["plancia-rally","Rally"],["plancia-ottanta","Anni '80"],["plancia-usa","Camion americano"],["plancia-monoposto","Formula moderna"],["plancia-prototipo","Endurance"],["plancia-drift","Drift giapponese"],["plancia-fuoristrada","Fuoristrada"],["plancia-supercar","Supercar"]];
const WALL_IDS=new Set(Object.values(WALLS).flat().map(x=>x[0]));
// aspetto effettivo: quello che non è mai stato scelto lo decide lo stile (plancia, riquadri, tipo di tasti)
const STYLE_BTN={sportivo:"volante",lusso:"auto",camion:"bilanciere",classico:"cromato",rally:"levetta",ottanta:"ottanta",usa:"usa",monoposto:"gara",prototipo:"gara",drift:"drift",fuoristrada:"fuoristrada",supercar:"supercar"};
// ----- "Grafica nuova (prova)": immagini fatte con ComfyUI in grafica2/, stessi nomi delle originali.
// Si sceglie in ⚙; di partenza resta la grafica attuale. Un file che manca in grafica2 usa quello di sempre.
const G2_ON = store("grafica")==="nuova";
let G2_FILES = new Set();
function asset(p){ return G2_ON && G2_FILES.has(p) ? "grafica2/"+p : p; }
function applyG2css(){
  if(!G2_ON || !G2_FILES.size) return;
  const css=[];
  for(const sh of document.styleSheets){ let rules; try{ rules=sh.cssRules; }catch(e){ continue; }
    for(const r of rules){ const t=r.cssText; if(!t || t.indexOf("pezzi/")<0) continue;
      const n=t.replace(/url\(("?)(pezzi\/[^)"]+)\1\)/g,(m,q,f)=>G2_FILES.has(f)?`url(${q}grafica2/${f}${q})`:m);
      if(n!==t) css.push(n); } }
  const st=document.createElement("style"); st.id="g2css"; st.textContent=css.join("\n"); document.head.appendChild(st);
  if(G2_FILES.has("pezzi/cornice-racing.webp")) document.body.classList.add("g2-racing");
  if(G2_FILES.has("pezzi/cornice-colori.webp")) document.body.classList.add("g2-colori");
}
const G2_READY = G2_ON ? fetch("grafica2/elenco.json",{cache:"no-store"}).then(r=>r.json()).then(l=>{ G2_FILES=new Set(l); applyG2css(); }).catch(()=>{}) : Promise.resolve();
const DIAL_IMG=new Set(["sportivo","lusso","camion","classico","rally","ottanta","usa","monoposto","prototipo","drift","fuoristrada","supercar"]);
function look(t){
  t=t||{}; const st=STYLES[t.style]?t.style:"tecnico", isAuto=t.wall===undefined||t.wall==="stile", wall=isAuto?"plancia-"+st:t.wall;
  const chiara=wall==="plancia-elettrica";
  return {st,wall,isAuto,dim:t.wallDim!=null?+t.wallDim:chiara?0:wall==="plancia-fuoristrada"?30:String(wall).startsWith("plancia-")?10:35,
    tiles:t.tiles||(isAuto&&!chiara?"semi":"pieni"), btn:t.btn!==undefined?t.btn:(STYLE_BTN[st]||"")};
}
const BTN_TYPES=[["","Dello stile"],["auto","Auto moderna (soft-touch con led)"],["volante","Volante (gommati)"],["gara","Gara (tondi colorati)"],
  ["levetta","Levetta con coperchio"],["bilanciere","Bilanciere da camion"],["cromato","Cromati d'epoca"],["ottanta","Anni '80 (squadrati)"],["usa","Camion americano (cornice cromata)"],["drift","Alluminio viola"],["fuoristrada","Fuoristrada (gomma e oliva)"],["supercar","Supercar (carbonio forgiato)"]];
function applyTheme(t){
  t=t||{}; const r=document.documentElement.style;
  r.setProperty("--bg",t.bg||"#07080a"); r.setProperty("--tile",t.tile||"#111419"); r.setProperty("--txt",t.text||"#e9edf2"); r.setProperty("--accent",t.accent||"#2fd36b"); r.setProperty("--panel2",t.button||"#181c23");
  r.setProperty("--radius",(t.radius!=null?t.radius:14)+"px"); r.setProperty("--gap",(t.gap!=null?t.gap:8)+"px");
  const fonts={system:'-apple-system,"SF Pro Display","Segoe UI",Roboto,sans-serif',condensed:'"Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif-condensed,sans-serif',
    din:'"DIN Alternate","DIN Condensed","Bahnschrift","D-DIN",sans-serif',mono:'"SF Mono",Menlo,"Roboto Mono",Consolas,monospace',round:'"SF Pro Rounded","Arial Rounded MT Bold","Varela Round",sans-serif'};
  fonts.elegante='"Avenir Next","Helvetica Neue","Segoe UI Light","Segoe UI",sans-serif'; fonts.classico='Georgia,"Times New Roman",serif';
  r.setProperty("--font",fonts[t.font]||fonts.system);
  document.body.dataset.style = STYLES[t.style] ? t.style : "tecnico";
  const lk=look(t); document.body.dataset.tiles = lk.tiles;
  const wl=$("wall");
  if(wl){
    const img = t.wall==="mia"&&t.wallImg ? t.wallImg : WALL_IDS.has(lk.wall) ? asset("sfondi/"+lk.wall+".jpg") : "";
    wl.style.backgroundImage = img ? `url("${img}")` : "none";
    wl.style.backgroundSize = {carbonio:"300px",forato:"300px",nidoape:"320px",mandorlata:"400px","plancia-monoposto":"104% 104%"}[lk.wall]||"";
    wl.style.backgroundPosition = lk.wall==="plancia-monoposto"?"50% 0":"";
    wl.className = !img ? "none" : (t.wall==="mia"||lk.wall.startsWith("plancia-") ? "cover" : "")+(lk.dim>0?"":" chiaro");
    document.body.classList.toggle("haswall",!!img);
    r.setProperty("--dim", (lk.dim/100).toFixed(2));
  }
}
function visibleWidgets(s){
  let ws=s.widgets;
  if(!editing && devMode!=="all") ws=ws.filter(w=>devMode==="keys" ? w.type==="button" : w.type!=="button");
  if(!ws.length) ws=s.widgets;
  return ws;
}
function render(){
  const s=scr(); const st=$("stage"); st.innerHTML=""; RENDERED=[]; capKey="";
  if(!s) return;
  applyTheme(themeOf(s));
  KEYPG={n:1,page:0};
  let ws=visibleWidgets(autoLayoutOn() ? {...s, widgets:autoLayout(s.widgets.map(withAlt))} : s);
  const paged=ws.filter(w=>w.type==="button" && w.pg!==undefined);
  if(paged.length){ const n=Math.max(...paged.map(w=>w.pg))+1; keyPage=Math.min(keyPage,n-1);
    KEYPG={n,page:keyPage,x0:Math.min(...paged.map(w=>w.x)),x1:Math.max(...paged.map(w=>w.x+w.w)),y0:Math.min(...paged.map(w=>w.y)),y1:ROWS};
    ws=ws.filter(w=>w.type!=="button" || (w.pg||0)===keyPage); }
  if(bigDisp && !editing){ const dw=dispWidget(); if(dw) ws=[{...dw, x:0, y:0, w:COLS, h:ROWS, case:false}]; }   // display a tutto schermo, senza cornice
  // telefono in verticale: elementi impilati in colonna, si scorre col dito
  const flow = !editing && innerHeight>innerWidth && innerWidth<700;
  st.classList.toggle("flow", flow);
  if(flow) ws=[...ws].sort((a,b)=>a.y-b.y||a.x-b.x);
  // con "solo dati" / "solo tasti" gli elementi rimasti riempiono lo schermo
  let x0=0,y0=0,x1=COLS,y1=ROWS;
  if(!editing && devMode!=="all" && !flow){ x0=Math.min(...ws.map(w=>w.x)); y0=Math.min(...ws.map(w=>w.y)); x1=Math.max(...ws.map(w=>w.x+w.w)); y1=Math.max(...ws.map(w=>w.y+w.h)); }
  const sx=100/(x1-x0), sy=100/(y1-y0);
  for(const w0 of ws){
    const w = editing ? w0 : withAlt(w0);
    const t=WT[w.type]; if(!t) continue;
    const el=document.createElement("div"); el.className="w"+(t.bare?" bare":"")+(w.id===selId?" sel":""); el.dataset.id=w.id;
    if(flow){ const isB=w.type==="button"; el.style.gridColumn="span "+(isB?2:Math.min(6,Math.max(3,Math.round(w.w/4)))); el.style.gridRow="span "+(isB?2:Math.max(1,Math.min(4,Math.ceil(w.h*0.6)))); }
    else { el.style.left=(w.x-x0)*sx+"%"; el.style.top=(w.y-y0)*sy+"%"; el.style.width=w.w*sx+"%"; el.style.height=w.h*sy+"%"; }
    if(w.type==="button") el.innerHTML=buttonHTML(w);
    else el.innerHTML=`<div class="tile${t.center||w.type==="gear"?" center":""}"${w.bg?` style="background:${w.bg}"`:""}>${t.html(w)}</div>`;
    el.insertAdjacentHTML("beforeend",'<div class="handle"></div>');
    attach(el,w,w0); st.appendChild(el); RENDERED.push([el,w]);
  }
  // più pagine di tasti: freccetta a destra (pagina dopo) o a sinistra (pagina prima), a metà della zona dei tasti
  if(KEYPG.n>1 && !flow && !bigDisp){
    const my=((KEYPG.y0+KEYPG.y1)/2-y0)*sy;
    const arrow=(dir,txt)=>{ const a=document.createElement("button"); a.type="button"; a.className="pgarrow "+(dir>0?"r":"l");
      a.textContent=txt; a.setAttribute("aria-label",dir>0?"Altri tasti":"Tasti di prima"); a.style.top=my+"%";
      a.style[dir>0?"left":"left"]=(dir>0?(KEYPG.x1-x0)*sx:(KEYPG.x0-x0)*sx)+"%";
      a.addEventListener("pointerdown",e=>{ e.stopPropagation(); e.preventDefault(); goKeyPage(dir); });
      st.appendChild(a); };
    if(KEYPG.page<KEYPG.n-1) arrow(1,"›");
    if(KEYPG.page>0) arrow(-1,"‹");
    const d=document.createElement("div"); d.className="pgdots"; d.style.top=((KEYPG.y1-y0)*sy)+"%"; d.style.left=(((KEYPG.x0+KEYPG.x1)/2-x0)*sx)+"%";
    d.innerHTML=Array.from({length:KEYPG.n},(_,i)=>`<i class="${i===KEYPG.page?"on":""}"></i>`).join(""); st.appendChild(d);
  }
  const r=st.getBoundingClientRect(); st.style.setProperty("--cw",r.width/COLS+"px"); st.style.setProperty("--ch",r.height/ROWS+"px");
  updateEdbar();
}
function attach(el,w,w0){
  if(w.type==="digi"||w.type==="tft"||w.type==="mx") el.addEventListener("click",()=>{ if(editing||justSwiped()) return;
    const flip=()=>{ el._pg=((el._pg||0)+1)%(w.type==="mx"?mxPages(w):digiPages(w)).length; ({tft:updTft,mx:updMx,digi:updDigi})[w.type](el,w); };
    if(!dblDispOn()){ flip(); return; }
    if(el._tapT){ clearTimeout(el._tapT); el._tapT=0; setBigDisp(!bigDisp); return; }   // doppio tocco: display grande / normale
    el._tapT=setTimeout(()=>{ el._tapT=0; flip(); },280); });
  if(w.type==="button"){
    el.addEventListener("pointerdown",e=>{ if(editing) return; e.preventDefault(); wake();
      if(el.classList.contains("nocap")){ openSwap(w0||w); return; }   // comando che il veicolo non ha: proponi un'altra funzione
      pressButton(el,w,true); });
    ["pointerup","pointercancel","pointerleave"].forEach(ev=>el.addEventListener(ev,()=>{ if(!editing && el._dn) pressButton(el,w,false); }));
  }
  if(w.type==="bias"){
    el.querySelectorAll("[data-bias]").forEach(b=>{
      b.addEventListener("pointerdown",e=>{ if(editing) return; e.preventDefault(); const d=b.dataset.bias; const key=w[d+"Key"], mods=w[d+"Mods"];
        if(!key && !S.demo){ hint("Imposta il tasto del ripartitore: ✎ Modifica, tocca il ripartitore, Proprietà"); return; }
        const gk=BIND.roles&&BIND.roles["bias-"+d]; const k2=gk?gk[0]:key, m2=gk?(gk[1]||[]):mods;
        b.classList.add("down"); sendKey("tap",k2,m2,d==="up"?"biasUp":"biasDown"); });
      ["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>b.classList.remove("down")));
    });
  }
}

// ----- scorrimento orizzontale col dito, solo sulla parte del cruscotto: cambia cruscotto -----
// (sui tasti niente scorrimento: i tasti partono al tocco; le pagine si cambiano con le freccette)
const SW={id:null, sx:0, sy:0, on:false, zone:"", end:0};
function swipeZone(x,y){
  for(const [el,w] of RENDERED){ if(w.type!=="button") continue; const r=el.getBoundingClientRect();
    if(x>=r.left-8 && x<=r.right+8 && y>=r.top-8 && y<=r.bottom+8) return "tasti"; }
  return document.elementFromPoint(x,y)?.closest(".pgarrow") ? "tasti" : "cruscotto";
}
function swipeAllowed(){ return !editing && !bigDisp && !$("stage").classList.contains("flow") && view==="dash" && !popKind && !document.querySelector(".modal.on"); }
function goKeyPage(dir){
  const p=KEYPG.page+dir;
  if(KEYPG.n>1 && p>=0 && p<KEYPG.n){ keyPage=p; render(); updateAll(); return true; }
  return false;
}
function cycleDash(dir){   // i cruscotti della categoria del veicolo (si scelgono in Custom)
  const cc=curCat(), list=cc?catDash(cc):allDash(); if(!list.length) return;
  const cur=isVehicleScr(screenId)?CFG.screens[screenId].vehicle.base:screenId;
  let i=list.indexOf(cur); i=i<0?(dir>0?0:list.length-1):(i+dir+list.length)%list.length;
  choose({scr:list[i]}); hint(dashName(list[i]),1300);
}
(function(){
  const st=$("stage");
  st.addEventListener("pointerdown",e=>{ SW.id=null; if(!swipeAllowed()) return; const z=swipeZone(e.clientX,e.clientY); if(z!=="cruscotto") return;
    SW.id=e.pointerId; SW.on=false; SW.sx=e.clientX; SW.sy=e.clientY; },true);
  addEventListener("pointermove",e=>{ if(e.pointerId!==SW.id||SW.on) return; const dx=e.clientX-SW.sx, dy=e.clientY-SW.sy;
    if(Math.abs(dx)>14 && Math.abs(dx)>1.5*Math.abs(dy)){ SW.on=true; try{ st.setPointerCapture(e.pointerId); }catch(err){} } },true);   // così il gesto non si perde se la schermata si ridisegna
  const end=e=>{ if(e.pointerId!==SW.id) return; SW.id=null; if(!SW.on) return; SW.on=false; SW.end=Date.now();
    const dx=e.clientX-SW.sx; if(e.type==="pointerup" && Math.abs(dx)>=70) cycleDash(dx<0?1:-1); };
  addEventListener("pointerup",end,true); addEventListener("pointercancel",end,true);
})();
function justSwiped(){ return Date.now()-SW.end<450; }

// ----- funzione diversa per i tasti dei comandi che il veicolo non ha -----
// w.alt = { "<veicolo>": {...}, "*": {...} }: "*" vale per tutti i veicoli che non hanno il comando originale
const ALT_FIELDS=["label","icon","key","mods","def","joy"];
function capMissing(w){ const cap = w.type==="button" ? CAP_OF_ROLE[roleOf(w)] : CAP_OF_WIDGET[w.type]; return !!cap && capNo(cap); }
// il veicolo non ha questa funzione (in BeamNG il "limitatore" è il launch control, che ha un suo dato)
function capNo(c){ return (S.has||{})[c]===false && !(c==="pitLimiter" && S.twoStep!==null && S.twoStep!==undefined); }
function withAlt(w){
  if(!w.alt) return w;
  const a = (S.carKey && w.alt[S.carKey]) || (capMissing(w) && w.alt["*"]);
  if(!a) return w;
  const m={...w,...a,_alt:true}; if(!a.joy) delete m.joy; return m;
}
let altKey="";
function checkAltRender(){
  const k=(S.carKey||"")+"|"+JSON.stringify(S.has||{})+"|"+(S.gameId||"")+"|"+(S.autoProfile||"")+"|"+(S.autoClass||"")+"|"+!!S.connected+"|"+JSON.stringify(BIND.roles||{});
  if(k===altKey) return; const first=!altKey; if((altKey.split("|")[0])!==(S.carKey||"")) keyPage=0; altKey=k;
  if(!first && !editing && ((scr()?.widgets||[]).some(w=>w.alt) || autoLayoutOn())) render();
}

// ===================== tasti disposti in automatico per il veicolo =====================
// Per ogni veicolo: solo i comandi utili a quel tipo di mezzo, che il veicolo ha e che hanno un tasto
// che funziona (letto dal gioco o predefinito), raggruppati (luci, frecce, motore, assistenze, freni...).
// I riquadri dei dati restano dove sono. In Modifica si vede sempre la schermata salvata.
const ROLE_GROUPS=[
  ["low-beam","high-beam","flash","rain-light","beacon"],
  ["signal-left","hazard","signal-right"],
  ["ignition","starter","engine","limiter"],
  ["tc-down","tc","tc-up","abs-down","abs","abs-up"],
  ["bias-up","bias-down","engine-brake-down","engine-brake","engine-brake-up","retarder-down","retarder-up","parking","handbrake"],
  ["map-down","map-up","ers-down","ers-up","boost","drs"],
  ["cruise","trailer","diff-lock","lift-axle","gearbox"],
  ["wiper","horn","pit","radio","camera","reset"]];
// comandi utili per tipo di veicolo, dal più importante (se lo spazio non basta, restano i primi)
const PROFILE_ROLES={
  formula:["bias-up","bias-down","drs","limiter","map-up","map-down","ers-up","ers-down","boost","tc-up","tc-down","pit","radio","starter","ignition"],
  gara:["bias-up","bias-down","tc-up","tc-down","abs-up","abs-down","limiter","map-up","map-down","low-beam","flash","wiper","rain-light","ignition","starter","pit","signal-left","hazard","signal-right","drs","ers-up","ers-down","boost","horn"],
  rally:["bias-up","bias-down","low-beam","high-beam","wiper","map-up","map-down","tc-up","tc-down","reset","handbrake","ignition","starter","horn","boost"],
  stradale:["low-beam","high-beam","signal-left","hazard","signal-right","flash","wiper","horn","ignition","starter","engine","parking","handbrake","cruise","limiter","camera","reset"],
  camion:["low-beam","high-beam","signal-left","hazard","signal-right","flash","wiper","horn","engine","ignition","parking","engine-brake","engine-brake-down","engine-brake-up","retarder-down","retarder-up","cruise","trailer","diff-lock","lift-axle","beacon","gearbox"]};
const ROLE_LABEL={"low-beam":"Luci","high-beam":"Abbaglianti","flash":"Lampeggio","rain-light":"Luce pioggia","beacon":"Lampeggianti",
  "signal-left":"Freccia sx","hazard":"Quattro frecce","signal-right":"Freccia dx","ignition":"Accensione","starter":"Avviamento","engine":"Start/Stop motore",
  "limiter":"Limitatore box","tc-down":"TC −","tc":"TC","tc-up":"TC +","abs-down":"ABS −","abs":"ABS","abs-up":"ABS +","bias-up":"Bias avanti",
  "bias-down":"Bias dietro","engine-brake-down":"Freno motore −","engine-brake":"Freno motore","engine-brake-up":"Freno motore +",
  "retarder-down":"Retarder −","retarder-up":"Retarder +","parking":"Freno stazionamento","handbrake":"Freno a mano","map-down":"Mappa −",
  "map-up":"Mappa +","ers-down":"ERS −","ers-up":"ERS +","boost":"Overtake","drs":"DRS","cruise":"Cruise control","trailer":"Rimorchio",
  "diff-lock":"Blocco differenziale","lift-axle":"Asse sollevabile","gearbox":"Modalità cambio","wiper":"Tergicristalli","horn":"Clacson",
  "pit":"Richiesta box","radio":"Radio box","camera":"Telecamera","reset":"Rimetti in strada"};
const ROLE_EN={"low-beam":"Lights","high-beam":"High beam","flash":"Flash","rain-light":"Rain light","beacon":"Beacon","signal-left":"Left signal","hazard":"Hazards","signal-right":"Right signal",
  "ignition":"Ignition","starter":"Starter","engine":"Engine start/stop","limiter":"Pit limiter","tc-down":"TC −","tc":"TC","tc-up":"TC +","abs-down":"ABS −","abs":"ABS","abs-up":"ABS +","bias-up":"Bias fwd",
  "bias-down":"Bias rear","engine-brake-down":"Engine brake −","engine-brake":"Engine brake","engine-brake-up":"Engine brake +","retarder-down":"Retarder −","retarder-up":"Retarder +",
  "parking":"Parking brake","handbrake":"Handbrake","map-down":"Map −","map-up":"Map +","ers-down":"ERS −","ers-up":"ERS +","boost":"Overtake","drs":"DRS","cruise":"Cruise",
  "trailer":"Trailer","diff-lock":"Diff lock","lift-axle":"Lift axle","gearbox":"Gearbox mode","wiper":"Wipers","horn":"Horn","pit":"Pit request","radio":"Pit radio","camera":"Camera","reset":"Recover"};
function roleLabel(r){ if(r==="limiter" && BIND.mod) return "Launch control"; return (lang()==="en"?ROLE_EN[r]:ROLE_LABEL[r])||ROLE_LABEL[r]||r; }
const ROLE_ICON=r=>({"engine-brake-down":"engine-brake","engine-brake-up":"engine-brake","retarder-down":"retarder","retarder-up":"retarder"}[r]||r);
const HOLD_ROLES=new Set(["horn","flash"]);
// comandi che non hanno senso per un tipo di veicolo (anche se il gioco ha un tasto)
const NOT_FOR={
  formula:["low-beam","high-beam","flash","rain-light","beacon","signal-left","hazard","signal-right","horn","wiper","parking","handbrake","engine-brake","engine-brake-down","engine-brake-up","retarder-down","retarder-up","cruise","trailer","diff-lock","lift-axle","gearbox"],
  gara:["beacon","engine-brake","engine-brake-down","engine-brake-up","retarder-down","retarder-up","cruise","trailer","diff-lock","lift-axle"],
  rally:["drs","ers-down","ers-up","beacon","retarder-down","retarder-up","cruise","trailer","lift-axle","engine-brake","engine-brake-down","engine-brake-up","pit","radio"],
  stradale:["drs","ers-down","ers-up","boost","retarder-down","retarder-up","trailer","lift-axle","beacon","pit","radio","map-down","map-up","bias-up","bias-down"],
  camion:["drs","ers-down","ers-up","boost","tc-down","tc","tc-up","abs-down","abs","abs-up","bias-up","bias-down","map-down","map-up","limiter","pit","radio","handbrake"]};
function autoKeysPref(){ return store("autoTasti")!=="0"; }   // interruttore del dispositivo (⚙)
function autoLayoutWanted(s){ 
  return !!(s && autoKeysPref() && s.autoLayout!==false && S.connected && S.gameId); }
function autoLayoutOn(){ return !editing && autoLayoutWanted(scr()); }
// comandi del gioco letti dal file: allora so con certezza quali funzioni hanno un tasto della tastiera
function keysKnown(){ return !!(BIND.ok && BIND.game===S.gameId && (BIND.actions||[]).length); }
// una funzione si può usare dall'app solo se nel gioco ha un tasto della tastiera
// (se è solo sul volante e il gioco non permette di aggiungerne uno, il tasto sull'app non servirebbe a niente)
function roleUsable(r){ return !keysKnown() || !!(BIND.roles && BIND.roles[r]); }
function defaultKeyFor(role){
  if(BIND.roles && BIND.roles[role]) return BIND.roles[role];
  if(keysKnown()) return null;
  const ids=Object.values((CFG.gameScreens||{})[S.gameId]||{}).concat([screenId]);
  for(const id of ids) for(const b of ((CFG.screens[id]||{}).widgets||[]))
    if(b.type==="button" && b.key && roleOf(b)===role) return [b.key,b.mods||[]];
  return null;
}
function bngIcon(a){
  const t=(a.id+" "+a.name).toLowerCase();
  const m=[[/fog|nebbia/,"fog"],[/light|luci|lamp|beacon|strobe/,"low-beam"],[/horn|clacson|siren/,"horn"],[/4wd|4x4|awd|trazione/,"awd"],[/diff/,"diff-lock"],[/tpsm|tire|tyre|gomm/,"tyre"],[/range|ridott/,"range"],[/transfer/,"awd"],[/sunvisor/,"sunvisor"],[/two ?step|2-step/,"limiter"],
    [/trailer|coupl|aggancia|hitch/,"trailer"],[/door|porta|hatch|tailgate|trunk|bed|cassone|ramp/,"door"],[/seat|walking|scendi/,"seat"],
    [/nitro|boost/,"boost"],[/camera|telecamera|look/,"camera"],[/cruise/,"cruise"],[/axle|asse|suspension|sospens|height|ride|lift/,"lift-axle"],
    [/gear|marcia|shift|cambio/,"gearbox"],[/engine|motore|ignition|starter/,"engine"],[/brake|freno/,"parking"],[/fuel|benzina/,"fuel"]];
  for(const [re,ic] of m) if(re.test(t)) return "lib:"+ic;
  return "";
}
// Doppioni: se c'è "Toggle X" (un tasto che accende e spegne) tolgo "Lock/Unlock/Open/Close/Set... X"
const BNG_VERBS=/^(lock|unlock|open|close|set|enable|disable|activate|deactivate|turn|engage|disengage)\b/i;
function bngBase(n){ return n.toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/)
  .filter(w=>w && !["toggle","lock","unlock","open","close","set","enable","disable","activate","deactivate","engage","disengage","turn","on","off","mode","to","locked","unlocked","high","low","gear","the","state"].includes(w)).join(" "); }
function bngDedup(list){
  const tog=new Set(list.filter(a=>/^toggle\b/i.test(a.name)).map(a=>bngBase(a.name)));
  return list.filter(a=>!(BNG_VERBS.test(a.name) && tog.has(bngBase(a.name))));
}
// lingua dei nomi dei tasti: quella del sistema, oppure quella scelta in ⚙
function lang(){ const l=store("lang"); return l==="it"||l==="en" ? l : ((navigator.language||"it").toLowerCase().startsWith("it")?"it":"en"); }
// nome corto e leggibile di un comando di BeamNG (in inglese nel gioco)
const BNG_IT={differential:"Differenziale",diff:"Differenziale",door:"Portiera",doors:"Portiere",tailgate:"Sponda",sunvisor:"Aletta",hood:"Cofano",bonnet:"Cofano",trunk:"Baule",boot:"Baule",
  tire:"Gomme",tires:"Gomme",tyre:"Gomme",tyres:"Gomme",pressure:"pressione",transfercase:"Riduttore",rangebox:"Ridotte",tow:"Gancio",hitch:"traino",winch:"Verricello",crane:"Gru",bed:"Cassone",
  suspension:"Sospensioni",height:"altezza",window:"Finestrino",windows:"Finestrini",beacon:"Lampeggiante",beacons:"Lampeggianti",siren:"Sirena",horn:"Clacson",lights:"Luci",light:"Luce",lightbar:"Barra luci",
  fog:"Fendinebbia",roof:"Tetto",mirror:"Specchio",mirrors:"Specchi",wing:"Alettone",spoiler:"Alettone",nitrous:"Nitro",nos:"Nitro",ramp:"Rampa",arm:"Braccio",boom:"Braccio",bucket:"Benna",
  steering:"Sterzo",brake:"Freno",engine:"Motore",wipers:"Tergicristalli",cab:"Cabina",cover:"Copertura",hatch:"Portellone",gate:"Sponda",seat:"Sedile",axle:"Asse",lift:"Sollevamento",
  launch:"Partenza",control:"controllo",linelock:"Line lock",transbrake:"Transbrake",dump:"Ribalta",trailer:"Rimorchio",coupler:"Gancio",ladder:"Scala",outrigger:"Stabilizzatore",outriggers:"Stabilizzatori",
  rotate:"Ruota",extend:"Estendi",retract:"Ritrai",raise:"Alza",lower:"Abbassa",up:"su",down:"giù",increase:"+",decrease:"−",lock:"Blocca",unlock:"Sblocca",open:"Apri",close:"Chiudi",
  mode:"modalità",cycle:"cambia",reset:"Azzera",camera:"Telecamera",radio:"Radio",gear:"marcia",high:"alta",low:"bassa",locked:"bloccato",unlocked:"sbloccato"};
const BNG_POS_IT={front:"ant.",rear:"post.",left:"sx",right:"dx",first:"1",second:"2",third:"3",all:"tutte",center:"centr.",centre:"centr."};
const BNG_DROP=new Set(["toggle","actuate","management","the","to","set","activate","system"]);
function bngLabel(n){
  if(lang()!=="it") return String(n).replace(/^Toggle\s+/i,"").replace(/\s+Management$/i,"");
  const words=String(n).replace(/[_]/g," ").split(/\s+/).filter(Boolean), main=[], pos=[];
  let sign="";
  for(const w0 of words){ const w=w0.toLowerCase();
    if(BNG_DROP.has(w)) continue;
    if(w==="increase"){ sign="+"; continue; } if(w==="decrease"){ sign="−"; continue; }
    if(BNG_POS_IT[w]){ pos.push(BNG_POS_IT[w]); continue; }
    main.push(BNG_IT[w]||w0); }
  let t=main.join(" ")+(pos.length?" "+pos.join(" "):"")+(sign?" "+sign:"");
  t=t.replace(/^Gomme pressione/,"Pressione gomme").replace(/^Differenziale modalità/,"Modalità diff.").replace(/^Riduttore modalità/,"Modalità riduttore").replace(/^Ridotte modalità/,"Ridotte");
  t=t.toLowerCase(); return t.charAt(0).toUpperCase()+t.slice(1);
}
// Gruppi dei tasti, in quest'ordine. I comandi del veicolo (BeamNG) vanno nel gruppo del loro tipo.
const KEY_GROUPS=["motore","luci","frecce","aiuti","freni","mappe","trasmissione","gomme","cruise","partenza","guida","altro","veicolo","carrozzeria"];
// BeamNG: comandi delle marce (non si mettono), comandi uguali ad altri, spie vere per alcuni comandi
const BNG_NOGEAR=/^(gear[NRP0-9]|gear_?\w*|shift(Up|Down|ToGear\w*)|toggleShifterMode|shifterMode\w*)$/i;
const BNG_SAME=new Set(["reset_physics","disable_cc","previousESCMode","setIgnitionLevel0"]);   // start/stop e cruise fanno già acceso/spento
const BNG_LAMP={toggle_foglights:"fogLights",toggle_underglow:"underglow"};
const ROLE_GRP={}; ROLE_GROUPS.forEach((g,i)=>g.forEach((r,j)=>ROLE_GRP[r]=[["luci","frecce","motore","aiuti","freni","mappe","guida","altro"][i],j]));
Object.assign(ROLE_GRP,{"cruise":["cruise",0],"diff-lock":["trasmissione",0],"gearbox":["trasmissione",1],"lift-axle":["trasmissione",2]});
// gruppo e posizione nel gruppo: i comandi che vanno insieme (− e +, apri e chiudi, ant. e post.) restano vicini
function bngGroup(n){ const t=String(n).toLowerCase();
  const end=(/rear|post/.test(t)?20:/front|ant/.test(t)?10:0)+(/second/.test(t)?4:/third/.test(t)?6:0)+(/right|_r\b|_r_|dx/.test(t)?2:0)+(/increase|_up\b|open|apri|\+/.test(t)?1:0);
  if(/cruise|_cc_/.test(t)) return ["cruise",10+end];
  if(/two ?step|2-step|launch|transbrake|line ?lock/.test(t)) return ["partenza",end];
  if(/diff|transfer|range|4wd|awd|4x4|locker|axle|ridott|trazione|riduttore/.test(t)) return ["trasmissione",(/diff/.test(t)?100:/range|ridott/.test(t)?200:300)+end];
  if(/tire|tyre|pressure|inflat|tpsm|gomm/.test(t)) return ["gomme",(/increase|decrease/.test(t)?0:100)+end];
  if(/door|tailgate|hood|bonnet|trunk|boot|sunvisor|window|roof|mirror|hatch|ramp|\bbed\b|gate|cover|seat|walk|scend|sali|portier|aletta|sponda/.test(t))
    return ["carrozzeria",(/door|portier/.test(t)?100:/tailgate|gate|sponda/.test(t)?200:/walk|scend/.test(t)?900:/sunvisor|aletta/.test(t)?500:300)+end];
  if(/light|beacon|siren|strobe|lamp|luci|fendinebbia|underglow/.test(t)) return ["luci",100+end];
  if(/hitch|tow|coupl|trailer|gancio/.test(t)) return ["guida",100];
  return ["veicolo",end]; }
function groupOf(it){ const g=it.grp||(it.role&&ROLE_GRP[it.role])||["veicolo",100], i=KEY_GROUPS.indexOf(g[0]); return [i<0?KEY_GROUPS.length:i, g[1]]; }
function capOff(role){ const c=CAP_OF_ROLE[role]; return !!c && capNo(c); }
// pagine dei tasti quando non ci stanno tutti (KEYPG = quante pagine, quale si vede, zona dei tasti)
let keyPage=0, KEYPG={n:1,page:0};
function autoLayout(ws){
  const btns=ws.filter(w=>w.type==="button"); if(!btns.length) return ws;
  const data=ws.filter(w=>w.type!=="button");
  const prof=PROFILE_ROLES[S.autoProfile] ? S.autoProfile : (PROFILE_ROLES[(scr()||{}).type] ? scr().type : "stradale");
  // zona dei tasti e misura di un tasto (quella più usata nella schermata)
  let by0=Math.min(...btns.map(b=>b.y)), bx0=Math.min(...btns.map(b=>b.x)), bx1=Math.max(...btns.map(b=>b.x+b.w));
  const med=a=>a.slice().sort((p,q)=>p-q)[a.length>>1];
  const occ=new Set(); for(const d of data) for(let x=d.x;x<d.x+d.w;x++) for(let y=d.y;y<d.y+d.h;y++) occ.add(x+","+y);
  const grid=(cw,ch)=>{ const free=(x,y)=>{ for(let i=x;i<x+cw;i++) for(let j=y;j<y+ch;j++) if(occ.has(i+","+j)) return false; return true; };
    const rows=[]; for(let y=by0;y+ch<=ROWS;y+=ch){ const r=[]; for(let x=bx0;x+cw<=bx1;x+=cw) if(free(x,y)) r.push([x,y]); if(r.length) rows.push(r); } return rows; };
  let cw=med(btns.map(b=>b.w)), ch=med(btns.map(b=>b.h)), rows=grid(cw,ch);
  // candidati: i tasti della schermata che funzionano + i comandi utili per il veicolo che mancano
  const roleOfW=new Map(), items=[], seen=new Set();
  const usable=w=>{ const r=roleOf(w); if(r && !w.joy && !roleUsable(r)) return false;
    const k=effKey(r && !w.joy && keysKnown() ? {...w, def:true} : w); return !!(k.key) && k.src!=="wheelmiss"; };
  const prio=PROFILE_ROLES[prof];
  for(const b of btns){
    const r=roleOf(b);
    if(r && (capOff(r) || seen.has(r))) continue;           // il veicolo non ce l'ha, o è un doppione
    if(!usable(b)) continue;                                  // nessun tasto che funzioni
    if(r) seen.add(r);
    const p = r && prio.includes(r) ? prio.indexOf(r) : (r ? 50 : 30);   // i tuoi tasti personali restano in mezzo
    items.push({w: r && !b.joy && keysKnown() ? {...b, def:true, ...(r==="engine"||(r==="limiter"&&BIND.mod)?{label:roleLabel(r)}:{})} : b, role:r, p});   // usa il tasto che c'è nel gioco
  }
  // tutti i comandi utilizzabili del veicolo: prima quelli importanti per il tipo di mezzo, poi gli altri
  const extra=Object.keys(ROLE_LABEL).filter(r=>!prio.includes(r) && !(NOT_FOR[prof]||[]).includes(r));
  for(const r of prio.concat(extra)){
    if(seen.has(r) || capOff(r) || (BIND.mod && r==="gearbox")) continue;
    const k=defaultKeyFor(r); if(!k) continue;
    seen.add(r);
    const ba=(BIND.actions||[]).find(a=>a.role===r && a.keys.length);
    items.push({role:r, p:prio.includes(r)?prio.indexOf(r):100+extra.indexOf(r), w:{type:"button", id:"auto-"+r, label:roleLabel(r), icon:"lib:"+ROLE_ICON(r), key:k[0], mods:k[1]||[],
      def:true, mode:(HOLD_ROLES.has(r)||(ba&&ba.hold))?"hold":"tap", lamp:"auto"}});
  }
  // BeamNG (mod SimDash): anche i comandi propri del veicolo (verricello, gru, cassone, sospensioni...)
  // e quelli comuni che non hanno una funzione nell'elenco dell'app
  if(BIND.mod){
    // doppioni fra comandi generali e comandi propri del veicolo: tengo quelli del veicolo
    const vtxt=(BIND.actions||[]).filter(a=>a.vehicle).map(a=>(a.id+" "+a.name).toLowerCase()).join(" ");
    const dropGen=new Set();
    if(/diff/.test(vtxt)) dropGen.add("toggleDiffMode");
    if(/rangebox|range/.test(vtxt)) dropGen.add("toggleRangeStatus");
    if(/transfercase|4wd|awd/.test(vtxt)) dropGen.add("toggle4WDStatus");
    for(let i=items.length-1;i>=0;i--){ const k=effKey(items[i].w).key||""; if(k.startsWith("@bng:") && (dropGen.has(k.slice(5)) || BNG_NOGEAR.test(k.slice(5)))) items.splice(i,1); }
    if(capOff("limiter") || (NOT_FOR[prof]||[]).includes("limiter")) ["toggleTwoStep","increaseTwoStepRPM","decreaseTwoStepRPM"].forEach(x=>dropGen.add(x));   // senza launch control non servono nemmeno i suoi giri
    for(const it of items) if(it.role==="limiter") it.grp=["partenza",-1];
    const have=new Set(items.map(it=>effKey(it.w).key).filter(Boolean));
    // niente comandi "da tenere premuto" del veicolo: sono fatti per interruttori veri, non per il touch
    bngDedup((BIND.actions||[]).filter(a=>!a.role && !a.hold && a.keys.length && !have.has(a.keys[0][0]) && !dropGen.has(a.id) && !BNG_NOGEAR.test(a.id) && !BNG_SAME.has(a.id))).forEach((a,i)=>{
      const tog=/^toggle/i.test(a.name)||/toggle/i.test(a.id), press=/increase|decrease|raise|lower|extend|retract|_up$|_down$|\bup\b|\bdown\b/i.test(a.id+" "+a.name);
      items.push({role:"", p:(a.vehicle?60:200)+i, w:{type:"button", id:"auto-bng-"+a.id, label:bngLabel(a.name), icon:bngIcon(a), key:a.keys[0][0], mods:[],
        def:false, mode:press?"hold":"tap", lamp:BNG_LAMP[a.id]||(tog?"latch":"")}, grp:bngGroup(a.id+" "+a.name)});
    });
  }
  // ordine per gruppi; il tasto del motore va sempre per ultimo nella prima pagina (in basso a destra)
  items.sort((a,b)=>{ const A=groupOf(a),B=groupOf(b); return A[0]-B[0]||A[1]-B[1]||a.p-b.p; });
  const eng=items.find(it=>it.role==="engine") || items.find(it=>it.role==="starter"), tail=eng?[items.find(it=>it.role==="ignition"),eng].filter(Boolean):[];
  // blocchi che stanno sempre sulla stessa riga: frecce, − e +, apri e chiudi, ant. e post., sx e dx
  const blocks=[]; for(const it of items){ if(tail.includes(it)) continue; const k=blockOf(it), l=blocks[blocks.length-1]; if(l && l.k===k) l.push(it); else { const b=[it]; b.k=k; blocks.push(b); } }
  // tasti più piccoli se non ci stanno (sempre leggibili); se non basta, più pagine con le freccette
  const sizes=[[cw,ch],[4,3],[4,2],[3,3],[3,2]].filter(([w,h],i)=>!i||(w<=cw&&h<=ch&&w*h<cw*ch)).sort((a,b)=>b[0]*b[1]-a[0]*a[1]);
  const attempt=()=>sizes.map(([w,h])=>({w,h,pages:packKeys(blocks,tail,grid(w,h),w)})).filter(t=>t.pages.length);
  let tries=attempt();
  if(!tries.some(t=>t.pages.length===1) && (bx0>0||bx1<COLS)){ bx0=0; bx1=COLS; tries=attempt(); }   // zona stretta: uso tutta la larghezza
  const best=tries.find(t=>t.pages.length===1) || tries.find(t=>t.pages.length===2) || tries[tries.length-1];
  if(!best) return data;
  const npages=best.pages.length; keyPage=Math.min(Math.max(0,keyPage),npages-1);
  KEYPG={n:npages, page:keyPage, x0:bx0, x1:bx1, y0:by0, y1:ROWS};
  return data.concat(best.pages[keyPage].map(([it,x,y])=>({...it.w, x, y, w:best.w, h:best.h, _auto:true})));
}
// nome del blocco di un tasto: i tasti con lo stesso nome restano affiancati
function blockOf(it){
  const r=it.role||"";
  if(["signal-left","signal-right","hazard"].includes(r)) return "frecce";
  const g=groupOf(it), name=KEY_GROUPS[g[0]];
  if(name==="cruise"||name==="partenza") return name;
  if(r) return r.replace(/-(up|down)$/,"");
  const t=String(it.w.id).replace(/^auto-bng-/,"").replace(/^.*?__/,"")+" "+(it.w.label||"");
  if(name==="gomme") return /_up|_down|[+−]$/.test(t) ? "gomme-press" : "gomme-gruppi";
  if(name==="trasmissione" && /diff/i.test(t)) return "diff";
  if(name==="carrozzeria"){ if(/sunvisor/i.test(t)) return "alette"; if(/door/i.test(t)) return "portiere"; }
  const base=t.toLowerCase().replace(/increase|decrease|raise|lower|extend|retract|open|close|left|right|front|rear|[+−]|_(up|down|l|r|f)(?![a-z])|\b(up|down|su|giù|apri|chiudi|alza|abbassa|estendi|ritrai|sx|dx|ant\.|post\.)/g,"").replace(/[^a-z0-9]+/g,"");
  return base||it.w.id;
}
// sistema i blocchi nelle righe libere; restituisce le pagine: [[tasto,x,y],...]
function packKeys(blocks,tail,rows,w){
  const segs=[]; for(const r of rows){ let c=[]; for(const p of r){ if(c.length && p[0]!==c[c.length-1][0]+w){ segs.push(c); c=[]; } c.push(p); } if(c.length) segs.push(c); }
  if(!segs.length) return [];
  const max=Math.max(...segs.map(x=>x.length)), todo=[];
  for(const b of blocks){ let rest=b.slice(); while(rest.length>max) todo.push(rest.splice(0,max-max%2||1)); if(rest.length) todo.push(rest); }   // un blocco più lungo della riga si divide
  const pages=[];
  while(todo.length || !pages.length){
    const pg=[], ss=segs.map(x=>x.slice());
    if(!pages.length) for(let i=tail.length-1;i>=0;i--){ const last=ss[ss.length-1]; if(!last||!last.length) break; pg.push([tail[i],...last.pop()]); }
    for(const sg of ss){ while(sg.length && todo.length){
        let k=todo[0].length<=sg.length?0:todo.findIndex((b,i)=>i<10 && b.length<=sg.length); if(k<0) break;   // riempio il buco con il primo che ci sta
        for(const it of todo.splice(k,1)[0]) pg.push([it,...sg.shift()]); } }
    if(!pg.length) break; pages.push(pg);
  }
  return pages;
}
function swapOptions(w){
  const has=S.has||{}, seen=new Set(), out=[];
  const ok=role=>{ const c=CAP_OF_ROLE[role]; return !(c && has[c]===false); };
  const add=o=>{ const k=(o.label||"")+"|"+(o.key||""); if(seen.has(k)||!o.label) return; seen.add(k); out.push(o); };
  if(BIND.ok && (BIND.actions||[]).length){
    for(const a of BIND.actions){
      if(!a.keys.length || !ok(a.role)) continue;
      const nice=a.name.split(" · ")[0];
      add({label:nice, icon:a.role&&ICONS[a.role]?"lib:"+a.role:"", key:a.keys[0][0], mods:a.keys[0][1]||[], def:false, role:a.role, sub:"nel gioco: "+keyName(a.keys[0][0],a.keys[0][1]||[])});
    }
  }
  const gs=Object.values((CFG.gameScreens||{})[S.gameId]||{}).concat([screenId]);
  for(const id of gs){ for(const b of ((CFG.screens[id]||{}).widgets||[])){
    if(b.type!=="button" || !b.key || b.id===w.id || !ok(roleOf(b))) continue;
    add({label:b.label, icon:b.icon||"", key:b.key, mods:b.mods||[], def:!!b.def, role:roleOf(b), sub:keyName(b.key,b.mods||[])});
  } }
  return out.sort((a,b)=>(!a.role)-(!b.role) || a.label.localeCompare(b.label));
}
function openSwap(w){
  const what=(w.label||"questo comando"), car=S.car||"questo veicolo";
  $("swTitle").textContent=`${car} non ha: ${what}`;
  $("swSub").textContent="Dai a questo tasto un'altra funzione che il veicolo ha.";
  const opts=swapOptions(w);
  const draw=()=>{
    const q=$("swFind").value.trim().toLowerCase();
    const list=opts.filter(o=>!q||o.label.toLowerCase().includes(q));
    $("swList").innerHTML = list.length ? list.map((o,i)=>`<button type="button" class="swopt" data-i="${opts.indexOf(o)}"><span class="swic">${o.icon?iconHTML(o.icon):""}</span><span><b>${escapeHtml(o.label)}</b><small>${escapeHtml(o.sub||"")}</small></span></button>`).join("")
      : '<div class="cmdnote">Nessuna funzione disponibile da proporre. Puoi impostarla da ✎ Modifica.</div>';
    $("swList").querySelectorAll(".swopt").forEach(b=>b.onclick=()=>{
      const o=opts[+b.dataset.i], forAll=document.querySelector('input[name="swFor"]:checked').value==="all";
      const orig=scr().widgets.find(x=>x.id===w.id); if(!orig) return;
      const alt={}; ALT_FIELDS.forEach(f=>{ if(o[f]!==undefined) alt[f]=o[f]; });
      orig.alt={...(orig.alt||{}), [forAll||!S.carKey?"*":S.carKey]:alt};
      saveScreen(true); closeM("mSwap"); render(); hint("Ora il tasto fa: "+o.label+(forAll||!S.carKey?" (veicoli senza "+what+")":" (solo "+car+")"),4000);
    });
  };
  $("swFind").value=""; $("swFind").oninput=draw; draw();
  const orig=scr().widgets.find(x=>x.id===w.id)||w;
  $("swReset").style.display = orig.alt ? "" : "none";
  $("swReset").onclick=()=>{ delete orig.alt; saveScreen(true); closeM("mSwap"); render(); hint("Tasto rimesso com'era"); };
  document.querySelector('input[name="swFor"][value="car"]').checked=!!S.carKey;
  document.querySelector('input[name="swFor"][value="car"]').disabled=!S.carKey;
  openM("mSwap");
}

// ===================== aggiornamento continuo =====================
// comandi che il veicolo non ha: nascosti (o spenti) sui dispositivi
const CAP_OF_ROLE={drs:"drs",tc:"tc","tc-up":"tc","tc-down":"tc",abs:"abs","abs-up":"abs","abs-down":"abs","map-up":"engineMap","map-down":"engineMap",
  "bias-up":"brakeBias","bias-down":"brakeBias","ers-up":"ers","ers-down":"ers",boost:"boost",limiter:"pitLimiter","retarder-up":"retarder","retarder-down":"retarder"};
const CAP_OF_WIDGET={bias:"brakeBias",drs:"drs"};
var capKey="";
function applyCaps(){
  const mode=(scr()||{}).caps||"dim", has=S.has||{};
  const key=JSON.stringify(has)+mode+editing+RENDERED.length+":"+(RENDERED[0]?RENDERED[0][0].dataset.id:"");
  if(key===capKey) return; capKey=key;
  document.body.dataset.caps=mode;
  for(const [el,w] of RENDERED){
    const no=capMissing(w) && mode!=="show" && !editing;
    el.classList.toggle("nocap",no);
    if(w.type==="button") el.style.visibility = no && (fromVehicle || w._auto) ? "hidden" : "";   // tasti che non si possono usare: non si vedono
  }
}
function updateAll(){
  applyCaps();
  for(const [el,w] of RENDERED){
    if(w.type==="button"){
      const b=el.firstElementChild, sw=String(w.key||"").startsWith("@bng:")?w.key.slice(5):"", known=w.lamp==="latch" && sw in (S.sw||{}),
        latch=w.lamp==="latch" && !known, lamp=known?"sw:"+sw:latch?"latch":lampOf(w);
      const on=latch ? !!TOGGLED[(S.carKey||"")+"|"+w.id] : !!lamp && lampState(lamp)===1;
      b.classList.toggle("lit",on); const lc=lamp?lampColor(lamp):""; if((b.dataset.lc||"")!==lc) b.dataset.lc=lc; continue;
    }
    el.querySelectorAll("[data-f]").forEach(e=>{
      const k=e.dataset.f; let v=derived(k), t=fmtField(k,v);
      if(t!=null && e.dataset.sign && v>0) t="+"+t;
      if(t!=null) t=(e.dataset.pre||"")+t+(e.dataset.suf||"");
      e.textContent=t==null?"—":t; e.classList.toggle("na",t==null);
      if(e.dataset.sign) e.style.color = v==null?"":(v>0?"var(--red)":"var(--green)");
    });
    el.querySelectorAll("[data-p]").forEach(e=>e.classList.toggle("on",!!S[e.dataset.p]));
    const t=WT[w.type]; if(t && t.upd) t.upd(el,w);
  }
}

// ===================== modifica della schermata =====================
let saveT=null;
function saveScreen(now){ clearTimeout(saveT);
  if(pendingVehicle && screenId===pendingVehicle.id) pendingVehicle.dirty=true;
  const go=()=>{ const id=screenId, pv=pendingVehicle && pendingVehicle.id===id ? pendingVehicle : null;
    return post("/screen",{id,screen:scr()}).then(r=>{ if(!r.ok){ hint("Salvataggio non riuscito"+(r.error?": "+r.error:"")); return; }
      if(pv){ pendingVehicle=null; const e=vsEntry(), it=e&&e.list.find(x=>x.id===pv.setup);   // entra nella memoria del veicolo
        if(it){ it.scr=id; delete it.btn; e.last=it.id; setVSel(it.id); vsSave(vehicleKey()); } else addSetup(id); return vsFlush(); } }); };
  if(now) return go(); saveT=setTimeout(go,400); }
// in modifica con la schermata automatica: si lavora su una copia per questo veicolo, con i tasti che vedi
function startVehicleCopy(){
  const base=scr(); if(!base || !S.connected || !vehicleKey() || aspFixed()) return;
  const cur=curSetup();
  if(isVehicleScr(screenId)){   // già una copia: la pulsantiera scelta dal menu entra nella schermata
    if(cur && cur.scr===screenId && cur.btn!==undefined){ base.theme={...(base.theme||{}),btn:cur.btn}; delete cur.btn; vsSave(vehicleKey()); }
    return; }
  const btn=cur?cur.btn:catPref(curCat()).btn;
  let list=base.widgets.map(withAlt);
  if(autoLayoutWanted(base)){   // tutti i tasti che vedi guidando, pagina per pagina (w.pg)
    const keep=keyPage, src=list; list=[]; let n=1;
    for(let pg=0;pg<n;pg++){ keyPage=pg; const l=autoLayout(src); n=KEYPG.n; l.forEach(w=>{ if(w.type==="button") list.push({...w,pg}); else if(!pg) list.push(w); }); }
    keyPage=keep; }
  const shown=list
    .map(w=>{ const c=JSON.parse(JSON.stringify(w)); delete c._auto; delete c._alt; delete c.alt; return c; });
  const id="veicolo-"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const gname=(GAMES[S.gameId]||{}).name||S.game||S.gameId;
  CFG.screens[id]={...JSON.parse(JSON.stringify(base)), name:(S.car||"Veicolo")+" · "+gname, theme:{...themeOf(base),...(btn!==undefined?{btn}:{})}, widgets:shown, autoLayout:false,
    vehicle:{game:S.gameId, carKey:S.carKey, car:S.car||"", base:screenId}};
  pendingVehicle={id, setup:cur?cur.id:null, prev:screenId, dirty:false};
  screenId=id; fromAuto=false; fromVehicle=true;
}
function selW(){ const s=scr(); return s && s.widgets.find(w=>w.id===selId); }
function updateEdbar(){ ["eProp","eDup","eDel"].forEach(id=>$(id).disabled=!selW()); }
function select(id){ selId=id; document.querySelectorAll(".w").forEach(e=>e.classList.toggle("sel",e.dataset.id===id)); updateEdbar(); }
function setEditing(on){
  if(on && bigDisp){ bigDisp=false; document.body.classList.remove("bigdisp"); }
  editing=on; document.body.classList.toggle("editing",on); $("edit").classList.toggle("on",on); $("edit").textContent=on?"✓ Fatto":"✎ Modifica";
  if(on){ if(view!=="dash") setView("dash"); startVehicleCopy(); hint("Tocca un elemento per sceglierlo, trascinalo per spostarlo, usa l'angolo giallo per ridimensionarlo. Doppio tocco = proprietà.",5000); }
  else { selId=null; clearTimeout(saveT); $("hint").style.display="none";
    if(pendingVehicle && !pendingVehicle.dirty){ delete CFG.screens[pendingVehicle.id]; screenId=pendingVehicle.prev; pendingVehicle=null; curScreenKey=""; }   // nessuna modifica: resta l'automatica
    else saveScreen(true).then(()=>loadConfig()); }
  render();
}
$("hint").onclick=()=>{ $("hint").style.display="none"; };
$("grafSel").value=G2_ON?"nuova":"attuale";
$("langSel").value=store("lang")||""; $("langSel").onchange=()=>{ store("lang",$("langSel").value||null); render(); updateAll(); };
$("grafSel").onchange=()=>{ store("grafica",$("grafSel").value); location.reload(); };
$("autoTasti").checked=autoKeysPref();
$("autoTasti").onchange=()=>{ store("autoTasti",$("autoTasti").checked?"1":"0"); altKey=""; render(); };
$("dblDisp").checked=store("dblDisp")!=="0";
$("dblDisp").onchange=()=>store("dblDisp",$("dblDisp").checked?"1":"0");
$("bigDispStart").checked=store("bigDispStart")==="1";
$("bigDispStart").onchange=()=>{ store("bigDispStart",$("bigDispStart").checked?"1":"0"); if($("bigDispStart").checked){ bigDispSeen=""; aspButton(); } };
$("autoAssign").onchange=()=>{ post("/impostazioni",{assegnaTastiAuto:$("autoAssign").checked}).catch(()=>{}); if(CFG) CFG.assegnaTastiAuto=$("autoAssign").checked; };
$("assignKeys").onclick=()=>{ $("assignRes").textContent="Assegno…";
  post("/comandi-assegna",{}).then(r=>{ $("assignRes").textContent=(r.giochi||[]).map(g=>((GAMES[g.game]||{}).name||g.game)+": "+g.msg).join(" · ")||"Nessun gioco da sistemare.";
    bindGame=null; }).catch(()=>{ $("assignRes").textContent="Errore di collegamento con il PC"; }); };   // un tocco chiude l'avviso
$("edit").onclick=()=>setEditing(!editing); $("eDone").onclick=()=>setEditing(false);
// trascina e ridimensiona
let drag=null, lastTap={id:null,t:0};
$("stage").addEventListener("pointerdown",e=>{
  if(!editing) return;
  const wEl=e.target.closest(".w"); if(!wEl){ select(null); return; }
  e.preventDefault();
  const w=scr().widgets.find(x=>x.id===wEl.dataset.id); if(!w) return;
  const now=Date.now(); if(lastTap.id===w.id && now-lastTap.t<350){ select(w.id); openProps(); return; } lastTap={id:w.id,t:now};
  select(w.id);
  const r=$("stage").getBoundingClientRect();
  drag={w,el:wEl,mode:e.target.classList.contains("handle")?"size":"move",sx:e.clientX,sy:e.clientY,o:{x:w.x,y:w.y,w:w.w,h:w.h},cw:r.width/COLS,ch:r.height/ROWS,moved:false};
  wEl.setPointerCapture?.(e.pointerId);
});
window.addEventListener("pointermove",e=>{
  if(!drag) return;
  const dx=Math.round((e.clientX-drag.sx)/drag.cw), dy=Math.round((e.clientY-drag.sy)/drag.ch), w=drag.w, o=drag.o;
  if(drag.mode==="move"){ w.x=Math.max(0,Math.min(COLS-w.w,o.x+dx)); w.y=Math.max(0,Math.min(ROWS-w.h,o.y+dy)); }
  else { w.w=Math.max(1,Math.min(COLS-w.x,o.w+dx)); w.h=Math.max(1,Math.min(ROWS-w.y,o.h+dy)); }
  if(w.x!==o.x||w.y!==o.y||w.w!==o.w||w.h!==o.h) drag.moved=true;
  const el=drag.el; el.style.left=w.x/COLS*100+"%"; el.style.top=w.y/ROWS*100+"%"; el.style.width=w.w/COLS*100+"%"; el.style.height=w.h/ROWS*100+"%";
});
window.addEventListener("pointerup",()=>{ if(drag && drag.moved) saveScreen(); drag=null; });
// aggiungi
$("eAdd").onclick=()=>{
  $("addGrid").innerHTML=Object.entries(WT).map(([k,t])=>`<button data-t="${k}">${k==="button"?"🔘 ":""}${t.name}</button>`).join("");
  openM("mAdd");
};
$("addGrid").onclick=e=>{
  const b=e.target.closest("button"); if(!b) return; const t=b.dataset.t, d=WT[t];
  const w={id:uid(),type:t,x:0,y:0,w:d.size[0],h:d.size[1]};
  Object.assign(w, freeSpot(w.w,w.h));
  if(t==="button") Object.assign(w,{label:"Nuovo tasto",key:"",mods:[],mode:"tap",color:"",lamp:"auto",icon:"",showLabel:true,def:false});
  if(t==="value") w.field="speed";
  if(w.type==="button" && KEYPG.n>1) w.pg=keyPage;
  scr().widgets.push(w); closeM("mAdd"); selId=w.id; render(); saveScreen();
  if(t==="button") openProps();
};
function freeSpot(ww,hh){
  // primo posto libero nella griglia, altrimenti in alto a sinistra
  const busy=(x,y)=>scr().widgets.some(o=>x<o.x+o.w && x+ww>o.x && y<o.y+o.h && y+hh>o.y);
  for(let y=0;y<=ROWS-hh;y++) for(let x=0;x<=COLS-ww;x++) if(!busy(x,y)) return {x,y};
  for(const [a,b] of [[2,2],[2,1],[1,1]]){ const w2=Math.min(ww,a), h2=Math.min(hh,b);
    for(let y=0;y<=ROWS-h2;y++) for(let x=0;x<=COLS-w2;x++) if(!scr().widgets.some(o=>x<o.x+o.w && x+w2>o.x && y<o.y+o.h && y+h2>o.y)) return {x,y,w:w2,h:h2}; }
  return {x:0,y:0};
}
$("eDup").onclick=()=>{ const w=selW(); if(!w) return; const c=JSON.parse(JSON.stringify(w)); c.id=uid(); c.x=Math.min(COLS-c.w,c.x+1); c.y=Math.min(ROWS-c.h,c.y+1); scr().widgets.push(c); selId=c.id; render(); saveScreen(); };
$("eDel").onclick=()=>{ const s=scr(); s.widgets=s.widgets.filter(w=>w.id!==selId); selId=null; render(); saveScreen(); };
$("eProp").onclick=()=>openProps();

// ----- finestra proprietà -----
function keyOptions(sel){ return '<option value="">— nessuno —</option>'+KEYS.map(k=>`<option value="${escapeHtml(k.k)}"${k.k===sel?" selected":""}>${escapeHtml(k.it?k.k+"  (tastiera italiana: "+k.it+")":k.k)}</option>`).join(""); }
function keyBlock(pre,lab,key,mods){
  return `<label>${lab}</label><div class="row"><div><select data-k="${pre}Key">${keyOptions(key)}</select></div></div>
  <div class="chk">${["ctrl","shift","alt"].map(m=>`<label><input type="checkbox" data-m="${pre}" value="${m}"${(mods||[]).includes(m)?" checked":""}> ${m[0].toUpperCase()+m.slice(1)}</label>`).join("")}</div>
  <div class="actions" style="margin-top:4px"><button type="button" data-send="${pre}" data-d="0">Invia ora</button><button type="button" data-send="${pre}" data-d="5">Invia tra 5 s</button></div>`;
}
let iconTarget=null;
function openProps(){
  const w=selW(); if(!w) return; const t=WT[w.type]; const f=$("propForm");
  $("propTitle").textContent=t.name; $("propSub").textContent="Schermata: "+screenName(screenId);
  let h="";
  if(w.type==="button"){
    h+=`<label>Nome</label><input type="text" data-p="label" value="${escapeHtml(w.label)}" maxlength="28">
      <div class="chk"><label><input type="checkbox" data-p="showLabel"${w.showLabel!==false?" checked":""}> Mostra il nome sotto l'icona</label></div>
      <label>Icona</label><div class="row"><button type="button" id="pIcon" class="tbtn" style="display:flex;align-items:center;gap:8px;justify-content:center;min-height:46px"><span id="pIconPrev" style="width:28px;height:28px;display:inline-flex">${iconHTML(w.icon)}</span> Cambia icona</button><button type="button" class="tbtn" id="pIconAuto">Icona automatica</button></div>
      <label>Comando del gioco</label>
      <div class="row"><div><select id="pGame"><option value="">Caricamento…</option></select></div></div>
      <div id="pCmds" class="cmdbox"></div>
      ${w.alt?`<label>Funzioni sostituite</label><div class="cmdnote">${Object.entries(w.alt).map(([k,a])=>`${k==="*"?"Veicoli senza questo comando":"Solo "+escapeHtml(k)}: <b>${escapeHtml(a.label||"")}</b>`).join("<br>")}<div class="actions" style="justify-content:flex-start"><button type="button" onclick="delete selW().alt; saveScreen(true); this.closest('.cmdnote').textContent='Tolte.'">Togli le funzioni sostituite</button></div></div>`:""}
      <label>Pulsante del volante</label>
      <div id="pJoy" class="cmdbox"></div>
      ${keyBlock("","Tasto della tastiera",w.key,w.mods)}
      <div class="chk"><label><input type="checkbox" data-p="def"${w.def?" checked":""}> Segui il tasto impostato nel gioco (se lo trovo)</label></div>
      <div class="row"><div><label>Funzionamento</label><select data-p="mode"><option value="tap">Premi una volta</option><option value="hold"${w.mode==="hold"?" selected":""}>Tieni premuto</option></select></div>
      <div><label>Tipo di tasto</label><select data-p="bt">${[["","Come la schermata"],...BTN_TYPES.slice(1)].map(([v,l])=>`<option value="${v}"${(w.bt||"")===v?" selected":""}>${l}</option>`).join("")}</select></div>
      <div><label>Colore</label><select data-p="color">${[["","Grigio"],["blu","Blu"],["verde","Verde"],["rosso","Rosso"],["giallo","Giallo"],["arancio","Arancione"],["viola","Viola"]].map(([v,l])=>`<option value="${v}"${(w.color||"")===v?" selected":""}>${l}</option>`).join("")}</select></div></div>
      <label>Si illumina quando</label><select data-p="lamp"><option value="">Mai</option><option value="auto"${w.lamp==="auto"?" selected":""}>Automatico (in base all'icona)</option>${BOOL_FIELDS.map(k=>`<option value="${k}"${w.lamp===k?" selected":""}>${FIELDS[k][0]}${BLINK.has(k)?" (lampeggia)":""}</option>`).join("")}</select>`;
  } else {
    for(const p of (t.props||[])){
      if(p.type==="check") h+=`<div class="chk"><label><input type="checkbox" data-p="${p.k}"${(w[p.k]===undefined?p.def:w[p.k])?" checked":""}> ${p.label}</label></div>`;
      if(p.type==="text") h+=`<label>${p.label}</label><input type="text" data-p="${p.k}" value="${escapeHtml(w[p.k]===undefined?(p.def||""):w[p.k])}">`;
      if(p.type==="select") h+=`<label>${p.label}</label><select data-p="${p.k}">${p.opts.map(([v,l])=>`<option value="${v}"${w[p.k]===v?" selected":""}>${l}</option>`).join("")}</select>`;
      if(p.type==="field"){ const cur=w[p.k]!==undefined?w[p.k]:(p.def||""); h+=`<label>${p.label}</label><select data-p="${p.k}">${p.empty?`<option value=""${cur===""?" selected":""}>— nessuno —</option>`:""}${Object.entries(FIELDS).map(([k,v])=>`<option value="${k}"${cur===k?" selected":""}>${v[0]}${v[1]?" ("+v[1]+")":""}</option>`).join("")}</select>`; }
      if(p.type==="key") h+=keyBlock(p.k,p.label,w[p.k+"Key"],w[p.k+"Mods"]);
    }
  }
  h+=`<label>Colore di sfondo</label><div class="row"><div class="chk"><label><input type="checkbox" id="pBgOn"${w.bg?" checked":""}> personalizzato</label></div><div><input type="color" id="pBg" value="${w.bg||"#181c23"}"></div></div>`;
  f.innerHTML=h; f._icon=w.icon;
  f.querySelectorAll("[data-send]").forEach(b=>b.onclick=()=>{ const pre=b.dataset.send; const key=f.querySelector(`[data-k="${pre}Key"]`).value;
    const mods=[...f.querySelectorAll(`[data-m="${pre}"]`)].filter(c=>c.checked).map(c=>c.value); if(!key){ hint("Scegli prima il tasto"); return; }
    const d=+b.dataset.d; post("/key",{action:"tap",key,mods,delay:d}); hint(d?"Tra 5 secondi il PC premerà "+keyName(key,mods)+": nel gioco scegli la funzione da assegnare":"Tasto "+keyName(key,mods)+" inviato",d?6000:2000); });
  if($("pIcon")){ $("pIcon").onclick=()=>{ iconTarget=f; openIconPicker(f._icon); };
    $("pIconAuto").onclick=()=>{ f._icon=autoIcon(f.querySelector('[data-p="label"]').value)||f._icon; $("pIconPrev").innerHTML=iconHTML(f._icon); }; }
  if($("pGame")) setupGameCmds(f,w);
  if($("pJoy")) setupJoy(f,w);
  openM("mProp");
}
// ----- pulsanti del volante -----
let joyPoll=null;
function setupJoy(f,w){
  const box=$("pJoy"); f._joy = w.joy ? {...w.joy} : null;
  const intro='<div class="cmdnote">Premi il pulsante sul volante: SimDash trova il comando del gioco collegato a quel pulsante e lo fa anche da qui, in ogni gioco di cui legge i comandi.</div>';
  const show=(msg)=>{
    const J=f._joy;
    box.innerHTML = (J ? `<div class="cmdnote">Collegato a <b>${escapeHtml(J.name||"volante")}: pulsante ${J.btn}</b></div>` : intro) + (msg||"") +
      `<div class="actions" style="justify-content:flex-start"><button type="button" id="pJoyGo">${J?"Riconosci di nuovo":"Riconosci un pulsante del volante"}</button>${J?'<button type="button" id="pJoyDel">Togli</button>':""}</div>`;
    $("pJoyGo").onclick=detect;
    if($("pJoyDel")) $("pJoyDel").onclick=()=>{ f._joy=null; show(); };
  };
  const result=(J)=>{
    const c=f._cmds; f._joy=J;
    if(!c||!c.j||!c.j.ok){ show(`<div class="cmdnote">${c&&c.g?"Per questo gioco non leggo i comandi: il pulsante resta collegato e funzionerà nei giochi supportati.":"Scegli sopra il gioco per vedere quale comando fa questo pulsante."}</div>`); return; }
    const m=c.j.actions.filter(a=>joyMatch(a,J));
    if(!m.length){ show(`<div class="cmdnote">In ${escapeHtml(c.j.name)} il pulsante ${J.btn} non è collegato a nessun comando. Collegalo nel gioco oppure scegli sopra un comando.</div>`); return; }
    const withKey=m.filter(a=>a.keys.length);
    if(withKey.length){ show(`<div class="cmdnote">In ${escapeHtml(c.j.name)} fa: <b>${withKey.map(a=>escapeHtml(a.name)).join(", ")}</b>. Dall'app premo ${escapeHtml(keyName(withKey[0].keys[0][0],withKey[0].keys[0][1]))}, che nel gioco fa la stessa cosa. Salva per confermare.</div>`); return; }
    const a=m[0];
    if(c.j.editable && a.writable){
      show(`<div class="cmdnote">In ${escapeHtml(c.j.name)} fa: <b>${escapeHtml(a.name)}</b>, ma solo dal volante. Aggiungo un tasto della tastiera in più (il volante continua a funzionare)? Il gioco deve essere chiuso.</div><div class="actions" style="justify-content:flex-start"><button type="button" class="pri" id="pJoyAdd">Aggiungi ${escapeHtml(keyLabel(c.j.free||""))} al gioco</button></div>`);
      $("pJoyAdd").onclick=()=>post("/comandi-aggiungi",{game:c.g,id:a.id,key:c.j.free}).then(res=>{
        if(!res.ok){ hint(res.error||"Non riesco a modificare il file",6000); return; }
        hint("Fatto: nel gioco "+a.name+" risponde anche a "+keyName(res.key,[]),5000);
        fetch("/comandi?game="+encodeURIComponent(c.g)).then(r=>r.json()).then(j=>{ c.j=j; result(J); if(S.gameId===c.g){ BIND=j; } });
      });
    } else show(`<div class="cmdnote">In ${escapeHtml(c.j.name)} fa: <b>${escapeHtml(a.name)}</b>, solo dal volante. In questo gioco aggiungi un tasto della tastiera allo stesso comando dalle opzioni del gioco.</div>`);
  };
  function detect(){
    clearInterval(joyPoll); let base=null, t0=Date.now();
    box.innerHTML='<div class="cmdnote"><b>Premi ora il pulsante sul volante…</b></div><div class="actions" style="justify-content:flex-start"><button type="button" id="pJoyStop">Annulla</button></div>';
    $("pJoyStop").onclick=()=>{ clearInterval(joyPoll); show(); };
    joyPoll=setInterval(()=>{
      if(!$("pJoy")||!$("mProp").classList.contains("on")){ clearInterval(joyPoll); return; }
      if(Date.now()-t0>25000){ clearInterval(joyPoll); show('<div class="cmdnote">Non ho sentito nessun pulsante. Riprova.</div>'); return; }
      fetch("/volanti"+(base?"":"?nuovi=1")).then(r=>r.json()).then(j=>{
        const ds=j.devices||[];
        if(!ds.length){ clearInterval(joyPoll); show(`<div class="cmdnote">${j.windows===false?"Il riconoscimento del volante funziona con SimDash avviato su Windows.":"Non vedo volanti o controller collegati al PC. Collegalo e riprova."}</div>`); return; }
        if(!base){ base={}; ds.forEach(d=>base[d.id]=new Set(d.pressed)); return; }
        for(const d of ds){
          const nb=d.pressed.find(b=>!(base[d.id]||new Set()).has(b));
          if(nb){ clearInterval(joyPoll); result({name:d.name,vid:d.vid,pid:d.pid,btn:nb}); return; }
          base[d.id]=new Set(d.pressed);
        }
      }).catch(()=>{});
    },120);
  }
  show();
}
function guessGame(){
  if(S.gameId && S.gameId!=="demo") return S.gameId;
  for(const [g,m] of Object.entries(CFG.gameScreens||{})) if(Object.values(m).includes(screenId)) return g;
  try{ return localStorage.getItem("sdLastGame")||""; }catch(e){ return ""; }
}
function cmdKeysText(a){
  const p=[...a.keys.map(k=>"tastiera "+keyName(k[0],k[1])), ...a.other];
  return p.length ? p.join(" · ") : (a.note||"nessuna assegnazione");
}
function setupGameCmds(f,w){
  const gs=$("pGame"), box=$("pCmds");
  const fill=(key,mods)=>{ f.querySelector('[data-k="Key"]').value=key; f.querySelectorAll('[data-m=""]').forEach(c=>c.checked=(mods||[]).includes(c.value)); };
  const load=g=>{
    box.innerHTML='<div class="cmdnote">Leggo i comandi dal PC…</div>';
    fetch("/comandi?game="+encodeURIComponent(g)).then(r=>r.json()).then(j=>{
      if(!gs._filled){ gs._filled=true; const sup=j.supported||{};
        gs.innerHTML='<option value="">— scegli il gioco —</option>'+Object.entries(sup).map(([k,v])=>`<option value="${k}"${k===g?" selected":""}>${escapeHtml(v)}</option>`).join("")+
          (g&&!sup[g]?`<option value="${escapeHtml(g)}" selected>${escapeHtml((GAMES[g]||{}).name||g)}</option>`:""); }
      f._cmds={g,j};
      if(!g){ box.innerHTML='<div class="cmdnote">Scegli il gioco per vedere i comandi che hai impostato.</div>'; return; }
      if(!j.ok){ box.innerHTML=`<div class="cmdnote">${escapeHtml(j.msg||"Comandi non disponibili.")}</div>`; return; }
      f._cmds={g,j};
      const r=roleOf(w), acts=j.actions;
      const pre=acts.find(a=>a.role&&a.role===r);
      box.innerHTML=`<select id="pCmd"><option value="">— scegli un comando (${acts.length}) —</option>${acts.map((a,i)=>`<option value="${i}"${a===pre?" selected":""}>${escapeHtml(a.name)} — ${escapeHtml(cmdKeysText(a))}</option>`).join("")}</select><div id="pCmdInfo" class="cmdnote"></div>`;
      const info=$("pCmdInfo");
      const show=()=>{
        const a=acts[+$("pCmd").value]; if($("pCmd").value===""){ info.innerHTML="Scegli il comando del gioco che questo tasto deve fare."; return; }
        if(a.keys.length){
          info.innerHTML=`Nel gioco: <b>${escapeHtml(cmdKeysText(a))}</b><div class="actions"><button type="button" id="pUse">Usa ${escapeHtml(keyName(a.keys[0][0],a.keys[0][1]))}</button></div>`;
          $("pUse").onclick=()=>{ fill(a.keys[0][0],a.keys[0][1]); hint("Tasto impostato: salva per confermare"); };
        } else if(j.editable && a.writable){
          const opts=KEYS.filter(k=>!(j.used||[]).includes(k.k)).map(k=>`<option value="${escapeHtml(k.k)}"${k.k===j.free?" selected":""}>${escapeHtml(keyLabel(k.k))}</option>`).join("");
          info.innerHTML=`Questo comando ${a.other.length?"è solo su <b>"+escapeHtml(a.other.join(", "))+"</b>":"non ha un tasto della tastiera"}. Posso aggiungere un tasto della tastiera <b>in più</b> nel file del gioco: quello che c'è ora continua a funzionare.
            <div class="row" style="margin-top:6px"><div><select id="pFree">${opts}</select></div><div><button type="button" id="pAdd" class="tbtn">Aggiungi al gioco</button></div></div>
            <div style="margin-top:4px">Il gioco deve essere chiuso. Prima della modifica SimDash salva una copia del file.</div>`;
          $("pAdd").onclick=()=>{ $("pAdd").disabled=true;
            post("/comandi-aggiungi",{game:g,id:a.id,key:$("pFree").value}).then(res=>{
              $("pAdd").disabled=false;
              if(!res.ok){ hint(res.error||"Non riesco a modificare il file",6000); return; }
              fill(res.key,[]); hint("Fatto: nel gioco il comando ora risponde anche a "+keyName(res.key,[])+". Salva il tasto per confermare.",6000);
              BIND.roles=null; loadBind(S.gameId||""); load(g);
            }).catch(()=>{ $("pAdd").disabled=false; hint("Errore di collegamento con il PC"); }); };
        } else info.innerHTML=escapeHtml(a.note || (j.editable ? "Questo comando non si può modificare da qui: aggiungi un tasto dalle opzioni del gioco." : "In questo gioco aggiungi il tasto dalle opzioni del gioco, poi riapri questa finestra."));
      };
      $("pCmd").onchange=show; show();
    }).catch(()=>{ box.innerHTML='<div class="cmdnote">Non riesco a leggere i comandi dal PC.</div>'; });
  };
  gs.onchange=()=>load(gs.value);
  load(guessGame());
}
$("propSave").onclick=()=>{
  const w=selW(); const f=$("propForm"); if(!w) return;
  w._defWas=!!w.def;
  f.querySelectorAll("[data-p]").forEach(i=>{ w[i.dataset.p] = i.type==="checkbox" ? i.checked : i.value; });
  f.querySelectorAll("[data-k]").forEach(i=>{ const pre=i.dataset.k.slice(0,-3); const mods=[...f.querySelectorAll(`[data-m="${pre}"]`)].filter(c=>c.checked).map(c=>c.value);
    const kk=pre?pre+"Key":"key", mk=pre?pre+"Mods":"mods";
    if(w.type==="button" && (w[kk]!==i.value || JSON.stringify(w[mk]||[])!==JSON.stringify(mods)) && f.querySelector('[data-p="def"]')?.checked===w._defWas) w.def=false;
    w[kk]=i.value; w[mk]=mods; });
  delete w._defWas;
  if(w.type==="button"){ clearInterval(joyPoll); if(f._joy) w.joy=f._joy; else delete w.joy; }
  if(w.type==="button") w.icon=f._icon||"";
  w.bg = $("pBgOn").checked ? $("pBg").value : "";
  closeM("mProp"); render(); saveScreen();
};
// ----- icone -----
function openIconPicker(cur){
  $("iconGrid").innerHTML=Object.entries(ICONS).map(([k,v])=>`<button data-i="lib:${k}" class="${cur==="lib:"+k?"on":""}">${iconHTML("lib:"+k)}<span>${v[1]}</span></button>`).join("");
  $("icEmoji").value = cur&&cur.startsWith("emoji:") ? cur.slice(6) : ""; $("icFile").value="";
  openM("mIcon");
}
function setIcon(v){ if(iconTarget){ iconTarget._icon=v; $("pIconPrev").innerHTML=iconHTML(v); } closeM("mIcon"); }
$("iconGrid").onclick=e=>{ const b=e.target.closest("button"); if(b) setIcon(b.dataset.i); };
$("icNone").onclick=()=>setIcon("");
$("icOk").onclick=()=>{ const v=$("icEmoji").value.trim(); if(v) setIcon("emoji:"+v); else closeM("mIcon"); };
$("icFile").onchange=e=>{
  const file=e.target.files[0]; if(!file) return; const img=new Image(); const rd=new FileReader();
  rd.onload=()=>{ img.onload=()=>{ const c=document.createElement("canvas"); const s=128, k=Math.min(s/img.width,s/img.height); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
    c.getContext("2d").drawImage(img,0,0,c.width,c.height); setIcon("img:"+c.toDataURL("image/png")); }; img.src=rd.result; };
  rd.readAsDataURL(file);
};
// ----- impostazioni della schermata -----
$("eScr").onclick=()=>openScreenSettings();
function openScreenSettings(){
  const s=scr(); const t=s.theme||{};
  $("scrSub").textContent="Modifichi: "+s.name;
  $("sName").value=s.name;
  $("sType").innerHTML='<option value="">Solo se la scelgo io</option>'+Object.entries(TYPES).map(([k,v])=>`<option value="${k}"${s.type===k?" selected":""}>${v}</option>`).join("");
  $("sGame").innerHTML='<option value="">Tutti i giochi</option>'+Object.entries(GAMES).map(([k,g])=>`<option value="${k}"${s.game===k?" selected":""}>${escapeHtml(g.name)}</option>`).join("");
  const used=[]; for(const [g,m] of Object.entries(CFG.gameScreens)) for(const [ty,id] of Object.entries(m)) if(id===screenId) used.push((GAMES[g]?GAMES[g].name:g)+" ("+(TYPES[ty]||ty)+")");
  $("sGameNote").textContent = used.length ? "Usata in automatico per: "+used.join(", ") : (s.type && !s.game ? "Usata in automatico per i veicoli "+TYPES[s.type]+" quando un gioco non ha una schermata sua." : "");
  $("tBg").value=t.bg||"#07080a"; $("tTile").value=t.tile||"#111419"; $("tText").value=t.text||"#e9edf2"; $("tAcc").value=t.accent||"#2fd36b"; $("tBtn").value=t.button||"#181c23";
  $("tStyle").innerHTML=Object.entries(STYLES).map(([k,v])=>`<option value="${k}"${(t.style||"tecnico")===k?" selected":""}>${v.name}</option>`).join("");
  $("tFont").value=t.font||"system"; $("tRad").value=t.radius!=null?t.radius:14; $("tGap").value=t.gap!=null?t.gap:8;
  const lk=look(t);
  $("tWall").innerHTML='<option value="stile">Plancia dello stile (automatica)</option><option value="">Nessuno (tinta unita)</option>'+[["plance","Plance a tutto schermo"],["auto","Auto"],["gara","Auto da gara"],["camion","Camion"]].map(([k,l])=>`<optgroup label="${l}">${WALLS[k].map(([v,n])=>`<option value="${v}">${n}</option>`).join("")}</optgroup>`).join("")+'<option value="mia">La tua immagine…</option>';
  $("tWall").value = t.wall==="mia"&&t.wallImg ? "mia" : lk.isAuto ? "stile" : WALL_IDS.has(t.wall) ? t.wall : "";
  $("tWall")._img = t.wallImg||""; $("tDim").value=lk.dim;
  $("tTiles").value=lk.tiles; $("tCaps").value=scr().caps||"dim"; $("tAuto").checked=scr().autoLayout!==false;
  $("tBtnType").innerHTML=BTN_TYPES.map(([v,l])=>`<option value="${v}">${l}</option>`).join(""); $("tBtnType").value=lk.btn;
  openM("mScr");
}
$("sSave").onclick=async()=>{
  const s=scr(); s.name=$("sName").value.trim()||s.name; s.type=$("sType").value; s.game=$("sGame").value;
  s.theme={bg:$("tBg").value,tile:$("tTile").value,text:$("tText").value,accent:$("tAcc").value,button:$("tBtn").value,style:$("tStyle").value,font:$("tFont").value,radius:+$("tRad").value||0,gap:+$("tGap").value||0,
    wall:$("tWall").value, wallDim:+$("tDim").value, tiles:$("tTiles").value, btn:$("tBtnType").value};
  if(s.theme.wall==="mia") s.theme.wallImg=$("tWall")._img;
  s.caps=$("tCaps").value; capKey=""; s.autoLayout=$("tAuto").checked; 
  await saveScreen(true);
  if(s.type && s.game) await post("/game-screen",{game:s.game,type:s.type,id:screenId});
  closeM("mScr"); render(); buildScreenSelect();
};
async function newScreen(copy){
  const id=(copy?screenId:"schermata")+"-"+Math.random().toString(36).slice(2,6);
  const s = copy ? JSON.parse(JSON.stringify(scr())) : {name:"Nuova schermata",type:"",theme:JSON.parse(JSON.stringify(scr().theme||{})),widgets:[{id:uid(),type:"leds",x:0,y:0,w:24,h:2}]};
  if(copy){ s.name=s.name+" (copia)"; delete s.game; }
  CFG.screens[id]=s; screenId=id;
  await post("/screen",{id,screen:s}); await post("/profile",{profile:id}); S.manualScreen=id;
  closeM("mScr"); render(); buildScreenSelect(); hint("Creata \""+s.name+"\". Ora puoi modificarla.");
}
// anteprima dal vivo delle scelte di aspetto
function themePreview(){ const t={...(scr().theme||{}), wall:$("tWall").value, wallImg:$("tWall")._img, wallDim:+$("tDim").value, tiles:$("tTiles").value, btn:$("tBtnType").value, style:$("tStyle").value};
  applyTheme(t); const keep=scr().theme; scr().theme=t; render(); scr().theme=keep; applyTheme(t); }
$("tWall").onchange=()=>{ if($("tWall").value==="mia" && !$("tWall")._img){ $("tWallFile").click(); return; } themePreview(); };
$("tWallFile").onchange=e=>{ const file=e.target.files[0]; if(!file) return;
  const img=new Image(); img.onload=()=>{ const k=Math.min(1,1600/Math.max(img.width,img.height)); const c=document.createElement("canvas");
    c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    $("tWall")._img=c.toDataURL("image/jpeg",0.8); $("tWall").value="mia"; URL.revokeObjectURL(img.src); themePreview(); };
  img.src=URL.createObjectURL(file); e.target.value=""; };
["tDim","tTiles","tBtnType"].forEach(id=>$(id).addEventListener("input",themePreview));
$("tStyle").onchange=()=>{ const p=STYLES[$("tStyle").value]; if(!p) return;
  $("tBg").value=p.bg; $("tTile").value=p.tile; $("tText").value=p.text; $("tAcc").value=p.accent; $("tBtn").value=p.button; $("tFont").value=p.font; $("tRad").value=p.radius; $("tGap").value=p.gap;
  // cambiando stile, se la plancia è quella automatica cambiano anche riquadri e tasti
  if($("tWall").value==="stile"){ const lk=look({style:$("tStyle").value}); $("tDim").value=lk.dim; $("tTiles").value=lk.tiles; $("tBtnType").value=lk.btn; }
  themePreview(); };
$("sDup").onclick=()=>newScreen(true); $("sNew").onclick=()=>newScreen(false);
$("sDel").onclick=async()=>{ if(!confirm("Eliminare la schermata \""+scr().name+"\"?")) return; await post("/screen-delete",{id:screenId}); delete CFG.screens[screenId]; screenId=null; closeM("mScr"); setEditing(false); };
$("sReset").onclick=async()=>{ if(!confirm("Rimettere questa schermata com'era all'inizio?")) return; const r=await post("/screen-reset",{id:screenId}); if(!r.ok){ hint("Questa schermata l'hai creata tu: non ha un originale"); return; } closeM("mScr"); await loadConfig(); render(); };

// ===================== scelta schermata =====================
function buildScreenSelect(){   // ⚙ › schermata per questo dispositivo
  if(!CFG) return;
  $("devScr").innerHTML='<option value="">Automatica (segue il veicolo)</option>'+Object.keys(CFG.screens).map(k=>`<option value="${escapeHtml(k)}">${escapeHtml(screenName(k))}</option>`).join("");
  $("devScr").value=store("screen")||"";
}
function refreshScreen(force){
  const id=pickScreen(), key=id+"|"+devMode+"|"+(catOverride("btn")??"*");
  if(force || key!==curScreenKey){ screenId=id; curScreenKey=key; render(); updateAll(); }
  aspButton();
}

// ===================== Aspetto: memoria per veicolo, menu rapidi e pagina Custom =====================
// Automatico = la categoria del veicolo decide cruscotto e tasti (catPref, su questo dispositivo).
// Questo veicolo 1,2,3... = combinazioni salvate per il veicolo (CFG.vehicleSetups, sul PC): ogni scelta
// fatta guidando si salva da sola. vSel (dispositivo) = quale sto usando per ogni veicolo.
const CATS=[["formula","Formula"],["gara","Gara / GT"],["endurance","Endurance"],["rally","Rally"],["fuoristrada","Fuoristrada"],["drift","Drift"],["stradale","Stradale"],["camion","Camion"]];
const CAT_NAME=Object.fromEntries(CATS);
// cruscotti di partenza di ogni categoria: in Custom se ne possono aggiungere e togliere
const CAT_SCREENS={
  formula:["stile-monoposto","display-racing-verde","display-formula","display-colori-pista","formula"],
  gara:["stile-sportiva","stile-supercar","display-racing-pista","display-pista","display-colori-pista","gara"],
  endurance:["stile-prototipo","display-racing-pista","display-pista","display-colori-pista","gara"],
  rally:["stile-rally","display-racing-notte","display-rally","display-colori-rally"],
  fuoristrada:["stile-fuoristrada","stile-rally","display-rally","display-colori-rally"],
  drift:["stile-drift","stile-supercar","display-racing-strada","display-colori-strada"],
  stradale:["stile-lusso","stile-elettrica","stile-supercar","stile-classica","stile-ottanta","display-racing-strada","display-colori-strada","stradale"],
  camion:["stile-camion","camion-spie","camion-usa-spie","camion-digitale","stile-usa","camion","display-colori-strada"]};
const CAT_TYPE={formula:"formula",gara:"gara",endurance:"gara",rally:"rally",fuoristrada:"stradale",drift:"stradale",stradale:"stradale",camion:"camion"};
const CAT_AUTO={endurance:"stile-prototipo",drift:"stile-drift",fuoristrada:"stile-fuoristrada"};
// categoria del veicolo che stai guidando, dal tipo e dalla classe che SimDash riconosce
function curCat(){
  if(!S.connected) return "";
  const t=S.autoProfile||"", c=S.autoClass||"";
  if(t==="camion"||t==="formula") return t;
  if(t==="rally") return c==="fuoristrada"?"fuoristrada":"rally";
  if(c==="prototipo") return "endurance";
  if(c==="drift") return "drift";
  if(c==="fuoristrada") return "fuoristrada";
  if(t==="gara") return "gara";
  return t==="stradale"?"stradale":"";
}
function jstore(k){ try{ return JSON.parse(store(k)||"{}")||{}; }catch(e){ return {}; } }
function catPref(k){ return jstore("catPref")[k]||{}; }
function setCatPref(k,ch){ const all=jstore("catPref"), c={...(all[k]||{}),...ch}; for(const x in c) if(c[x]===null) delete c[x];
  if(Object.keys(c).length) all[k]=c; else delete all[k]; store("catPref",JSON.stringify(all)); }
// cruscotti che si possono scegliere: niente copie per veicolo, versioni per gioco e doppioni
// ("rally" ha gli stessi dati di "gara"); restano comunque tutti nella configurazione
const DUP_SCREENS=new Set(["attesa","rally"]);
function allDash(){ const g=gameScreenIds(), ids=Object.keys(CFG.screens).filter(id=>!CFG.screens[id].vehicle && !g.has(id) && !DUP_SCREENS.has(id));
  const rank=id=>/^stile-|^camion-(spie|usa-spie|digitale)$/.test(id)?0:/^display-racing/.test(id)?1:/^display-colori/.test(id)?2:/^display-/.test(id)?3:TYPES[id]?4:5;
  return ids.sort((a,b)=>rank(a)-rank(b)); }
function catDash(k){ const l=(catPref(k).list||CAT_SCREENS[k]||[]).filter(id=>CFG.screens[id]); return l.length?l:(CAT_SCREENS[k]||[]).filter(id=>CFG.screens[id]); }
function dashName(id){ return TYPES[id] ? "Tecnico · "+TYPES[id] : screenName(id); }
function btnName(b){ if(b===undefined||b===null) return "Del cruscotto"; if(b==="") return "Piatti"; const x=BTN_TYPES.find(t=>t[0]===b); return x?x[1].split(" (")[0]:b; }
function gameScreenIds(){ return new Set(Object.values(CFG.gameScreens||{}).flatMap(m=>Object.values(m||{}))); }
// cruscotto automatico di una categoria: quello scelto in Custom, altrimenti quello consigliato
function autoScreenForCat(k){ const p=catPref(k); if(p.scr && CFG.screens[p.scr]) return p.scr; return recForCat(k); }
function recForCat(k){ const id=k===curCat() ? autoScreenRec() : CAT_AUTO[k]||MATCH_SCREENS[CAT_TYPE[k]]; return CFG.screens[id] ? id : catDash(k)[0]; }

// ---------- memoria per veicolo ----------
let FREE=null;          // scelta fatta senza nessun gioco aperto: vale finché la pagina resta aperta
let vsDirty=new Map(), vsRev=0, vsTimer=0;   // veicoli con scelte non ancora salvate sul PC
function vsEntry(k){ k=k||vehicleKey(); return k ? (CFG.vehicleSetups||{})[k] : null; }
function vSel(k){ const e=vsEntry(k), v=jstore("vSel")[k||vehicleKey()]; if(v==="auto") return "auto";
  if(e && e.list.some(x=>x.id===v)) return v; return e && e.list.length ? (e.list.some(x=>x.id===e.last)?e.last:e.list[0].id) : "auto"; }
function curSetup(){ const e=vsEntry(); if(!e) return null; const v=vSel(); return v==="auto" ? null : e.list.find(x=>x.id===v && CFG.screens[x.scr])||null; }
function setVSel(v,k){ k=k||vehicleKey(); const a=jstore("vSel"); a[k]=v; store("vSel",JSON.stringify(a)); }
function vsSave(k){ vsDirty.set(k,++vsRev); clearTimeout(vsTimer); vsTimer=setTimeout(vsFlush,500); }
function vsFlush(){ clearTimeout(vsTimer); const ks=[...vsDirty];
  return Promise.all(ks.map(([k,rev])=>post("/veicoli",{key:k,entry:(CFG.vehicleSetups||{})[k]||null}).then(()=>{ if(vsDirty.get(k)===rev) vsDirty.delete(k); }).catch(()=>{}))); }
addEventListener("pagehide",()=>{ if(vsDirty.size) vsFlush(); });
// aggiunge una combinazione al veicolo (o riusa quella identica) e la mette in uso
function addSetup(scr,btn){
  const k=vehicleKey(); CFG.vehicleSetups=CFG.vehicleSetups||{};
  const e=CFG.vehicleSetups[k]=CFG.vehicleSetups[k]||{car:S.car||"",game:S.gameId||"",last:0,list:[]};
  let it=e.list.find(x=>x.scr===scr && x.btn===btn);
  if(!it){ it={id:Math.max(0,...e.list.map(x=>x.id))+1,scr}; if(btn!==undefined) it.btn=btn; e.list.push(it); }
  e.car=S.car||e.car; e.last=it.id; setVSel(it.id); vsSave(k); return it;
}
function setupNo(it){ const e=vsEntry(); return e?e.list.indexOf(it)+1:0; }
// scelta di un cruscotto o di una pulsantiera guidando: cambia subito e resta nella memoria del veicolo
function choose(ch){
  store("screen",null); if(S.manualScreen){ S.manualScreen=null; post("/profile",{profile:null}); }
  const has="btn" in ch;
  if(!S.connected || !vehicleKey()){ FREE={...(FREE||{scr:"stile-sportiva"}),...ch}; keyPage=0; refreshScreen(true); return; }
  const cur=curSetup(), eff=cur?cur.btn:catOverride("btn");
  // una schermata modificata a mano non si sovrascrive: il cruscotto nuovo diventa un'altra combinazione
  if(cur && !(ch.scr && isVehicleScr(cur.scr))){ if(ch.scr) cur.scr=ch.scr; if(has){ if(ch.btn===undefined) delete cur.btn; else cur.btn=ch.btn; } vsEntry().last=cur.id; vsSave(vehicleKey()); }
  else addSetup(ch.scr||screenId, has?ch.btn:eff);
  keyPage=0; refreshScreen(true);
}
// tasto della barra: Automatico -> Questo veicolo 1 -> 2 -> ... -> Automatico
function cycleMode(){
  store("screen",null); if(S.manualScreen){ S.manualScreen=null; post("/profile",{profile:null}); }
  if(!S.connected || !vehicleKey()){ FREE=null; refreshScreen(true); return; }
  const e=vsEntry(), cur=curSetup();
  if(!e || !e.list.length) addSetup(screenId, catOverride("btn"));
  else { const i=cur?e.list.indexOf(cur)+1:0; if(i<e.list.length){ e.last=e.list[i].id; setVSel(e.last); vsSave(vehicleKey()); } else setVSel("auto"); }
  keyPage=0; refreshScreen(true);
}
function delSetup(k,id){
  const e=vsEntry(k); if(!e) return; const it=e.list.find(x=>x.id===id); e.list=e.list.filter(x=>x.id!==id);
  if(!e.list.length) delete CFG.vehicleSetups[k];
  if(vSel(k)===id) setVSel("auto",k);
  const a=jstore("vSel"); if(a[k]===id){ a[k]="auto"; store("vSel",JSON.stringify(a)); }
  vsSave(k);
  if(it && isVehicleScr(it.scr)) vsFlush().then(()=>post("/screen-delete",{id:it.scr})).then(()=>{ delete CFG.screens[it.scr]; });
}
// tipo di tasti in uso: quello della combinazione del veicolo o della categoria; undefined = quello del cruscotto
function catOverride(k){
  if(editing || k!=="btn") return undefined;
  if(!S.connected) return FREE ? FREE.btn : undefined;
  const c=curSetup(); if(c) return c.btn;
  return fromAuto ? catPref(curCat()).btn : undefined;
}
function effBtn(scrId,btn){ return btn!==undefined&&btn!==null ? btn : look((CFG.screens[scrId]||{}).theme).btn; }

// ---------- anteprime ----------
const MINI_DASH=new Set(["attesa", "camion", "camion-digitale", "camion-spie", "camion-usa-spie", "display-colori-pista", "display-colori-rally", "display-colori-strada", "display-formula", "display-pista", "display-racing-notte", "display-racing-pista", "display-racing-strada", "display-racing-verde", "display-rally", "formula", "gara", "stile-camion", "stile-classica", "stile-drift", "stile-elettrica", "stile-fuoristrada", "stile-lusso", "stile-monoposto", "stile-ottanta", "stile-prototipo", "stile-rally", "stile-sportiva", "stile-supercar", "stile-usa", "stradale"]);
function thumbId(id){ let k=id, n=0; while(k && !MINI_DASH.has(k) && n++<4){ const sc=CFG.screens[k]; k=sc&&sc.vehicle?sc.vehicle.base:null; } return k&&MINI_DASH.has(k)?k:null; }
function dashImg(id){ const t=thumbId(id); if(t) return `<img class="di" src="miniature/cru-${encodeURIComponent(t)}.jpg" alt="">`;
  const sc=CFG.screens[id]||{}, th=sc.theme||{}; return `<div class="di ph" style="background:${escapeHtml(th.bg||"#14171d")};color:${escapeHtml(th.accent||"#2fd36b")}">${escapeHtml((sc.name||"?").slice(0,1))}</div>`; }
function keysImg(bt){ return `<img class="ki" src="miniature/tasti-${bt||"piatti"}.jpg" alt="">`; }
function combo(scr,btn){ return `<span class="combo">${dashImg(scr)}${keysImg(effBtn(scr,btn))}</span>`; }

// ---------- barra in alto ----------
let bigDispSeen="";
function aspButton(){
  if(!CFG || !$("asp")) return;
  const cur=S.connected?curSetup():null, fixed=aspFixed();
  const h=combo(screenId, catOverride("btn")); if($("asp")._h!==h){ $("asp")._h=h; $("asp").innerHTML=h+'<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 5l4 4 4-4"/></svg>'; }
  const t=fixed?"Fisso":cur?"Questo veicolo "+setupNo(cur):"Automatico"; if($("mode").textContent!==t) $("mode").textContent=t;
  $("mode").classList.toggle("on",!!cur);
  const dw=!!dispWidget(); $("dispBtn").classList.toggle("show",dw && !editing);
  if(bigDisp && !dw) setBigDisp(false);
  if(dw && store("bigDispStart")==="1" && bigDispSeen!==screenId && !editing){ bigDispSeen=screenId; setTimeout(()=>setBigDisp(true),0); }   // "apri sempre col display grande"
}
function aspFixed(){ return !!(store("screen")&&CFG.screens[store("screen")]) || !!(S.manualScreen&&CFG.screens[S.manualScreen]); }

// ---------- menu a tendina: cruscotti e pulsantiere ----------
let popKind="";
function closePop(){ $("pop").classList.remove("on"); popKind=""; }
function openPop(kind){
  if(popKind===kind){ closePop(); return; }
  popKind=kind; const pop=$("pop"); let h="";
  if(kind==="tasti"){
    const cur=catOverride("btn"), own=effBtn(screenId);
    const t=(v,b,n)=>`<button data-kp="${v}" class="${(v==="*"?cur===undefined:cur===b)?"on":""}">${keysImg(b)}<span>${escapeHtml(n)}</span></button>`;
    h=`<div class="pg">`+t("*",own,"Del cruscotto")+BTN_TYPES.map(x=>t(x[0],x[0],btnName(x[0]))).join("")+`</div>`;
  } else {
    const cc=curCat(), mine=cc?catDash(cc):[], rest=allDash().filter(id=>!mine.includes(id));
    const t=id=>`<button data-dp="${escapeHtml(id)}" class="${id===screenId?"on":""}">${dashImg(id)}<span>${escapeHtml(dashName(id))}</span></button>`;
    h=`<div class="pg"><button class="cust" data-custom="1"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg><span>Custom</span></button>${mine.map(t).join("")}</div>`;
    if(rest.length) h+=(mine.length?`<div class="pl">Altri cruscotti</div>`:"")+`<div class="pg">${rest.map(t).join("")}</div>`;
  }
  pop.innerHTML=h; pop.scrollTop=0; pop.classList.add("on");
}
$("asp").onclick=()=>openPop("cruscotti");
$("kpBtn").onclick=()=>openPop("tasti");
$("mode").onclick=()=>{ closePop(); cycleMode(); };
$("pop").onclick=e=>{ const x=e.target.closest("button"); if(!x) return;
  if(x.dataset.custom){ closePop(); openAspetto(); return; }
  if(x.dataset.dp) choose({scr:x.dataset.dp}); else if("kp" in x.dataset) choose({btn:x.dataset.kp==="*"?undefined:x.dataset.kp});
  closePop(); };
document.addEventListener("pointerdown",e=>{ if(popKind && !e.target.closest("#pop,#asp,#kpBtn")) closePop(); });

// ---------- pagina Custom ----------
let aspSec="cat";
function openAspetto(){ if(!CFG) return; aspSec="cat"; aspRender(); $("mAsp").classList.add("on"); document.body.classList.add("asp-open"); }
function closeAspetto(){ $("mAsp").classList.remove("on"); document.body.classList.remove("asp-open"); refreshScreen(true); }
function aspNav(){
  const cc=curCat(), nv=Object.keys(CFG.vehicleSetups||{}).length;
  const it=(sec,name,sub,em)=>`<button class="ni${aspSec===sec?" on":""}" data-sec="${sec}"><span><b>${escapeHtml(name)}</b>${sub?`<small>${escapeHtml(sub)}</small>`:""}</span>${em?`<em>${em}</em>`:""}</button>`;
  $("aspNav").innerHTML=`<div class="nh"><h2>Custom</h2><button class="tbtn aclose" id="aspClose" aria-label="Chiudi">✕</button></div>`
    +it("cat","Automatico","Cosa vedi per ogni categoria")
    +`<div class="nl">Cruscotti per categoria</div>`+CATS.map(([k,n])=>it("cat:"+k,n,catDash(k).length+" cruscotti",k===cc?"ora":"")).join("")
    +`<div class="nl">Salvati</div>`+it("vei","Veicoli salvati",nv?String(nv):"Ancora nessuno")+it("mie","Le mie schermate","");
}
function tile(attr,inner,name,o){ o=o||{}; return `<div class="tl${o.on?" on":""}"><button class="tm" ${attr} aria-pressed="${!!o.on}">${inner}<span>${escapeHtml(name)}${o.sub?`<small>${escapeHtml(o.sub)}</small>`:""}</span></button>${o.corner||""}</div>`; }
function aspRender(){
  aspNav(); let h="";
  const cc=curCat();
  if(aspSec==="cat"){
    h+=`<div class="asub">Quando SimDash riconosce un veicolo, in Automatico usa la combinazione della sua categoria. Cambiala con le frecce.</div><div class="ccs">`+CATS.map(([k,n])=>{ const p=catPref(k), id=autoScreenForCat(k);
      const st=(w,l)=>`<div class="stp"><button data-step="${k}|${w}|-1" aria-label="Prima">‹</button><span>${escapeHtml(l)}</span><button data-step="${k}|${w}|1" aria-label="Dopo">›</button></div>`;
      return `<div class="cc${k===cc?" cur":""}"><div class="cch"><b>${escapeHtml(n)}</b>${k===cc?"<em>ora</em>":""}</div><button class="ccp" data-sec2="cat:${k}" aria-label="Apri ${escapeHtml(n)}">${combo(id,p.btn)}</button>${st("scr",dashName(id))}${st("btn","Tasti: "+btnName(p.btn))}</div>`; }).join("")+`</div>`;
  } else if(aspSec.startsWith("cat:")){
    const k=aspSec.slice(4), p=catPref(k), n=CAT_NAME[k], id=autoScreenForCat(k), mine=catDash(k), rest=allDash().filter(x=>!mine.includes(x));
    h+=`<div class="atitle"><h2>${escapeHtml(n)}</h2>${Object.keys(p).length?`<button class="abtn" id="catReset">Rimetti come all’inizio</button>`:""}</div>`;
    h+=`<div class="ahd"><b>Cruscotti di questa categoria</b><small>Sono quelli che scorri col dito e i primi del menu. Tocca quello da usare in Automatico.</small></div><div class="tls">`
      +mine.map(x=>tile(`data-cscr="${escapeHtml(x)}"`,dashImg(x),dashName(x),{on:x===id,sub:x===id?"In Automatico":"",corner:mine.length>1?`<button class="co" data-crem="${escapeHtml(x)}" aria-label="Togli ${escapeHtml(dashName(x))}">−</button>`:""})).join("")+`</div>`;
    h+=`<div class="ahd"><b>Aggiungi un cruscotto</b></div>`+(rest.length?`<div class="tls">`+rest.map(x=>tile(`data-cadd="${escapeHtml(x)}"`,dashImg(x),dashName(x),{corner:`<span class="co add" aria-hidden="true">+</span>`})).join("")+`</div>`:`<div class="asub">Li hai già tutti in questa categoria.</div>`);
    h+=`<div class="ahd"><b>Pulsantiera in Automatico</b></div><div class="tls">`+tile(`data-cbtn="*"`,keysImg(effBtn(id)),"Del cruscotto",{on:p.btn===undefined})
      +BTN_TYPES.map(t=>tile(`data-cbtn="${t[0]}"`,keysImg(t[0]),btnName(t[0]),{on:p.btn===t[0]})).join("")+`</div>`;
  } else if(aspSec==="vei"){
    const ks=Object.keys(CFG.vehicleSetups||{}), cur=vehicleKey(); ks.sort((a,b)=>(b===cur)-(a===cur)||(CFG.vehicleSetups[a].car||"").localeCompare(CFG.vehicleSetups[b].car||""));
    h+=`<div class="atitle"><h2>Veicoli salvati</h2></div>`;
    if(!ks.length) h+=`<div class="asub">Quando cambi cruscotto o tasti mentre guidi, la combinazione si salva qui da sola per quel veicolo.</div>`;
    for(const k of ks){ const e=CFG.vehicleSetups[k], here=k===cur&&S.connected, use=here?vSel():null, K=escapeHtml(k);
      h+=`<div class="ahd row"><b>${escapeHtml(e.car||k)}</b><small>${escapeHtml(((GAMES[e.game]||{}).name)||e.game||"")}${here?" · lo stai guidando":""}</small><button class="abtn del" data-vdel="${K}">Elimina veicolo</button></div><div class="tls big">`
        +e.list.map((x,i)=>`<div class="tl${use===x.id?" on":""}"><button class="tm" ${here?`data-vuse="${x.id}"`:"disabled"}>${combo(x.scr,x.btn)}<span>Questo veicolo ${i+1}<small>${escapeHtml(isVehicleScr(x.scr)?"Modificato a mano":dashName(x.scr))}</small></span></button>
          <div class="ta">${isVehicleScr(x.scr)||here?`<button data-vedit="${K}|${x.id}">Modifica</button>`:""}<button class="del" data-vrem="${K}|${x.id}">Elimina</button></div></div>`).join("")+`</div>`; }
  } else {
    const g=gameScreenIds(), mine=Object.keys(CFG.screens).filter(id=>!CFG.screens[id].vehicle && !g.has(id) && (id==="attesa" || !TYPES[CFG.screens[id].type]));
    h+=`<div class="atitle"><h2>Le mie schermate</h2><button class="abtn" id="mieNew">+ Nuova schermata</button></div><div class="asub">La schermata di attesa e quelle create da te. Quelle create da te si possono aggiungere a ogni categoria.</div><div class="tls big">`
      +mine.map(id=>`<div class="tl"><div class="tm">${dashImg(id)}<span>${escapeHtml(screenName(id))}<small>${id==="attesa"?"Quando nessun gioco è aperto":"Creata da te"}</small></span></div><div class="ta"><button data-medit="${escapeHtml(id)}">Modifica</button></div></div>`).join("")+`</div>`;
  }
  $("aspBody").innerHTML=h;
}
function startEditOn(id){ closeAspetto(); screenId=id; fromAuto=false; curScreenKey=""; render(); setEditing(true); }
$("mAsp").addEventListener("keydown",e=>{ if(e.key==="Escape") closeAspetto(); });
$("aspNav").onclick=e=>{ if(e.target.closest("#aspClose")){ closeAspetto(); return; }
  const n=e.target.closest("[data-sec]"); if(n){ aspSec=n.dataset.sec; aspRender(); $("aspBody").scrollTop=0; } };
$("aspBody").onclick=e=>{
  const q=s=>e.target.closest(s); let x;
  const done=()=>{ const t=$("aspBody").scrollTop; aspRender(); $("aspBody").scrollTop=t; };
  if((x=q("[data-step]"))){ const [k,w,d]=x.dataset.step.split("|"), p=catPref(k);
    const l=w==="scr"?catDash(k):[undefined,...BTN_TYPES.map(t=>t[0])], c=w==="scr"?autoScreenForCat(k):p.btn;
    const v=l[((Math.max(0,l.indexOf(c))+ +d)%l.length+l.length)%l.length]; setCatPref(k,{[w]:v===undefined?null:v}); done(); return; }
  if((x=q("[data-sec2]"))){ aspSec=x.dataset.sec2; aspRender(); $("aspBody").scrollTop=0; return; }
  const k=aspSec.startsWith("cat:")?aspSec.slice(4):null;
  if(k){
    if(q("#catReset")){ setCatPref(k,{scr:null,btn:null,list:null}); done(); return; }
    if((x=q("[data-crem]"))){ const id=x.dataset.crem; const l=catDash(k).filter(i=>i!==id), auto=autoScreenForCat(k); setCatPref(k,{list:l, ...(auto===id?{scr:l[0]}:{})}); done(); return; }
    if((x=q("[data-cadd]"))){ setCatPref(k,{list:[...catDash(k),x.dataset.cadd]}); done(); return; }
    if((x=q("[data-cscr]"))){ setCatPref(k,{scr:x.dataset.cscr}); done(); return; }
    if((x=q("[data-cbtn]"))){ const v=x.dataset.cbtn; setCatPref(k,{btn:v==="*"?null:v}); done(); return; }
  }
  if((x=q("[data-vuse]"))){ const id=+x.dataset.vuse; setVSel(id); vsEntry().last=id; vsSave(vehicleKey()); done(); return; }
  if((x=q("[data-vedit]"))){ const [vk,id]=splitKey(x.dataset.vedit); const e2=vsEntry(vk), it=e2&&e2.list.find(i=>i.id===+id); if(!it) return;
    if(vk===vehicleKey()) setVSel(it.id); if(isVehicleScr(it.scr)) startEditOn(it.scr); else { closeAspetto(); setEditing(true); } return; }
  if((x=q("[data-vrem]"))){ const [vk,id]=splitKey(x.dataset.vrem); delSetup(vk,+id); done(); return; }
  if((x=q("[data-vdel]"))){ const vk=x.dataset.vdel, e2=vsEntry(vk); if(!e2||!confirm("Eliminare tutte le combinazioni salvate per "+(e2.car||vk)+"?")) return; [...e2.list].forEach(i=>delSetup(vk,i.id)); done(); return; }
  if((x=q("[data-medit]"))){ startEditOn(x.dataset.medit); return; }
  if(q("#mieNew")){ closeAspetto(); newScreen(false); return; }
};
function splitKey(s){ const i=s.lastIndexOf("|"); return [s.slice(0,i),s.slice(i+1)]; }   // "gioco|veicolo|numero"
// ---------- display a tutto schermo: tasto "Display" o doppio tocco sul display ----------
let bigDisp=false, exitT=0;
function dispWidget(){ const s=scr(); if(!s) return null; return (s.widgets||[]).find(w=>w.type==="digi"||w.type==="tft"||w.type==="mx")||null; }
function setBigDisp(on){
  on=!!(on && dispWidget() && !editing); if(on===bigDisp) return;
  bigDisp=on; document.body.classList.toggle("bigdisp",on); showExit(); render();
}
function showExit(){ document.body.classList.remove("exithide"); clearTimeout(exitT); if(bigDisp) exitT=setTimeout(()=>document.body.classList.add("exithide"),3500); }
$("dispBtn").onclick=()=>setBigDisp(true);
$("dispExit").onclick=()=>setBigDisp(false);
$("stage").addEventListener("pointerdown",()=>{ if(bigDisp) showExit(); });
function dblDispOn(){ return store("dblDisp")!=="0"; }

// ===================== viste =====================
function setView(v){ view=v; document.body.classList.toggle("v-tele",v==="tele"); document.body.classList.toggle("v-data",v==="data");
  document.querySelectorAll("#views button").forEach(b=>b.classList.toggle("on",b.dataset.v===v)); if(v==="tele") resizeCanvases(); }
$("views").onclick=e=>{ const b=e.target.closest("button"); if(b && !editing) setView(b.dataset.v); };
$("rec").onclick=()=>post("/log",{on:!S.logging}).then(r=>hint(r.on?"Registrazione avviata (file sul PC)":"Registrazione salvata nella cartella 'registrazioni' sul PC",3000));
const TRACE=[], TRACE_SEC=12;
function resizeCanvases(){ ["trace","gcirc"].forEach(id=>{ const c=$(id), r=c.parentElement.getBoundingClientRect(), d=window.devicePixelRatio||1; c.width=r.width*d; c.height=r.height*d; c.style.width=r.width+"px"; c.style.height=r.height+"px"; }); }
function drawTele(){
  const now=Date.now()/1000, dpr=window.devicePixelRatio||1;
  $("pT").style.height=(S.throttle||0)*100+"%"; $("pB").style.height=(S.brake||0)*100+"%"; $("pC").style.height=(S.clutch||0)*100+"%";
  const c=$("trace"), x=c.getContext("2d"), W=c.width, H=c.height; x.clearRect(0,0,W,H);
  x.strokeStyle="#1c2129"; x.lineWidth=1; for(let i=1;i<4;i++){ x.beginPath(); x.moveTo(0,H*i/4); x.lineTo(W,H*i/4); x.stroke(); }
  const maxSpd=Math.max(100,...TRACE.map(p=>p.s));
  const line=(k,col,sc)=>{ x.strokeStyle=col; x.lineWidth=2.5*dpr; x.beginPath(); TRACE.forEach((p,i)=>{ const px=W-(now-p.t)/TRACE_SEC*W, py=H-4-(p[k]/sc)*(H-8); i?x.lineTo(px,py):x.moveTo(px,py); }); x.stroke(); };
  line("s","#27d3e0",maxSpd); line("b","#ff3b3b",1); line("a","#2fd36b",1);
  const g=$("gcirc"), y=g.getContext("2d"), w=g.width, h=g.height, R=Math.min(w,h)/2-6, cx=w/2, cy=h/2;
  y.clearRect(0,0,w,h); y.strokeStyle="#252b35"; y.lineWidth=2; [1,2,3].forEach(k=>{ y.beginPath(); y.arc(cx,cy,R*k/3,0,7); y.stroke(); });
  y.fillStyle="#ffc928"; y.beginPath(); y.arc(cx+Math.max(-3,Math.min(3,S.gLat||0))/3*R, cy-Math.max(-3,Math.min(3,S.gLon||0))/3*R, 7*dpr,0,7); y.fill();
  const four=(id,a,lo,hi,dec)=>{ $(id).innerHTML=[0,1,2,3].map(i=>`<div style="background:${lo?tempColor(a&&a[i],lo,hi):"#1c2129"}">${a&&a[i]>0?Number(a[i]).toFixed(dec||0):"—"}</div>`).join(""); };
  four("tTyre",S.tyreTemp,70,105); four("tBrake",S.brakeTemp,250,750); four("tPress",S.tyrePress,0,0,S.pressUnit==="bar"?2:1); $("tPU").textContent=S.pressUnit?"("+S.pressUnit+")":"";
}
let dataT=0;
function drawData(){
  if(Date.now()-dataT<250) return; dataT=Date.now();
  const all=$("dataAll").checked; const rows=[];
  const keys=[...Object.keys(FIELDS), ...Object.keys(S).filter(k=>!FIELDS[k] && !HIDDEN.has(k))];
  for(const k of keys){ const v=fmtField(k,derived(k)); if(v==null && !all) continue; const f=FIELDS[k];
    rows.push(`<tr class="${v==null?"off":""}"><td>${escapeHtml(f?f[0]:k)}</td><td>${v==null?"—":escapeHtml(v)+(f&&f[1]&&f[3]!=="b"?" "+f[1]:"")}</td></tr>`); }
  const arr=(lab,a,dec,u)=>a&&a.some(x=>x>0)?`<tr><td>${lab}</td><td>${a.map(x=>Number(x).toFixed(dec)).join(" · ")}${u}</td></tr>`:"";
  rows.push(arr("Gomme AS · AD · PS · PD",S.tyreTemp,0," °C"), arr("Freni AS · AD · PS · PD",S.brakeTemp,0," °C"), arr("Pressioni AS · AD · PS · PD",S.tyrePress,1," "+(S.pressUnit||"")));
  $("dataTable").innerHTML=rows.join("") || '<tr class="off"><td>Nessun dato: avvia un gioco</td><td></td></tr>';
}

// ===================== questo dispositivo =====================
function applyMode(){ document.querySelectorAll("#devmode button").forEach(b=>b.classList.toggle("on",b.dataset.m===devMode)); if(CFG) refreshScreen(true); }
$("devmode").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; devMode=b.dataset.m; store("mode",devMode); applyMode(); };
$("devScr").onchange=()=>{ store("screen",$("devScr").value||null); refreshScreen(true); };
$("dev").onclick=()=>{ $("devcount").textContent=S.clients?"Dispositivi collegati ora: "+S.clients:"";
  const secUrl="https://"+location.host+location.pathname;
  if($("wakeSel")) $("wakeSel").value=wakePref();
  if(useStrong()){ $("awake").innerHTML = awakeMode.includes("forte") ? "Schermo sempre acceso: <b>attivo</b> (metodo forte)." : "Schermo sempre acceso: tocca lo schermo una volta per attivarlo."; }
  else $("awake").innerHTML = awakeMode==="lock" ? "Schermo sempre acceso: <b>attivo</b> finché SimDash è aperto."
    : !window.isSecureContext ? `Schermo sempre acceso: su questo indirizzo il browser non lo permette e lo schermo può spegnersi. <a href="${secUrl}">Apri la versione sicura</a> (la prima volta conferma l'avviso: è il tuo PC).${navigator.standalone||matchMedia("(display-mode: standalone)").matches?" Poi aggiungi di nuovo SimDash alla schermata Home da lì.":""}`
    : awakeMode ? "Schermo sempre acceso: attivo." : "Schermo sempre acceso: tocca lo schermo una volta per attivarlo.";
  openM("mDev"); };
const ua=navigator.userAgent, isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1), isAndroid=/Android/.test(ua);
const standalone=(window.matchMedia&&matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches)||navigator.standalone;
$("howto").innerHTML=standalone?"SimDash è già installato come app su questo dispositivo.":isIOS?"In Safari tocca Condividi ⬆︎ e poi <b>Aggiungi alla schermata Home</b>.":isAndroid?"In Chrome tocca il menu ⋮ e poi <b>Aggiungi a schermata Home</b> (o <b>Installa app</b>).":"Nel menu del browser scegli <b>Aggiungi alla schermata Home</b> o <b>Installa</b>.";
const fsEl=document.documentElement; $("fs").style.display=(fsEl.requestFullscreen||fsEl.webkitRequestFullscreen)&&!standalone?"":"none";
$("fs").onclick=()=>{ const d=document; if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d); else (fsEl.requestFullscreen||fsEl.webkitRequestFullscreen).call(fsEl); };
// ----- schermo sempre acceso finché SimDash è aperto -----
// 1) Wake Lock del browser; 2) se manca o non funziona (iPhone/iPad meno recenti), un video
// invisibile e muto in loop, che tiene sveglio il dispositivo. Si spegne da solo quando esci dall'app.
let wl=null, awakeVideo=null, awakeMode="", touched=false;
// Schermo sempre acceso:
// 1) il sistema del browser (Wake Lock), che funziona solo sulle pagine https;
// 2) metodo "forte": un video con audio silenzioso in riproduzione. iPhone e Android non vanno
//    in blocco mentre un video con audio sta suonando (i video muti invece non bastano più).
//    Serve quando il sistema del browser non c'è (indirizzo http) o non funziona (alcune versioni
//    di iOS per le app aggiunte alla schermata Home). Può mettere in pausa la musica di altre app.
const IS_IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const IS_STANDALONE=!!(navigator.standalone||matchMedia("(display-mode: standalone)").matches);
const IS_MOBILE=IS_IOS||/Android|Mobile/i.test(navigator.userAgent);
function wakePref(){ try{ return localStorage.getItem("sdWake")||"auto"; }catch(e){ return "auto"; } }
function useStrong(){
  const p=wakePref(); if(p==="forte") return true; if(p==="sistema") return false;
  return IS_MOBILE && (!("wakeLock" in navigator) || !window.isSecureContext || (IS_IOS && IS_STANDALONE));
}
async function wake(){
  if(document.visibilityState!=="visible") return;
  if("wakeLock" in navigator && window.isSecureContext){
    try{ if(!wl){ wl=await navigator.wakeLock.request("screen"); awakeMode="lock"; wl.addEventListener("release",()=>{ wl=null; awakeMode=""; setTimeout(wake,1000); }); } }
    catch(e){ /* non concesso */ }
  }
  const strong=useStrong();
  if(wl && !strong) return;
  if(!touched) return;  // il video può partire solo dopo un tocco
  const src = strong ? "sveglia-audio.mp4" : "sveglia.mp4";
  if(awakeVideo && awakeVideo.dataset.src!==src){ awakeVideo.pause(); awakeVideo.remove(); awakeVideo=null; }
  if(!awakeVideo){
    awakeVideo=document.createElement("video");
    awakeVideo.dataset.src=src; awakeVideo.src=src; awakeVideo.loop=true;
    awakeVideo.muted=!strong; if(!strong) awakeVideo.setAttribute("muted","");
    awakeVideo.setAttribute("playsinline",""); awakeVideo.setAttribute("webkit-playsinline","");
    // il video sta sullo schermo (i telefoni fermano i video che non si vedono),
    // piccolo, nascosto dietro il pallino di stato in alto a sinistra
    awakeVideo.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none;border-radius:50%";
    awakeVideo.setAttribute("disablepictureinpicture",""); awakeVideo.setAttribute("aria-hidden","true");
    ($("dot")||document.body).appendChild(awakeVideo);
    awakeVideo.addEventListener("pause",()=>{ if(document.visibilityState==="visible") setTimeout(()=>awakeVideo&&awakeVideo.play().catch(()=>{}),300); });
  }
  if(awakeVideo.paused) awakeVideo.play().then(()=>{ awakeMode = strong ? (wl?"lock+forte":"forte") : (wl?"lock":"video"); }).catch(()=>{});
}
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible"){ wake();
  setTimeout(()=>{ if(useStrong() && touched && awakeVideo && awakeVideo.paused) hint("Tocca lo schermo per tenerlo sempre acceso",4000); },1500); } });
setTimeout(()=>{ if(!window.isSecureContext && location.hostname!=="localhost" && location.hostname!=="127.0.0.1"){
  let seen=false; try{ seen=sessionStorage.getItem("sdSecHint"); sessionStorage.setItem("sdSecHint","1"); }catch(e){}
  if(!seen) hint("Lo schermo potrebbe spegnersi: in ⚙ trovi la versione sicura che lo tiene acceso",6000); } },2500);
document.addEventListener("pointerdown",()=>{ touched=true; wake(); },{capture:true,passive:true});
setInterval(()=>{ if(!wl && !(awakeVideo && !awakeVideo.paused)) wake(); },5000);
wake();
document.addEventListener("touchstart",wake,{passive:true});
document.addEventListener("gesturestart",e=>e.preventDefault());
window.addEventListener("resize",()=>{ if(CFG) render(); if(view==="tele") resizeCanvases(); });

// ===================== dati in arrivo =====================
// quando il gioco va nel menu (o in pausa) smette per un attimo di mandare i dati: tengo il veicolo di prima,
// così il cruscotto e i tasti non cambiano. Si lascia andare se arriva un altro veicolo o se il gioco resta chiuso.
let LASTCAR=null, goneSince=0;
const CAR_KEYS=["gameId","game","car","carKey","carClass","autoProfile","autoWhy","autoClass","has","carScreen","maxRpm"];
function holdCar(st){
  if(st.connected && st.carKey){ LASTCAR={}; for(const k of CAR_KEYS) LASTCAR[k]=st[k]; goneSince=0; return st; }
  if(!LASTCAR) return st;
  if(st.gameId && st.gameId!==LASTCAR.gameId){ LASTCAR=null; return st; }       // un altro gioco
  if(!st.gameId){ if(!goneSince) goneSince=Date.now(); if(Date.now()-goneSince>45000){ LASTCAR=null; return st; } }
  else goneSince=0;
  const h={...st}; for(const k of CAR_KEYS) if(LASTCAR[k]!==undefined) h[k]=LASTCAR[k];
  h.connected=true; h.held=true; return h;
}
function onState(st){
  S=holdCar(st);
  if(cfgVer===null) cfgVer=S.cfgVer;
  if(S.cfgVer!==cfgVer && !editing && !document.querySelector(".modal.on")){ cfgVer=S.cfgVer; loadConfig().then(()=>refreshScreen(true)); }
  { const g=S.gameId||"", bv=(S.carKey||"")+":"+(S.bngActions||0); if(g!==bindGame || (g && Date.now()-bindTime>20000) || (S.bngActions!=null && bv!==bindVeh)){ bindVeh=bv; loadBind(g); } }
  checkAltRender();
  if(S.appLabel && $("ver") && $("ver").textContent!==S.appLabel){ $("ver").textContent=S.appLabel; }
  if(S.appLabel && $("verinfo")) $("verinfo").textContent="SimDash "+S.appLabel+" · aggiornamenti: "+(S.updState||"—")+" · cartella sul PC: "+(S.appDir||"");
  if(S.appVer!==undefined){ if(window._appVer===undefined) window._appVer=S.appVer; else if(S.appVer!==window._appVer && !editing) location.reload(); }
  if(S.connected && !S.held) TRACE.push({t:Date.now()/1000,a:S.throttle||0,b:S.brake||0,s:S.speed||0});
  while(TRACE.length && Date.now()/1000-TRACE[0].t>TRACE_SEC) TRACE.shift();
  $("dot").classList.toggle("on",!!S.connected && !S.held);
  $("carname").innerHTML=S.held ? `<b>${escapeHtml(S.game||"")}</b> · ${escapeHtml(S.car||"")} <span style="opacity:.6">· menu / pausa</span>`
    : S.connected?`<b>${escapeHtml(S.game)}</b> · ${escapeHtml(S.car||"")}`:escapeHtml(S.hint||"In attesa di un gioco…");
  $("rec").classList.toggle("on",!!S.logging); $("rec").textContent=S.logging?"■ STOP":"● REC";
  if(CFG && !editing) refreshScreen(false);
}
function frame(){ if(CFG && screenId){ if(view==="dash") updateAll(); else if(view==="tele") drawTele(); else drawData(); } requestAnimationFrame(frame); }
// collegamento con il PC: si riapre da solo. Safari, se il PC non risponde anche solo per un attimo
// (SimDash che si aggiorna e riparte, WiFi che si riaggancia, iPad in standby), chiude il collegamento
// e non riprova più: qui un controllo ogni secondo lo riapre finché il PC non risponde di nuovo.
let ES=null, lastMsg=0, lastTry=0, lostAt=0;
function connect(){
  lastTry=Date.now();
  if(ES){ try{ ES.close(); }catch(e){} }
  const es=ES=new EventSource("/stream");
  es.onmessage=e=>{ if(es!==ES) return; lastMsg=Date.now();
    if(lostAt){ const long=Date.now()-lostAt>3000; lostAt=0; if(long) loadConfig().then(()=>refreshScreen(true)).catch(()=>{}); }
    try{ onState(JSON.parse(e.data)); }catch(err){ console.error(err); } };
  es.onerror=()=>{ if(es!==ES) return; if(!lostAt) lostAt=Date.now(); $("dot").classList.remove("on"); $("carname").textContent="PC non raggiungibile, riprovo…"; };
}
let probing=false;
function linkCheck(force){
  const quiet=Date.now()-lastMsg>3500, closed=!ES||ES.readyState===2;
  if((force||quiet||closed) && Date.now()-lastTry>2500){ if(!lostAt) lostAt=Date.now(); connect(); }
  // il PC risponde ma i dati non arrivano da più di 12 secondi (es. dopo un aggiornamento): ricarico la pagina
  if(lostAt && Date.now()-lostAt>12000 && !probing && !editing){ probing=true;
    fetch("/indirizzi",{cache:"no-store"}).then(r=>{ if(r.ok && Date.now()-lastMsg>12000) location.reload(); })
      .catch(()=>{}).finally(()=>{ probing=false; lostAt=Date.now()-6000; }); }
}
setInterval(()=>linkCheck(false),1000);
["online","pageshow","focus"].forEach(ev=>window.addEventListener(ev,()=>linkCheck(true)));
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) linkCheck(true); });
// scelte di questo dispositivo che tornano come all'inizio (categorie, Personalizza, stile automatico, schermata fissa)
(function(){ try{ if(!store("defTasti2")){ store("autoTasti",null); const c=JSON.parse(store("catPref")||"{}"); for(const k in c) if(c[k]) delete c[k].lay; store("catPref",JSON.stringify(c)); store("defTasti2","1"); } }catch(e){} })();
function deviceReset(){ ["catPref","vSel","stileAuto","semiAuto","screen"].forEach(k=>store(k,null)); }
function loadConfig(){
  return fetch("/config",{cache:"no-store"}).then(r=>r.json()).then(j=>{
    const keep={}; for(const k of vsDirty.keys()) keep[k]=((CFG||{}).vehicleSetups||{})[k];   // scelte non ancora salvate
    CFG=j.config; CFG.vehicleSetups=CFG.vehicleSetups||{}; for(const k in keep){ if(keep[k]) CFG.vehicleSetups[k]=keep[k]; else delete CFG.vehicleSetups[k]; } KEYS=j.keys; GAMES=j.games||{};
    const rg=String(CFG.resetGen||0); if(CFG.resetGen && store("resetGen")!==rg){ deviceReset(); store("resetGen",rg); }   // ripristino fatto sul PC: anche questo dispositivo riparte da capo
    buildScreenSelect(); $("autoAssign").checked=CFG.assegnaTastiAuto!==false; });
}
applyMode();
function start(){   // se il PC non risponde all'apertura della pagina, riprovo finché non risponde
  G2_READY.then(()=>loadConfig()).then(()=>{ connect(); refreshScreen(true); requestAnimationFrame(frame); })
    .catch(()=>{ $("carname").textContent="PC non raggiungibile, riprovo…"; setTimeout(start,2000); });
}
start();

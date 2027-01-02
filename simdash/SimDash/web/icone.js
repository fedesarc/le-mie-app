"use strict";
// Icone disegnate per SimDash (24x24, linee). Simboli generici da cruscotto.
const T = (t, s) => `<text x="12" y="${s || 15.5}" text-anchor="middle" font-size="${t.length > 2 ? 6.3 : 8.5}" font-weight="800" font-family="Arial,Helvetica,sans-serif" fill="currentColor" stroke="none">${t}</text>`;
const UP = '<path d="M19 6l2.5 3h-5z" fill="currentColor" stroke="none"/>';
const DN = '<path d="M19 9l2.5-3h-5z" fill="currentColor" stroke="none"/>';
const LAMP = '<path d="M13 6h-1.5C8 6 5 8.7 5 12s3 6 6.5 6H13z"/>';
const ICONS = {
  "low-beam":   [LAMP + '<path d="M16 8.5l5 2M16 12l5 2M16 15.5l5 2"/>', "Anabbaglianti"],
  "high-beam":  [LAMP + '<path d="M16 8h5M16 12h5M16 16h5"/>', "Abbaglianti"],
  "flash":      [LAMP + '<path d="M16 9l5-2M16 12h5M16 15l5 2"/>', "Lampeggio fari"],
  "rain-light": [LAMP + '<path d="M16 8h5M16 12h5M16 16h5"/><path d="M18.5 5.5c-1 2 1 3 0 5s1 3 0 5 1 3 0 3"/>', "Luce pioggia/nebbia"],
  "signal-left":  ['<path d="M3 12l7-7v4h7v6h-7v4z" fill="currentColor"/>', "Freccia sinistra"],
  "signal-right": ['<path d="M21 12l-7-7v4H7v6h7v4z" fill="currentColor"/>', "Freccia destra"],
  "hazard":     ['<path d="M12 3L2.5 20h19z"/><path d="M12 9.5L8 16.5h8z"/>', "Quattro frecce"],
  "wiper":      ['<path d="M3 18a9 9 0 0 1 18 0z"/><path d="M12 18L8 10"/><path d="M15 9.5v1M17.5 12v1M6 13v1"/>', "Tergicristalli"],
  "horn":       ['<path d="M3 10h3l8-5v14l-8-5H3z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 7a7 7 0 0 1 0 10"/>', "Clacson"],
  "handbrake":  ['<circle cx="12" cy="12" r="6"/><path d="M12 8.5v4M12 15v.5"/><path d="M5 6.5a9 9 0 0 0 0 11M19 6.5a9 9 0 0 1 0 11"/>', "Freno a mano"],
  "parking":    ['<circle cx="12" cy="12" r="8"/><path d="M10 16.5V7.5h3a2.6 2.6 0 0 1 0 5.2h-3"/>', "Freno di stazionamento"],
  "ignition":   ['<circle cx="7" cy="12" r="3.5"/><path d="M10.5 12H21M17.5 12v3M20.5 12v2"/>', "Accensione"],
  "starter":    ['<path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/>', "Avviamento"],
  "engine":     ['<path d="M4 10h2V8h4V6h5v2h3l2 3h1v5h-1l-2 3H9l-2-2H4z"/><path d="M2 11v5"/>', "Motore"],
  "limiter":    ['<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l3.5-4.5"/><path d="M7 20h10"/>' + T("P", 9.5), "Limitatore box"],
  "drs":        ['<rect x="2" y="6" width="20" height="12" rx="3"/>' + T("DRS"), "DRS"],
  "tc":         ['<rect x="2" y="6" width="20" height="12" rx="3"/>' + T("TC"), "Controllo trazione"],
  "tc-up":      ['<rect x="2" y="6" width="15" height="12" rx="3"/>' + T("TC").replace('x="12"', 'x="9.5"') + UP, "TC +"],
  "tc-down":    ['<rect x="2" y="6" width="15" height="12" rx="3"/>' + T("TC").replace('x="12"', 'x="9.5"') + DN, "TC −"],
  "abs":        ['<circle cx="12" cy="12" r="8.5"/>' + T("ABS"), "ABS"],
  "abs-up":     ['<circle cx="9.5" cy="12" r="7"/>' + T("ABS").replace('x="12"', 'x="9.5"') + UP, "ABS +"],
  "abs-down":   ['<circle cx="9.5" cy="12" r="7"/>' + T("ABS").replace('x="12"', 'x="9.5"') + DN, "ABS −"],
  "map-up":     ['<rect x="2" y="6" width="15" height="12" rx="3"/>' + T("MAP").replace('x="12"', 'x="9.5"') + UP, "Mappa +"],
  "map-down":   ['<rect x="2" y="6" width="15" height="12" rx="3"/>' + T("MAP").replace('x="12"', 'x="9.5"') + DN, "Mappa −"],
  "ers-up":     ['<path d="M11 3L4 13h5l-1.5 8 7-10.5h-5z"/>' + UP, "ERS +"],
  "ers-down":   ['<path d="M11 3L4 13h5l-1.5 8 7-10.5h-5z"/>' + DN, "ERS −"],
  "boost":      ['<path d="M13 2L5 13.5h6L9.5 22l9-12.5h-6z"/>', "Boost / overtake"],
  "bias-up":    ['<circle cx="10" cy="13" r="7"/><circle cx="10" cy="13" r="2"/><path d="M19 3v9M16 6l3-3 3 3"/>', "Ripartitore avanti"],
  "bias-down":  ['<circle cx="10" cy="11" r="7"/><circle cx="10" cy="11" r="2"/><path d="M19 12v9M16 18l3 3 3-3"/>', "Ripartitore dietro"],
  "radio":      ['<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 2-2 2.5-5 2.5"/>', "Radio box"],
  "pit":        ['<rect x="2" y="6" width="20" height="12" rx="3"/>' + T("PIT"), "Richiesta box"],
  "camera":     ['<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l1.5-2.5h5L16 7"/>', "Telecamera"],
  "engine-brake": ['<path d="M3 10h2V8h3V6h4v2h2l2 3v4l-2 3H7l-2-2H3z"/><path d="M19 8v10M16.5 15.5L19 18l2.5-2.5"/>', "Freno motore"],
  "retarder":   ['<circle cx="12" cy="12" r="8.5"/><path d="M9.5 16.5v-9h3a2.5 2.5 0 0 1 0 5h-3M12.5 12.5l2.5 4"/>', "Retarder"],
  "trailer":    ['<path d="M2 6h13v10H2z"/><path d="M15 13h3l3 3"/><circle cx="6" cy="18" r="2"/><circle cx="11" cy="18" r="2"/>', "Rimorchio"],
  "cruise":     ['<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l-3.5-4.5"/><path d="M17 4.5l2.5 2.5M19.5 4.5L17 7"/>', "Cruise control"],
  "diff-lock":  ['<rect x="2" y="4" width="4" height="7" rx="1"/><rect x="18" y="4" width="4" height="7" rx="1"/><rect x="2" y="13" width="4" height="7" rx="1"/><rect x="18" y="13" width="4" height="7" rx="1"/><path d="M6 16.5h12M12 7.5v9"/><rect x="9.5" y="12.5" width="5" height="4" rx="1"/>', "Blocco differenziale"],
  "lift-axle":  ['<rect x="7" y="11" width="10" height="9" rx="2"/><path d="M12 2v6M9 5l3-3 3 3"/><path d="M4 20h16"/>', "Asse sollevabile"],
  "reset":      ['<path d="M4.5 12a7.5 7.5 0 1 0 2.5-5.6"/><path d="M4 3.5v4h4"/>', "Recupera / reset"],
  "gearbox":    ['<path d="M6 5v14M12 5v14M18 5v7M6 12h12"/><circle cx="6" cy="5" r="1.3" fill="currentColor"/><circle cx="12" cy="5" r="1.3" fill="currentColor"/><circle cx="18" cy="5" r="1.3" fill="currentColor"/>', "Cambio"],
  "awd":        ['<rect x="2" y="3" width="4" height="7" rx="1"/><rect x="18" y="3" width="4" height="7" rx="1"/><rect x="2" y="14" width="4" height="7" rx="1"/><rect x="18" y="14" width="4" height="7" rx="1"/><path d="M6 6.5h12M6 17.5h12M12 6.5v11"/>', "Trazione integrale"],
  "beacon":     ['<path d="M7 18v-5a5 5 0 0 1 10 0v5z"/><path d="M5 21h14M12 3v2M4.5 6l1.5 1.5M19.5 6L18 7.5"/>', "Lampeggianti"],
  "fuel":       ['<path d="M4 20V5.5A1.5 1.5 0 0 1 5.5 4h6A1.5 1.5 0 0 1 13 5.5V20M3 20h11"/><path d="M6.5 7h4v4h-4z"/><path d="M13 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V8.5L17 5.5"/>', "Carburante"],
  "oil":        ['<path d="M3 13h2l2 2h8l6-5h-3l-2 2"/><path d="M5 13V10h5v3M7.5 10V8"/><path d="M21 15.5c0 1-.7 1.7-1.5 1.7S18 16.5 18 15.5s1.5-2.5 1.5-2.5S21 14.5 21 15.5z"/>', "Olio"],
  "water":      ['<path d="M12 3v10"/><circle cx="12" cy="15.5" r="2.5"/><path d="M12 6h3M12 9h3"/><path d="M3 21c2-1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/>', "Temperatura acqua"],
  "battery":    ['<rect x="3" y="7" width="18" height="12" rx="1.5"/><path d="M7 7V5h3v2M14 7V5h3v2"/><path d="M6.5 13h4M15 13h4M17 11v4"/>', "Batteria"],
  "warning":    ['<path d="M12 3L2.5 20h19z"/><path d="M12 9.5v5M12 17v.5"/>', "Avviso"],
  "flag":       ['<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>', "Bandiera"],
  "steering":   ['<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M3.5 10.5l6.5 1M20.5 10.5l-6.5 1M12 14v7"/>', "Volante"],
  "seat":       ['<path d="M8 3h4l1 8h5l2 8h-3l-1-5H9z"/>', "Sedile"],
  "fog":        [LAMP + '<path d="M15.5 8h6M15.5 12h6M15.5 16h6"/><path d="M18.5 5.5c-1.5 2 1.5 3 0 5s1.5 3 0 5 1.5 2 0 3.5"/>', "Fendinebbia"],
  "side-light": ['<path d="M10 7c-3 0-5 2.2-5 5s2 5 5 5zM14 7c3 0 5 2.2 5 5s-2 5-5 5z"/><path d="M3 8L1 7M3 12H.5M3 16l-2 1M21 8l2-1M21 12h2.5M21 16l2 1"/>', "Luci di posizione"],
  "stop-light": ['<circle cx="12" cy="12" r="5"/><path d="M4.5 6a9.5 9.5 0 0 0 0 12M19.5 6a9.5 9.5 0 0 1 0 12"/><circle cx="12" cy="12" r="2" fill="currentColor"/>', "Luci di stop"],
  "air":        ['<rect x="3" y="7.5" width="18" height="10" rx="3"/><path d="M8 7.5V5M16 7.5V5M7 20.5h10"/>' + T("AIR", 14.8), "Aria freni"],
  "air-stop":   ['<path d="M8 2.5h8l5.5 5.5v8L16 21.5H8L2.5 16V8z"/>' + T("AIR", 14.3), "Aria freni in emergenza"],
  "adblue":     ['<path d="M12 2.5c4 5 7 8 7 11.8a7 7 0 0 1-14 0C5 10.5 8 7.5 12 2.5z"/>' + T("AdB", 16.5), "AdBlue"],
  "reverse":    ['<circle cx="12" cy="12" r="8.5"/>' + T("R"), "Retromarcia"],
  "trailer-axle": ['<path d="M3 5h18v6H3z"/><circle cx="8" cy="17" r="2.5"/><circle cx="16" cy="14.5" r="2.5"/><path d="M16 22v-3M14.5 20.5L16 19l1.5 1.5"/>', "Asse del rimorchio sollevato"],
  "check-engine": ['<path d="M4 10h2V8h4V6h5v2h3l2 3h1v5h-1l-2 3H9l-3-3H4z"/>' + T("!", 16.5), "Spia motore"],
  "tyre":       ['<path d="M5 4c-2 5-2 11 0 15h14c2-4 2-10 0-15"/><path d="M8 19l1.5 2.5L12 19l2.5 2.5L16 19M12 6v6M12 15.5v.5"/>', "Pressione gomme"],
  "range":      ['<path d="M4 20L20 6v14z"/><path d="M10 20v-5M15 20v-9"/>', "Ridotte"],
  "sunvisor":   ['<path d="M3 6h18v6c-5 3-13 3-18 0z"/><path d="M12 17v4M7 17l-2 3M17 17l2 3"/>', "Aletta parasole"],
  "door":       ['<path d="M5 21V8l6-5h8v18z"/><path d="M5 11h14M15 14h2"/>', "Porta"],
  "star":       ['<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', "Stella"],
};
// spie del cruscotto e icona che le rappresenta
const LAMP_ICONS = { signalL: "signal-left", lights: "low-beam", highBeam: "high-beam", handbrake: "parking", signalR: "signal-right",
  hazard: "hazard", engineOn: "engine", warnOil: "oil", warnWater: "water", warnBattery: "battery", warnFuel: "fuel",
  absActive: "abs", tcActive: "tc", pitLimiter: "limiter", cruise: "cruise", beacon: "beacon", wipers: "wiper",
  rainLights: "rain-light", diffLock: "diff-lock", engineBrake: "engine-brake", warnAir: "air", revLimiter: "warning",
  airEmergency: "air-stop", warnAdblue: "adblue", parkLights: "side-light", fogLights: "fog", brakeLight: "stop-light", reverse: "reverse", retarderOn: "retarder",
  liftAxle: "lift-axle", trailerLift: "trailer-axle", trailerOn: "trailer", rangeLow: "range", awdOn: "awd", doorOpen: "door", checkEngine: "check-engine" };

function iconHTML(icon) {
  if (!icon) return "";
  if (icon.startsWith("lib:")) {
    const i = ICONS[icon.slice(4)];
    return i ? `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${i[0]}</svg>` : "";
  }
  if (icon.startsWith("emoji:")) return `<span class="ic emo">${escapeHtml(icon.slice(6))}</span>`;
  if (icon.startsWith("img:")) return `<img class="ic" src="${icon.slice(4).replace(/"/g, "")}" alt="">`;
  return "";
}
// icona automatica dal nome del tasto
const ICON_RULES = [["bias avanti","bias-up"],["bias dietro","bias-down"],["drs","drs"],["limitatore","limiter"],["mappa +","map-up"],["mappa −","map-down"],["mappa -","map-down"],
 ["ers +","ers-up"],["ers −","ers-down"],["ers -","ers-down"],["tc +","tc-up"],["tc −","tc-down"],["tc -","tc-down"],["tc","tc"],["abs +","abs-up"],["abs −","abs-down"],["abs -","abs-down"],["abs","abs"],
 ["overtake","boost"],["boost","boost"],["radio","radio"],["pioggia","rain-light"],["nebbia","rain-light"],["abbaglianti","high-beam"],["lampeggio","flash"],["lampeggianti","beacon"],["luci","low-beam"],["fari","low-beam"],
 ["freccia sx","signal-left"],["freccia dx","signal-right"],["sinistra","signal-left"],["destra","signal-right"],["quattro frecce","hazard"],["emergenza","hazard"],["clacson","horn"],
 ["freno a mano","handbrake"],["stazionamento","parking"],["tergi","wiper"],["accensione","ignition"],["avviamento","starter"],["motore","engine"],["telecamera","camera"],["freno motore","engine-brake"],
 ["retarder","retarder"],["rimorchio","trailer"],["gancio","trailer"],["cruise","cruise"],["differenziale","diff-lock"],["asse","lift-axle"],["recupera","reset"],["reset","reset"],["rimetti","reset"],
 ["anti-lag","boost"],["cambio","gearbox"],["integrale","awd"],["ridotte","gearbox"],["box","pit"],["benzina","fuel"],["carburante","fuel"]];
function autoIcon(label) {
  const l = (label || "").toLowerCase();
  for (const [k, v] of ICON_RULES) if (l.includes(k)) return "lib:" + v;
  return "";
}

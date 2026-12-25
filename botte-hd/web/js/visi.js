// ---------- Visi: i tratti di ognuno, scolpiti uno per uno ----------
// cl ca larghezza e altezza del cranio · fr fronte sporgente · zi zigomi · gu guance (sotto zero: scavate) · mL mandibola larga · mA spigolosa · ml mento largo · mS sporgente · mH lungo · fo fossetta · dm doppio mento
// nP ponte del naso · nG gobba · nL lungo · nS sporgente · nW punta larga · nT punta in su · nN narici · oS arcata · oT taglio dell'occhio · oE grandezza · oD distanza · pa palpebra pesante · bo borse
// sH altezza sopracciglia · sA inclinazione · sF arco · sW spessore · bW bocca larga · bS bI labbra · bC angoli · bY posizione · or orecchie · oV a sventola · ru rughe · le lentiggini · ne nei · ci cicatrice · ro rossore · as asimmetria
const VISO0={cl:1,ca:1,fr:0,zi:.3,gu:0,mL:1,mA:0,ml:1,mS:0,mH:0,fo:0,dm:0,nP:1,nG:0,nL:0,nS:0,nW:1,nT:0,nN:1,oS:0,oT:0,oE:1,oD:0,pa:0,bo:0,sH:0,sA:0,sF:.4,sW:1,bW:1,bS:1,bI:1,bC:0,bY:0,or:1,oV:0,ru:0,le:0,ne:0,ci:0,ro:.3,as:0,lC:.5,lP:.4,lE:.5,lM:.3,lA:0,lX:0,lG:0,lT:1,lS_:1,lI_:1,dt:0,oro:0};
// Bocche, una per una. lC arco di Cupido · lP labbra piene al centro (1) o fino agli angoli (0) · lE angoli affusolati · lM linea ondulata (sotto zero: a sorriso rovesciato) · lA storta · lX spostata · lG solco nel labbro sotto
// lT colore delle labbra (0 come la pelle) · lS_ lI_ quanto sporgono sopra e sotto · dt denti (vedi arcata) · oro dente d'oro
const BOCCHE={
 bruno:{bW:1.18,bS:.5,bI:1.15,lC:.2,lP:.15,lE:.2,lM:.7,lA:.5,lT:.7,lI_:1.4},poltroni:{bW:.74,bS:.55,bI:1.7,lC:0,lP:.9,lE:.1,lM:-.9,lT:.9,lI_:2,dt:5},fulvia:{bW:1.06,bS:0.98,bI:1.05,lC:1.3,lP:0.45,lE:0.9,lM:.5,lG:.4},
 kevin:{bW:1.02,bS:.95,bI:.8,lC:.9,lP:.5,lE:.8,lM:.4,lA:.7,lT:.8,dt:2},furio:{bW:1.0,bS:.6,bI:1.5,lC:0,lP:.4,lE:0,lM:-.7,lT:1.1,lI_:1.6,dt:4},nives:{bW:1.12,bS:1.08,bI:1.15,lC:1,lP:0.35,lE:0.85,lM:0.6,lG:.5,lS_:1.1,lI_:1.1},
 rombo:{bW:1.24,bS:1.55,bI:1.55,lC:.2,lP:.05,lE:.1,lM:.1,lG:.7,lS_:1.5,lI_:1.4,oro:5},ada:{bW:.8,bS:.42,bI:.6,lC:.9,lP:.6,lE:1,lM:-.5,bC:-.8,lT:.7},tonino:{bW:1.1,bS:.9,bI:.7,lC:.6,lP:.2,lE:.6,lM:.6,lA:-.5,lT:.7,dt:2},
 cavillo:{bW:.96,bS:.32,bI:.55,lC:.1,lP:.2,lE:1,lM:-.2,lA:.9,lT:.4},lola:{bW:1.04,bS:0.92,bI:0.98,lC:1.5,lP:0.4,lE:0.85,lM:0.8,lG:.2,lS_:1.1},teresa:{bW:.86,bS:.3,bI:.42,lC:.2,lP:.3,lE:.9,lM:-.3,lT:.5,lS_:.5,lI_:.7,dt:4},
 ercole:{bW:1.06,bS:.8,bI:1.3,lC:.3,lP:.1,lE:0,lM:-.4,lT:.7,lI_:1.3,dt:5},max:{bW:1.42,bS:.6,bI:.8,lC:.5,lP:.05,lE:.3,lM:.2,bC:.7,lT:.85,dt:1},pixel:{bW:0.94,bS:0.75,bI:0.95,lC:1.4,lP:0.4,lE:0.85,lM:0.8,lT:1,dt:5},
 bislacco:{bW:1.14,bS:.42,bI:.6,lC:1.1,lP:.5,lE:1,lM:.9,lA:-.7,lT:.6},ringo:{bW:1.2,bS:.85,bI:1.45,lC:.3,lP:.3,lE:.3,lM:.2,lA:.9,lT:1,lI_:1.7,dt:4},galassia:{bW:.9,bS:.6,bI:.9,lC:.4,lP:.6,lE:.6,lM:.5,lT:.7},
 gelida:{bW:0.92,bS:1.05,bI:.8,lC:2.2,lP:0.5,lE:1,lM:-.6,bC:-.5,lS_:1.2},gino:{bW:1.12,bS:1.1,bI:1.2,lC:0,lP:0,lE:0,lM:-.2,lA:1,lX:.9,lT:1,lS_:1.4,dt:3},mattonella:{bW:.92,bS:.95,bI:1.15,lC:1.2,lP:.7,lE:.7,lM:.1,lT:.8},
 olaf:{bW:1.16,bS:.7,bI:1.4,lC:0,lP:.2,lE:.1,lM:.4,lT:.8,dt:3},katia:{bW:1.1,bS:.75,bI:1.2,lC:.5,lP:.35,lE:.5,lM:.5,lA:.6,lT:.6,dt:2},nevio:{bW:.98,bS:.7,bI:.9,lC:.7,lP:.4,lE:.7,lM:.6,lT:.9},
 cerotti:{bW:1.04,bS:1.05,bI:1.45,lC:.4,lP:.6,lE:.6,lM:-.1,lG:.2,lT:.9},tex:{bW:1.08,bS:.4,bI:.75,lC:.2,lP:.15,lE:.6,lM:-.3,lA:-1,lT:.5,oro:2},wanda:{bW:1.2,bS:1.25,bI:1.4,lC:1.3,lP:.4,lE:0.8,lM:.6,lG:.9,lS_:1.3,lI_:1.4,dt:5},
 ciro:{bW:.84,bS:.9,bI:.55,lC:.8,lP:.7,lE:.4,lM:.3,lT:.8,lS_:1.6,dt:5},greta:{bW:0.88,bS:1.15,bI:.95,lC:1.4,lP:0.45,lE:.8,lM:-1,bC:-.9,lA:.4},remo:{bW:1.04,bS:.55,bI:1.25,lC:0,lP:.5,lE:.2,lM:.3,lT:1,lI_:1.5,dt:3},
 zoe:{bW:1.22,bS:1.1,bI:1.3,lC:.9,lP:0.2,lE:0.8,lM:.9,lG:.4,lI_:1.1,dt:2},direttore:{bW:1.0,bS:.6,bI:1.3,lC:0,lP:.1,lE:.1,lM:-1.1,bC:-1.1,lT:.9,lI_:1.8}};
// La faccia che ognuno porta a riposo: nessuna è uguale a un'altra (bI bO bC bA sopracciglia, eU eL palpebre, gx gy sguardo, m* bocca)
const INDOLI={
 bruno:{bI:-.45,bA:.6,bC:.3,eU:.86,eL:.3,mS:.18,mA:1.1},poltroni:{bO:.7,bI:.3,eU:.62,eL:.25,mS:-.35,gy:-.12},fulvia:{bO:.6,bA:.4,eU:.95,eL:.1,mS:.55,mO:.06,mU:.5,gy:.05},kevin:{bO:.35,eU:1.12,mS:.75,mO:.24,mU:.9,mW:.12,mA:.6},
 furio:{bI:-1,bC:1,eU:1.02,eL:.35,nS:.8,mS:-.6,mO:.1,mL:.6},nives:{bO:.4,bI:.15,eU:1.1,mS:.7,mO:.08,mU:.75},rombo:{bI:-.2,bA:.8,eU:.62,eL:.4,mS:.15,mA:.7},ada:{bI:-.6,bC:.7,eU:.78,eL:.35,mS:-.5,gy:.1},tonino:{bO:.45,bI:.2,eU:1.2,mS:.6,mO:.3,mU:.8},
 cavillo:{bA:1.1,bI:-.2,eU:.74,eL:.45,mS:.3,mA:1.3},lola:{bO:.55,bI:.15,eU:1.12,mS:.85,mO:.18,mU:.9},teresa:{bI:.55,bO:.25,eU:.72,eL:.5,mS:.45},ercole:{bI:-.8,bC:.8,eU:.92,eL:.35,nS:.5,mO:.16,mU:.85,mL:.8,mW:.18},max:{bO:.75,bA:.7,eU:1.08,eL:.3,mS:1,mO:.42,mU:1,mW:.3},
 pixel:{bO:.3,bI:.3,eU:1.15,mO:.14,mW:0,qu:0,mS:0.3},bislacco:{bI:-.7,bA:1.1,eU:1,eL:.4,mS:.65,mA:.9},ringo:{bI:.2,bO:.2,eU:.52,eL:.35,mO:.16,mS:.1,mA:.9,mU:.4},galassia:{bO:.55,bI:.35,eU:.58,mS:.3,gy:.45},gelida:{bO:.8,bA:.5,eU:.56,eL:.1,mS:-.3,gy:-.22},
 gino:{bI:-.35,bC:.5,eU:.86,eL:.4,mS:-.12,mA:-.9},mattonella:{bI:-.4,bC:.35,eU:.78,eL:.3,mS:.05},olaf:{bI:-.8,bC:.6,eU:1.1,eL:.15,nS:.6,mS:.5,mO:.34,mU:.8,mL:.6},katia:{bI:-.5,bA:.4,eU:.88,eL:.4,mS:.35,mA:-.9},nevio:{bO:.4,eU:1,mS:.7,mO:.2,mU:.8},
 cerotti:{bI:.35,bA:.5,eU:.85,eL:.2,mS:.25},tex:{bI:-.55,bC:.3,eU:.84,eL:.5,mS:-.05,mA:-1.2},wanda:{bO:.95,eU:1.05,mS:.9,mO:.45,mU:.95,mW:.1},ciro:{bO:.6,bI:.15,eU:1.28,mO:.22,mS:.2,mU:.4,gx:.35},greta:{bA:.9,bI:-.15,eU:.55,eL:.2,mS:-.5,mA:.6,gy:-.1},
 remo:{bI:.3,bO:.15,eU:.86,eL:.5,mS:.55,mO:.12,mU:.5},zoe:{bO:.5,eU:.95,eL:.25,mS:.85,mO:.38,mU:.9,mL:.2},direttore:{bI:-.95,bC:.9,eU:.72,eL:.5,mS:-.75,mA:.5}};
const _indo=new Map();
// chi è creato ne riceve una mescolata, sempre la stessa
function indoleDi(c){if(INDOLI[c.id])return INDOLI[c.id];const k=(c.id||'')+(c.name||'');let r=_indo.get(k);if(r)return r;let h=5381;for(const q of k)h=Math.imul(h^q.charCodeAt(0),16777619)>>>0;const L=Object.values(INDOLI),A=L[h%L.length],B=L[(h>>>8)%L.length],t=.25+(h>>>16&63)/126;r={};for(const q of new Set([...Object.keys(A),...Object.keys(B)])){const d=q==='eU'?1:0;r[q]=lerp(A[q]??d,B[q]??d,t)}if(_indo.size>200)_indo.clear();_indo.set(k,r);return r}
const VISI={
 bruno:{zi:1,gu:-.6,mL:1.06,mA:1,ml:1.25,mS:2.6,mH:2,fo:1,nP:1.15,nG:1.5,nL:.5,nS:.6,pa:.35,oS:1,oE:.98,sA:-.2,sW:1.15,bW:1.08,ru:.4,ci:1,ro:.3},
 poltroni:{cl:1.08,gu:2.1,dm:1,ml:.95,mS:-1.8,mH:-.6,nW:1.38,nL:1.2,nS:1.2,nT:-1,bo:1,pa:.6,oE:.92,ru:1,or:1.22,bW:.86,bI:1.35,bS:.7,ro:.8,sH:1.2,sF:.9,sW:.8,cA:1},
 fulvia:{zi:1.1,gu:.15,ml:.74,mH:-.3,nP:.74,nS:.15,nW:.7,nT:1.3,nG:0,nL:-.5,oE:1.1,oT:.13,sH:1.3,sF:.9,sA:.1,sW:.78,ne:[11,-13],pa:.12,ro:.5},
 kevin:{cl:.95,gu:.1,ml:.84,mS:-.7,nP:.9,nW:.95,nT:1.1,or:1.25,oV:1,oE:1.12,le:.55,bW:.96,sH:.6,ro:.4},
 furio:{gu:1.6,ro:1.1,nW:1.35,nS:1.4,nG:.6,mA:.5,mL:1.05,ml:1.15,dm:.6,oS:1.3,sW:1.35,sA:-.55,ru:.65,bo:.5,pa:.25,oE:.94},
 nives:{cl:.97,zi:1.2,gu:.1,ml:.78,mH:-.5,nP:.88,nW:.98,nN:1.02,nS:-.5,nL:-.7,nT:.9,oE:1.08,oT:.1,sF:.8,sH:1.1,sW:.8,ro:.35},
 rombo:{zi:.5,mA:.7,ml:1.12,nP:1.25,nW:1.42,nN:1.45,nS:-.5,bS:1.45,bI:1.7,bW:1.12,pa:.65,oS:.5},
 ada:{cl:.94,ca:1.02,zi:1.1,gu:-.9,ml:.74,mH:1.6,mS:1.2,nP:.76,nG:1.4,nS:1.7,nW:.7,nT:-.7,bS:.7,bI:.75,bW:.88,bC:-.5,sA:-.35,sF:.7,sW:.8,ru:.75,pa:.25,oE:.98,oT:.06},
 tonino:{cl:.95,mA:.4,ml:.95,nG:1.1,nS:1.4,or:1.3,oV:.8,sW:1.4,gu:-.35,ci:2,zi:.6,mH:.6,bW:1.02,oE:1.02},
 cavillo:{ca:1.05,cl:.95,zi:.4,gu:-.5,ml:.8,mH:3.2,mS:1.5,nL:2.6,nS:2.6,nW:.86,nT:-1.6,nG:1,bW:.9,bS:.6,bI:.8,pa:.35,bo:.5,ru:.45,sH:.8,sF:.9,oE:.93},
 lola:{cl:1,gu:.25,ml:.72,mH:-.8,nP:.7,nS:-.6,nW:.68,nT:1.7,nL:-1,oE:1.42,oT:.06,sF:.9,sH:.9,sW:.75,le:.25,zi:.8,ro:.7},
 teresa:{cl:.98,gu:1.1,zi:.7,ml:.9,mH:-.6,mS:1.2,nW:1.28,nL:1.3,nS:.8,nT:-1,ru:1.3,bo:1,pa:.75,bS:.45,bI:.55,bW:.84,or:1.35,ro:.6,sW:.6,sF:.8},
 ercole:{cl:.95,ca:.95,mL:1.12,mA:1.3,ml:1.4,mS:2.2,mH:.5,fo:1,nP:1.3,nW:1.15,nG:.5,oS:1.5,gu:-.3,bW:1.06,zi:.7,oE:.9,sW:1.2,sA:-.3,ru:.1},
 max:{cl:.97,ca:1.03,gu:-.35,mL:1.0,mA:.7,ml:1.12,mS:2.4,mH:2.8,fo:1,zi:1.5,nP:.86,nG:.5,nS:1.4,nL:.7,nW:.84,nT:-.2,bW:1.42,oE:1.1,oT:.05,pa:.1,sF:1.3,sH:1.1,sW:1.25,ru:.5,ro:.35},
 pixel:{cl:1.02,gu:.05,ml:.72,mH:-1.6,nP:.7,nS:-1.1,nW:.7,nT:1.9,nL:-1.1,oE:1.32,bW:.8,bI:1.15,le:1,sH:.6,ro:.7},
 bislacco:{ca:1.08,cl:.92,zi:1.2,gu:-1,ml:.75,mH:2.4,nG:2.5,nS:2.8,nL:2,nT:-2,nW:.86,oT:.12,sA:-.6,sF:1.2,ru:.5,oE:1.06,oS:.5},
 ringo:{gu:-.8,zi:.9,ml:.9,mH:1.6,nS:1.5,nG:.9,nW:1.12,nL:1,bo:1,pa:.65,ru:.7,bW:1.12,bI:1.25,cl:.97},
 galassia:{ca:1.1,zi:.5,gu:.2,nL:1.8,nS:1.8,nG:1.3,pa:.5,ru:.8,bo:.5,sH:.6,sF:.8,sW:1.2},
 gelida:{cl:.92,zi:1.6,gu:-1.1,ml:.7,mH:2,nP:.66,nS:.9,nW:.62,nT:1,nL:.8,oT:.2,pa:.42,bS:.95,bW:.84,sH:2.2,sF:1.2,sW:.6,oE:1.08,ro:0,ne:[-11,-12]},
 gino:{mL:1.08,mA:1,ml:1.3,gu:.4,nP:1.65,nW:1.55,nG:-.8,nS:-1.2,nT:-.6,as:1,oS:1.3,or:1.2,ru:.9,bo:.7,ci:3,dm:.3,oE:.88,pa:.4,sW:1.2,ro:.6},
 mattonella:{zi:1.1,cl:1.04,nS:-1,nW:.96,nL:-.4,ml:.92,pa:.5,oT:.16,mA:.4,bS:1.05,bI:1.1,sW:.9,sA:-.15,oE:.96,mH:.3},
 olaf:{cl:1.05,ca:.96,mA:1.1,mL:1.06,ml:1.4,nW:1.5,nS:.9,nP:1.35,oS:1.7,ro:1.1,ci:4,ru:.5,oE:.9,sW:1.4,sA:-.5},
 katia:{mA:.6,ml:1.05,zi:.6,nS:.5,nG:.7,le:.8,bW:1.06,bS:.9,bI:1.1,gu:.25,ro:.6,sW:1.1,sF:.3},
 nevio:{mH:1,nS:.9,nW:.9,nP:.9,ro:.9,gu:-.25,zi:.8,ml:1.04,mA:.5,oE:1},
 cerotti:{ca:1.07,cl:.95,zi:.4,gu:-.5,ml:.78,mH:2.4,mS:.9,nP:.86,nW:.86,nG:1.9,nS:1.3,nL:1.2,nT:-.6,nN:.95,bS:.9,bI:1.15,bW:1.04,oE:1.02,pa:.42,oT:-.04,sF:.3,sH:.3,sW:1.25,sA:.1,ru:.6,le:.35,ne:[8,-22],or:1.1},
 tex:{zi:.8,gu:-.9,ml:1.1,mH:2,mS:1.2,nS:1.1,nL:1,nG:1.1,pa:.7,ru:.95,bo:.6,le:.3,oE:.92,oS:.8,ro:.6},
 wanda:{cl:1.04,gu:1.6,zi:.9,ml:.9,dm:.5,nT:1,nS:.3,oE:1.18,bW:1.12,bS:1.4,bI:1.6,ne:[-10,-13],ru:.4,sF:1.3,sH:1.8,sW:.7,ro:.9,pa:.3},
 ciro:{cl:.94,ml:.8,mH:.8,mS:-1.6,nS:2.2,nL:1.1,nG:1.6,nW:.9,or:1.2,oV:.7,oE:1.1,bW:.95,sW:1.3,bo:.4,gu:-.2},
 greta:{cl:.95,zi:.9,gu:-.6,ml:.74,mH:.8,nP:.7,nS:1.1,nL:.6,nW:.76,nT:.2,bW:.8,bS:1.2,bC:-.6,pa:.55,sA:-.2,oT:.1,oE:1.04},
 remo:{gu:1,nW:1.52,nS:1.1,nL:.7,ro:1.2,ru:1.2,bo:.8,pa:.45,or:1.25,zi:.7,ml:1.1,oS:.8,sW:1.2},
 zoe:{cl:1.05,gu:1.1,zi:1.2,ml:.92,mH:-1.4,nP:.95,nW:1.38,nN:1.2,nS:-1.1,nT:1.4,nL:-.8,bS:1.4,bI:1.75,bW:1.1,oE:1.26,sF:1.1,sH:1.4,sW:.75,oT:.12},
 direttore:{ca:1.06,cl:1.05,gu:1.5,dm:1,mA:.4,ml:1.2,nW:1.32,nS:1.8,nL:1.5,nG:1.1,nT:-1,oS:1.5,sA:-.6,sW:1.3,ru:1.1,bo:1,pa:.5,or:1.3,bC:-.5,oE:.92,ro:.5}};
// la dottoressa raccoglie i ricci in uno chignon: aveva la stessa testa di Nives
{const c=typeof ROSTER!=='undefined'&&ROSTER.find(c=>c.id==='cerotti');if(c)c.hair={...c.hair,s:'bun'}}
// Max Sorriso ridisegnato: presentatore di gala, giacca dorata, ciuffo nero lucido e sorriso da pubblicità
{const c=typeof ROSTER!=='undefined'&&ROSTER.find(c=>c.id==='max');if(c)Object.assign(c,{skin:'#d8935f',hair:{s:'quiff',c:'#1c1412',h:1.25},beard:{s:'none',c:'#1c1412'},jaw:1.06,brow:1.1,nose:.95,iris:'#3f8f6a',belly:0,bulk:1.04,acc:['bowtie','pin'],accC:'#c4122a',out:{t:'suit',c1:'#d9a21b',c2:'#ffffff',c3:'#17130f',pants:'#16131c',shoes:'#16131c',tes:'seta'}})}
// Chi è creato riceve tratti suoi, sempre gli stessi, ricavati da nome e identità; chi nasce da una foto tiene i propri
const _visi=new Map();
// i volti femminili hanno la bocca un po' più in alto e il mento più corto
function visoDi(c){const F=visoBase(c);if(F===VISO0||F.ok)return F;F.ok=1;/* occhi in proporzione: grandi sì, da bambola no */F.oE=1+(F.oE-1)*(F.oE>1?.42:.7);if(sexOf(c)==='f'){F.bY+=1.5;const b=({teresa:.15,ada:.4,wanda:.5,katia:.5})[c.id]??.75,m=(q,v)=>F[q]=lerp(F[q],v,b);m('nG',Math.min(F.nG,.15));m('nW',Math.min(F.nW,.6+F.nW*.35));m('nS',F.nS*.6);m('nL',F.nL*.6-.2);m('nN',Math.min(F.nN,1.02));m('mA',F.mA*.3);m('sW',F.sW*.88);m('bo',F.bo*.4)}return F}
function visoBase(c){if(c.spec&&!['zombie','demone'].includes(c.spec)||c.photo)return VISO0;const k=(c.id||'')+'|'+(c.face?'f':'');if(VISI[c.id])return VISI[c.id]._||(VISI[c.id]._={...VISO0,...VISI[c.id],...BOCCHE[c.id],_:undefined});let r=_visi.get(k);if(r)return r;
 let h=2166136261;for(const q of 'viso'+k)h=Math.imul(h^q.charCodeAt(0),16777619)>>>0;const u=()=>{h=Math.imul(h^h>>>15,2246822507)>>>0;h=(h^h>>>13)>>>0;return h/4294967296},n=(m,a)=>m+(u()+u()+u()-1.5)*a*1.15,f=sexOf(c)==='f',g=typeof grigi==='function'&&grigi(c)?.8:Math.max(0,u()-.55),s=lumOf(c.skin||'#e0b090')<120?1:0,w=c.face?.45:1;
 r={...VISO0,cl:n(1,.1),ca:n(1.01,.08),zi:n(f?.9:.6,.9),gu:n(c.build==='tondo'?1:c.build==='mingherlino'?-.6:0,.9),mL:n(1,.1),mA:f?Math.max(0,n(.1,.6)):Math.max(0,n(.6,1)),ml:n(f?.82:1.08,.34),mS:n(.4,2.6),mH:n(f?-.2:.8,2.6),fo:!f&&u()<.25?1:0,dm:c.build==='tondo'?u():0,nP:n(s?1.15:.95,.5),nG:n(f?.2:.7,1.8),nL:n(.3,2),nS:n(s?-.2:.6,2.4),nW:n((f?.85:1.08)*(s?1.18:1),.5),nT:n(f?.7:-.1,2),nN:s?1.25:1,oS:f?0:n(.6,1.2),oT:n(.03,.2),oE:n(f?1.14:.99,.22),oD:n(0,.9),pa:clamp(n(.2,.7),0,.75),bo:g*.7,sH:n(f?1:.3,1.4),sA:n(-.1,.7),sF:n(f?.9:.4,.7),sW:n(f?.85:1.1,.5),bW:n(1,.26),bS:n(f?1.2:.85,.5)*(s?1.25:1),bI:n(f?1.3:1,.5)*(s?1.25:1),bC:n(0,.9),lC:Math.max(0,n(f?1.2:.4,1.3)),lP:u(),lE:u(),lM:n(.2,1.4),lA:n(0,1.3),lX:n(0,.5),lG:u()<.4?u():0,lT:f?.9:.4+u()*.6,lS_:n(1,.6),lI_:n(1.1,.8),dt:[0,0,2,3,4,5,1,0][u()*8|0],oro:u()<.06?1+(u()*6|0):0,or:n(1.08,.4),oV:u()<.2?.8:0,ru:g,le:!s&&u()<.3?u():0,ne:u()<.3?[(u()<.5?-1:1)*(7+u()*6),-8-u()*14]:0,ci:!f&&u()<.12?1+(u()*4|0):0,ro:u()*.9};
 if(w<1)for(const q in VISO0)if(typeof r[q]==='number')r[q]=lerp(VISO0[q],r[q],w);if(_visi.size>200)_visi.clear();_visi.set(k,r);return r}
// solchi della pelle: linee incise davanti, [x1,y1,x2,y2,larghezza,profondità]
function solchi(F,fem){if(fem)F={...F,ru:F.ru*(F.ru>.9?.8:.35),bo:F.bo*.5,gu:F.gu-.4};const L=[],A=(x1,y1,x2,y2,w,p)=>{if(p>.04)for(const s of[-1,1])L.push([s*x1,y1,s*x2,y2,w,p])};const r=F.ru;const n0=fem?.05:.22,n1=fem?.03:.14;A(5.4,-9.4,8.6,-13,1.5,n0+r*.75+Math.max(0,F.gu)*.3);A(8.6,-13,10.6,-18.6,1.4,n1+r*.7+Math.max(0,F.gu)*.22);A(10.8,-21,11.4,-26,1.3,r*.5);
 A(3.5,-2.2,9.5,-4.2,1.2,F.bo*.55+r*.12);A(9.5,-4.2,14,-2.6,1.1,F.bo*.5+r*.1);A(0,-23.9,4.6,-24.6,1.5,.42);if(r>.35){A(0,17.2,8,17.8,1,r*.42);A(8,17.8,14,16.2,1,r*.34);A(0,21.4,7,22,1,r*.34);A(0,13.6,6,14.2,.9,r*.22);A(17.5,3.8,22,6.2,.8,r*.36);A(17.7,2,22.4,2,.8,r*.36);A(17.5,.2,21.6,-2.6,.8,r*.36);A(1.8,9,1.6,13.6,.8,r*.34)}return L}
const incidi=(L,x,y,z)=>{if(z<4)return 0;let s=0;for(const q of L){const ux=q[2]-q[0],uy=q[3]-q[1],px=x-q[0],py=y-q[1];if(py>12&&py-uy>12||py<-12&&py-uy<-12)continue;const t=clamp((px*ux+py*uy)/(ux*ux+uy*uy||1),0,1),dx=px-ux*t,dy=py-uy*t,d=(dx*dx+dy*dy)/(q[4]*q[4]);if(d<6)s+=q[5]*Math.exp(-d)}return s*clamp((z-4)/8,0,1)};
const mixHex=(a,b,k)=>{const p=hex2rgb(a),q=hex2rgb(b);return rgb2hex(...p.map((v,i)=>v+(q[i]-v)*k))};
// Pelle del viso dipinta: zone calde e fredde, pori, lentiggini, barba rasata, rughe, trucco, cicatrici
function pitturaViso(V,c){const F=V.F,sk=V.sk,L=lumOf(sk),nera=L<110,f=V.fem,W=768,H=1024,alta=QUAL.tre>1;let h=9;for(const q of (c.id||c.name||'x'))h=Math.imul(h^q.charCodeAt(0),16777619)>>>0;const R=rng(h%99991);
 return tela3(alta?W:W/2,alta?H:H/2,(g,w,hh)=>{g.scale(w/64,hh/80);g.translate(32,0);g.lineCap=g.lineJoin='round';const Y=y=>42-y,E=(x,y,rx,ry,col,a,bl=.35)=>{const q=g.createRadialGradient(0,0,0,0,0,1),[r,v,b]=hex2rgb(col);q.addColorStop(0,`rgba(${r},${v},${b},1)`);q.addColorStop(bl,`rgba(${r},${v},${b},.72)`);q.addColorStop(1,`rgba(${r},${v},${b},0)`);g.globalAlpha=a;g.save();g.translate(x,Y(y));g.scale(rx,ry);g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,TAU);g.fill();g.restore();g.globalAlpha=1};
  const ros=mixHex(sk,'#c22a1c',nera?.34:.52),scu=scuro(sk,-.5),fre=mixHex(sk,'#6a3a66',.5),ex=9.7+F.oD,my=-19.4+F.bY,nT=-8.2-F.nL*.95+F.nT*.75,at=(n,x0,x1,y0,y1,fn)=>{for(let i=0;i<n;i++)fn(lerp(x0,x1,R()),lerp(y0,y1,R()))};
  // zone di colore
  E(0,24,22,12,mixHex(sk,'#f2c060',.4),.20);for(const s of[-1,1]){E(s*21,8,8,16,scu,.13);E(s*(13+F.gu*.6),-7.5,9.5,7.5,ros,(.16+F.ro*.42)*(f?1.1:1));E(s*19,-16,8,8,scu,.07+Math.max(0,-F.gu)*.09);E(s*ex,3.4,8.8,5.6,scuro(sk,-.58),nera?.34:.36);E(s*ex,-2.6,6.6,2.3,fre,.16+F.bo*.34);E(s*4.6,6,2.6,6,scu,.20)}
  E(0,nT,4.8*F.nW,4,ros,.20+F.ro*.46);E(0,nT+9,3,8,mixHex(sk,'#ffffff',.3),.12);for(const s of[-1,1])E(s*4.4*F.nW,nT-1.6,1.8,1.6,scu,.5);E(0,my-6.4,8*F.bW,2.4,scu,.34);E(0,-29-F.mH,8,5,ros,.12+F.ro*.12);E(0,my+4.4,9,2.4,scu,.10);
  at(170,-30,30,-36,38,(x,y)=>E(x,y,1.5+R()*3,1.5+R()*3,R()<.5?ros:R()<.5?scu:mixHex(sk,'#ffffff',.5),.05+R()*.05));
  // pori sul naso, sulla fronte e sulle guance; macchie dell'età
  g.fillStyle=scuro(sk,-.55);at(alta?1500:300,-19,19,-16,26,(x,y)=>{const k=Math.exp(-((x/9)**2+((y-nT)/11)**2))+.35;if(R()>k)return;g.globalAlpha=.10+R()*.16;g.beginPath();g.arc(x,Y(y),.09+R()*.10,0,TAU);g.fill()});if(F.ru>.8)at(16,-24,24,-18,32,(x,y)=>E(x,y,.6+R()*1.2,.5+R()*.9,mixHex(sk,'#7a4a22',.6),.32,.6));
  if(F.le>.05)at(F.le*230|0,-19,19,-14,12,(x,y)=>{if(R()>Math.exp(-(((y+4)/9)**2))*1.1)return;const q=.2+R()*.42;g.globalAlpha=.30+R()*.36;g.fillStyle=mixHex(sk,'#8a4a22',.72);g.beginPath();g.ellipse(x,Y(y),q,q*(.7+R()*.4),R()*3,0,TAU);g.fill()});g.globalAlpha=1;
  // barba rasata: migliaia di peli corti che seguono la mandibola
  const st=c.beard?.s,bc=c.beard?.c||(esa(c.hair?.c)&&lumOf(c.hair.c)<170?c.hair.c:'#3a3030');if(!f&&!c._nob&&!c.photo){const v=st==='stubble'?1:st&&st!=='none'?.5:.34+(F.mA>.5?.16:0),pk=scuro(bc,-.3);for(let i=0;i<9;i++)E(-20+i*5,-22-F.mH*.5+Math.abs(i-4)*1.5,7,8.5,mixHex(pk,'#5a6a80',.35),v*(nera?.16:.20));E(0,-14.6,9.5,2.8,pk,v*.26);g.strokeStyle=pk;g.lineWidth=.15;at(alta?(1500+v*3200)|0:500,-24,24,-38,-8,(x,y)=>{const lim=-12.6-Math.max(0,8-Math.abs(x))*.0-(Math.abs(x)<17?(17-Math.abs(x))*.42:-(Math.abs(x)-17)*1.5),baf=y<-13&&y>-16.8&&Math.abs(x)<10&&Math.abs(x)>1.1;if(!(baf||y<lim-1)||Math.abs(x)<8.6*F.bW&&Math.abs(y-my)<2.6)return;g.globalAlpha=(.18+R()*.42)*Math.min(1,v+.12);g.beginPath();g.moveTo(x,Y(y));g.lineTo(x+(R()-.5)*.24+x*.006,Y(y-.28-R()*.36));g.stroke()});g.globalAlpha=1}
  // solchi: l'incisione è nella forma, qui il colore che si raccoglie dentro
  for(const[x1,y1,x2,y2,wd,p]of solchi(F,f))for(const[k,a]of[[2.1,.16],[.8,.34]]){g.strokeStyle=mixHex(scu,'#6a2018',.3);g.globalAlpha=Math.min(.5,a*p*(nera?1.2:1));g.lineWidth=wd*k*.55;g.beginPath();g.moveTo(x1,Y(y1));g.lineTo(x2,Y(y2));g.stroke()}g.globalAlpha=1;
  // trucco
  if(f&&(c.lash||c.lips)){const o=c.lips?mixHex(c.lips,'#4a2a5a',.45):'#6a4a5a',k=c.lips?.44:.22;for(const s of[-1,1]){E(s*(ex+.8),7.4,8.2,3.8,o,k);E(s*(ex+4.5),6,4,3,scuro(o,-.4),k*.8);E(s*ex,9.6,6,1.4,mixHex(sk,'#ffffff',.6),.22);E(s*15.5,-6.5,6.5,4.4,mixHex(c.lips||'#d0605a','#e87a6a',.4),.20);E(s*18,-11,5,3,scu,.14)}}
  // contorno delle labbra
  E(0,my,9.6*F.bW,3.6,mixHex(sk,c.lips||'#a04a40',.55),c.lips?.35:.22);
  if(F.ne){const[x,y]=F.ne;E(x,y,1.1,1.1,scu,.4);g.fillStyle='#2c1610';g.beginPath();g.ellipse(x,Y(y),.62,.56,0,0,TAU);g.fill()}
  // cicatrici
  if(F.ci){const taglio=(p,punti)=>{const st=(col,wd,a)=>{g.strokeStyle=col;g.lineWidth=wd;g.globalAlpha=a;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],Y(q[1])):g.moveTo(q[0],Y(q[1])));g.stroke()};st(ros,2.6,.28);st(scuro(sk,-.45),1.2,.55);st(mixHex(sk,'#ffe4dc',.75),.6,.95);if(punti)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];for(const t of[.3,.75]){const x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t),dx=b[1]-a[1],dy=a[0]-b[0],l=Math.hypot(dx,dy)||1;g.lineWidth=.32;g.strokeStyle=scuro(sk,-.5);g.globalAlpha=.6;g.beginPath();g.moveTo(x-dx/l*1.2,Y(y-dy/l*1.2));g.lineTo(x+dx/l*1.2,Y(y+dy/l*1.2));g.stroke()}}g.globalAlpha=1};
   ({1:()=>taglio([[15,-2],[17,-7],[16.4,-13]],1),2:()=>taglio([[13.6,15],[14.6,11],[14,7.6]]),3:()=>{taglio([[-12,22],[-7,19.6],[-3,20.4]],1);taglio([[7,-24],[10,-27]])},4:()=>taglio([[12.4,17],[11,9],[11.4,-1],[13,-8]]),5:()=>taglio([[-6,-24],[-9,-30]],1)}[F.ci]||(()=>{}))()}
  if(c.id==='nevio'){E(0,-14,26,18,'#c8482c',.30);for(const s of[-1,1])E(s*9,4,13,8,mixHex(sk,'#ffffff',.35),.55,.8)}
  if(c.id==='direttore')E(0,-30,8,3,scuro(sk,-.4),.2)})}

// Yeti Piumino ridisegnato: tutto pelo, sciarpa e occhiali da sci in fronte; niente più poncho e pantaloni che si attraversavano
{const c=typeof ROSTER!=='undefined'&&ROSTER.find(c=>c.id==='piumino');if(c)Object.assign(c,{belly:.45,bulk:1.24,acc:['scarf'],accC:'#e0182d',eye:1,out:{...c.out,t3:'pelo'}})}
// Nives: la fascia dello stesso blu del colletto la confondeva
{const c=typeof ROSTER!=='undefined'&&ROSTER.find(c=>c.id==='nives');if(c)Object.assign(c,{lips:'#c9463a',acc:(c.acc||[]).filter(a=>a!=='fascia').concat('earring')})}

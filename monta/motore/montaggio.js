'use strict';
// Montaggio automatico di una scena: mette in fila le battute, sceglie il take migliore di ogni inquadratura
// e per ogni battuta l'inquadratura, preferendo chi si vede parlare e cambiando quando serve.
const { uguali, dentro, SET, INIZIO, FINE, parole } = require('./scene');
// tutti i valori che l'AI usa per decidere: ogni stile ne propone alcuni, l'utente puo' cambiarli uno per uno
const PAR = { cambio: 0.55, max: 9, pausa: 0.9, coda: 1.5, testa: 1.5, chiParla: 1.6, apertura: 0.7, largo: 0.15, ultimoTake: 0.06, completo: 1, breve: 1, accavalla: 0 };
const STILI = { calmo: { cambio: 1.1, max: 14, pausa: 1.4, coda: 2, testa: 2 }, naturale: {}, serrato: { cambio: 0.15, max: 5, pausa: 0.35, coda: 0.8, testa: 0.6, breve: 0.6 } };

// parte utile del take: dopo ciak e "azione", prima dello "stop"
function utile(c) {
  let da = 0, a = c.durata; const B = c.battute || [];
  for (const b of B) { if (b.s < 45 && b.s < c.durata * 0.6 && (INIZIO.test(b.t) || SET.test(b.t) && parole(b.t).length < 12)) da = Math.max(da, b.e + 0.15); }
  if (c.ciak != null && c.ciak < c.durata * 0.6) {
    da = Math.max(da, c.ciak + 0.4);
    const b = B.find(b => b.s > c.ciak && b.s < c.ciak + 4); // la parola isolata subito dopo il ciak e' "azione", anche se trascritta male
    if (b && b.e - b.s < 1.3 && parole(b.t).length <= 2) da = Math.max(da, b.e + 0.15);
  }
  for (const b of B) if (b.s > da + 0.5 && parole(b.t).length <= 5 && (FINE.test(b.t) || parole(b.t).length === 1 && /^st[aouàòóù]*[pnm]*$/.test(parole(b.t)[0]))) { a = Math.min(a, b.s - 0.1); break; }
  const bat = B.filter(b => b.s >= da - 0.05 && b.e <= a + 0.05 && parole(b.t).join('').length > 2 && !b.esclusa);
  return { da, a: Math.max(a, da + 0.5), bat };
}
// allinea due sequenze di battute mantenendo l'ordine
function allinea(R, T) {
  const n = R.length, m = T.length, S = Array.from({ length: n + 1 }, () => new Float64Array(m + 1)), sim = R.map(r => T.map(t => uguali(r, t)));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) S[i][j] = Math.max(S[i - 1][j], S[i][j - 1], S[i - 1][j - 1] + (sim[i - 1][j - 1] >= 0.45 ? sim[i - 1][j - 1] : -1));
  const c = []; let i = n, j = m;
  while (i && j) { if (sim[i - 1][j - 1] >= 0.45 && Math.abs(S[i][j] - S[i - 1][j - 1] - sim[i - 1][j - 1]) < 1e-9) { c.push([--i, --j, sim[i][j]]); } else if (S[i - 1][j] >= S[i][j - 1]) i--; else j--; }
  return c.reverse();
}
// collega le battute di un take al copione: [[indice copione, indice battuta, somiglianza]]
// oltre alle frasi uguali riconosce quelle spezzate o unite diversamente e quelle trascritte male ma nello stesso punto
function collega(R, T, tempi) {
  const c = allinea(R, T), L = [...c], ri = new Map(c.map(x => [x[0], x[1]])), ti = new Map(c.map(x => [x[1], x[0]]));
  for (let i = 0; i < R.length; i++) if (!ri.has(i)) for (const k of [i - 1, i + 1]) if (ri.has(k) && dentro(R[i], T[ri.get(k)]) >= 0.6) { L.push([i, ri.get(k), 0.6]); ri.set(i, ri.get(k)); break; }
  for (let j = 0; j < T.length; j++) if (!ti.has(j)) for (const k of [j - 1, j + 1]) if (ti.has(k) && dentro(T[j], R[ti.get(k)]) >= 0.6) { L.push([ti.get(k), j, 0.6]); ti.set(j, ti.get(k)); break; }
  const A = [[-1, -1], ...c, [R.length, T.length]];
  if (c.length) for (let q = 0; q + 1 < A.length; q++) {
    const bi = [], bj = []; for (let i = A[q][0] + 1; i < A[q + 1][0]; i++) if (!ri.has(i)) bi.push(i); for (let j = A[q][1] + 1; j < A[q + 1][1]; j++) if (!ti.has(j)) bj.push(j);
    if (bi.length && bi.length === bj.length && (q > 0 && q + 2 < A.length || bi.length === 1)) bi.forEach((i, n) => { const r = tempi.R[i] / tempi.T[bj[n]]; if (r > 0.55 && r < 1.8) { L.push([i, bj[n], 0.35]); ri.set(i, bj[n]); ti.set(bj[n], i); } });
  }
  return { L, ri, ti };
}
// take: [{id, inquadratura, take, durata, battute:[{s,e,t,p}], ciak, buona, scartata, campo}]
function monta(takes, opz = {}) {
  const st = { ...PAR, ...STILI[opz.stile], ...opz.par }, note = [];
  const tutti = takes.filter(t => !t.scartata).map(t => ({ ...t, ...utile(t) }));
  if (!tutti.length) return { clip: [], battute: [], note: ['Nessun take utilizzabile.'] };
  // 1. copione: dalla sceneggiatura oppure fuso dalle trascrizioni
  const dur = (b) => b.e - b.s, lega = (t) => collega(cop.map(x => x.t), t.bat.map(b => b.t), { R: cop.map(x => x.d), T: t.bat.map(dur) });
  let cop = (opz.copione || []).map(t => ({ t, d: parole(t).length * 0.4 })); const conCopione = cop.length > 0;
  const ord = [...tutti].sort((a, b) => b.bat.length - a.bat.length || b.take - a.take);
  for (const t of ord) {
    if (!t.bat.length || conCopione) continue;
    if (!cop.length) { cop = t.bat.map(b => ({ t: b.t, d: dur(b) })); continue; }
    const { L, ti } = lega(t); if (!L.length) { t.staccato = true; continue; }
    let agg = 0, pos = Math.min(...L.map(x => x[0]));
    for (let j = 0; j < t.bat.length; j++) { const b = t.bat[j]; if (ti.has(j)) { pos = ti.get(j) + agg + 1; continue; } if (parole(b.t).length < 3 || cop.some(x => uguali(x.t, b.t) >= 0.45 || dentro(b.t, x.t) >= 0.6)) continue; cop.splice(pos, 0, { t: b.t, d: dur(b) }); agg++; pos++; }
  }
  for (const t of tutti.filter(t => t.staccato).sort((a, b) => cmp(a.inquadratura, b.inquadratura) || a.take - b.take)) if (!lega(t).L.length) cop.push(...t.bat.map(b => ({ t: b.t, d: dur(b) })));
  // 2. ogni take contro il copione; le battute che un take dice d'un fiato diventano un blocco unico
  const gr = cop.map((_, i) => i), rad = (i) => gr[i] === i ? i : gr[i] = rad(gr[i]);
  for (const t of tutti) { t.leg = lega(t).L; const per = new Map(); for (const [i, j] of t.leg) { if (per.has(j)) { const a = Math.min(rad(i), rad(per.get(j))), z = Math.max(i, per.get(j)); for (let q = a; q <= z; q++) gr[rad(q)] = a; } else per.set(j, i); } }
  const blocchi = []; cop.forEach((x, i) => { const r = rad(i); if (r === i) blocchi.push({ k: i, t: x.t }); else blocchi.find(b => b.k === r).t += ' ' + x.t; });
  for (const t of tutti) {
    t.mappa = new Map(); blocchi.forEach((bl, n) => { const l = t.leg.filter(x => rad(x[0]) === bl.k); if (!l.length) return; const js = l.map(x => x[1]), a = Math.min(...js), z = Math.max(...js), p = t.bat.slice(a, z + 1).map(b => b.p).filter(x => x != null);
      t.mappa.set(n, { b: { s: t.bat[a].s, e: t.bat[z].e, a, z, p: p.length ? p.reduce((x, y) => x + y, 0) / p.length : null }, s: l.reduce((x, y) => x + y[2], 0) / l.length }); });
  }
  cop = blocchi;
  // 3. il take migliore di ogni inquadratura: quello segnato buono, poi il piu' completo, poi l'ultimo girato
  const gruppi = new Map(); for (const t of tutti) { const k = t.inquadratura || t.id; if (!gruppi.has(k)) gruppi.set(k, []); gruppi.get(k).push(t); }
  const voto = (t) => { let s = 0; for (const v of t.mappa.values()) s += v.s; return (t.buona ? 100 : 0) + s * st.completo + st.ultimoTake * (t.take || 0); };
  const scelti = [...gruppi.entries()].sort((a, b) => cmp(a[0], b[0])).map(([k, g]) => { g.sort((a, b) => voto(b) - voto(a)); return { k, g }; });
  if (!cop.length) { // scena senza dialoghi: inquadrature in ordine, senza ciak ne' stop
    note.push('Nessun dialogo riconosciuto: le inquadrature sono in ordine di ripresa.');
    return { clip: scelti.map(({ g }) => ({ video: g[0].id, da: Math.min(g[0].da + 0.3, g[0].a - 0.4), a: Math.max(g[0].a - 0.3, g[0].da + 0.4), battute: [] })), battute: [], note };
  }
  // 4. scelta dell'inquadratura per ogni battuta (programmazione dinamica)
  const cand = cop.map((_, i) => { const r = []; for (const { k, g } of scelti) for (let q = 0; q < g.length; q++) { const m = g[q].mappa.get(i); if (m) { r.push({ k, t: g[q], b: m.b, s: m.s - 0.5 * q }); break; } } return r; });
  const N = cop.length, tab = []; let prec = null;
  const massima = Math.max(...scelti.map(({ g }) => g[0].mappa.size));
  for (let i = 0; i < N; i++) {
    if (!cand[i].length) { tab.push(null); note.push(`Battuta non trovata in nessun take: «${corta(cop[i].t)}»`); continue; }
    const riga = cand[i].map(c => {
      const dur = c.b.e - c.b.s; let base = 0.6 * c.s;
      if (c.b.p != null) base += st.chiParla * (c.b.p - 0.5); // si vede parlare
      if (!prec && g0(c, scelti, massima)) base += st.apertura; // apertura: l'inquadratura che copre di piu'
      if (c.t.campo === 'largo' && prec) base -= st.largo;
      if (!prec) return { c, v: base, da: -1, run: dur };
      let mig = { v: -1e9 };
      prec.forEach((p, k) => {
        const stesso = p.c.t.id === c.t.id, run = stesso ? p.run + dur : dur;
        let v = p.v + base - (stesso ? 0 : st.cambio * 0.5) - (stesso && run > st.max ? 0.5 + 0.12 * (run - st.max) : 0);
        if (!stesso && p.c.k === c.k) v -= 0.8; // stacco tra due take della stessa inquadratura: salto visibile
        if (!stesso && p.run < st.breve) v -= 0.5;
        if (stesso && c.b.s < p.c.b.e - 0.05) v -= 3;
        if (v > mig.v) mig = { v, da: k, run };
      });
      return { c, ...mig };
    });
    riga.indietro = prec; tab.push(riga); prec = riga;
  }
  const via = []; let riga = prec, k = riga ? riga.reduce((m, x, i) => x.v > riga[m].v ? i : m, 0) : -1;
  while (riga && k >= 0) { const x = riga[k], i = tab.indexOf(riga); via.unshift({ i, c: x.c }); k = x.da; riga = riga.indietro; }
  // 5. punti di taglio dentro le pause
  const clip = [];
  via.forEach(({ i, c }, n) => {
    const u = clip[clip.length - 1], stesso = u && u.video === c.t.id && c.b.s >= u.ultima.e - 0.05 && c.b.s - u.ultima.e < Math.max(2.5, st.pausa * 2.5);
    if (stesso) { u.ultima = c.b; u.battute.push(i); return; }
    const prima = c.t.bat[c.b.a - 1], minimo = Math.max(c.t.da, prima ? prima.e + 0.04 : 0);
    clip.push({ video: c.t.id, t: c.t, prima: c.b, ultima: c.b, minimo, battute: [i] });
  });
  clip.forEach((x, n) => {
    const t = x.t, dopo = t.bat[x.ultima.z + 1], massimo = Math.min(t.a, dopo ? dopo.s - 0.04 : t.a);
    const pausa = n ? Math.min(st.pausa, Math.max(0.18, x.prima.s - x.minimo)) : Math.min(st.testa, x.prima.s - x.minimo);
    x.da = Math.max(0, x.minimo, x.prima.s - (n ? Math.max(0.1, pausa * 0.45) : pausa));
    x.a = Math.min(t.durata, Math.max(x.ultima.e + 0.05, Math.min(massimo, x.ultima.e + (n === clip.length - 1 ? st.coda : Math.max(0.1, st.pausa * 0.5)))));
  });
  // battuta che comincia quando si vede ancora chi ascolta: si sposta solo l'immagine, non il suono
  if (st.accavalla > 0) for (let n = 1; n < clip.length; n++) { const a = clip[n - 1], b = clip[n], d = Math.min(st.accavalla, a.t.durata - a.a - 0.05, (b.a - b.da) * 0.3); if (d > 0.04 && a.t.inquadratura !== b.t.inquadratura) { a.a += d; b.da += d; b.sfasa = -d; } }
  for (const t of tutti) if (!t.bat.length) note.push(`Senza dialogo, da inserire a mano: ${t.nome || t.id}`);
  return { clip: clip.map(x => ({ video: x.video, da: x.da, a: x.a, battute: x.battute, ...(x.sfasa ? { sfasa: x.sfasa } : {}) })), battute: cop.map(x => x.t), alternative: cand.map(r => r.map(c => ({ video: c.t.id, s: c.b.s, e: c.b.e }))), note };
}
const g0 = (c, sc, m) => sc.find(x => x.k === c.k).g[0].mappa.size === m;
const corta = (t) => t.length > 60 ? t.slice(0, 57) + '…' : t;
const cmp = (a, b) => String(a || '').localeCompare(String(b || ''), 'it', { numeric: true });
module.exports = { PAR, monta, utile, allinea, STILI, cmp };

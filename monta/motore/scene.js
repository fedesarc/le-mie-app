'use strict';
// Scena, inquadratura e take: dal registratore, dal nome del file o dalla voce che annuncia il ciak.
const U = { zero: 0, uno: 1, una: 1, un: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, undici: 11, dodici: 12, tredici: 13, quattordici: 14, quindici: 15, sedici: 16, diciassette: 17, diciotto: 18, diciannove: 19,
  prima: 1, seconda: 2, terza: 3, quarta: 4, quinta: 5, sesta: 6, settima: 7, ottava: 8, nona: 9, decima: 10, primo: 1, secondo: 2, terzo: 3, quarto: 4, quinto: 5, sesto: 6, settimo: 7, ottavo: 8, nono: 9, decimo: 10,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const D = { venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, sessanta: 60, settanta: 70, ottanta: 80, novanta: 90, cento: 100 };
function numeroParola(p) {
  if (/^\d+$/.test(p)) return +p; if (p in U) return U[p]; if (p in D) return D[p];
  for (const d in D) { const r = d.slice(0, -1); if (p.startsWith(r)) { const q = p.slice(p.startsWith(d) ? d.length : r.length).replace('tré', 'tre'); if (q in U && U[q] < 10 && U[q] > 0) return D[d] + U[q]; } }
  return null;
}
const pulisci = (s) => String(s || '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)\s*[ªº°^]/g, '$1 ').replace(/[^a-zà-ú0-9]+/g, ' ').trim();
const ORD = /^(prima|seconda|terza|quarta|quinta|sesta|settima|ottava|nona|decima)$/;
// "scena quattro, inquadratura due, take tre" · "4 A take 2" · "dodici, tre, prima"
function daVoce(testo) {
  const w = pulisci(testo).replace(/\b(ta|te|t|de) (che|ic|ec|k)\b(?= \w+)/g, 'take').replace(/\b(c e n|ce n|shena|sena|scen|cena|sciena|schena)\b( a\b)?/g, 'scena').replace(/(\d)([a-z])\b/g, '$1 $2').split(' '), r = {};
  const num = (i) => i < w.length ? numeroParola(w[i]) : null;
  for (let i = 0; i < w.length; i++) {
    const c = w[i];
    if (/^(scena|scene|cena)$/.test(c) && num(i + 1) != null && r.scena == null) { r.scena = String(num(i + 1)); if (/^[b-h]$/.test(w[i + 2] || '') || (w[i + 2] === 'a' && /^(take|ciak|inquadratura|$)/.test(w[i + 3] || ''))) r.inquadratura = w[i + 2].toUpperCase(); else if (num(i + 2) != null && r.inquadratura == null && /^(take|ciak|tech|tec|teik)$/.test(w[i + 3] || '')) r.inquadratura = String(num(i + 2)); }
    else if ((/^(quadratura|shot|piano)$/.test(c) || /^i?n?[cqt]u?[ai]?d?ratura$|^in\w{2,6}ratura$/.test(c)) && r.inquadratura == null) { if (num(i + 1) != null) r.inquadratura = String(num(i + 1)); else if (/^[a-h]$/.test(w[i + 1] || '')) r.inquadratura = w[i + 1].toUpperCase(); }
    else if (/^(take|tech|tec|teik|ciak|chuck|tek|tape)$/.test(c) && num(i + 1) != null && r.take == null) r.take = num(i + 1);
  }
  if (r.scena == null) for (let i = 0; i + 2 < w.length && i < 8; i++) if (num(i) != null && num(i + 1) != null && ORD.test(w[i + 2])) { r.scena = String(num(i)); r.inquadratura = String(num(i + 1)); r.take = num(i + 2); break; }
  if (r.scena == null && num(0) != null && /^(take|ciak|tech|tec|teik)$/.test(w[2] || '') && (num(1) != null || /^[a-h]$/.test(w[1]))) { r.scena = String(num(0)); r.inquadratura = num(1) != null ? String(num(1)) : w[1].toUpperCase(); }
  return r.scena != null || r.take != null ? r : null;
}
function spezza(s) { // "4A", "4/2", "12-3B" -> scena e inquadratura
  const m = /^\s*(?:sc(?:ena|ene)?[\s._-]*)?0*(\d+)\s*[-_/. ]?\s*([A-Za-z]{1,2}|\d{1,3}[A-Za-z]?)?\s*$/i.exec(s || '');
  return m ? { scena: m[1], inquadratura: (m[2] || '').replace(/^0+(?=\d)/, '').toUpperCase() } : { scena: String(s || '').trim(), inquadratura: '' };
}
function daNome(nome) {
  const n = nome.replace(/\.[^.]+$/, ''); let m;
  const scena = (a, b, c) => ({ scena: String(+a), inquadratura: (b || '').replace(/^0+(?=\d)/, '').toUpperCase(), ...(c ? { take: +c } : {}) });
  if ((m = /sc(?:ena|ene)?[\s._-]*(\d{1,3})[\s._-]*(?:(?:inq(?:uadratura)?|shot|sh|in)[\s._-]*(\d{1,3}|[a-h])|([a-h])(?![a-z])|[-_.](\d{1,2})(?=[\s._-]*t))?[\s._-]*(?:(?:take|tk|t|ciak|ck)[\s._-]*(\d{1,3}))?/i.exec(n))) return scena(m[1], m[2] || m[3] || m[4], m[5]);
  if ((m = /(?:^|[\s._-])s?(\d{1,3})([a-h])?(?:[-_.](\d{1,2}))?[\s._-]*(?:take|tk|t)[\s._-]?(\d{1,2})(?!\d)/i.exec(n))) return scena(m[1], m[2] || m[3], m[4]);
  return null;
}
function etichetta(media) { // dai dati scritti dal registratore o dal nome
  if (media.scena) { const s = spezza(media.scena); return { ...s, take: parseInt(media.take, 10) || undefined, fonte: 'registratore' }; }
  const n = daNome(media.nome); if (n) return { ...n, fonte: 'nome' };
  const c = daNome(media.cartella.split(/[\\/]/).pop() + '.x'); if (c && !c.take) return { ...c, fonte: 'cartella' };
  return null;
}
// Somiglianza tra frasi: parole in comune, tollerante agli errori di trascrizione
const VUOTE = new Set('e il lo la i gli le un uno una di a da in con su per tra fra che non mi ti si ci vi ma o del della al è ho hai ha'.split(' '));
const parole = (t) => pulisci(t).split(' ').filter(Boolean);
function simili(a, b) {
  if (a === b) return 1; const n = Math.max(a.length, b.length); if (n < 4 || Math.abs(a.length - b.length) > 2) return 0;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; }
  return p[b.length] / n <= 0.3 ? 0.8 : 0;
}
function uguali(t1, t2) {
  const A = parole(t1), B = parole(t2); if (!A.length || !B.length) return 0;
  const peso = (w) => VUOTE.has(w) ? 0.3 : 1; let s = 0, ta = 0, tb = 0; const presi = new Set();
  for (const w of B) tb += peso(w);
  for (const w of A) { ta += peso(w); let m = 0, k = -1; for (let j = 0; j < B.length; j++) if (!presi.has(j)) { const x = simili(w, B[j]); if (x > m) { m = x; k = j; } } if (m) { presi.add(k); s += m * peso(w); } }
  return 2 * s / (ta + tb);
}
// quanta parte di t1 si ritrova dentro t2
function dentro(t1, t2) { const A = parole(t1).filter(w => !VUOTE.has(w)), B = parole(t2); if (A.length < 2) return 0; return A.filter(w => B.some(b => simili(w, b))).length / A.length; }
const SET = /\b(azione|action|motore|partit[oa]|ciak|scena \w+|inquadratura|stop|taglia|cut|silenzio sul set|buona la|ne facciamo un altra|take \w+)\b/i;
const INIZIO = /\b(azione|action)\b/i, FINE = /\b(stop|taglia(te)?|cut|ok buona|buona la \w+)\b/i;
module.exports = { daVoce, daNome, spezza, etichetta, uguali, dentro, parole, pulisci, SET, INIZIO, FINE, numeroParola };

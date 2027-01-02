'use strict';
/* Colore di Monta: un solo calcolo per anteprima, esportazione e AI. Entra il valore del file, esce il valore Rec.709 pronto per lo schermo.
   ingresso (log o normale) -> luce lineare -> base (bilanciamento della ripresa) -> look (stile) */
(function (radice, f) { const m = f(); if (typeof module === 'object' && module.exports) module.exports = m; else radice.Colore = m; })(typeof self !== 'undefined' ? self : this, () => {
  const GAM = 2.4, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, num = (x, d) => Number.isFinite(x) ? x : d;
  /* ---- spazi colore ---- */
  const inv3 = (m) => { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C; return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map(x => x / D); };
  const mul = (a, b) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6]); return o; };
  const xyzDa = (p) => { const m = [0, 2, 4].map(i => [p[i] / p[i + 1], 1, (1 - p[i] - p[i + 1]) / p[i + 1]]), M = [m[0][0], m[1][0], m[2][0], 1, 1, 1, m[0][2], m[1][2], m[2][2]], w = [0.3127 / 0.329, 1, (1 - 0.3127 - 0.329) / 0.329], I = inv3(M), s = [0, 1, 2].map(r => I[r * 3] * w[0] + I[r * 3 + 1] * w[1] + I[r * 3 + 2] * w[2]); return M.map((x, i) => x * s[i % 3]); };
  const P709 = [.64, .33, .3, .6, .15, .06], P2020 = [.708, .292, .17, .797, .131, .046], a709 = (p) => mul(inv3(xyzDa(P709)), xyzDa(p)), p10 = (x) => Math.pow(10, x);
  const logC4 = (() => { const a = (2 ** 18 - 16) / 117.45, b = 928 / 1023, c = 95 / 1023, s = 7 * Math.LN2 * 2 ** (7 - 14 * c / b) / (a * b), t = (2 ** (14 * (-c / b) + 6) - 64) / a; return x => x < 0 ? x * s + t : (2 ** (14 * (x - c) / b + 6) - 64) / a; })();
  const slog3 = x => x >= 171.2102946929 / 1023 ? p10((x * 1023 - 420) / 261.5) * .19 - .01 : (x * 1023 - 95) * .01125 / (171.2102946929 - 95);
  const INGRESSI = {
    rec709: { n: 'Rec.709 (normale)' },
    slog3: { n: 'Sony S-Log3 / S-Gamut3.Cine', f: slog3, p: [.766, .275, .225, .8, .089, -.087] },
    vlog: { n: 'Panasonic V-Log / V-Gamut', f: x => x < .181 ? (x - .125) / 5.6 : p10((x - .598206) / .241514) - .00873, p: [.73, .28, .165, .84, .1, -.03] },
    clog3: { n: 'Canon C-Log3 / Cinema Gamut', f: x => .9 * (x < .097465473 ? -(p10((.12783901 - x) / .36726845) - 1) / 14.98325 : x <= .15277891 ? (x - .12512219) / 1.9754798 : (p10((x - .12240537) / .36726845) - 1) / 14.98325), p: [.74, .27, .17, 1.14, .08, -.1] },
    logc3: { n: 'ARRI LogC3 / AWG3', f: x => x > 5.367655 * .010591 + .092809 ? (p10((x - .385537) / .24719) - .052272) / 5.555556 : (x - .092809) / 5.367655, p: [.684, .313, .221, .848, .0861, -.102] },
    logc4: { n: 'ARRI LogC4 / AWG4', f: logC4, p: [.7347, .2653, .1424, .8576, .0991, -.0308] },
    bmd5: { n: 'Blackmagic Film Gen 5', f: x => x < 8.283605932402494 * .005 + .09246575342465753 ? (x - .09246575342465753) / 8.283605932402494 : Math.exp((x - .5300133392291939) / .08692876065491224) - .005494072432257808, p: [.7177215, .3171181, .228041, .861569, .1005841, -.0820452] },
    applelog: { n: 'Apple Log', f: x => x >= 47.28711236 * (.01 + .05641088) ** 2 ? 2 ** ((x - .69336945) / .08550479) - .00964052 : Math.sqrt(Math.max(0, x) / 47.28711236) - .05641088, p: P2020 },
    flog: { n: 'Fujifilm F-Log', f: x => x >= .100537775223865 ? (p10((x - .790453) / .344676) - .009468) / .555556 : (x - .092864) / 8.735631, p: P2020 },
    flog2: { n: 'Fujifilm F-Log2', f: x => x >= .100686685370811 ? (p10((x - .384316) / .245281) - .064829) / 5.555556 : (x - .092864) / 8.799461, p: P2020 },
    nlog: { n: 'Nikon N-Log', f: x => x < 452 / 1023 ? (x * 1023 / 650) ** 3 - .0075 : Math.exp((x * 1023 - 619) / 150), p: P2020 },
    dlog: { n: 'DJI D-Log', f: x => x <= .14 ? (x - .0929) / 6.025 : (p10(3.89616 * x - 2.27752) - .0108) / .9892, p: [.71, .31, .21, .88, .09, -.08] },
    hlg: { n: 'HLG (iPhone e HDR)', f: x => 3.7743 * (x <= .5 ? x * x / 3 : (Math.exp((x - .55991073) / .17883277) + .28466892) / 12), p: P2020 },
    pq: { n: 'HDR10 / PQ', f: x => { const q = Math.pow(Math.max(0, x), 1 / 78.84375); return Math.pow(Math.max(0, q - .8359375) / (18.8515625 - 18.6875 * q), 1 / .1593017578125) * 10000 / 203; }, p: P2020 },
    logauto: { n: 'Log non riconosciuto (generico)', f: slog3 },
  };
  for (const k in INGRESSI) { const g = INGRESSI[k]; if (g.p) g.M = a709(g.p); g.max = g.f ? Math.max(1, Math.min(12, g.f(1))) : 1; }
  /* ---- OKLab ---- */
  function oklab(r, g, b, o) { const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); o[0] = .2104542553 * l + .793617785 * m - .0040720468 * s; o[1] = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s; o[2] = .0259040371 * l + .7827717662 * m - .808675766 * s; }
  function daOklab(L, a, b, o) { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; o[0] = 4.0767416621 * l - 3.3077115913 * m + .2309699292 * s; o[1] = -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s; o[2] = -.0041960863 * l - .7034186147 * m + 1.707614701 * s; }
  /* ---- curve ---- */
  function curva(P) { // spline monotona: niente gobbe tra un punto e l'altro
    P = [...(P || [])].sort((a, b) => a[0] - b[0]); if (P.length < 2 || P.every(p => Math.abs(p[0] - p[1]) < 1e-4)) return null;
    const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / Math.max(1e-5, P[i + 1][0] - P[i][0])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) { if (!d[i]) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
    return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1]; };
  }
  /* ---- parametri ---- */
  const BASE = { esposizione: 0, temperatura: 0, tinta: 0, contrasto: 0, perno: 43, neri: 0, ombre: 0, luci: 0, bianchi: 0, saturazione: 100, vividezza: 0, ombreTemp: 0, ombreTinta: 0 };
  const ruota = () => ({ r: 0, g: 0, b: 0, m: 0 });
  const LOOK = () => ({ intensita: 100, temperatura: 0, tinta: 0, contrasto: 0, saturazione: 100, sbiadito: 0, lift: ruota(), gamma: ruota(), gain: ruota(), offset: ruota(), curve: { m: [[0, 0], [1, 1]], r: [[0, 0], [1, 1]], g: [[0, 0], [1, 1]], b: [[0, 0], [1, 1]] }, tinte: Array.from({ length: 8 }, () => ({ h: 0, s: 0, l: 0 })), grana: 0, vignetta: 0, alone: 0, lut: null });
  const TINTE = ['Rossi', 'Arancio', 'Gialli', 'Verdi', 'Acqua', 'Blu', 'Viola', 'Magenta'], ANG = [25, 55, 100, 142, 195, 255, 300, 345];
  const nuovo = () => ({ ingresso: 'rec709', base: { ...BASE }, look: LOOK(), finestre: [] });
  const completa = (c) => { const n = nuovo(); if (!c) return n; const L = c.look || {}; return { ...n, ...c, base: { ...n.base, ...c.base }, look: { ...n.look, ...L, lift: { ...ruota(), ...L.lift }, gamma: { ...ruota(), ...L.gamma }, gain: { ...ruota(), ...L.gain }, offset: { ...ruota(), ...L.offset }, curve: { ...n.look.curve, ...L.curve }, tinte: n.look.tinte.map((t, i) => ({ ...t, ...(L.tinte || [])[i] })) }, finestre: c.finestre || [] }; };
  const guadagni = (t, ti, f = 1) => { const r = 2 ** (t * .006 * f + ti * .0022 * f), g = 2 ** (-ti * .0044 * f), b = 2 ** (-t * .006 * f + ti * .0022 * f), y = .2126 * r + .7152 * g + .0722 * b; return [r / y, g / y, b / y]; };
  const contr = (x, c, p) => c === 1 ? x : x <= 0 ? x * c : x < p ? p * Math.pow(x / p, c) : x < 1 ? 1 - (1 - p) * Math.pow((1 - x) / (1 - p), c) : 1 + (x - 1) * .1;

  // funzione base: lineare Rec.709 -> valore schermo (o[0..2])
  function faiBase(b0, max = 1) {
    const b = { ...BASE, ...b0 }, G = guadagni(num(b.temperatura, 0), num(b.tinta, 0)).map(x => x * 2 ** num(b.esposizione, 0)), w = Math.max(...G) * max, k = max > 1.01 ? .32 : .6;
    const c = b.contrasto >= 0 ? 1 + b.contrasto * .012 : 1 / (1 - b.contrasto * .012), pv = cl(b.perno / 100, .1, .8), ne = b.neri * .0016, bi = b.bianchi * .0022, om = b.ombre * .0028, lu = b.luci * .0028, s = b.saturazione / 100, vi = b.vividezza / 100, OG = guadagni(b.ombreTemp, b.ombreTinta, .6).map(x => (x - 1) * 1.5);
    // spalla che porta il bianco del file (w) esattamente a 1, con pendenza 1 al ginocchio
    const sp = (x) => { if (x <= k || w <= 1.0001) return x; const u = (x - k) / (w - k), q = (w - k) / (1 - k) - 1; return k + (1 - k) * (1 + q) * u / (1 + q * u); };
    const lab = [0, 0, 0], neutro = s === 1 && !vi;
    const f = (x, og) => { const y = sp(x); let g = y <= 0 ? 0 : Math.pow(y, 1 / GAM); g = contr(g, c, pv); const q = cl(g), n = 1 - q; return g + 3.4 * (om * q * n * n * n + lu * q * q * q * n) + ne * n ** 4 + bi * q ** 3 + og * n * n * n * (.45 + q); };
    return (r, g, bb, o) => {
      o[0] = f(r * G[0], OG[0]); o[1] = f(g * G[1], OG[1]); o[2] = f(bb * G[2], OG[2]);
      if (!neutro) { oklab(Math.pow(cl(o[0], 0, 1.2), GAM), Math.pow(cl(o[1], 0, 1.2), GAM), Math.pow(cl(o[2], 0, 1.2), GAM), lab); const C = Math.hypot(lab[1], lab[2]), k = s * (1 + vi * Math.exp(-C * 9)); daOklab(lab[0], lab[1] * k, lab[2] * k, lab); for (let i = 0; i < 3; i++) o[i] = Math.pow(Math.max(0, lab[i]), 1 / GAM); }
    };
  }
  function faiLook(L0, lut) {
    const L = completa({ look: L0 }).look, k = L.intensita / 100; if (!k) return null; const C = ['r', 'g', 'b'], rg = (w, i, f) => (w[C[i]] + w.m) * f, G = guadagni(L.temperatura, L.tinta, .55);
    const li = C.map((_, i) => rg(L.lift, i, .0025)), ga = C.map((_, i) => 2 ** (-rg(L.gamma, i, .01))), gn = C.map((_, i) => 2 ** rg(L.gain, i, .008) * Math.pow(G[i], 1 / GAM)), of = C.map((_, i) => rg(L.offset, i, .002)), cc = L.contrasto >= 0 ? 1 + L.contrasto * .012 : 1 / (1 - L.contrasto * .012), sb = L.sbiadito * .0016, cm = curva(L.curve.m), cv = C.map(c => curva(L.curve[c])), s = L.saturazione / 100, ht = L.tinte.some(t => t.h || t.s || t.l), lab = [0, 0, 0], t3 = [0, 0, 0];
    const fa = (x, i) => { x = cl(x, 0, 1.3); x = x * gn[i] + li[i] * (1 - x) + of[i]; x = x <= 0 ? 0 : ga[i] === 1 ? x : Math.pow(x, ga[i]); x = contr(x, cc, .43); if (cm) x = cm(cl(x)); if (cv[i]) x = cv[i](cl(x)); return sb ? x * (1 - sb * 1.3) + sb : x; };
    const nulla = s === 1 && !ht;
    return (o) => {
      const a0 = o[0], a1 = o[1], a2 = o[2]; let r = fa(a0, 0), g = fa(a1, 1), b = fa(a2, 2);
      if (!nulla) { oklab(Math.pow(cl(r, 0, 1.2), GAM), Math.pow(cl(g, 0, 1.2), GAM), Math.pow(cl(b, 0, 1.2), GAM), lab); let A = lab[1] * s, B = lab[2] * s, Y = lab[0];
        if (ht) { const c = Math.hypot(A, B), pc = cl(c / .04); if (c > 1e-5) { let h = Math.atan2(B, A) * 180 / Math.PI; if (h < 0) h += 360; let dh = 0, ds = 0, dl = 0, tot = 0; for (let i = 0; i < 8; i++) { const t = L.tinte[i]; let d = Math.abs(h - ANG[i]); d = Math.min(d, 360 - d); const w = Math.exp(-d * d / 700); tot += w; dh += w * t.h; ds += w * t.s; dl += w * t.l; } tot = Math.max(tot, .3); const n = (h + dh / tot * pc * .5) * Math.PI / 180, c2 = c * Math.max(0, 1 + ds / tot * .01 * pc); A = Math.cos(n) * c2; B = Math.sin(n) * c2; Y += dl / tot * .0022 * pc; } }
        daOklab(Y, A, B, lab); r = Math.pow(Math.max(0, lab[0]), 1 / GAM); g = Math.pow(Math.max(0, lab[1]), 1 / GAM); b = Math.pow(Math.max(0, lab[2]), 1 / GAM); }
      if (lut) { prendi(lut, cl(r), cl(g), cl(b), t3); r = t3[0]; g = t3[1]; b = t3[2]; }
      o[0] = a0 + (r - a0) * k; o[1] = a1 + (g - a1) * k; o[2] = a2 + (b - a2) * k;
    };
  }
  function faiIngresso(k) { const g = INGRESSI[k] || INGRESSI.rec709; if (!g.f) return (r, a, b, o) => { o[0] = Math.pow(Math.max(0, r), GAM); o[1] = Math.pow(Math.max(0, a), GAM); o[2] = Math.pow(Math.max(0, b), GAM); }; const M = g.M, f = g.f; return (r, a, b, o) => { const x = f(r), y = f(a), z = f(b); if (!M) { o[0] = Math.max(0, x); o[1] = Math.max(0, y); o[2] = Math.max(0, z); return; } o[0] = Math.max(0, M[0] * x + M[1] * y + M[2] * z); o[1] = Math.max(0, M[3] * x + M[4] * y + M[5] * z); o[2] = Math.max(0, M[6] * x + M[7] * y + M[8] * z); }; }
  const massimo = (k) => (INGRESSI[k] || INGRESSI.rec709).max;
  // correzione intera: funzione (r,g,b,o) dal file allo schermo
  function crea(col, luts = {}) { const c = completa(col), i = faiIngresso(c.ingresso), b = faiBase(c.base, massimo(c.ingresso)), l = faiLook(c.look, c.look.lut && luts[c.look.lut.id]), t = [0, 0, 0]; return (r, g, bb, o) => { i(r, g, bb, t); b(t[0], t[1], t[2], o); l && l(o); o[0] = cl(o[0]); o[1] = cl(o[1]); o[2] = cl(o[2]); }; }
  // correzione dentro una finestra: parte dall'immagine gia' corretta
  function creaFinestra(f) { const b = faiBase(f.base, 1), t = [0, 0, 0]; return (r, g, bb, o) => { t[0] = Math.pow(r, GAM); t[1] = Math.pow(g, GAM); t[2] = Math.pow(bb, GAM); b(t[0], t[1], t[2], o); o[0] = cl(o[0]); o[1] = cl(o[1]); o[2] = cl(o[2]); }; }
  function cubo(fn, n = 33) { const d = new Float32Array(n * n * n * 3), o = [0, 0, 0]; let p = 0; for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) { fn(r / (n - 1), g / (n - 1), b / (n - 1), o); d[p++] = o[0]; d[p++] = o[1]; d[p++] = o[2]; } return { n, d }; }
  function prendi(L, r, g, b, o) { const n = L.n, N = n - 1, x = r * N, y = g * N, z = b * N, i = Math.min(N - 1, x | 0), j = Math.min(N - 1, y | 0), k = Math.min(N - 1, z | 0), u = x - i, v = y - j, w = z - k, d = L.d, q = (i + n * (j + n * k)) * 3, dy = n * 3, dz = n * n * 3; for (let c = 0; c < 3; c++) { const a = q + c, x00 = d[a] + (d[a + 3] - d[a]) * u, x10 = d[a + dy] + (d[a + dy + 3] - d[a + dy]) * u, x01 = d[a + dz] + (d[a + dz + 3] - d[a + dz]) * u, x11 = d[a + dy + dz] + (d[a + dy + dz + 3] - d[a + dy + dz]) * u; o[c] = (x00 + (x10 - x00) * v) * (1 - w) + (x01 + (x11 - x01) * v) * w; } }
  const testoCubo = (L, nome = 'Monta') => { const r = [`TITLE "${nome.replace(/"/g, '')}"`, `LUT_3D_SIZE ${L.n}`]; for (let i = 0; i < L.d.length; i += 3) r.push(`${L.d[i].toFixed(6)} ${L.d[i + 1].toFixed(6)} ${L.d[i + 2].toFixed(6)}`); return r.join('\n') + '\n'; };
  function leggiCubo(t) { let n = 0, lo = [0, 0, 0], hi = [1, 1, 1]; const v = []; for (const r of t.split(/\r?\n/)) { const q = r.trim(); if (!q || q[0] === '#') continue; const p = q.split(/\s+/); if (p[0] === 'LUT_3D_SIZE') n = +p[1]; else if (p[0] === 'DOMAIN_MIN') lo = p.slice(1).map(Number); else if (p[0] === 'DOMAIN_MAX') hi = p.slice(1).map(Number); else if (/^[-\d.]/.test(p[0])) v.push(+p[0], +p[1], +p[2]); } if (n < 2 || n > 129 || v.length !== n ** 3 * 3 || v.some(x => !Number.isFinite(x))) throw new Error('il file non è una LUT 3D .cube valida'); if (lo.some(x => x !== 0) || hi.some(x => x !== 1)) throw new Error('LUT con intervallo diverso da 0-1, non supportata'); return { n, d: Float32Array.from(v) }; }
  /* ---- stili ---- */
  const S = (n, d, f) => { const l = LOOK(); f(l); return { nome: n, descr: d, look: l }; }, W = (w, r, g, b, m = 0) => Object.assign(w, { r, g, b, m });
  const STILI = {
    naturale: S('Naturale', 'Pulito, senza stile aggiunto', () => {}),
    cinema: S('Cinema', 'Ombre fredde, pelle calda', l => { W(l.lift, -6, 0, 7, -2); W(l.gamma, 3, 0, -3); W(l.gain, 5, 1, -5); l.contrasto = 12; l.saturazione = 94; }),
    caldo: S('Dorato', 'Luce di fine giornata', l => { l.temperatura = 22; W(l.gain, 5, 2, -7); W(l.lift, 3, 0, -3); l.contrasto = 6; l.saturazione = 106; l.sbiadito = 8; }),
    freddo: S('Inverno', 'Freddo e sobrio', l => { l.temperatura = -20; W(l.gain, -3, 0, 3); l.contrasto = 8; l.saturazione = 82; }),
    notte: S('Notte', 'Blu profondo, luci basse', l => { l.temperatura = -26; W(l.lift, -5, -2, 7, -3); W(l.gamma, -2, 0, 4, -14); W(l.gain, -4, -1, 3, -10); l.saturazione = 78; l.contrasto = 14; }),
    pellicola: S('Pellicola', 'Neri morbidi, grana', l => { l.sbiadito = 26; W(l.lift, 0, 3, 3); W(l.gain, 5, 2, -4); l.contrasto = 10; l.saturazione = 90; l.grana = 22; l.alone = 15; l.curve.m = [[0, 0], [.25, .22], [.75, .79], [1, .97]]; }),
    argento: S('Argento', 'Contrasto forte, poco colore', l => { l.saturazione = 48; l.contrasto = 34; W(l.gain, 1, 0, 1, 2); }),
    thriller: S('Thriller', 'Verde nelle ombre, teso', l => { W(l.lift, -5, 4, 1, -3); W(l.gamma, -2, 4, -3); W(l.gain, 2, 2, -5); l.saturazione = 74; l.contrasto = 20; }),
    pastello: S('Pastello', 'Leggero e luminoso', l => { l.contrasto = -18; l.sbiadito = 18; W(l.gamma, 3, 1, 3, 9); l.saturazione = 88; }),
    vivace: S('Vivace', 'Colori pieni, commedia', l => { l.saturazione = 124; l.contrasto = 14; l.temperatura = 5; }),
    seppia: S('Anni Settanta', 'Gialli e marroni', l => { W(l.lift, 7, 3, -5, 2); W(l.gamma, 3, 1, -6); W(l.gain, 6, 3, -11); l.saturazione = 80; l.sbiadito = 20; l.tinte[5].s = -30; l.grana = 16; }),
    bn: S('Bianco e nero', 'Grigi ricchi', l => { l.saturazione = 0; l.contrasto = 20; l.curve.m = [[0, 0], [.25, .21], [.75, .8], [1, 1]]; l.grana = 12; }),
  };
  /* ---- descrizione a parole ---- */
  const DIZ = [
    [/natural|neutr|realist|documentar/, 'naturale'], [/cinem|film hollywood|blockbuster|teal|orange/, 'cinema'], [/dorat|tramont|golden|sole basso|estiv|estate/, 'caldo'], [/invern|ghiacc|glacial|nordic/, 'freddo'], [/nott|lunar|luna\b/, 'notte'], [/pellicol|analogic|35 ?mm|16 ?mm|kodak|fuji/, 'pellicola'], [/argent|bleach|guerra|metallic/, 'argento'], [/thriller|horror|teso|tension|inquietant|suspense|matrix/, 'thriller'], [/pastell|sogn|onirico|delicat|romantic/, 'pastello'], [/vivac|allegr|pop\b|commedia|accesi|brillant/, 'vivace'], [/settanta|vintage|retr[oò]|seppia|nostalgi/, 'seppia'], [/bianco e nero|b\/?n\b|monocrom/, 'bn'],
  ];
  const TONI = { calde: [22, 0], caldi: [22, 0], caldo: [22, 0], calda: [22, 0], arancio: [26, 4], arancioni: [26, 4], gialle: [18, -6], gialli: [18, -6], rosse: [16, 22], rossi: [16, 22], fredde: [-22, 0], freddi: [-22, 0], freddo: [-22, 0], fredda: [-22, 0], blu: [-28, 2], azzurre: [-22, -4], azzurri: [-22, -4], verdi: [-2, -28], verde: [-2, -28], magenta: [2, 26], viola: [-12, 24] };
  function daParole(testo, parti) {
    const t = ' ' + testo.toLowerCase().replace(/[,;.!]/g, ' , ') + ' ', capite = []; let L = parti ? JSON.parse(JSON.stringify(completa({ look: parti }).look)) : LOOK(), st = null; for (const [re, k] of DIZ) { const m = re.exec(t); if (m) { const l = JSON.parse(JSON.stringify(STILI[k].look)); if (!st) L = l; st = st || k; capite.push(STILI[k].nome.toLowerCase()); if (st) break; } }
    const quanto = (i) => { const p = t.slice(Math.max(0, i - 24), i); return /\b(molto|tant[oaie]|fort[ei]|decisamente|super)\s+(\w+\s+)?$/.test(p) ? 1.7 : /\b(poco|leggermente|appena|un po'?|un filo|lievemente)\s+(\w+\s+)?$/.test(p) ? .5 : /\b(non|senza|niente|meno)\s+(\w+\s+)?$/.test(p) ? -1 : 1; }, v = (re, f, n) => { const m = re.exec(t); if (m) { f(quanto(m.index), m); capite.push(n || m[0].trim()); } };
    for (const [z, w, kz] of [[/ombre\s+((?:molto|poco|leggermente|un po'?)\s+)?(\w+)/, 'lift', .5], [/(?:luci|alte luci)\s+((?:molto|poco|leggermente|un po'?)\s+)?(\w+)/, 'gain', .42], [/mezz[ie]? ?ton[ie]\s+((?:molto|poco|leggermente|un po'?)\s+)?(\w+)/, 'gamma', .5]]) { const m = z.exec(t); if (m && TONI[m[2]]) { const [a, b] = TONI[m[2]], q = (/molto/.test(m[1]) ? 1.6 : m[1] ? .5 : 1) * kz; L[w].r += a * .6 * q + b * .3 * q; L[w].g -= b * .55 * q; L[w].b += -a * .6 * q + b * .3 * q; capite.push(m[0].trim()); } }
    const t2 = t.replace(/(ombre|luci|mezz[ie]? ?ton[ie])\s+((molto|poco|leggermente|un po'?)\s+)?\w+/g, ' '); const v2 = (re, f) => { const m = re.exec(t2); if (m) { const i = t.indexOf(m[0].trim()); f(quanto(i < 0 ? 0 : i)); capite.push(m[0].trim()); } };
    v2(/\b(cald[oaie]|scald\w+)\b/, q => L.temperatura += 20 * q); v2(/\b(fredd[oaie]|raffredd\w+)\b/, q => L.temperatura -= 20 * q); v2(/\bverd[ei]\w*\b/, q => L.tinta -= 16 * q); v2(/\b(magenta|rosa\w*)\b/, q => L.tinta += 14 * q);
    v(/contrast\w*/, q => L.contrasto += q < 0 ? -18 : q < 1 ? -14 : 18 * q); v(/\b(morbid\w+|soft)\b/, q => { L.contrasto -= 12 * q; L.sbiadito += 10 * q; }); v(/\b(satur\w+|color(?:at|it)\w+)\b/, q => L.saturazione += q < 0 ? -30 : 20 * q); v(/\b(desatur\w+|spent\w+|smort\w+|slavat\w+)\b/, q => L.saturazione -= 28 * q); v(/\b(luminos\w+|chiar\w+|aperto)\b/, q => L.gamma.m += 14 * q); v(/\b(scur\w+|cup\w+|bui\w+|tenebros\w+)\b/, q => L.gamma.m -= 16 * q); v(/\b(malinconic\w+|triste\w*)\b/, q => { L.saturazione -= 16 * q; L.temperatura -= 8 * q; L.contrasto -= 5 * q; }); v(/\b(sbiadit\w+|neri morbidi)\b/, q => L.sbiadito += 24 * q); v(/\bgran[ao]\b/, q => L.grana += q < 0 ? -100 : 25 * q); v(/\b(vignett\w+)\b/, q => L.vignetta += q < 0 ? -100 : 35 * q); v(/\b(alone|glow|bagliore)\b/, q => L.alone += q < 0 ? -100 : 30 * q);
    for (const k of ['saturazione', 'grana', 'vignetta', 'alone', 'sbiadito']) L[k] = cl(L[k], 0, k === 'saturazione' ? 200 : 100); for (const k of ['contrasto', 'temperatura', 'tinta']) L[k] = Math.round(cl(L[k], -100, 100)); for (const k of ['lift', 'gamma', 'gain']) for (const c in L[k]) L[k][c] = Math.round(cl(L[k][c], -100, 100) * 10) / 10;
    return { look: L, capite: [...new Set(capite)] };
  }
  /* ---- maschere (le stesse in anteprima e in uscita) ---- */
  const trova = (f, t) => { const T = f.traccia; if (!T || !T.length || f.segui === false) return { x: f.x, y: f.y, k: 1 }; let i = 0; while (i < T.length - 1 && T[i + 1].t < t) i++; const a = T[i], b = T[Math.min(T.length - 1, i + 1)], u = b.t > a.t ? cl((t - a.t) / (b.t - a.t)) : 0; return { x: a.x + (b.x - a.x) * u + (f.dx || 0), y: a.y + (b.y - a.y) * u + (f.dy || 0), k: a.k + (b.k - a.k) * u }; };
  /* chiave colore (fondo verde o blu): dal colore di ogni punto escono trasparenza e colore ripulito dal riflesso del fondo */
  function chiave(k) { const h = k.colore || '#00b140', c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), cr = (r, g, b) => { const y = .2126 * r + .7152 * g + .0722 * b; return [(b - y) / 1.8556, (r - y) / 1.5748, y]; }, K = cr(...c), n = Math.hypot(K[0], K[1]) || 1e-3, kx = K[0] / n, ky = K[1] / n, hi = 1 - (k.tolleranza ?? 35) / 100 * .95, lo = Math.max(0, hi - (k.morbido ?? 25) / 100 * .9 - .02), sp = (k.riversa ?? 80) / 100; return (r, g, b, o) => { let [x, z, y] = cr(r, g, b); const u = x * kx + z * ky, w = Math.abs(x * ky - z * kx), q = (u - .6 * w) / n; let a = cl((q - lo) / Math.max(1e-4, hi - lo)); a = 1 - a * a * (3 - 2 * a); const t = Math.max(0, u - w * .55) * sp; x -= kx * t; z -= ky * t; const R = y + 1.5748 * z, B = y + 1.8556 * x; o[0] = cl(R); o[1] = cl((y - .2126 * R - .0722 * B) / .7152); o[2] = cl(B); o[3] = a; return o; }; }
  const NK = 65; function cuboChiave(k) { const f = chiave(k), d = new Float32Array(NK ** 3 * 4), o = [0, 0, 0, 0]; let i = 0; for (let b = 0; b < NK; b++) for (let g = 0; g < NK; g++) for (let r = 0; r < NK; r++) { f(r / (NK - 1), g / (NK - 1), b / (NK - 1), o); d[i++] = o[0]; d[i++] = o[1]; d[i++] = o[2]; d[i++] = o[3]; } return { n: NK, d }; }
  const testoChiave = (k, quale) => { const C = cuboChiave(k), L = ['LUT_3D_SIZE ' + NK]; for (let i = 0; i < C.d.length; i += 4) L.push(quale === 'a' ? `${C.d[i + 3].toFixed(5)} ${C.d[i + 3].toFixed(5)} ${C.d[i + 3].toFixed(5)}` : `${C.d[i].toFixed(5)} ${C.d[i + 1].toFixed(5)} ${C.d[i + 2].toFixed(5)}`); return L.join('\n') + '\n'; };
  function maschera(f, t, W, H, out) { const p = trova(f, t), w = Math.max(.01, f.w * p.k) / 2, h = Math.max(.01, f.h * p.k) / 2, c = Math.cos(f.rot * Math.PI / 180 || 0), s = Math.sin(f.rot * Math.PI / 180 || 0), asp = W / H, sf = Math.max(.02, f.sfuma / 100), rett = f.tipo === 'rettangolo'; let i = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const X = ((x + .5) / W - p.x) * asp, Y = (y + .5) / H - p.y, u = (X * c + Y * s) / (w * asp), v = (-X * s + Y * c) / h, d = rett ? Math.max(Math.abs(u), Math.abs(v)) : Math.hypot(u, v); let m = cl((1 + sf * .5 - d) / sf); m = m * m * (3 - 2 * m); out[i] = Math.round(255 * (f.inverti ? 1 - m : m)); } return out; }
  const vignetta = (v) => ({ tipo: 'ellisse', x: .5, y: .5, w: 1.3, h: 1.3, rot: 0, sfuma: 90, inverti: true, base: { esposizione: -v * .028 } });
  return { chiave, cuboChiave, testoChiave, NK, vignetta, INGRESSI, BASE, LOOK, STILI, TINTE, GAM, nuovo, completa, crea, creaFinestra, cubo, prendi, testoCubo, leggiCubo, curva, daParole, faiBase, faiLook, faiIngresso, massimo, oklab, daOklab, maschera, trova, guadagni };
});

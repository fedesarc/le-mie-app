'use strict';
// FFT complessa radix-2 su array separati; i piani restano in memoria.
const piani = new Map();
function piano(n) {
  let p = piani.get(n);
  if (p) return p;
  const rev = new Uint32Array(n), cos = new Float64Array(n / 2), sin = new Float64Array(n / 2);
  const bit = Math.log2(n);
  for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bit; b++) r |= ((i >> b) & 1) << (bit - 1 - b); rev[i] = r; }
  for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
  p = { rev, cos, sin }; piani.set(n, p); return p;
}
function fft(re, im, inversa) {
  const n = re.length, { rev, cos, sin } = piano(n), s = inversa ? 1 : -1;
  for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, passo = n / len;
    for (let i = 0; i < n; i += len) for (let j = i, k = 0; j < i + h; j++, k += passo) {
      const wr = cos[k], wi = s * sin[k], a = j + h;
      const xr = re[a] * wr - im[a] * wi, xi = re[a] * wi + im[a] * wr;
      re[a] = re[j] - xr; im[a] = im[j] - xi; re[j] += xr; im[j] += xi;
    }
  }
}
const pot2 = (n) => { let p = 1; while (p < n) p <<= 1; return p; };
module.exports = { fft, pot2 };

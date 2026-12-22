// ---------- Utilità e costanti ----------
const VW=1280, VH=720, GROUND=622, STAGE_W=1800;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
const ease=t=>t*t*(3-2*t);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
const INK='#17130f';
function hex2rgb(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function rgb2hex(r,g,b){return'#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('')}
const _sh={};
function shade(h,k){const key=h+k;if(_sh[key])return _sh[key];const c=hex2rgb(h);return _sh[key]=k<0?rgb2hex(...c.map(v=>v*(1+k))):rgb2hex(...c.map(v=>v+(255-v)*k))}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const CANALE=typeof window!=='undefined'&&window.BPP_CANALE||'';
const store={get(k,d){try{const v=localStorage.getItem('bpp'+CANALE+'_'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('bpp'+CANALE+'_'+k,JSON.stringify(v));return true}catch{return false}}};
// Bit dei comandi
const B={L:1,R:2,U:4,D:8,LP:16,HP:32,LK:64,HK:128,SP:256,START:512};

// ---------- Lingue del gioco ----------
// I testi nascono in italiano. Qui si traducono nel momento in cui compaiono: nella pagina (nodi di testo ed etichette) e nei disegni (scritte sulle tele).
// Vocabolari in lingue/<sigla>.json: testo italiano -> traduzione; {0}, {1}… sono le parti che cambiano (nomi, numeri).
const VERSIONE='1.1.42';
const Lingua={LL:['it','en','es','fr','de','zh','ja'],l:'it',D:null,U:null,P:[],m:new Map(),nodi:new WeakMap(),manca:null,
 async metti(l,scelta){if(!this.LL.includes(l))l='it';let D=null;if(l!=='it')try{const r=await fetch('lingue/'+l+'.json');if(!r.ok)throw r.status;D=await r.json()}catch(e){console.warn('lingua',l,e);if(scelta)UI.toast('Collegamento non riuscito. Controlla la connessione e riprova.');return false}
  this.l=l;this.D=D;this.U=new Map();this.P=[];this.m.clear();for(const k in D||{}){if(/\{\d\}/.test(k)){const g=[];this.P.push([new RegExp('^'+k.split(/(\{\d\})/).map(q=>/^\{\d\}$/.test(q)?(g.push(q),'(.*?)'):q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('')+'$','s'),D[k],g,k.replace(/\{\d\}/g,'').length])}else{const u=k.toUpperCase();if(u!==k&&!D[u])this.U.set(u,D[k].toUpperCase())}}
  this.P.sort((a,b)=>b[3]-a[3]);document.documentElement.lang=l==='zh'?'zh-Hans':l;if(scelta){store.set('lingua',l);if(typeof Voci!=='undefined'&&['it','en'].includes(Voci.modo))Voci.metti(l==='it'?'it':'en')}
  const st=document.documentElement.style;st.setProperty('--pronto',JSON.stringify(this.t('Pronti:').replace(/\s*[:：]$/,'')));if(l==='it')st.removeProperty('--pronto');st.setProperty('--confermi',JSON.stringify(this.t('Confermi?')));
  for(const[i,v]of[['lin',l],['vo',typeof Voci==='undefined'?null:Voci.modo]]){const e=document.getElementById(i);if(e&&v)e.value=v}this.pagina();if(scelta&&typeof Palco!=='undefined'&&Palco.S){for(const[k,o]of Palco.ar){if(o===Palco.ora)continue;o.G.traverse(q=>{if(q.geometry)q.geometry.dispose()});Palco.ar.delete(k)}const o=Palco.ora;if(o){Palco.S.remove(o.G);Palco.ora=null;Palco.ar.delete(o.id);Palco.metti(o.id)}}return true},
 t(s){if(!this.D||typeof s!=='string'||!s)return s;let r=this.m.get(s);if(r!==undefined)return r;r=this.cerca(s);if(this.m.size>5000)this.m.clear();this.m.set(s,r);return r},
 cerca(s){const D=this.D;if(Object.hasOwn(D,s))return D[s];const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),k=m[2].replace(/\s+/g,' ');if(!k||!/[A-Za-zÀ-ú]/.test(k))return s;const q=Object.hasOwn(D,k)?D[k]:this.U.get(k)??this.parti(k);if(q===null||q===undefined){this.manca?.add(k);return s}return m[1]+q+m[3]},
 parti(k){for(const[re,t,g]of this.P){const m=re.exec(k);if(m)return t.replace(/\{\d\}/g,q=>this.t(m[1+g.indexOf(q)]))}
  // elenchi: «Battute · Colpi», «Naso, Occhi»
  for(const s of[' · ',' / ',', ',': ']){if(k.includes(s)){const l=k.split(s),r=l.map(q=>this.sola(q));if(r.some((q,i)=>q!==null&&q!==l[i]))return l.map((q,i)=>r[i]??q).join(s)}}return null},
 sola(q){return Object.hasOwn(this.D,q)?this.D[q]:this.U.get(q)??this.parti(q)},
 // ---- pagina
 AT:['placeholder','title','aria-label'],
 nodo(n){if(n.nodeType===3){const p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||p.closest('[data-lit]'))return;this.una(n,'nodeValue',n.nodeValue,v=>n.nodeValue=v);return}if(n.nodeType!==1||/^(SCRIPT|STYLE|CANVAS|svg)$/.test(n.tagName)||n.hasAttribute('data-lit'))return;for(const a of this.AT)if(n.hasAttribute(a))this.una(n,a,n.getAttribute(a),v=>n.setAttribute(a,v));for(const c of n.childNodes)this.nodo(c)},
 una(n,k,v,scrivi){let e=this.nodi.get(n);if(!e&&!this.D)return;if(!e)this.nodi.set(n,e={});const o=e[k],it=o&&o[1]===v?o[0]:v,tr=this.t(it);e[k]=[it,tr];if(tr!==v)scrivi(tr)},
 pagina(){this.nodo(document.body);if(!this.oss){this.oss=new MutationObserver(l=>{if(!this.D)return;for(const r of l){if(r.type==='childList')r.addedNodes.forEach(n=>n.isConnected&&this.nodo(n));else if(r.type==='characterData')this.nodo(r.target);else if(!r.target.closest('[data-lit]'))this.una(r.target,r.attributeName,r.target.getAttribute(r.attributeName)||'',v=>r.target.setAttribute(r.attributeName,v))}});this.oss.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:this.AT})}}};
// ---- scritte sulle tele: se la traduzione è molto più larga dell'originale si stringe un poco
{const C=CanvasRenderingContext2D.prototype,f0=C.fillText,s0=C.strokeText,m0=C.measureText,L=new Map();
 const largo=(g,s,t)=>{const k=g.font+'|'+s;let w=L.get(k);if(w===undefined){const a=m0.call(g,s).width,b=m0.call(g,t).width,mx=Math.max(a*1.22,a+8);w=b>mx?mx:0;if(L.size>3000)L.clear();L.set(k,w)}return w};
 const fai=f=>function(s,x,y,m){if(Lingua.D){s=String(s);const t=Lingua.t(s);if(t!==s){const w=largo(this,s,t);if(w)m=m===undefined?w:Math.min(m,w);s=t}}return m===undefined?f.call(this,s,x,y):f.call(this,s,x,y,m)};
 C.fillText=fai(f0);C.strokeText=fai(s0);C.measureText=function(s){if(Lingua.D){s=String(s);const t=Lingua.t(s);if(t!==s){const r=m0.call(this,t),w=largo(this,s,t);if(!w)return r;return{width:w,actualBoundingBoxLeft:r.actualBoundingBoxLeft*w/r.width,actualBoundingBoxRight:r.actualBoundingBoxRight*w/r.width,actualBoundingBoxAscent:r.actualBoundingBoxAscent,actualBoundingBoxDescent:r.actualBoundingBoxDescent}}}return m0.call(this,s)}}
document.querySelectorAll('[data-ver]').forEach(e=>e.textContent='v'+VERSIONE);
Lingua.pronta=Lingua.metti(store.get('lingua','it'));

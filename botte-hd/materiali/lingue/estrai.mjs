import fs from 'fs';import {parse} from 'acorn';import {full} from 'acorn-walk';import {parse as H} from 'node-html-parser';
const R='/home/claude/p/',S=new Map(),add=(s,f)=>{s=s.trim();if(!s)return;if(!S.has(s))S.set(s,f)};
const html=fs.readFileSync(R+'index.html','utf8'),D=H(html);const testo=(n,f)=>{if(n.nodeType===3){const t=n.text.replace(/\s+/g,' ');if(/[A-Za-zÀ-ú]{2}/.test(t))add(t,f);return}if(['SCRIPT','STYLE','svg','SVG'].includes(n.tagName))return;for(const a of['placeholder','title','aria-label'])if(n.getAttribute?.(a))add(n.getAttribute(a),f);n.childNodes?.forEach(c=>testo(c,f))};testo(D,'html');
const salta=new Set(['album3.js','tre-base.js','tre-corpo.js','tre-volto.js','tre-panni.js','scultore.js','tagli.js','suoni.js','urti.js','visi.js','rilievo.js','occhio.js']);
const js=(src,f)=>{const A=parse(src,{ecmaVersion:'latest'});full(A,n=>{let s=null;if(n.type==='Literal'&&typeof n.value==='string')s=n.value;else if(n.type==='TemplateLiteral'){let i=0;s=n.quasis.map(q=>q.value.cooked).reduce((a,b)=>a+'{'+(i++)+'}'+b)}if(s===null)return;
 if(/<[a-z]/i.test(s)){try{testo(H(s),f)}catch{}return}add(s.replace(/\s+/g,' '),f)})};
for(const f of fs.readdirSync(R+'js'))if(f.endsWith('.js')&&!salta.has(f))js(fs.readFileSync(R+'js/'+f,'utf8'),f);
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))try{js(m[1],'html-js')}catch(e){console.error(e.message)}
const buono=s=>/[A-Za-zÀ-ú]{2}/.test(s)&&!/^#|^[a-z0-9_\-.:\/#\[\]=(),%+*]+$|;|gl_|rgba?\(|px |^[a-z]+[A-Z]\w*$|vec\d|linear-|serif|=>|\.(webp|js|mp3|png)|^\W*\{0\}\W*$|^[a-z]+( [a-z0-9.\-#]+)*$|^M[\d. -]|querySel|\[data|^\.|^:|=\"/.test(s);
const out=[...S].filter(([s])=>buono(s));const scart=[...S].filter(([s])=>!buono(s)&&/ /.test(s)&&/^[a-zà-ú' ,?!]+$/i.test(s));
const g={};for(const[s,f]of out)(g[f]=g[f]||[]).push(s);for(const f in g)console.log(f,g[f].length,g[f].join('').length);fs.writeFileSync('g.json',JSON.stringify(g,null,0));fs.writeFileSync('scart.txt',scart.map(x=>x[1]+'\t'+x[0]).join('\n'));console.log(out.length,scart.length)

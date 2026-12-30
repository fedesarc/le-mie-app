s=open('avvio.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
r("Arena3.prototype.fondi=function(){f0.call(this);try{const L=[];","Arena3.prototype.fondi=function*(){yield*f0.call(this);yield;try{const L=[];")
r("const S=o=>o.position.toArray().concat(o.quaternion.toArray(),o.scale.toArray()).map(v=>v.toFixed(3)).join()+o.visible+o.material.uuid+Object.values(o.geometry.attributes).map(a=>a.version).join(),v0=L.map(S),mossi=new Set();for(let i=0;i<26;i++){for(const f of this.an)f(i*53+7,1);L.forEach((o,j)=>{if(S(o)!==v0[j])mossi.add(o)})}",
"const mossi=new Set(),v0=L.map(o=>scatto(o));for(let i=0;i<26;i++){yield;let k=0;for(const f of this.an){f(i*53+7,1);if(++k%6===0)yield}L.forEach((o,j)=>{if(!mossi.has(o)&&cambiato(o,v0[j]))mossi.add(o)})}yield;")
r("for(const l of G.values()){if(l.length<3)continue;const gs=l.map(o=>{o.updateMatrix();","for(const l of G.values()){if(l.length<3)continue;yield;const gs=l.map(o=>{o.updateMatrix();")
r("function fondiModello(m){const L=[]","""// istantanea di un pezzo in numeri: molto più svelta delle scritte. Serve a scoprire chi si muove
const scatto=(o,fermo)=>{const a=new Float64Array(13);if(!fermo){o.position.toArray(a,0);o.quaternion.toArray(a,3);o.scale.toArray(a,7)}a[10]=o.visible?1:0;if(o.isMesh){a[11]=o.geometry.id;let v=0;for(const k in o.geometry.attributes)v+=o.geometry.attributes[k].version;a[12]=v}a.m=o.material;return a};
const cambiato=(o,a,fermo)=>{if((o.visible?1:0)!==a[10]||o.material!==a.m)return true;if(!fermo){const p=o.position,q=o.quaternion,s=o.scale,d=(x,i,e)=>Math.abs(x-a[i])>e;if(d(p.x,0,5e-4)||d(p.y,1,5e-4)||d(p.z,2,5e-4)||d(q.x,3,1e-4)||d(q.y,4,1e-4)||d(q.z,5,1e-4)||d(q.w,6,1e-4)||d(s.x,7,5e-4)||d(s.y,8,5e-4)||d(s.z,9,5e-4))return true}if(o.isMesh){if(o.geometry.id!==a[11])return true;let v=0;for(const k in o.geometry.attributes)v+=o.geometry.attributes[k].version;if(v!==a[12])return true}return false};
function fondiModello(m){for(const _ of fondiPiano(m));}
function*fondiPiano(m){const L=[]""")
i=s.index(" const foto=o=>{let s=(o.visible?1:0)");j=s.index("\n",i)
s=s[:i]+""" // chi cambia materiale: si guarda la firma, una volta per materiale
 const firme=()=>{const F=new Map();for(const o of N)if(o.isMesh&&!F.has(o.material))F.set(o.material,firmaMat(o.material));return F};let f0=null;"""+s[j:]
r("const passo=(p,o)=>{m.posa(p,{t:t+=37,subito:1,prova:1,indole:m.volto.ind,...o});const v=N.map(foto);if(v0)v.forEach((s,i)=>{if(s!==v0[i])mossi.add(N[i])});v0=v};",
"const passo=(p,o)=>{m.posa(p,{t:t+=37,subito:1,prova:1,indole:m.volto.ind,...o});if(v0){const F=firme();N.forEach((q,i)=>{if(!mossi.has(q)&&(cambiato(q,v0[i],rigDi.has(q))||q.isMesh&&F.get(q.material)!==f0.get(q.material)))mossi.add(q)})}else{v0=N.map(q=>scatto(q,rigDi.has(q)));f0=firme()}};")
r("for(const ex of Object.keys(ESPR))passo(t%2?P:P2,{ex,mani:['f','f']});for(const h of['f','o','p','t','g'])for(const k of['f','o'])passo(P2,{ex:'n',mani:[h,k],sway:t%3-1,fronte:.6,nod:.4});for(let i=0;i<26;i++)passo(P,{ex:'n',mani:['f','f']});",
"for(const ex of Object.keys(ESPR)){passo(t%2?P:P2,{ex,mani:['f','f']});yield}for(const h of['f','o','p','t','g'])for(const k of['f','o']){passo(P2,{ex:'n',mani:[h,k],sway:t%3-1,fronte:.6,nod:.4});yield}for(let i=0;i<26;i++){passo(P,{ex:'n',mani:['f','f']});yield}")
r("for(const{os,l}of G.values()){if(l.length<2)continue;","for(const{os,l}of G.values()){if(l.length<2)continue;yield;")
r("const firmaMat=m=>{","""// Lo stesso modello, costruito a fettine: la pagina continua a rispondere. null se i dati scolpiti non ci sono o non tornano
const fetta=()=>new Promise(r=>setTimeout(r,0));
const aFette=async(g,vivo=()=>true,ms=6)=>{let t=performance.now();for(;;){if(g.next().done)return true;if(performance.now()-t>ms){await fetta();if(!vivo()){g.return();return false}t=performance.now()}}};
async function creaPiano(c,vivo){const k=Scolpi.chiave(c),l=Scolpi.rec.get(k);if(!l)return null;const R={l,i:0};let m=null;const giro=f=>{Scultura.rileggi=R;try{return f()}finally{Scultura.rileggi=null}};
 try{m=giro(()=>new Modello(c,1));for(const f of m.passi){await fetta();if(!vivo()){m.butta();return null}giro(f)}if(R.i!==l.length)throw Error('scolpi diversi')}catch(e){console.warn('scolpi',c.name,e.message);return null}
 m.passi=null;Scolpi.rec.delete(k);await fetta();
 m.g.traverse(q=>{const a=q.geometry?.attributes?.position?.array;if(a)for(let i=0;i<a.length;i++)if(a[i]!==a[i])a[i]=i>2?a[i-3]:0});try{if(!await aFette(fondiPiano(m),vivo)){m.butta();return null}}catch(e){console.warn('fusione',c.name,e.message)}return m}
const firmaMat=m=>{""")
r("fine=F.findIndex(s=>/tre-arene\\.js/.test(s))","fine=F.findIndex(s=>/tre-ambiente\\.js/.test(s))")
i=s.index(" // passi della prova: funzioni da eseguire una per fotogramma");j=s.index(" // costo vero di un fotogramma")
s=s[:i]+""" // chi ha già provato non riprova quando cambia l'avversario
 visti:new Set(),segno:(c,n)=>TRE.attivo()?(_mod.get(chiaveM(c)+'#'+n)?.g?.uuid||'')+(QUAL.tre>2?3:QUAL.ombra3?2:1)+QUAL.tre+(QUAL.micro||0)+cvR():'',
 // passi della prova: funzioni da eseguire una per fotogramma, ognuna disegna una cosa sola
 passi(ch,tm,st,g){const L=[],EX=['n','m','a','A','c','S','h','H','p','j','f','t','w','W','k','d','r','l'],nn={},nu=ch.map(c=>{const k=chiaveM(c);return nn[k]=(nn[k]??-1)+1});
  for(const c of new Set(ch)){L.push(()=>ritrattoDi(c,'S',latoRit(720)));for(const e of EX)L.push(()=>{ritrattoDi(c,e,latoRit(100))})}
  let m,v,S0;const apri=()=>{S0=[FOGA,ORA.lampo];m=new Match({chars:ch,teamOf:tm,time:99,startMp:100,seed:7});m.phase='fight';m.evs=[];v=new View(m,st);v.mute=1;v.pre=2;v.wantShot=0};L.push(()=>{apri();/* tutta l'arena, anche quella fuori campo, passa una volta dalla scheda grafica */const F=[];if(TRE.attivo()){Palco.metti(st);Palco.ora.G.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;F.push(o)}})}try{v.draw(g,1,1);if(F.length)TRE.R.compile(Palco.S,Palco.cam)}finally{for(const o of F)o.frustumCulled=true}});
  const M=[[0,[1,4]],[B.HP,[8,14]],[B.HK,[10,16]],[B.SP,[4,12,22,34]],[B.SP|B.D,[4,12,22,34]],['av',[4,12,22,34]],[B.SP|B.HP,[4,24,50,62,80,108]],['win',[4,30]]];
  for(let i=0;i<ch.length;i++){const sg=this.segno(ch[i],nu[i]);if(sg&&this.visti.has(sg)&&!Avvio.tara)continue;for(const[k,tt]of M)tt.forEach((fino,n)=>L.push(()=>{const f=m.fs[i];if(!n){const o=m.fs.find(q=>q.team!==f.team)||m.fs[0];m.phase='fight';m.pt=0;m.pj.length=0;for(const q of m.fs){q.hp=1000;q.mp=100;q.st='idle';q.t=0;q.mv='';q.y=0;q.vx=q.vy=0;q.hs=0;q.inv=0}f.x=820;o.x=960;v.sup=null;v.cam=250;if(k==='win'){f.st='win';o.st='ko';o.hp=0;m.phase='ko';m.pt=96}}
    const b=k==='av'?B.SP|B.R:k==='win'?0:k;for(let t=n?tt[n-1]+1:1;t<=fino;t++){m.step(m.fs.map((q,j)=>j===i&&t<8?b:0));if(t<fino)v.events()}v.draw(g,2,1);if(k==='win'&&n===tt.length-1){if(this.visti.size>300)this.visti.clear();this.visti.add(this.segno(ch[i],nu[i]))}}))}
  L.push(()=>{if(S0){FOGA=S0[0];ORA.lampo=0}Attrezzi.S=[];Attrezzi.inizio();const vivi=[...UI.v?.mod||[],...UI.dv?.mod||[]];for(const q of v?.mod||[])if(!vivi.includes(q)){q.g.parent?.remove(q.g);if(q!==_mod.get('tv'))q.inUso=0}if(Avvio.tara){this.v=v;this.m=m}});return L},
"""+s[j:]
open('avvio.js','w').write(s)
def sub(f,*P):
    s=open(f).read()
    for a,b in P:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(f,'w').write(s)
sub('scorta.js',
("if(QUAL.tre>1){this.luci([],900);for(const f of a.an)f(0,0);this.ritratto(a)}a.rifai=0;","this.luci([],900);await this.scalda();if(!this.ar.has(st))return;this.metti(st);if(QUAL.tre>1){this.luci([],900);for(const f of a.an)f(0,0);this.ritratto(a)}a.rifai=0;"),
("// Arena completa: tutte","""// programmi della scheda grafica compilati senza fermare la pagina, con dentro anche i lottatori che entreranno
Palco.scalda=async function(M=[]){const R=TRE.R;if(!R.compileAsync)return;const su=M.filter(m=>m&&!m.inUso&&m.g.parent!==this.S);let p;try{for(const m of su)this.S.add(m.g);p=R.compileAsync(this.S,this.cam)}catch(e){console.warn('compila',e.message)}finally{for(const m of su)this.S.remove(m.g)}await entro(p,5000)};
// arena costruita a fettine; se intanto serve subito, chi la chiede la fa da sé e questa si ferma
Palco.inp=new Map();Palco.piano=function(id){this.init();if(this.ar.has(id))return Promise.resolve();if(this.inp.has(id))return this.inp.get(id);const p=(async()=>{const a=new Arena3(id,1);if(await aFette(a.costruisci(),()=>!this.ar.has(id))&&!this.ar.has(id))this.arena(id,a)})().catch(e=>{console.warn('arena',id,e.message)}).finally(()=>this.inp.delete(id));this.inp.set(id,p);return p};
// Arena completa: tutte"""),
("f:()=>Scolpi.prepara(c).then(()=>{modelloDi(c,i)})","f:()=>modelloPiano(c,i)"),
("f:()=>{Palco.arena(st)}}","f:()=>Palco.piano(st).then(()=>{Palco.arena(st)})}"),
("f:()=>Palco.completa(st)})","f:()=>Palco.completa(st)});\n   P.push({ok:()=>o.sc,f:()=>{o.sc=1;Palco.metti(st);Palco.luci([],900);return Palco.scalda([..._mod.values()].filter(m=>ch.some(c=>m.k?.startsWith(chiaveM(c)+'#'))))}})"),
("const calmo=performance.now()-Math.max(da,this.tocco)>450;for(const x of P){o=this.incontro(...x);p=o.passo();if(p)break}\n   if(!p){await pausa(300);continue}if(!calmo){await pausa(120);continue}",
"for(const x of P){o=this.incontro(...x);p=o.passo();if(p)break}\n   if(!p){if(!await this.tuttiPronti(da))await pausa(300);continue}/* mentre si sceglie contano solo le anteprime: arena e prova aspettano che ci si fermi davvero */const quieto=performance.now()-Math.max(da,this.tocco),sceglie=UI.scr==='select'&&UI.active()>=0;if(quieto<(sceglie?1300:450)){await pausa(120);continue}"),
(" // --- tutti gli altri file, nell'ordine"," // sui computer potenti i modelli ci sono già tutti: con calma si mandano alla scheda grafica, così ogni anteprima parte all'istante\n async tuttiPronti(da){if(!Avvio.forte||!TRE.attivo()||!['menu','select'].includes(UI.scr)||performance.now()-Math.max(da,this.tocco)<700||Foto3.inp.size)return false;const c=allChars().find(c=>c.out?.t!=='tv'&&haModello(c)&&!Foto3.ok.has(chiaveM(c)));if(!c)return false;await Foto3.pronta(c);await pausa(30);return true},\n // --- tutti gli altri file, nell'ordine"),
)
sub('tre-scena.js',
("function modelloDi(c,n=0){","function modelloDi(c,n=0,fatto=null){"),("m=creaModello(c);m.k=k;","m=fatto||creaModello(c);m.k=k;"),
("const haModello=","""// il modello costruito a fettine; se i dati scolpiti mancano si fa in un colpo solo
const _inp=new Map();function modelloPiano(c,n=0){const k=chiaveM(c)+'#'+n,ha=()=>adatto(_mod.get(k));if(ha())return Promise.resolve(modelloDi(c,n));if(c.out?.t==='tv')return Promise.resolve(modelloDi(c));if(_inp.has(k))return _inp.get(k);
 const p=(async()=>{await Scolpi.prepara(c);if(ha())return modelloDi(c,n);const tre=QUAL.tre>1,m=await creaPiano(c,()=>!ha()&&!UI.inGame&&tre===QUAL.tre>1);if(m&&ha()){m.butta();return modelloDi(c,n)}return modelloDi(c,n,m)})().finally(()=>_inp.delete(k));_inp.set(k,p);return p}
const haModello="""),
(" arena(id){this.init();"," arena(id,fatta=null){this.init();"),("a=new Arena3(id);this.ar.set","a=fatta||new Arena3(id);this.ar.set"),
("if(!haModello(c))await Scolpi.prepara(c);await new Promise(r=>setTimeout(r,8));this.init();const m=modelloDi(c,0);","if(!haModello(c))await modelloPiano(c);await new Promise(r=>setTimeout(r,8));this.init();const m=modelloDi(c,0);"),
("await Promise.race([v,new Promise(r=>setTimeout(r,2500))])}","await Promise.race([v,new Promise(r=>setTimeout(r,2500))])}\n  /* le immagini del modello salgono sulla scheda grafica una alla volta */if(!UI.inGame&&TRE.R.initTexture){const T=new Set();m.g.traverse(q=>{for(const w of[].concat(q.material||[])){for(const k in w)if(w[k]?.isTexture)T.add(w[k]);const u=w.userData?.u;for(const k in u)if(u[k]?.value?.isTexture)T.add(u[k].value)}});for(const t of T){if(t.image&&!t.isRenderTargetTexture&&!t.isCubeTexture)TRE.R.initTexture(t);await new Promise(r=>setTimeout(r,0));if(UI.inGame)break}}"),
("Foto3.scatta(cv,c,mode,ex,time,{vivo:time>1,margine:time>1?18:10});cv._vivo=1};","Foto3.scatta(cv,c,mode,ex,time,{vivo:time>1,margine:time>1?18:10});cv._vivo=1;attesa(cv,0)};attesa(cv,0);"),
("if(!haModello(c)||cv.id==='prev'&&!Foto3.ok.has(k)){if(cv.id!=='prev'){if(!cv._vivo||cv._vk!==k){cv._vk=k;cv._vivo=1;if(!Foto3.pronto(cv,c,mode))p2(cv,c,mode,ex,time)}return}if(n-cv._kt<220||Foto3.inp.has(k)){if(!cv._vivo)p2(cv,c,mode,ex,time);return}",
"if(!haModello(c)||!UI.inGame&&!Foto3.ok.has(k)){/* mai la figura in 2D: finché il modello non è pronto gira il cerchio */attesa(cv,1);if(cv.id!=='prev'){if(cv._vk!==k){cv._vk=k;cv.getContext('2d').clearRect(0,0,cv.width,cv.height)}if(!Foto3.inp.size)Foto3.pronta(c);return}if(n-cv._kt<220||Foto3.inp.has(k))return;"),
("g.drawImage(r,0,0);return}p2(cv,c,mode,ex,time);Foto3.coda(cv,c,[mode,ex,time])","g.drawImage(r,0,0);return}if(UI.inGame||!cv.isConnected)p2(cv,c,mode,ex,time);else{cv.getContext('2d').clearRect(0,0,cv.width,cv.height);attesa(cv,1)}Foto3.coda(cv,c,[mode,ex,time])"),
("if(cv.isConnected&&!UI.inGame)try{const k=chiaveM(c)+a.join()","attesa(cv,0);if(cv.isConnected&&!UI.inGame)try{const k=chiaveM(c)+a.join()"),
("// ---------- Ritratti ----------","// ---------- Ritratti ----------\n// il cerchio di caricamento sopra una tela\nconst attesa=(cv,si)=>{const p=cv.parentElement;if(p&&!!p.dataset.attesa!==!!si){if(si)p.dataset.attesa=1;else delete p.dataset.attesa}};"),
)
sub('tre-corpo.js',(" constructor(c){this.c=c;this.g=new T3.Group();"," constructor(c,piano){this.c=c;this.g=new T3.Group();"),
("  this.ossa();const P=this.corpo(c,D,T,X);this.sagoma(P.P,X);this.fase='vesti';this.vesti(c,D,T,X,P);this.fase='mani';this.mani(c,D,T);this.fase='scarpe';this.scarpe(c,D,T);this.fase='testa';this.inTesta=1;this.volto=new Volto3(this,c);this.inTesta=0;this.fase='acc';this.accessori(c,D,T);this.fase='';this.vita();for(const f of this.fas||[])f.pesi();this.cedevoli();\n  this.in.traverse(o=>{if(o.isMesh){o.castShadow=o.userData.nos?false:true;o.receiveShadow=!o.userData.noR;o.frustumCulled=false}})}",
"""  let P;const passi=[()=>{this.ossa();P=this.corpo(c,D,T,X)},()=>{this.sagoma(P.P,X)},()=>{this.fase='vesti';this.vesti(c,D,T,X,P)},()=>{this.fase='mani';this.mani(c,D,T);this.fase='scarpe';this.scarpe(c,D,T)},()=>{this.fase='testa';this.inTesta=1;this.volto=new Volto3(this,c);this.inTesta=0},()=>{this.fase='acc';this.accessori(c,D,T);this.fase=''},()=>{this.vita();for(const f of this.fas||[])f.pesi()},()=>{this.cedevoli();
  this.in.traverse(o=>{if(o.isMesh){o.castShadow=o.userData.nos?false:true;o.receiveShadow=!o.userData.noR;o.frustumCulled=false}})}];if(piano)this.passi=passi;else for(const f of passi)f()}"""))
sub('tre-gara.js',("modelloDi=function(c,n=0){if(c.out?.t!=='tv')return m0(c,n);","modelloDi=function(c,n=0,fatto=null){if(c.out?.t!=='tv')return m0(c,n,fatto);"))
sub('ui.js',("else portrait(cv,c,'full',S.ok[p]?'w':'m')}","else portrait(cv,c,'full',S.ok[p]?'w':'m',TRE.attivo()&&c.out?.t!=='tv'?(this.vs||0)+2+p*41:0)}"))

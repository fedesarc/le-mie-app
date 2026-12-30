def sub(f,*p):
    s=open(f).read()
    for a,b in p:
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    W[f]=s
W={}
C0="{const c0=Arena3.prototype.cielo;Arena3.prototype.cielo=function(f,z=-3000,w=9000,h=4200,y=700){const q=c0.call(this,f,z,w,h,y),D=CIELI"
sub('tre-gente.js',("const i=new Image();i.onload=()=>{const t=new T3.CanvasTexture(i)","cieloFoto(this.id).then(i=>{const t=new T3.CanvasTexture(i)"),
 ("this.dipinto=1};i.src='img/cieli/'+this.id+'.webp';return q}}","this.dipinto=1}).catch(e=>console.warn('cielo',this.id,e?.message));return q}}"),
 (C0,"const cieloFoto=k=>TX.fi['cielo:'+k]||(TX.fi['cielo:'+k]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete TX.fi['cielo:'+k];no(Error('manca'))};i.src='img/cieli/'+k+'.webp'}));\n"+C0))
s=open('tre-ogg.js').read();i=s.index("// si scaricano con calma mentre");j=s.index("// erbe secche, salvia");W['tre-ogg.js']=s[:i]+s[j:]
sub('scene.js',("for(const k in this.im)if(k.startsWith('cielo:')&&k!=='cielo:'+id){delete this.im[k];delete this.att[k]}return","this.ult=[id,...(this.ult||[]).filter(k=>k!==id)].slice(0,3);for(const k in this.im)if(k.startsWith('cielo:')&&!this.ult.includes(k.slice(6))){delete this.im[k];delete this.att[k]}return"),
 ("if(_scena[id])return _scena[id];for(const k in _scena)delete _scena[k];return","if(_scena[id])return _scena[id];/* il posto di adesso e quello del prossimo incontro */{const l=Object.keys(_scena);for(const k of l.slice(0,Math.max(0,l.length-1)))delete _scena[k]}return"))
sub('tre-scena.js',("arena(id){this.init();let a=this.ar.get(id);if(!a){","arena(id){this.init();let a=this.ar.get(id);if(a){if(a!==this.ora){this.ar.delete(id);this.ar.set(id,a)}}else{"),
 ("this.S.remove(o.G);o.G.traverse(q=>{if(q.geometry)q.geometry.dispose()});","this.S.remove(o.G);o.G.traverse(q=>{if(q.geometry)q.geometry.dispose()});o.env?.dispose?.();o.env=null;"))
sub('tre-luce.js',("if(a.rifai&&performance.now()>a.rifai&&QUAL.tre>1)","if(a.rifai&&performance.now()>a.rifai&&QUAL.tre>1&&!(UI.inGame&&UI.m?.phase==='fight'))"))
s=open('avvio.js').read()
i=s.index("{const V=View.prototype,p3=V.paint3b_||V.paint;");j=s.index("function schermataCarico(")
s=s[:i]+"""// Di norma è già tutto pronto dai menu (scorta.js) e si parte subito; chi corre aspetta qui, mai durante il combattimento
{const V=View.prototype,p3=V.paint;V.paint=function(g,adv){if(this.no3||this.pre===2||g.canvas.id==='fxprev')return p3.call(this,g,adv);const m=this.m;
 if(!this.car){const ch=m.fs.map(f=>this.abiti&&TRE.attivo()?Abiti.per(f.c,this.stage):f.c);this.car={o:Scorta.incontro(ch,m.fs.map(f=>f.team),this.stage)};/* la dimostrazione del menu in 2D non prova: parte appena ha lo sfondo */this.car.corta=this.mute&&!TRE.attivo()}
 const C=this.car,o=C.o,resta=()=>{const p=o.passo();return p&&C.corta&&p.prova?null:p};let p=resta();
 if(p&&C.vista&&!C.aspetta){const t0=performance.now();if(p.prova)o.fretta=o.fretta||t0;while(p&&performance.now()-t0<70){const r=o.fai(p,Scorta.tela);if(r){C.aspetta=1;r.then(()=>C.aspetta=0);break}p=resta()}}
 if(!p){this.pre=2;this.car=null;o.fretta=0;if(TRE.attivo()){this.mod=null;this.modelli()}if(C.vista)Grafica.quiete(2500);return p3.call(this,g,adv)}
 C.vista=1;Grafica.quiete(1500);schermataCarico(g,this,o.quanto());if(m.phase==='intro')m.pt=0;this.seen=m.evs.at(-1)?.[0]??this.seen}}
"""+s[j:]
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a[:70]);s=s.replace(a,b)
r("chiave:(ch,st)=>ch.map(chiaveM).join('/')+st+(QUAL.tre>2?3:QUAL.ombra3?2:1)+cvR(),","// vale finché restano in memoria proprio quei modelli e quell'arena\n chiave:(ch,st)=>{if(!TRE.attivo())return ch.map(c=>c.id).join('/')+st+'2d'+QUAL.r+cvR();const v={};return ch.map(c=>{const k=chiaveM(c),n=v[k]=(v[k]??-1)+1;return _mod.get(k+'#'+n)?.g?.uuid}).join('/')+st+Palco.ar.get(st)?.G.uuid+(QUAL.tre>2?3:QUAL.ombra3?2:1)+QUAL.tre+cvR()},")
r("L.push(()=>{apri();v.draw(g,1,1)});","L.push(()=>{apri();/* tutta l'arena, anche quella fuori campo, passa una volta dalla scheda grafica */const F=[];if(TRE.attivo()){Palco.metti(st);Palco.ora.G.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;F.push(o)}})}try{v.draw(g,1,1);if(F.length)TRE.R.compile(Palco.S,Palco.cam)}finally{for(const o of F)o.frustumCulled=true}});")
r("for(const q of v?.mod||[])q.g.parent?.remove(q.g);this.v=v;this.m=m});return L}","const vivi=[...UI.v?.mod||[],...UI.dv?.mod||[]];for(const q of v?.mod||[])if(!vivi.includes(q)){q.g.parent?.remove(q.g);if(q!==_mod.get('tv'))q.inUso=0}if(Avvio.tara){this.v=v;this.m=m}});return L}")
r("const G=$('cv').getContext('2d'),P=()=>","this.tara=1;const G=$('cv').getContext('2d'),P=()=>")
r("Prova.v=Prova.m=null;dire","this.tara=0;Prova.v=Prova.m=null;dire")
r("this.Q.push({c:JSON.parse(JSON.stringify({...c,_ph:undefined})),ok});this.gira()","const i=this.Q.findIndex(q=>q.lento);this.Q.splice(i<0?this.Q.length:i,0,{c:JSON.parse(JSON.stringify({...c,_ph:undefined})),ok});this.gira()")
r(" // via le superfici delle versioni vecchie"," // superfici scolpite in anticipo e messe da parte sul dispositivo, senza tenerle in memoria\n async scorta(c){const k=this.chiave(c),d=await this.db();if(!d||this.rec.has(k)||this.att.has(k))return;if(await new Promise(ok=>{try{const r=d.transaction('s').objectStore('s').getKey(k);r.onsuccess=()=>ok(r.result!==undefined);r.onerror=()=>ok(1)}catch{ok(1)}}))return;const r=await new Promise(ok=>{this.Q.push({lento:1,c:JSON.parse(JSON.stringify({...c,_ph:undefined})),ok});this.gira()});if(r)await this.scrivi(k,r)},\n // via le superfici delle versioni vecchie")
W['avvio.js']=s
s=open('ui.js').read()
r("vis:o.pickers.map(()=>0),prev:{},stage:o.stage||'random'}","vis:o.pickers.map(()=>0),caso:o.pickers.map(()=>Math.random()*allChars().length|0),prev:{},stage:o.stage||'random'}")
r("S.cur[p]=Math.random()*(S.cs.length-1)|0;","{S.cur[p]=S.caso[p];S.caso[p]=Math.random()*(S.cs.length-1)|0}")
r("S.stage==='random'?pick(STAGES).id:S.stage)}","""S.stage==='random'?this.arenaDi('random',1):S.stage)},
 // l'arena a sorpresa e la scaletta dell'arcade si tirano a sorte in anticipo, così si preparano già nei menu
 arenaDi(s,usa){if(s!=='random')return s;const q=this.sorte||(this.sorte=pick(STAGES).id);if(usa)this.sorte=pick(STAGES).id;return q},
 corsa(me,usa){const r=()=>Math.random()-.5,M=this.mazzo||(this.mazzo={f:ROSTER.filter(c=>!c.boss).sort(r),e:customs.slice().sort(r),st:STAGES.map(s=>s.id).sort(r)});if(usa)this.mazzo=null;const foes=M.f.filter(c=>c.id!==me.id),ex=M.e.find(c=>c.id!==me.id);if(ex)foes.splice(2,0,ex);const run=foes.slice(0,8);while(run.length<8)run.push(pick(ROSTER.filter(c=>!c.boss)));return{run,st:M.st}}""")
r("noStage:1,auto:1,pickers:[{label:'Tu',dev:'any',team:0}],done:c=>this.arcade(c[0])","noStage:1,auto:1,piano:c=>{const p=this.corsa(c[0]);return{chars:[c[0],p.run[0]],teamOf:[0,1],stage:p.st[0]}},pickers:[{label:'Tu',dev:'any',team:0}],done:c=>this.arcade(c[0])")
r("ch=teamOf.map((_,i)=>hum.includes(i)?c[hum.indexOf(i)]:pick(ROSTER))","ch=tutti(c)")
r("filter(i=>i>=0);\n  this.select({title:'Scegliete i lottatori',","filter(i=>i>=0),cpu=teamOf.map(()=>pick(ROSTER)),tutti=c=>teamOf.map((_,i)=>hum.includes(i)?c[hum.indexOf(i)]:cpu[i]);\n  this.select({title:'Scegliete i lottatori',piano:c=>({chars:tutti(c),teamOf}),")
r(" cover(o){"," cover(o){this.poi=o.poi||null;")
r("||this.m?.phase!=='fight');else Grafica",");else Grafica")
r(".then(()=>UI.init());",".then(()=>UI.init()).then(()=>Scorta.via());")
i=s.index(" arcade(me){const r=Math.random,");j=s.index("this.fight({chars:[me,f],teamOf:[0,1],ctrl:['any',clamp(")
s=s[:i]+""" arcade(me){const{run,st}=this.corsa(me,1),total=run.length;let i=0,score=0;
  const quale=()=>{const boss=i>=total;return i===4&&!this.bonus?{chars:[me,TV],teamOf:[0,1],stage:'salotto'}:{chars:[me,boss?ROSTER.find(c=>c.boss):run[i]],teamOf:[0,1],stage:boss?'tetti':st[i%st.length]}};
  const next=()=>{if(i===4&&!this.bonus){this.bonus=1;bonus();return}const boss=i>=total,f=boss?ROSTER.find(c=>c.boss):run[i];if(me.id===f.id&&boss){win();return}
   """+s[j:]
r("stage:boss?'tetti':st[i%st.length].id,","stage:boss?'tetti':st[i%st.length],")
r("ed:`Sfida ${i} di ${total}`,b:","ed:`Sfida ${i} di ${total}`,poi:quale,b:")
r("ed:'Pagina dei programmi',b:","ed:'Pagina dei programmi',poi:quale,b:")
W['ui.js']=s
sub('net.js',("this.cpu=this.seats.map(()=>pick(ROSTER,r).id);","const q=this.sorti();this.cpu=q.cpu;"),
 ("this.stage==='random'?pick(STAGES).id:this.stage;","this.stage==='random'?q.st:this.stage;this.pv=null;"),
 (" go(){"," // avversari del computer e arena a sorpresa decisi prima e detti a tutti: ognuno li prepara in attesa del via\n sorti(){return this.pv||(this.pv={cpu:Array(4).fill(0).map(()=>pick(ROSTER).id),st:pick(STAGES).id})},\n go(){"),
 ("g:this.gid,sd:this.seed}});if","g:this.gid,sd:this.seed,...(this.phase==='lobby'?{pv:this.sorti()}:{})}});if"))
for f,s in W.items():open(f,'w').write(s)

import json,collections
W="/home/claude/le-mie-app/botte-hd/"
X={
"Colpi migliori":["Best hits","Mejores golpes","Meilleurs coups","Beste Treffer","拿手招式","得意技"],
"Dote":["Talent","Don","Don","Talent","天赋","特性"],
"Artigli":["Claws","Garras","Griffes","Krallen","利爪","ツメ"],
"Pugni":["Punches","Puñetazos","Poings","Fäuste","拳头","パンチ"],
"Mani svelte":["Quick hands","Manos rápidas","Mains lestes","Flinke Hände","快手","素早い手"],
"Calci":["Kicks","Patadas","Coups de pied","Tritte","踢技","キック"],
"Passo di danza":["Dance steps","Paso de baile","Pas de danse","Tanzschritte","舞步","ダンスステップ"],
"Forza bruta":["Brute force","Fuerza bruta","Force brute","Rohe Gewalt","蛮力","怪力"],
"Colpi lunghi":["Long reach","Golpes largos","Longue portée","Große Reichweite","长距离打击","長いリーチ"],
"Tentacoli":["Tentacles","Tentáculos","Tentacules","Tentakel","触手","触手"],
"Tiro da lontano":["Long-range throws","Tiro a distancia","Tir à distance","Fernwürfe","远程投掷","遠距離攻撃"],
"Magia":["Magic","Magia","Magie","Magie","魔法","魔法"],
"Attacchi in volo":["Air attacks","Ataques aéreos","Attaques aériennes","Luftangriffe","空中攻击","空中攻撃"],
"Furia":["Fury","Furia","Furie","Wut","狂怒","激怒"],
"Corazza":["Armor","Coraza","Armure","Panzer","护甲","アーマー"],
"Contrattacco":["Counterattack","Contraataque","Contre-attaque","Konter","反击","カウンター"],
"Doppio salto":["Double jump","Doble salto","Double saut","Doppelsprung","二段跳","二段ジャンプ"],
"Ristoro":["Recovery","Recuperación","Regain","Erholung","恢复","回復"],
"Carica rapida":["Fast charge","Carga rápida","Charge rapide","Schnellladung","快速蓄力","高速チャージ"],
"Gelo":["Frost","Hielo","Gel","Frost","冰冻","凍結"],
"Scottatura":["Burn","Quemadura","Brûlure","Verbrennung","灼烧","やけど"],
"Presa lunga":["Long grab","Agarre largo","Prise longue","Langer Griff","远距擒抱","ロングつかみ"],
"Schivata":["Dodge","Esquiva","Esquive","Ausweichen","闪避","回避"],
"Con poca vita fa più male":["Hits harder on low health","Con poca vida pega más fuerte","Frappe plus fort avec peu de vie","Trifft bei wenig Leben härter","残血时伤害更高","体力が少ないと攻撃力アップ"],
"Un colpetto non ferma i suoi colpi forti":["Light hits don't stop the strong attacks","Un golpe ligero no frena sus ataques fuertes","Un petit coup n'arrête pas ses attaques fortes","Leichte Treffer stoppen starke Angriffe nicht","轻击无法打断重击","軽い攻撃では強攻撃が止まらない"],
"Dopo una parata il primo colpo vale di più":["The first hit after a block does more damage","Tras bloquear, el primer golpe hace más daño","Après une parade, le premier coup fait plus mal","Nach einem Block trifft der erste Schlag härter","格挡后的第一击伤害更高","ガード後の最初の一撃が強くなる"],
"Salta una seconda volta a mezz’aria":["Jumps again in mid-air","Salta otra vez en el aire","Saute une deuxième fois en l'air","Springt in der Luft ein zweites Mal","可在空中再跳一次","空中でもう一度ジャンプ"],
"Con le mosse speciali recupera un po’ di vita":["Special moves restore a little health","Los movimientos especiales recuperan algo de vida","Les coups spéciaux rendent un peu de vie","Spezialangriffe geben etwas Leben zurück","必杀技可恢复少量体力","必殺技で体力が少し回復"],
"La barra della super si riempie prima":["The super bar fills faster","La barra de la súper se llena antes","La barre de super se remplit plus vite","Die Superleiste füllt sich schneller","超必杀槽积攒更快","超必殺ゲージが早くたまる"],
"Le mosse speciali rallentano chi le prende":["Special moves slow down whoever they hit","Los movimientos especiales ralentizan a quien los recibe","Les coups spéciaux ralentissent la cible","Spezialangriffe verlangsamen den Gegner","必杀技会减慢对手","必殺技が当たると相手が遅くなる"],
"Le mosse speciali continuano a bruciare":["Special moves keep burning","Los movimientos especiales siguen quemando","Les coups spéciaux continuent de brûler","Spezialangriffe brennen weiter","必杀技会持续灼烧","必殺技のあとも燃え続ける"],
"Afferra da più lontano e fa più male":["Grabs from farther away and hurts more","Agarra desde más lejos y hace más daño","Attrape de plus loin et fait plus mal","Greift aus größerer Entfernung und trifft härter","擒抱距离更远，伤害更高","遠くからつかみ、ダメージも高い"],
"Lo scatto all’indietro evita tutto più a lungo":["The backdash dodges everything for longer","El salto atrás esquiva todo durante más tiempo","Le recul esquive tout plus longtemps","Der Rückwärtssprung weicht länger allem aus","后撤步的无敌时间更长","バックステップの無敵時間が長い"]}
p=W+'materiali/lingue/extra.json';E=json.load(open(p))
for k,v in X.items():E.setdefault(k,v)
json.dump(E,open(p,'w'),ensure_ascii=False,indent=0)
for i,l in enumerate(['en','es','fr','de','zh','ja']):
    p=W+f'web/lingue/{l}.json';raw=open(p).read();D=json.loads(raw);n=[(k,v[i]) for k,v in X.items() if k not in D]
    j=raw.rstrip();assert j.endswith('}');j=j[:-1].rstrip().rstrip(',');j+=',\n'+',\n'.join(json.dumps(k,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False) for k,v in n)+'\n}\n';json.loads(j);open(p,'w').write(j);print(l,len(n))
D=W+'web/js/ui.js';s=open(D).read()
a="+rm(mostraSegreta(c.sp[4].seq),c.sp[4].name,'segr'):'<p>"
assert a in s
s=s.replace(a,"+rm(mostraSegreta(c.sp[4].seq),c.sp[4].name,'segr')+(innerHeight>470?rm('Colpi migliori',NOMI_FAM[mestiereDi(c).k])+rm('Dote',DOTI[mestiereDi(c).d][0]):''):'<p>",1)
a="`<b>${esc(h.name)}</b><span>S: "
assert a in s
s=s.replace(a,"`<b>${esc(h.name)}</b><span><b>Colpi migliori</b> <i>${NOMI_FAM[mestiereDi(h).k]}</i></span><span><b>${DOTI[mestiereDi(h).d][0]}</b> <i>${DOTI[mestiereDi(h).d][1]}</i></span><span>S: ",1)
a="$('movel').innerHTML=`<h3>${esc(c.name)}</h3>`"
assert a in s
s=s.replace(a,"$('movel').style.gridTemplateRows=c.sp&&innerHeight>470?'auto repeat(8,minmax(0,1fr))':'';"+a,1)
open(D,'w').write(s)

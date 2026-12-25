import json,os
L=json.load(open('/home/claude/ling/L.json'));T=json.load(open('/home/claude/ling/T.json'));X=json.load(open('/home/claude/ling/extra.json'))
for j,k in enumerate(['en','es','fr','de','zh','ja']):
    d={s:T[str(i)][j] for i,s in enumerate(L) if s not in('{0} di {1}','{1}, {2} su {3}{4}') and T[str(i)][j]!=s}
    for s,t in X.items():d.pop(s,0);d.update({s:t[j]} if t[j]!=s else {})
    json.dump(d,open(f'/home/claude/p/lingue/{k}.json','w'),ensure_ascii=False,separators=(',',':'),indent=0)

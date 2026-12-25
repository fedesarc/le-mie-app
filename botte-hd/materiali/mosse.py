# mosse nuove: una mossa in piu' e una speciale segreta per ognuno. id|mossa|segreta|move|secret
import json,re,math
M='''bruno|Porta Sfondata|Esplosione alle Mie Spalle|Breach the Door|Explosion Behind Me
poltroni|Interrogazione Parlamentare|Legge ad Personam|Point of Order|Tailor Made Law
fulvia|Scena Madre|La Morte del Cigno|Big Dramatic Scene|Death of the Swan
kevin|Filtro Bellezza|Un Milione di Follower|Beauty Filter|One Million Followers
furio|Impiattamento|Inferno in Cucina|Plate It Up|Kitchen Inferno
nives|Grandinata|Occhio del Ciclone|Hailstorm|Eye of the Storm
rombo|Colpo di Cassa|Terremoto Sonoro|Kick Drum|Sonic Earthquake
ada|Timbro Rosso|Crisi di Governo|Red Stamp|Government Crisis
tonino|Tunnel|Tripletta|Nutmeg|Hat Trick
cavillo|Postilla|Processo per Direttissima|Fine Print|Instant Trial
lola|Giravolta Glitter|Disco di Diamante|Glitter Spin|Diamond Record
teresa|Ciabatta Volante|Segreto della Nonna|Flying Slipper|Grandma's Secret
ercole|Plank Assassino|Massa Critica|Killer Plank|Critical Mass
max|La Busta Numero Tre|Gran Finale di Stagione|Envelope Number Three|Grand Season Finale
pixel|Codice Segreto|Boss Finale|Cheat Code|Final Boss
bislacco|Fazzoletti Infiniti|Uomo Tagliato in Due|Endless Handkerchiefs|Sawn in Half
ringo|Schitarrata|Autostrada per Teramo|Wild Strum|Highway to Teramo
galassia|Congiunzione Astrale|Buco Nero|Astral Conjunction|Black Hole
gelida|Ventaglio di Ghiaccio|Inverno Eterno|Ice Fan|Eternal Winter
gino|Sinistro della Domenica|L'Ultimo Campione|Sunday Left Hook|The Last Champion
mattonella|Muro Portante|Maestra dei Mille Dan|Load Bearing Wall|Master of a Thousand Dans
olaf|Martello del Tuono|Valhalla|Hammer of Thunder|Valhalla
katia|Colata di Cemento|Gru Impazzita|Cement Pour|Crane Gone Wild
nevio|Fuoripista|Medaglia d'Oro|Off Piste|Gold Medal
cerotti|Puntura Indolore|Operazione a Cuore Aperto|Painless Injection|Open Heart Surgery
tex|Lazo|Stella di Latta|Lasso|Tin Star
wanda|Tango Proibito|Ultimo Valzer|Forbidden Tango|The Last Waltz
ciro|Flash Accecante|Scoop del Secolo|Blinding Flash|Scoop of the Century
greta|Titoli di Coda|Zero Stelle|End Credits|Zero Stars
remo|Colpo di Remo|Il Grande Tonno|Oar Smash|The Great Tuna
zoe|Scratch|Alba in Pista|Scratch|Sunrise on the Dance Floor
lavastov|Ammorbidente|Autodistruzione|Fabric Softener|Self Destruct
zorp|Cerchi nel Grano|Rapimento Alieno|Crop Circles|Alien Abduction
mascella|Palla di Pelo|Furia Felina|Hairball|Feline Fury
mannaggia|Morso alla Luna|Branco di Mezzanotte|Moon Bite|Midnight Pack
costola|Assolo di Costole|Giorno dei Morti|Rib Solo|Day of the Dead
piumino|Palla di Neve Gigante|Era Glaciale|Giant Snowball|The Ice Age
brace|Spiedino|Drago Ancestrale|Skewer|Ancestral Dragon
tentacoli|Nuvola d'Inchiostro|Kraken|Ink Cloud|Kraken
direttore|Smentita|Fine delle Trasmissioni|Flat Denial|End of Transmission
otto|Pressione Massima|Diluvio Universale|Maximum Pressure|The Great Flood
pino|Rimozione Forzata|Ingorgo Totale|Tow Away|Total Gridlock
bacchetta|Dietro la Lavagna|Esame di Maturità|Stand in the Corner|Final Exams
nina|Virata a Coltello|Muro del Suono|Knife Edge Turn|Sound Barrier
colombella|Volo di Colombe|Il Grande Escapista|Flight of Doves|The Great Escape Artist'''
M=[l.split('|') for l in M.split('\n')];assert len(M)==45 and all(len(m)==5 for m in M)
if __name__=='__main__':
    V=[x for f,ks in(('voci.json',['voci']),('inglese.json',['voci']),('nuovi.json',['voci']),('giro3.json',['b'])) for k in ks for g in json.load(open(f))[k] for x in g]
    vo={};
    for x in V:
        n=x['params']['prompt'].split()[0];d=x['params']['dialogue'][0];s=re.match(r'\[([^\]]+?)(, Italian accent)?\]',d['text'])[1]
        if n not in vo:vo[n]=(d['voice_id'],s,d.get('voice_type'))
    print([m[0] for m in M if m[0] not in vo]);tot=0;R=[];K={}
    i=300
    for l in(0,1):
        for a in range(0,45,6):
            D=[];gr=[]
            for m in M[a:a+6]:
                v,s,t=vo[m[0]];n1,n2=m[1+2*l],m[2+2*l]
                s=s.replace('over the top ','')+('' if l else ', Italian accent')
                D.append({'text':f'[{s}] [shouting] {n1}! [long pause] [screaming] {n2}!','voice_type':t,'voice_id':v});gr+=[[m[0],0,n1],[m[0],1,n2]]
            R.append({'index':i,'params':{'model':'elevenlabs_v4','prompt':f'mosse {i}','dialogue':D}});K[i]=['en' if l else 'it',gr];tot+=sum(len(d['text']) for d in D);i+=1
    json.dump({'requests':R[:6],'r2':R[6:12],'r3':R[12:]},open('mosse_rich.json','w'),ensure_ascii=False);json.dump(K,open('mosse.json','w'),ensure_ascii=False,indent=0)
    print(len(R),tot);json.dump(R[0]['params'],open('/tmp/r0.json','w'),ensure_ascii=False);print(open('/tmp/r0.json').read())

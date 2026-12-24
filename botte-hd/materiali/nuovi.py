# voci di scorta per quattro lottatori ancora da creare: battute italiane, inglesi e versi
import json
import copioni as C
from inglese import *
N={'otto':('Otto Sifone','idraulico d\'emergenza','m','grumpy emergency plumber',
"Tubo!|Stura!|Goccia!|Occhio al getto!|Tiè!/Colpo di Sturalavandini!|Doccia Gelata!|Chiave Inglese!|Si allaga tutto!|Chiudete l'acqua!/Ahi, la schiena!|Perdo da tutte le parti!|Il mio sifone!|Ohi!|Questo è fuori garanzia!/Rottura della Condotta!|Arriva la piena!/Fanno trecento euro. Più la chiamata.|Ti ho sturato per bene.|Il preventivo era sbagliato, le botte no./Sono... a secco...|Chiamate... un altro idraulico.../Otto Sifone!",
"Pipe!|Plunge!|Drip!|Mind the spray!|Take that!/Plunger Punch!|Ice Cold Shower!|Monkey Wrench!|Everything is flooding!|Turn off the water!/Ow, my back!|I'm leaking everywhere!|My pipes!|Ouch!|That's out of warranty!/Burst Main!|Here comes the flood!/That's three hundred. Plus the call-out.|Consider yourself unclogged.|The quote was wrong, the beating wasn't./I've... run dry...|Call... another plumber.../Otto Sifone!"),
'pino':('Pino Semaforo','vigile urbano','m','pompous nervous traffic policeman',
"Alt!|Circolare!|Multa!|Patente!|Fermo lì!/Raffica di Multe!|Rotatoria!|Paletta d'Ordinanza!|Divieto di sosta!|È passato col rosso!/Ahi!|Oltraggio!|Il mio fischietto!|Ehi, sono in servizio!|Chiamo il comando!/Zona a Traffico Limitato!|Rimozione forzata!/Conciliamo? No, troppo tardi.|Tre punti dalla patente, dieci in fronte.|Circolare, non c'è niente da vedere./Semaforo... rosso...|Fine... del turno.../Pino Semaforo!",
"Halt!|Move along!|Ticket!|License!|Stop right there!/Hail of Tickets!|Roundabout!|Regulation Paddle!|No parking!|You ran a red light!/Ouch!|Outrageous!|My whistle!|Hey, I'm on duty!|I'm calling headquarters!/Restricted Traffic Zone!|Tow him away!/Pay now? No, too late.|Three points off your license, ten on your forehead.|Move along, nothing to see here./Red... light...|End... of my shift.../Pino Semaforo!"),
'bacchetta':('Preside Bacchetta','preside severissima','f','icy strict old headmistress',
"Seduto!|Silenzio!|Zero!|In piedi!|Composto!/Nota sul Registro!|Lancio del Cancellino!|Interrogazione a Sorpresa!|Fuori dalla classe!|Voglio i tuoi genitori!/Oh!|Che insolenza!|I miei occhiali!|Impertinente!|Ahi!/Consiglio di Disciplina!|Tutti in presidenza!/Bocciato. Senza appello.|Ripeti l'anno. E anche il mento.|La campanella la suono io./La campanella... è suonata...|Ricreazione... finita.../Preside Bacchetta!",
"Sit!|Silence!|Zero!|Stand up!|Behave!/Note on the Record!|Flying Eraser!|Surprise Test!|Out of my classroom!|I want your parents here!/Oh!|What insolence!|My glasses!|Impertinent!|Ow!/Disciplinary Council!|Everyone to my office!/Failed. No appeal.|Repeat the year. And the chin.|I ring the bell around here./The bell... has rung...|Recess... is over.../Headmistress Bacchetta!"),
'colombella':('Gran Colombella','illusionista da crociera','m','flamboyant velvety cruise ship illusionist',
"Voilà!|Hop!|Et voilà!|Pesca una carta!|Sparito!/Carta Magica!|Scomparsa!|Levitazione!|Guardate le mie mani!|Niente trucco!/Oh, le mie colombe!|Ahi!|Il cilindro no!|Che sgarbo!|Questo non era nel numero!/Gran Finale!|E ora, signore e signori, il gran finale!/Ora lo vedi, ora dormi.|Niente trucco, solo lividi.|Il coniglio ringrazia./Il trucco... è svanito...|Cala... il mantello.../Gran Colombella!",
"Voilà!|Hop!|Et voilà!|Pick a card!|Gone!/Magic Card!|Vanishing Act!|Levitation!|Watch my hands!|No tricks!/Oh, my doves!|Ouch!|Not the top hat!|How rude!|That wasn't in the act!/Grand Finale!|And now, ladies and gentlemen, the grand finale!/Now you see it, now you sleep.|No tricks, only bruises.|The rabbit says thanks./The trick... has vanished...|Drop... the cape.../The Great Colombella!"),
'nina':('Nina Turbina','pilota acrobatica','f','reckless cheerful stunt pilot woman',
"Decollo!|Virata!|Vai!|Quota!|Allacciati!/Picchiata!|Giro della Morte!|Elica Rovente!|Motori al massimo!|Tenetevi forte!/Turbolenza!|Ahi!|Perdo quota!|La mia ala!|Accidenti!/Squadriglia Acrobatica!|Tutti in volo!/Atterraggio perfetto. Il tuo un po' meno.|Grazie per aver volato con me.|Dal cielo sembravi già steso./Mayday... mayday...|Carburante... finito.../Nina Turbina!",
"Take off!|Bank left!|Go!|Climb!|Buckle up!/Nosedive!|Loop the Loop!|Blazing Propeller!|Full throttle!|Hold on tight!/Turbulence!|Ouch!|I'm losing altitude!|My wing!|Damn!/Aerobatic Squadron!|Everybody fly!/Perfect landing. Yours, not so much.|Thanks for flying with me.|From up there you already looked flat./Mayday... mayday...|Out... of fuel.../Nina Turbina!")}
usate={p[0] for p in C.P.values()};lib=[n for n in C.VID if n not in usate];print('voci libere',lib)
VOCE=dict(otto='Emmett',pino='Alden',bacchetta='Opal',nina='Tallulah',colombella='Julian')
VOCE.update(json.load(open('nuovi_voci.json')) if __import__('os').path.exists('nuovi_voci.json') else {})
T=[['shouting'],['shouting powerfully'],['in pain'],['screaming battle cry'],['smug'],['exhausted, weak'],['proudly announcing']]
G={};R=[]
E=json.load(open('inglese.json'))
for b in E['voci']:
    for q in b:
        if q['index'] in(130,131,132,133,134,135,137,139):R.append(q)
for a,(i,(n,m,sx,ind,it,en)) in enumerate((i,N[i]) for i in('otto','pino','bacchetta','nina','colombella')):
    for base,k,g,acc in((150,'p_',[x.split('|') for x in it.split('/')],', Italian accent'),(170,'e_',[x.split('|') for x in en.split('/')],''),(160,'v_',C.VERSI[sx],'')):
        TT=C.TV if k=='v_' else None;d=[]
        for q,gr in enumerate(g):
            for z,t in enumerate(gr):tag=TT[q][z] if TT else T[q][0];d.append((f'[{ind}{acc}] ' if not z and q in(0,2,4) else '')+f'[{tag}] {t}')
        assert k=='v_' or [len(x) for x in g]==[5,5,5,2,3,2,1],(i,k,[len(x) for x in g])
        G[str(base+a)]=[k+i,g];R.append({'index':base+a,'params':{'model':'elevenlabs_v4','prompt':f'{i} {k}','dialogue':[{'text':' [long pause] '.join(d),'voice_type':'preset','voice_id':C.VID[VOCE[i]]}]}})
json.dump({'schede':{i:dict(nome=v[0],mestiere=v[1],sesso=v[2],indole=v[3],voce=VOCE[i]) for i,v in N.items()},'gruppi':G,'voci':[R[i:i+5] for i in range(0,len(R),5)]},open('nuovi.json','w'),ensure_ascii=False,indent=0)


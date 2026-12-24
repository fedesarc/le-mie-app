# copioni e richieste per voci, effetti e texture di Botte! HD
import json,sys,re
sys.path.insert(0,'/home/claude/voci');from battute import B,GM
R={c['id']:c for c in json.load(open('/home/claude/voci/ros.json'))}
VID=dict(l.split('=') for l in """Julian=95429266-c0ac-4137-a209-63b8812b0f23
Emmett=3c7d32be-0182-5c5e-aa6a-663409bfbb26
Tallulah=f32c8f51-449e-4ddf-bdf7-1527e11df917
Alden=fec5acae-d801-5761-8d2c-4c2c75db3e2a
Opal=66f35c82-2088-55eb-a0aa-7bf715dc03b7
Grady=e2a2d2e6-9ed2-59cd-82af-feaa27f8a678
Archie=bd072316-f77c-588b-b6e5-e46b9b03d008
Fraser=6705e465-7b52-5915-a1d8-b1222885e01d
Benji=e6f9b893-51b1-51d3-afe9-9e0482cb7ac1
Celine=57ccb351-84d7-54ba-afd4-26b566ca6023
Cillian=d8ba9f14-8a24-44db-932b-99e16c45bd32
Giselle=9d3128b8-dd25-5158-9bdb-2e69ac8998b9
Helena=3c2b83c0-2e0a-5ae8-998a-a5fe71b7eccd
Dylan=b847bc29-f184-583a-8ad9-d1f1e16d1a60
Raina=1c3a4775-9afb-52c1-a2bf-b6543231a9a1
Livia=984ddbed-83d3-5388-84ce-02fe6c24befa
Desmond=563f728c-e249-5a85-97ab-8461e8c09da6
Kaia=bb9db352-f345-59f3-90b3-fa9432bcff91
Vera=0c51919f-0756-5f8d-8169-026a339d8fd7
Arthur=30fc8796-ceb6-4a66-b3a7-4a145ef7f346
Jasper=a7b8abe9-47f1-553e-a9df-87945a7e5bc8
Knox=195e386a-cb61-5c1b-a53b-0e2f0669c408
Barrett=d603a8cd-3fe1-55e0-9245-617a2589131e
Landon=dc1c0a41-53cd-53af-aec5-ab637840505f
Miles=e18664a7-ee4f-5273-acf8-533eb24cd366
John=6b528d43-c056-4a2f-9d82-1591a7ba13b0
Naomi=caeba733-3c17-43db-863e-69c7025512cd
Onyx=8911390e-4b59-459b-ba84-19010917e1df
Bram=549ff70a-3ee7-4f04-a4d9-89a24fab7709
Pixie=0178ef57-ada4-43d9-992b-8d9221045bb4
Remy=b9c5c5db-4eb7-468a-a0b7-d06423af0335
Marcus=6f98d3dd-324f-4845-8c28-c1d1647a06cd
Marisol=75e72cd5-011b-4130-a474-e8b1ab341f04
Roxie=f6448975-768e-4327-b932-1b7c973d58e9
Brooks=c2acff45-84b2-4974-892d-89fa2d4e5598
Gideon=1ad38ba4-9cc4-4f2f-9fde-b0fefdf67ae5
Mabel=fa64fba4-ad02-405e-99d0-1f085d87c706
Sterling=dc382508-c8bd-443c-8cb2-46e57b8d2e6f
Harrison=573e5163-59b3-4926-aab1-951ef2985f81
Imogen=3811e986-0891-47cf-a1f5-78a1d62a547a
Alistair=d9d5c263-f84e-4752-97b5-3750fcc6fd2f
Sloane=b57b22a0-f287-405b-bc82-6f08f5e6bb1f
Caspian=ef70cc83-3015-4bad-9359-0ea968c43ec0
Mark=27c04473-84a9-4b60-a41f-c8e8458bd4f1
Vesper=c3204739-4084-41a3-9dc5-c805b307ec18
Orion=ed69c516-92d2-4b30-a967-617737a342e5
Andre=f1e8226e-2248-4d5f-b43c-0a79e9949dbf
Vlad=e5666b9c-99a2-4fac-8b4e-abee078b186d
Elena=ca83ca7f-c186-493d-bd69-0d765fa861b2
Nora=d081b915-6623-4a44-bacf-80d0f1c90a03
Sienna=41023a48-71ab-478a-bea7-c7b5a78f6b36
Bob=ca12fd00-218c-5198-b10c-7d36e768c12c
Jake=76fe86d8-bf3a-5ed8-ba52-f793b29cf71f""".split('\n'))
# personaggio: (voce, indole per la recitazione)
P={'bruno':('Knox','gruff action stuntman'),'poltroni':('Harrison','pompous old politician'),'fulvia':('Giselle','melodramatic theatre diva'),'kevin':('Archie','hyper young influencer'),'furio':('Barrett','furious chef'),'nives':('Helena','dramatic weather presenter'),'rombo':('Onyx','deep voiced rapper'),'ada':('Vera','stern minister'),'tonino':('Dylan','excited football player'),'cavillo':('Alistair','smug lawyer'),'lola':('Roxie','bubbly pop star'),'teresa':('Mabel','feisty old grandmother'),'ercole':('Marcus','macho bodybuilder'),'max':('Gideon','over the top game show host'),'pixel':('Pixie','excited gamer girl'),'bislacco':('Caspian','theatrical magician'),'ringo':('Fraser','raspy rock singer'),'galassia':('Orion','mystic astrologer'),'gelida':('Celine','cold haughty countess'),'gino':('Bob','old retired boxer'),'mattonella':('Naomi','fierce karate master'),'olaf':('Bram','booming viking'),'katia':('Sloane','tough construction foreman woman'),'nevio':('Miles','energetic skier'),'cerotti':('Livia','brisk doctor'),'tex':('Brooks','slow western sheriff'),'wanda':('Marisol','passionate dancer'),'ciro':('Jasper','frantic reporter'),'greta':('Vesper','bored sarcastic critic'),'remo':('Grady','old fisherman'),'zoe':('Kaia','club dj'),'lavastov':('Mark','flat monotone robot'),'zorp':('Benji','weird squeaky alien'),'mascella':('Remy','sly cat'),'mannaggia':('Vlad','growling werewolf'),'costola':('Cillian','spooky skeleton'),'piumino':('Desmond','huge gentle yeti'),'brace':('Raina','fiery dragon girl'),'tentacoli':('Arthur','bubbling pedantic professor'),'direttore':('Sterling','menacing powerful boss'),
'm1':('Landon','fighter'),'m2':('John','fighter'),'m3':('Jake','young fighter'),'m4':('Andre','deep voiced fighter'),'f1':('Elena','female fighter'),'f2':('Nora','female fighter'),'f3':('Sienna','young female fighter'),'f4':('Imogen','stern female fighter')}
TIT={'poltroni':'Onorevole Poltroni!','cavillo':'Avvocato Cavillo!','cerotti':'Dottoressa Cerotti!','tentacoli':'Professor Tentacoli!','rombo':'Emme Ci Rombo!','lavastov':'Lavastov tremila!'}
TG=[['shouting']*5,['shouting powerfully']*3+['shouting']*2,['in pain','angry','in pain','in pain','groaning'],['screaming battle cry','screaming triumphantly'],['smug','laughing','proud'],['exhausted, weak','dying voice'],['proudly announcing']]
def gruppi(i):
    if i in R:
        c=R[i];b=B[i];l,h,co,s,k=b[4:9];s=s.replace("/aʊˈuuuuu!","Auuuuuu!");return[l.split('|'),c['sp']+h.split('|'),co.split('|'),[c['su'],s],c['w'],k.split('|'),[TIT.get(i,c['n'])]]
    l,h,co,s,k,w=[x.split('|') for x in GM];return[l[:5],h,co[:5],s,w[:3],k[:2],[]]
VERSI={'m':[['Hah!','Hop!','Tah!','Hyah!','Eh!'],['Haaaah!','Yaaaah!','Uaaaah!','Raaaah!','Hoooop!'],['Uff!','Ahi!','Ugh!','Ohh!'],['Aaaaaaaah!','Uooooooh!'],['Ahahahah!','Eheheh!','Uhuuu!'],['Aaaargh...','Ohhhh...'],['Mh-hm!']],
'f':[['Hah!','Hop!','Tah!','Iah!','Eh!'],['Haaaah!','Yaaaah!','Kiaaai!','Uaaah!','Iiiaaah!'],['Ah!','Ahi!','Uh!','Ohh!'],['Aaaaaaaah!','Iaaaaaaah!'],['Ahahahah!','Ihihih!','Uhuuu!'],['Aaaah...','Ohhhh...'],['Mh-hm!']]}
VV={'mascella':[['Mao!','Mrau!','Pfff!','Miao!','Mr!'],['Miaaaao!','Mraaaau!','Miaaaauuu!','Grrraaau!','Maaaao!'],['Mau!','Miai!','Mrrau!','Pfff!'],['Miaaaaaaooooo!','Mraaaaaaauuuu!'],['Purrr purrr!','Mieheheh!','Mrrrow!'],['Miaaaaoo...','Mauuu...'],['Miao!']],
'mannaggia':[['Grr!','Rau!','Arf!','Wof!','Grah!'],['Graaaah!','Rauuuuh!','Auuuuu!','Raaaah!','Grrraaau!'],['Cai!','Arf!','Cai cai!','Uuh!'],['Auuuuuuuuuuu!','Grrraaaaaaah!'],['Auuu auuu!','Arf arf arf!','Eheheh!'],['Caaaiii...','Uuuuuh...'],['Grrrr!']],
'piumino':[['Uh!','Muh!','Ohr!','Brr!','Uah!'],['Uaaaargh!','Bruuuuh!','Roooooh!','Uuuuurgh!','Maaaaah!'],['Uuh!','Ohu!','Muuh!','Uoh!'],['Uaaaaaaaargh!','Roooooooooh!'],['Uh uh uh!','Oh oh oh!','Uaaah!'],['Uuuuuh...','Ohhhh...'],['Uh!']],
'lavastov':[['Bip!','Bzz!','Clac!','Tic!','Bop!'],['Biiiip!','Bzzzzzt!','Vruuuum!','Zuuuup!','Clang!'],['Bzzt!','Errr!','Clonk!','Bip bip!'],['Biiiiiiiiip!','Vruuuuuuuum!'],['Bip bip bip!','Ah. Ah. Ah.','Ding dong!'],['Biiiuuuu...','Bzzz...'],['Bip!']],
'zorp':[['Zi!','Blip!','Zop!','Wii!','Bla!'],['Zwiiiio!','Blibliblaaa!','Wuuuuiii!','Zoooorp!','Wiiiiah!'],['Iih!','Blo!','Wuuh!','Zork!'],['Zoooooorp!','Wuuuuuuiiiii!'],['Blih blih blih!','Zihihihi!','Wiiii!'],['Zooorp...','Bluuu...'],['Zorp!']]}
TV=[['short fighting grunt']*5,['loud attack yell']*5,['cries out in pain']*4,['screaming long battle cry']*2,['laughs','chuckles','cheering'],['long dying groan','weak groan'],['confident hum']]
def voce(i,v):
    n,ind=P[i];d=[];sx=R[i]['sx'] if i in R else i[0];g=(VV.get(i) or VERSI['f' if sx=='f' else 'm']) if v else gruppi(i);T=TV if v else TG
    for a,gr in enumerate(g):
        for b,t in enumerate(gr):d.append(f"[{ind}, Italian accent] [{T[a][b]}] {t}" if not b else f"[{T[a][b]}] {t}")
    return{'model':'elevenlabs_v4','prompt':f'{i} '+('versi' if v else 'battute'),'dialogue':[{'text':' [long pause] '.join(d),'voice_type':'preset','voice_id':VID[n]}]},g
if __name__=='__main__':
    ids=sorted(P,key=lambda i:['max','fulvia','olaf'].index(i) if i in('max','fulvia','olaf') else 9);L=[]
    for v in(0,1):
        for i in ids:p,g=voce(i,v);L.append((('v_' if v else 'p_')+i,p,g))
    O={'chiavi':[k for k,_,_ in L],'gruppi':{k:g for k,_,g in L}}
    # provino: i primi tre, poi blocchi da 6
    pr=[x for x in L if x[0][2:] in('max','fulvia','olaf')];al=[x for x in L if x not in pr];bl=[pr]+[al[i:i+6] for i in range(0,len(al),6)]
    O['voci']=[[{'index':O['chiavi'].index(k),'params':p} for k,p,_ in b] for b in bl]
    print(len(bl),'blocchi',sum(len(p['dialogue'][0]['text']) for _,p,_ in L),'caratteri');print(L[0][1]['dialogue'][0]['text'][:500]);json.dump(O,open('voci.json','w'),ensure_ascii=False,indent=0)

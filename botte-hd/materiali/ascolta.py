import sys
from taglia import *
for f,l in [('originali/cronista/italiano.mp3','it'),('originali/cronista/inglese.mp3','en'),('originali/battute_italiano/teresa_anziana.mp3','it')]:
    a=rd(f);a16=rd(f,16000);print(f,round(len(a)/44100,1))
    for x,y in pezzi(a,gap=.3):
        s=a16[int(max(0,x-.05)*16000):int((y+.08)*16000)];print(' ',round(x,2),round(y,2),scrivi(s,l),'f0',round(f0(s)))

# aiuti per sostituire blocchi interi nelle arene
import re
W='/home/claude/le-mie-app/botte-hd/web/js/'
class F:
    def __init__(s,n):s.n=W+n;s.t=open(s.n).read()
    def fine(s,i):
        # da una graffa aperta alla sua chiusa (salta stringhe e commenti)
        t=s.t;d=0;q=None;k=i
        while k<len(t):
            c=t[k]
            if q:
                if c=='\\':k+=2;continue
                if c==q:q=None
            elif t[k:k+2]=='//':k=t.index('\n',k)
            elif t[k:k+2]=='/*':k=t.index('*/',k)+1
            elif c in '\'"`':q=c
            elif c=='{':d+=1
            elif c=='}':
                d-=1
                if d==0:return k+1
            k+=1
    def uno(s,a):
        assert s.t.count(a)==1,(s.n,s.t.count(a),a[:90])
        return s.t.index(a)
    def r(s,a,b):s.uno(a);s.t=s.t.replace(a,b)
    def blocco(s,a,b):
        # a = inizio (con la prima graffa dentro o subito dopo); sostituisce fino alla graffa chiusa
        i=s.uno(a);e=s.fine(s.t.index('{',i));v=s.t[i:e];s.t=s.t[:i]+b+s.t[e:];return v
    def tra(s,a,z,b):
        # da a (compreso) a z (escluso)
        i=s.uno(a);e=s.t.index(z,i+1);v=s.t[i:e];s.t=s.t[:i]+b+s.t[e:];return v
    def w(s):open(s.n,'w').write(s.t)

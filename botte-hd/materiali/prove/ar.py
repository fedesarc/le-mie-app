import re,sys,glob
W='/home/claude/le-mie-app/botte-hd/web/js/'
def ar(a):
    for f in sorted(glob.glob(W+'tre-luoghi*.js')):
        t=open(f).read();m=re.search(r'^ '+a+r'\(A\)\{',t,re.M)
        if m:
            e=re.search(r'^ \w+\(A\)\{|^\}\);',t[m.end():],re.M);return f,t[m.start():m.end()+(e.start() if e else len(t))]
if __name__=='__main__':
    n=int(sys.argv[1])
    for a in sys.argv[2:]:
        f,b=ar(a);print('==',a,f.split('/')[-1])
        for i,l in enumerate(b.split('\n')):print(i,len(l),l[:n])

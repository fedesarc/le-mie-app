D='/home/claude/le-mie-app/botte-hd/web/js/'
def cut(n,a,b,r):
    s=open(D+n).read();i=s.index(a);e=s.index(b,i);s=s[:i]+r+s[e:];open(D+n,'w').write(s)
def rep(n,a,b):
    s=open(D+n).read();assert a in s,(n,a);open(D+n,'w').write(s.replace(a,b))
cut('tre-luoghi3.js',"yield;A.tavolinoV(900,-400,78,60)","\n","yield;A.ogg('tavolinov',900,-1,-400,122,0);")
cut('tre-luoghi7.js',"yield;const anf=(x,z,s,c,ry,rotta)=>","\n","yield;for(const[x,z,h,r,o]of[[560,-400,152,.3],[622,-436,118,1.4],[1236,-400,152,-.4],[1172,-430,104,.9,1]])A.ogg('anfora',x,o?30:-2,z,h,r,o?{rx:1.42,rz:.5}:{});")
# basalto
rep('tre-luoghi10.js',"['massovulc4',560,-600,110,0],['massovulc4',1250,-620,116,1],","")
rep('tre-luoghi10.js',"A.scoglio(k,x,-60,z,h,g);","A.scoglio(k,x,-60,z,h,g);yield;for(const[x,z,h,r]of[[545,-600,150,.2],[1262,-615,165,2.4],[-250,-470,230,-.3],[2060,-480,240,.9]])A.ogg('basalto',x,-52,z,h,r,{brace:1});")
cut('tre-luoghi11.js',"yield;const fr=(k,x,y,zz,i)=>","yield;A.gocce(50","yield;for(const[x,r]of[[668,.5],[900,.42],[1132,.5]])A.ogg('fruttam',x,-2,z+10,168,r);")
rep('tre-luoghi11.js',"A.ogg('cassamarket',x,-1,z,150,Math.PI/2)","A.ogg('cassamarket',x,-1,z,150,-.9)")

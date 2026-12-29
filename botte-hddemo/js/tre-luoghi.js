// ---------- Tre dimensioni: le 24 arene ----------
const TT=(g,s,x,y,px,c,al='center',st='900',fo='Titolo,Impact')=>{g.font=`${st} ${px}px ${fo}`;g.textAlign=al;g.fillStyle=c;g.fillText(s,x,y)};
const nuvole=(g,w,h,c,n,y0,y1,s=1)=>{g._nu={c,n,y0,y1,s}}; // le disegna Arena3.cielo (tre-gente.js)
const stelle3=(g,w,h,n)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(255,${235+caso(i)*20|0},${210+caso(i+1)*45|0},${.3+caso(i+2)*.7})`;const r=.5+caso(i+5)*1.1;g.beginPath();g.arc(caso(i*2.3)*w,caso(i*3.7)*h,r,0,TAU);g.fill()}};
const notte=(L,c='#8fb0ff',i=1.5)=>Object.assign(L,{sole:[c,i,[-500,900,500]],cielo:['#5a6cae','#2a2034',.9],contro:['#ff9a5a',.8],env:['#1c2036','#8fb0ff','#ff9a5a','#120e16']});
const ARENE3={
 };
const this_r=A=>A.r();

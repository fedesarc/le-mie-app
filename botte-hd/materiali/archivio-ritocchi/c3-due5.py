exec(open('/home/claude/c3/due1.py').read().split("ed('rilievo.js'")[0])
ed('figura.js',[("gin:l>d*.9&&b[1]>l*.2}","gin:l>d*.9&&b[1]>-l*.12}")])
ed('rilievo.js',[
("uniform sampler2D C,N,M,T;","uniform sampler2D C,N,M,T,K;"),
("float hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y);}\nfloat vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}","float vn(vec2 p){return texture2D(K,p/64.).a;}"),
("vec3 te=texture2D(T,bg>.5?u/ts:u/64.).rgb;","vec3 te=bg>.5?texture2D(T,u/ts).rgb:texture2D(K,u/64.).rgb;"),
("gl.bindTexture(gl.TEXTURE_2D,ft?this.foto(ft):this.tess());gl.uniform1i(p.u('T'),3);","gl.bindTexture(gl.TEXTURE_2D,this.tess());gl.uniform1i(p.u('K'),3);if(ft){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.foto(ft))}gl.uniform1i(p.u('T'),ft?4:3);"),
(" Si ripetono senza giunture"," Trasparenza: rumore morbido. Si ripetono senza giunture"),
("D[i+3]=255}","{const X=x>>2,Y=y>>2,q=t=>t*t*(3-2*t),a=q((x&3)/4),b=q((y&3)/4),V=(p,q)=>R[((q&63)*n)+(p&63)+n*70];D[i+3]=255*lerp(lerp(V(X,Y),V(X+1,Y),a),lerp(V(X,Y+1),V(X+1,Y+1),a),b)}}"),
])

// All drawing happens in these shaders. Coordinates: x 0..1 left to right, y 0..1 top to bottom. A = width / height.
const GLSL = (() => {
  const HEAD = `precision highp float; varying vec2 vUv; uniform float uT,uA;
    float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){return (vn(p)*.54+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.18);}
    float sq(float x){return x*x;}
    vec2 P(){return vec2(vUv.x,1.-vUv.y);}
    vec4 T2(sampler2D t,vec2 p){return texture2D(t,vec2(p.x,1.-p.y));}
    vec2 cov(vec2 p,float ta,float ba,vec2 f){ return ta>ba?vec2((p.x-f.x)*ba/ta+f.x,p.y):vec2(p.x,(p.y-f.y)*ta/ba+f.y); }
    float wav(float x,float s){return sin(x*3.8+s*1.7)*.5+sin(x*8.2+s*2.9)*.3+sin(x*17.+s*4.1)*.12;}`;
  const wrap = b => HEAD + b;
  // the opening. First frame: the site behind reeded glass (uSoft). The glass clears (uClear) and a line of light runs along the real pillars (uL1).
  // The light then redraws itself as the outline of the room (uL2), and the room appears where it passes (uBuild); last, only the light fades (uGlow).
  // uL*: red = the line, green = its glow. uO*: red = how far along its line a point is, green = when the light has reached that place, blue = red, softened for the glow.
  const room = wrap(`uniform sampler2D uSteel,uRoom,uSoft,uL1,uL2,uO1,uO2; uniform float uDraw1,uOff1,uDraw2,uClear,uBuild,uGlow;
    float met(sampler2D o,vec2 q,float k){ return smoothstep(0.,.22,k*1.23-T2(o,q).g); }
    vec3 led(vec2 l,vec4 o,float dr,float off){ float on=smoothstep(0.,.05,dr*1.06-o.r)*(1.-smoothstep(0.,.05,off*1.06-o.r)),h=smoothstep(-.05,.16,dr*1.2-o.b)*(1.-smoothstep(-.05,.16,off*1.2-o.b)); return vec3(l.r*on,l.g*h,l.g*h*exp(-sq((dr*1.06-o.b)*9.))*step(dr,.999)); }
    void main(){ vec2 p=P(),q=cov(p,.4618,uA,vec2(.4,.5)); vec3 c;
      if(uBuild<1.){ c=T2(uSteel,q).rgb; if(uClear<1.){ float r=fract(q.x*15.)-.5; vec2 g=vec2(q.x-r*.105,q.y+r*r*.02); vec3 s=T2(uSoft,g).rgb; s=mix(vec3(dot(s,vec3(.3,.59,.11))),s,1.22)*(.80+.34*(r+.5))+.10*smoothstep(.40,.5,r); c=mix(s,c,uClear); } }
      if(uBuild>0.) c=mix(c,T2(uRoom,q).rgb,met(uO2,q,uBuild));
      if(uGlow>0.){ vec3 l=vec3(0.); if(uOff1<1.) l=led(T2(uL1,q).rg,T2(uO1,q),uDraw1,uOff1); if(uDraw2>0.) l=max(l,led(T2(uL2,q).rg,T2(uO2,q),uDraw2,0.)); if(uBuild>0.&&uBuild<1.) l.b=max(l.b,l.g*exp(-sq((uBuild*1.2-T2(uO2,q).b)*7.))*2.); l*=uGlow; c=c*(1.-.42*l.g)+l.r*vec3(1.1,.95,.78)+l.g*vec3(1.,.50,.17)*.62+l.b*vec3(1.,.7,.4)*.45; }
      gl_FragColor=vec4(c,1.); }`);
  // an element: one finished picture. uMap = where the screen looks on it (left, top, width, height)
  const plate = wrap(`uniform sampler2D uPic; uniform vec4 uMap; void main(){ gl_FragColor=vec4(T2(uPic,uMap.xy+P()*uMap.zw).rgb,1.); }`);
  // ---- the finger-pulled reel: three neighbouring photos melted together; uS in screen heights
  const reel = wrap(`uniform sampler2D i0,i1,i2,z0,z1,z2,uBef; uniform vec3 uOn,uTa; uniform float uK,uS,uV,uHold,uHs,uBa; uniform vec2 uHp; uniform vec3 uBg,uFx; uniform float uBf; const float PI_=1.18,OV=.18,HH=1.36;
    vec3 ph(sampler2D t,sampler2D z,float ta,float k,vec2 p,float ry,float fx){ vec2 f=vec2(fx,.5); float vy=ry-OV; vy=vy<0.?-vy:vy>1.?2.-vy:vy; vec2 u=(vec2(p.x,vy)-.5)*.95+.5; vec2 c=cov(u,ta,uA,f); float d=T2(z,c).r-.45; c+=d*vec2((fx-.5)*.06,uV*.05); return T2(t,c).rgb; }
    void main(){ vec2 p=P(); float y=p.y+uS; vec3 c=uBg; float ry,m,n=fb(vec2(p.x*3.4,y*3.4/uA*.46)+3.);
      ry=y-uK*PI_+OV; if(uOn.x>.5&&ry<HH){ c=ph(i0,z0,uTa.x,uK,p,ry,uFx.x); }
      ry=y-(uK+1.)*PI_+OV; if(uOn.y>.5&&ry>0.&&ry<HH){ m=smoothstep(.34,.62,ry/OV*1.2-.12+(n-.5)*.9); c=mix(c,ph(i1,z1,uTa.y,uK+1.,p,ry,uFx.y),m); }
      ry=y-(uK+2.)*PI_+OV; if(uOn.z>.5&&ry>0.&&ry<HH){ m=smoothstep(.34,.62,ry/OV*1.2-.12+(n-.5)*.9); c=mix(c,ph(i2,z2,uTa.z,uK+2.,p,ry,uFx.z),m); }
      float last=uK+(uOn.z>.5?2.:uOn.y>.5?1.:0.); float en=(y-(last*PI_+1.))/OV; c=mix(c,uBg,smoothstep(.3,.8,en+(n-.5)*.7));
      if(uHold>.001){ ry=y-uHs*PI_; vec2 q=vec2(p.x-uHp.x,(p.y-uHp.y)/uA); float r=length(q)+(n-.5)*.16; float k=1.-smoothstep(uHold*2.6-.12,uHold*2.6,r); k*=step(-.02,ry)*step(ry,1.02); vec2 u=vec2(p.x,clamp(ry,0.,1.)); vec3 b=T2(uBef,cov(u,uBa,uA,vec2(uBf,.5))).rgb; float e=exp(-sq((r-uHold*2.6+.06)*22.))*(1.-smoothstep(.75,1.,uHold)); c=mix(c,b,k)+vec3(1.,.85,.62)*e*.55*step(0.,ry); }
      gl_FragColor=vec4(c,1.); }`);
  // ---- between places: a = where we were, b = where we go, k = 0..1
  // One movement everywhere: the next picture rises softly from below. Only the edge takes after the element:
  // 0 water, a long wave with a thin gold line; 1 earth, a layer of rock; 2 fire, slanting light; 3 air, cloud. 4 = into a project: its opening (uG) grows until its photo fills the screen.
  const pass = wrap(`uniform sampler2D a,b; uniform float k,uMode; uniform vec4 uG;
    vec3 A(vec2 p){return T2(a,p).rgb;} vec3 B(vec2 p){return T2(b,p).rgb;}
    void main(){ vec2 p=P(),q=vec2(p.x,p.y/uA); vec3 c;
      if(uMode>3.5){ vec2 lo=mix(uG.xy,vec2(-.02),k),hi=mix(uG.zw,vec2(1.02),k),m=(lo+hi)*.5,r=(hi-lo)*.5; float z=max(max(r.x,r.y)*1.923,.001); vec2 v=vec2(p.x-m.x,(p.y-m.y)/uA),e=vec2(r.x,r.y/uA); float rd=mix(min(e.x,e.y)*.55,.05,k); vec2 o=abs(v)-e+rd; float d=length(max(o,0.))+min(max(o.x,o.y),0.)-rd;
        float w=mix(.05,.004,smoothstep(0.,.6,k)); c=mix(A(p)*(1.-.5*k),B((p-m)/z+.5),(1.-smoothstep(-w,0.,d))*smoothstep(0.,.22,k)); }
      else { float h=1.-p.y,s,w; if(uMode<.5){ s=sin(p.x*4.6+.9)*.045; w=.012; } else if(uMode<1.5){ s=(fb(vec2(q.x*2.2+q.y*.5,3.))-.5)*.20+p.x*.07+(fb(q*9.)-.5)*.018; w=.012; } else if(uMode<2.5){ s=p.x*.42; w=.42; } else { s=(fb(q*2.6+7.)-.5)*.55; w=.34; }
        float d=mix(-.10-w,1.52,k)-h-s+(uMode<1.5?0.:.0)-.0; float m=smoothstep(0.,w,d); c=mix(A(p+vec2(0.,.018*k)),B(p-vec2(0.,.022*(1.-k))),m);
        if(uMode<.5) c+=vec3(1.,.72,.38)*(exp(-sq((d-w*.5)/.0035))*.75+exp(-abs(d)/.03)*.10)*smoothstep(0.,.05,k)*(1.-smoothstep(.95,1.,k));
        else if(uMode<1.5) c*=1.-.45*exp(-max(0.,-d)/.025)*(1.-m);
        else if(uMode<2.5) c+=vec3(1.,.55,.22)*m*(1.-m)*.55; }
      gl_FragColor=vec4(c,1.); }`);
  return { room, plate, reel, pass };
})();

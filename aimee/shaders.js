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
    float wav(float x,float s){return sin(x*3.8+s*1.7)*.5+sin(x*8.2+s*2.9)*.3+sin(x*17.+s*4.1)*.12;}
    uniform sampler2D uVid; uniform float uIn; float op(float i){ float t=clamp(uIn-.35-i*.16,0.,1.); return 1.-(1.-t)*(1.-t)*(1.-t); }
    vec3 vid(vec2 p){ return T2(uVid,cov(p,.5625,uA,vec2(.5))).rgb; }
    float caus(vec2 q){float a=fb(q*3.+uT*.05),b=fb(q*3.6-uT*.04+9.);float c=abs(sin((a*8.+b*6.)*3.14)),d=abs(sin((b*7.-a*5.+.3)*3.14));return pow(1.-c,5.)*.7+pow(1.-d,5.)*.6;}
    vec3 waterCol(vec2 p){vec2 q=vec2(p.x,p.y/uA);return mix(vec3(.09,.32,.38),vec3(.03,.14,.20),p.y)+caus(q)*vec3(.27,.51,.47)*.5;}
    vec3 soil(vec2 p){vec2 q=vec2(p.x,p.y/uA);return vec3(.29,.20,.15)*(.8+.45*fb(q*14.))+(h2(q*700.)-.5)*.06;}
    // an arched patch of light, positive inside. f = centre x, top y, width, height; sk = how far the sun leans it
    float arch(vec2 p,vec4 f,float sk){ float x=p.x-f.x+((p.y-f.y)/f.w-.5)*sk,r=f.z*.5,ty=(p.y-f.y)/uA; float d=ty<r?r-length(vec2(x,ty-r)):r-abs(x); return min(d,(f.y+f.w-p.y)/uA); }`;
  const wrap = b => HEAD + b;
  const room = wrap(`uniform sampler2D uSteel,uRoom,uLines; uniform float uDraw,uFill,uMenu,uVeil,uHear,uEnd; uniform vec4 uHot;
    float el(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.62,1.35,length((p-c)/r));}
    // listening: three slow rings of light pass through the empty room, bending it slightly as they go
    void main(){ vec2 p=P(),q=cov(p,.4618,uA,vec2(.4,.9)); float n=fb(q*vec2(3.,6.5)),hr=0.; if(uHear>0.){ vec2 hv=(q-vec2(.42,.47))*vec2(1.,1.35); float hl=length(hv)+1e-4,x,g; for(int i=0;i<3;i++){ x=uHear*1.75-float(i)*.30; g=exp(-sq((hl-x)*15.))*step(0.,x)*smoothstep(0.,.12,x)*exp(-x*.7); hr+=g; q+=hv/hl*g*.012; } hr*=1.-smoothstep(.86,1.,uHear); }
      vec3 st=T2(uSteel,q).rgb; if(uVeil>0.){ vec2 z=mix(q,(q-vec2(.40,.52))*.94+vec2(.40,.52),uVeil); st=mix(st,texture2D(uSteel,vec2(z.x,1.-z.y),5.2*uVeil).rgb,min(1.,uVeil*3.)); float r=length((q-vec2(.42,.47))*vec2(1.45,.85)); float br=.92+.08*sin(uT*.9); st=mix(st,st*st*vec3(.62,.42,.40)+vec3(.05,.012,.008),uVeil*.92); st+=uVeil*(vec3(1.,.82,.55)*exp(-r*r*(17./br))*.95+vec3(.95,.46,.20)*exp(-r*r*(4.6/br))*.50); } vec2 lg=T2(uLines,q).rg*(1.-uVeil); float ln=lg.x;
      vec2 o=vec2(0.); o.x+=sin(q.y*330.+uT*2.6)*.0016*el(q,vec2(.38,.59),vec2(.2,.07)); o.x+=sin(q.y*11.+uT*1.1)*.007*el(q,vec2(.72,.45),vec2(.13,.17)); o.x+=sin(q.y*30.+uT*.9)*.0025*el(q,vec2(.12,.72),vec2(.2,.14));
      vec3 rm=T2(uRoom,q+o).rgb;
      float r1=length(vec2(q.x-.4,(q.y-.5)*.9))+(n-.5)*.25; float dr=smoothstep(r1-.12,r1+.12,uDraw*1.05);
      float r2=length(vec2((q.x-.38)*1.25,(q.y-.45)*.8))+(n-.5)*.24; float fi=smoothstep(r2-.09,r2+.09,uFill*1.05-.05);
      float tip=exp(-sq((r1-uDraw*1.05)*14.))*step(.001,uDraw)*step(uDraw,.999);
      vec3 c=st*mix(1.,.74,dr)+((ln*vec3(1.15,1.,.78)+lg.y*vec3(1.,.55,.25)*.7)*(dr+tip*1.6)*(.85+.15*sin(uT*6.+q.y*40.)))*(1.-fi);
      c+=vec3(1.,.80,.52)*hr*.42; c+=vec3(.5,.42,.3)*uFill*(1.-fi)*exp(-sq((r2-uFill)*3.2))*.55; c=mix(c,rm,fi);
      if(uMenu>0.){ vec4 e=vec4(el(q,vec2(.38,.55),vec2(.24,.16)),el(q,vec2(.15,.86),vec2(.2,.12)),el(q,vec2(.42,.765),vec2(.24,.085)),el(q,vec2(.71,.44),vec2(.13,.2)));
        vec4 b=.9+.16*sin(uT*1.5+vec4(0.,1.6,3.1,4.7)); float s=clamp(dot(e,b+uHot*.35),0.,1.35); c=mix(c,mix(c*vec3(.42,.44,.5),c*1.14,s),uMenu); }
      // the ending: the finished room dissolves into the same warm light the invitation opened with
      if(uEnd>0.){ c=mix(c,texture2D(uRoom,vec2(q.x,1.-q.y),5.4*uEnd).rgb,min(1.,uEnd*2.6)); float r=length((p-vec2(.56,.26))*vec2(1.,.75)); vec3 rv=T2(uVid,vec2(cov(p,.5625,uA,vec2(.5)).x,clamp((p.y-.40)/.60,.002,.998)*.60+.17)).rgb; rv=mix(rv,rv*rv*(3.-2.*rv),.45)*1.30; c=mix(c,rv,smoothstep(.12,.95,uEnd)); c+=vec3(1.,.62,.32)*sin(uEnd*3.1416)*.55*exp(-r*r*5.); }
      gl_FragColor=vec4(c,1.); }`);
  const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('\n');
  // Water: the river film, then the whirls (uTwo, from ElevenLabs) rise in it and keep turning. Each photo is held in the calm middle of one.
  const water = wrap(`uniform sampler2D t0,t1,t2,t3,t4,uTwo; uniform vec3 uD[5]; uniform float uAs[5]; uniform vec3 uR[6];
    vec2 rip(vec2 q){ vec2 o=vec2(0.); for(int i=0;i<6;i++){ vec2 d=q-uR[i].xy; float l=length(d)+1e-4,a=uR[i].z; o+=d/l*sin((l-a*.42)*46.)*exp(-sq((l-a*.42)*8.))*exp(-a*1.5)*.02; } return o; }
    vec2 turn(vec2 d,float a){ float s=sin(a),c=cos(a); return vec2(c*d.x-s*d.y,s*d.x+c*d.y); }
    // the plate, wound around every centre by angle a (strongest near the middle, nothing far away)
    vec3 wind(vec2 q,float a){ vec2 o=q,d; float r; ${list(5, i => `d=q-vec2(uD[${i}].x,uD[${i}].y/uA); r=length(d)/(uD[${i}].z*2.1); if(r<1.) o+=turn(d,a*sq(1.-r*r))-d;`)} return T2(uTwo,cov(vec2(o.x,o.y*uA),.5625,min(uA,.5625),vec2(.5))).rgb; }
    void main(){ vec2 p=P(); vec2 q=vec2(p.x,p.y/uA); vec2 rp=rip(q); q+=rp; float all=smoothstep(.0,.9,uIn);
      vec3 c=vid(vec2(q.x,q.y*uA)); vec3 sun=c;
      if(all>0.){ float f1=fract(uT*.10),f2=fract(uT*.10+.5); vec3 w=mix(wind(q,(f1-.5)*1.5),wind(q,(f2-.5)*1.5),abs(f1*2.-1.)); w*=mix(vec3(1.),clamp(.72+sun*.9,.75,1.35),.45); c=mix(c,w,all); }
      c+=length(rp)*7.*vec3(.95,.75,.6);
      vec2 d; float r,R,a,k,e; vec3 im;
      ${list(5, i => `R=uD[${i}].z*(.55+.45*op(${i}.)); d=q-vec2(uD[${i}].x,uD[${i}].y/uA); r=length(d); if(r<R*1.3&&uIn>.3){ a=atan(d.y,d.x); e=r/R+(fb(vec2(cos(a+r/R*2.6-uT*.16),sin(a+r/R*2.6-uT*.16))*1.7+${i}.*3.)-.5)*.42; k=(1.-smoothstep(.78,1.10,e))*op(${i}.); d=turn(d,sq(smoothstep(.80,1.1,r/R))*.30); im=T2(t${i},cov(d/R*.446+.5,uAs[${i}],1.,vec2(.5))).rgb; c=mix(c,im,k); }`)}
      gl_FragColor=vec4(c,1.); }`);
  // Earth: the canyon film, then the same canyon parted into four hollows (uTwo, from ElevenLabs; uMask marks the hollows). uB = left, top, right, bottom of each.
  const earth = wrap(`uniform sampler2D t0,t1,t2,t3,uTwo,uMask,uStill; uniform vec4 uB[4]; uniform float uAs[4],uW[4]; uniform vec2 uPan;
    float lu(vec3 c){ return dot(c,vec3(.3,.55,.15)); }
    void main(){ vec2 p=P(),z=cov(p,.5625,min(uA,.5625),vec2(.5)); vec3 c=vid(p),pl=T2(uTwo,z).rgb,im; float d=9.,m=T2(uMask,z).r,k; vec2 u;
      ${list(4, i => `u=(z-uB[${i}].xy)/(uB[${i}].zw-uB[${i}].xy); d=min(d,length((u-.5)*vec2(.55,.42))+(1.-op(${i}.))*1.2);`)}
      // the moving sunlight of the film carries on over the parted rock
      float s=lu(T2(uVid,z).rgb)/max(.04,lu(T2(uStill,z).rgb)); pl*=mix(1.,clamp(s,.55,1.5),.8*(1.-m));
      c=mix(c,pl,1.-smoothstep(.55,.95,d-max(0.,uIn-.9)*2.));
      ${list(4, i => `u=(z-uB[${i}].xy)/(uB[${i}].zw-uB[${i}].xy); if(u.y>-.12&&u.y<1.12){ k=smoothstep(.25,.75,m)*smoothstep(.55,1.,op(${i}.)); im=T2(t${i},cov((u-.5)*(.96-uW[${i}]*.05)+.5,uAs[${i}],(uB[${i}].z-uB[${i}].x)*.5625/(uB[${i}].w-uB[${i}].y),vec2(.5+uPan.x*.${i + 3},.5+uPan.x*0.))).rgb; im*=mix(.62,1.+uW[${i}]*.14,smoothstep(.5,1.,m)); im=1.-(1.-im)*(1.-vec3(1.,.59,.24)*.30*smoothstep(.72,1.02,u.y+(u.x-.5)*(u.x-.5)*1.2)); c=mix(c,im,k); }`)}
      gl_FragColor=vec4(c,1.); }`);
  // Fire: the sunset room film, then the same room with four blazing arches (uTwo, from ElevenLabs; uMask marks the arches). The rays keep shifting.
  const fire = wrap(`uniform sampler2D t0,t1,t2,t3,uTwo,uMask; uniform vec4 uB[4]; uniform float uAs[4],uW[4],uLean;
    void main(){ vec2 p=P(),q=vec2(p.x,p.y/uA),z=(cov(p,.5625,min(uA,.5625),vec2(.5))-vec2(.5,.30))*.86+vec2(.5,.30); vec3 c=vid(p),pl=T2(uTwo,z).rgb,im; float m=T2(uMask,z).r,k,g=0.,w,b; vec2 u,v;
      ${list(4, i => `v=(z-vec2((uB[${i}].x+uB[${i}].z)*.5+uLean*.05,(uB[${i}].y+uB[${i}].w)*.5))*vec2(1.,1.78); w=exp(-length(v)*2.6)*op(${i}.); g+=(fb(v/(length(v)+1e-4)*2.6+vec2(${i}.*5.+uT*.13,uT*.09))-.5)*w+w*uW[${i}]*.35;`)}
      float l=dot(pl,vec3(.5,.4,.1)); g=clamp(g*2.2,-.38,.42)*smoothstep(.10,.5,l)*(1.-m); pl*=1.+g*mix(vec3(.62,1.12,1.2),vec3(1.,.62,.35),step(0.,g)); b=smoothstep(.05,1.1,uIn);
      c=mix(c,pl,b)+vec3(1.,.55,.18)*sin(b*3.1416)*.30*smoothstep(.2,.7,l);
      ${list(4, i => `u=(z-uB[${i}].xy)/(uB[${i}].zw-uB[${i}].xy); if(u.x>-.06&&u.x<1.06&&u.y>-.05&&u.y<1.05){ k=smoothstep(.2,.8,m); im=T2(t${i},cov((u-.5)*(.98-uW[${i}]*.06)+.5,uAs[${i}],(uB[${i}].z-uB[${i}].x)*.5625/(uB[${i}].w-uB[${i}].y),vec2(.5+uLean*.10,.5))).rgb*(1.+uW[${i}]*.14); w=min(min(u.x,1.-u.x)*.4,min(u.y,1.-u.y)); im=mix(vec3(1.,.62,.26),im,.25+.75*smoothstep(.45,1.,op(${i}.)))+vec3(1.,.55,.2)*exp(-max(0.,w)*34.)*.35; c=mix(c,im,k*smoothstep(.0,.35,op(${i}.))); }`)}
      vec2 gg=q*9.+vec2(uT*.05,-uT*.07); vec2 gi=floor(gg),gf=fract(gg)-.5; float h=h2(gi); vec2 of=vec2(h-.5,h2(gi+3.)-.5)*.7; c+=vec3(1.,.8,.5)*smoothstep(.045,.0,length(gf-of))*step(.62,h)*(.4+.4*sin(uT*1.3+h*40.))*.6*(1.-m*b);
      gl_FragColor=vec4(c,1.); }`);
  // a break in the clouds, positive inside. f = centre x, centre y, half width, half height
  const CLOUD = `float gap(vec2 p,vec4 f,float ph){ vec2 q=vec2(p.x,p.y/uA); return 1.-length((p-f.xy)/f.zw)+(fb(q*4.2+vec2(ph-uT*.035,ph*.7))-.5)*.62+(fb(q*13.+vec2(ph+uT*.05,ph))-.5)*.26; }
    vec3 puff(vec2 p,float ph){ vec2 q=vec2(p.x,p.y/uA); float a=fb(q*4.2+vec2(ph-uT*.035,ph*.7)),b=fb(q*4.2+vec2(ph-uT*.035+.10,ph*.7+.16)); return mix(mix(vec3(.33,.29,.52),vec3(.50,.27,.42),p.y),mix(vec3(.84,.74,.92),vec3(1.,.70,.58),smoothstep(.25,.95,p.y)),clamp(.62+(a-b)*2.6+(fb(q*13.+ph)-.5)*.35,0.,1.)); }`;
  // Air: the twilight film, then the clouds drift apart into four clearings (uTwo, from ElevenLabs; uMask marks them). Everything keeps floating.
  const air = wrap(`uniform sampler2D t0,t1,t2,t3,uTwo,uMask; uniform vec4 uB[4]; uniform float uAs[4],uW[4],uWd;
    void main(){ vec2 p=P(),q=vec2(p.x,p.y/uA),z=cov(p,.5625,min(uA,.5625),vec2(.5)); vec3 c=vid(p),im,mist; float d=9.,m,k; vec2 u;
      z+=(vec2(fb(q*2.2+vec2(uT*.05,3.)),fb(q*2.2+vec2(7.,uT*.045)))-.5)*vec2(.040,.022)+vec2(uWd*.05*(.4+p.y),0.);
      ${list(4, i => `u=(z-uB[${i}].xy)/(uB[${i}].zw-uB[${i}].xy); d=min(d,length((u-.5)*vec2(.5,.42))+(1.-op(${i}.))*1.2);`)}
      float n=fb(q*3.+vec2(uT*.06,0.)); k=1.-smoothstep(.35,1.05,d+(n-.5)*.5-max(0.,uIn-.8)*2.4); vec3 pl=T2(uTwo,z).rgb; c=mix(c,pl,k); float veil=1.-smoothstep(.16,.42,dot(pl,vec3(.5,.38,.12))); m=T2(uMask,z).r; mist=mix(vec3(.80,.70,.92),vec3(1.,.74,.62),p.y);
      ${list(4, i => `u=(z-uB[${i}].xy)/(uB[${i}].zw-uB[${i}].xy); if(u.y>-.1&&u.y<1.1&&u.x>-.1&&u.x<1.1){ im=T2(t${i},cov((u-.5)*(.96-uW[${i}]*.06)+.5,uAs[${i}],(uB[${i}].z-uB[${i}].x)*.5625/(uB[${i}].w-uB[${i}].y),vec2(.5,.55))).rgb*(1.+uW[${i}]*.10); im=mix(mist,im,smoothstep(.45,1.,op(${i}.))*mix(.35,1.,smoothstep(.45,.98,m))); im=mix(im,mist,smoothstep(.70,1.12,u.y+(fb(q*5.+vec2(uT*.09,${i}.))-.5)*.8)*.45); c=mix(c,im,smoothstep(.22,.85,m)*veil*k*smoothstep(.1,.8,op(${i}.))); }`)}
      gl_FragColor=vec4(c,1.); }`);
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
  const pass = wrap(CLOUD + `uniform sampler2D a,b,uTr; uniform float k,uMode; uniform vec4 uG; uniform vec2 uG2;
    vec3 A(vec2 p){return T2(a,p).rgb;} vec3 B(vec2 p){return T2(b,p).rgb;}
    void main(){ vec2 p=P(); vec3 c; vec2 q=vec2(p.x,p.y/uA);
      if(uMode<.5){ float l=mix(1.08,-.12,k)+wav(p.x+uT*.25,uT*.5)*.017; float u=smoothstep(-.003,.003,p.y-l); vec2 o=vec2(sin(p.y*62.+uT*3.)*.012,sin(p.x*17.+uT*2.)*.005)*(1.-smoothstep(.8,1.,k)); vec3 un=mix(A(p+o)*vec3(.36,.74,.92)+waterCol(p)*.45,B(p+o),smoothstep(.35,.85,k+(p.y-.5)*.2)); c=mix(A(p),un,u)+vec3(.78,.86,.84)*exp(-sq((p.y-l)/.0045))*.85*step(k,.999); }
      else if(uMode<1.5){ float e=mix(1.12,-.62,k); c=A(p); float n=fb(q*vec2(3.,2.)); float bb; vec3 tx; vec3 cs; for(int i=0;i<5;i++){ float fi=float(i); bb=e+wav(p.x*.8,6.+fi*.35)*.05+(n-.5)*.05+fi*.115; cs=i==0?vec3(.52,.36,.24):i==1?vec3(.69,.52,.36):i==2?vec3(.36,.24,.17):i==3?vec3(.59,.42,.29):vec3(0.); tx=i==4?B(p):cs*(.78+.42*fb(q*vec2(9.,24.)+fi))+(h2(q*600.)-.5)*.05; c*=1.-.4*exp(-max(0.,bb-p.y)/.018)*step(p.y,bb); c=mix(c,tx*(1.-.45*exp(-max(0.,p.y-bb)/.012)),smoothstep(-.0025,.0025,p.y-bb)); } }
      else if(uMode<2.5){ vec2 v=q-uG.xy; float n=fb(vec2(atan(v.y,v.x)*2.4,uT*.12)),r=length(v*vec2(1.,.6)); float d=k*2.3-.25-r*(1.12-n*.24); float i=smoothstep(0.,.34,d); c=mix(A(p)*mix(vec3(1.),vec3(1.22,.98,.74),smoothstep(-.7,0.,d)),B(p),i); c+=vec3(1.,.74,.40)*exp(-sq((d-.12)*4.2))*.85*smoothstep(0.,.12,k)*(1.-smoothstep(.9,1.,k)); }
      else if(uMode<3.5){ float n=fb(q*3.2+vec2(uT*.10+k*.8,1.))*.75+fb(q*9.+vec2(uT*.14+k,5.))*.25; float m1=smoothstep(0.,.42,k*2.7-.25-length((q-uG.xy)*vec2(1.,.62))*.95+(n-.5)*1.1); float m2=smoothstep(0.,.45,(k-.40)*3.-(1.-p.y)*.45+(n-.5)*1.2); c=mix(A(p+vec2((n-.5)*.03*m1,0.)),puff(p,k*1.5),m1); c=mix(c,B(p),m2); }
      else if(uMode<4.5){ vec2 d=q-vec2(uG.x,uG.y/uA); float r=length(d),R=mix(uG.z,1.25/min(uA,1.)+.4,k*k*(3.-2.*k)); float w=sin((r-R)*60.)*exp(-sq((r-R)/.11))*.022*(1.-k*.6); vec2 o=d/max(r,1e-4)*w; o.y*=uA; float i=1.-smoothstep(R-.006,R+.006,r); vec3 bi=B(p+o); vec2 z=(d/uG.z*.5*.96)*vec2(1.)+.5; c=mix(A(p+o),bi,i*smoothstep(0.,.22,k)+0.); if(k<.22) c=mix(A(p),c,smoothstep(0.,.22,k)); c+=vec3(.75,.88,.84)*(exp(-sq((r-R)/.008))*.7+exp(-sq((r-R-.07)/.008))*.45+exp(-sq((r-R-.15)/.009))*.25)*(1.-smoothstep(.85,1.,k)); }
      else if(uMode<5.5){ float e=k*k*(3.-2.*k); float ws=wav(p.x,uG.z)*.022+.013,wb=wav(p.x,uG.z+1.)*.022-.013; float t=mix(uG.x,-.12,e)+ws,b2=mix(uG.y,1.12,e)+wb; vec3 up=A(vec2(p.x,p.y+(uG.x+.12)*e)),dn=A(vec2(p.x,p.y-(1.12-uG.y)*e)); vec3 mid=mix(A(vec2(p.x,mix(p.y,mix(uG.x,uG.y,clamp((p.y-t)/(b2-t),0.,1.)),1.))),B(p),smoothstep(.05,.45,k)); mid*=1.-.5*(exp(-max(0.,p.y-t)/.03)+exp(-max(0.,b2-p.y)/.03))*(1.-smoothstep(.8,1.,k)); c=p.y<t?up:p.y>b2?dn:mid; }
      else if(uMode<6.5){ float e=k*k*(3.-2.*k); vec4 f=mix(uG,vec4(.5,-.75,2.6,2.3),e); float d=arch(p,f,uG2.x*(1.-e)); float i=smoothstep(-.003,.007,d); c=A(p)*(1.-.35*e)+vec3(1.,.52,.2)*(exp(min(0.,d)*9.)*.25+exp(min(0.,d)*42.)*.35)*smoothstep(0.,.1,k); vec3 inn=mix(A(p),B(p),smoothstep(.02,.35,k))+vec3(1.,.66,.32)*exp(-max(0.,d)*mix(34.,9.,e))*.6*(1.-smoothstep(.7,1.,k)); c=mix(c,inn,i); }
      // the ElevenLabs passages: picture on the left two thirds, its cut-out on the right, laid over the real room. uG2.x = 1 when going back.
      else if(uMode>7.5){ vec2 z=clamp(cov(p,.5625,uA,vec2(.5)),.003,.997); vec3 col=T2(uTr,vec2(z.x*.66667,z.y)).rgb; float al=smoothstep(.04,.96,T2(uTr,vec2(.66667+z.x*.33333,z.y)).r); c=A(p)*(1.-al)+col; c=mix(c,B(p),uG2.x>.5?1.-smoothstep(0.,.16,k):smoothstep(.90,1.,k)); }
      else { float e=k*k*(3.-2.*k); vec4 f=mix(uG,vec4(.5,.5,1.9,1.7),e); float d=gap(p,f,uG2.y*3.7)+e*.25; c=mix(A(p),puff(p,uG2.y*3.7),smoothstep(-.52,-.06,d)*.96*smoothstep(0.,.12,k)); vec3 inn=mix(A(p),B(p),smoothstep(.02,.35,k)); inn=mix(inn,vec3(1.),.30*(1.-smoothstep(.05,.42,d))*(1.-smoothstep(.7,1.,k))); c=mix(c,inn,smoothstep(.0,.17,d)); }
      gl_FragColor=vec4(c,1.); }`);
  return { room, water, earth, fire, air, reel, pass };
})();

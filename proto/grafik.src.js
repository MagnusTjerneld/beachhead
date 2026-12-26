/* ================= THE GRAPHICS BENCH (built by proto/grafik.js from this file and index.html; the game itself is unchanged) =================
   Every effect is drawn on the real island by the game's own renderer. The builder renames the game's drawMain, updateSky, treeCull and frame
   to ...0, and the functions of the same names here call them. One frame of the new look:
     sunmap   the whole island's depth seen from the sun, drawn again only when the sun has moved or some seconds have passed
     scene    the game's scene to a float buffer with a depth texture, without its own fog, clouds and sky
     ao       half size: how closed in each point is, from the depth
     air      half size: mist banks and light shafts, marched through the sunmap and the clouds' shadows
     light    puts it together: shadows, AO, reflections in the water, distance haze
     bloom, final   glow, then exposure, colours and the tone curve
   The game's shaders work in display colours. The light pass keeps to that for the shadows (they are ratios of the game's own light) and goes
   over to linear light for haze, reflections, glow and the tone curve. */
const GBL=v=>v.clone().copyGammaToLinear(v,2.2),gbLum=c=>.2126*c.r+.7152*c.g+.0722*c.b;
/* id, name, what it does, sliders [key, name, from, to, step] */
const GBX=[
 ['shad','Shadows over the whole island','Today the sun casts shadows only within about 100 to 150 m of what the camera looks at. Beyond that every tree and house stands without one.',[['shadK','Strength',0,1,.05],['shadS','Softness',.5,4,.1]]],
 ['bal','Sun against sky','Today the sky gives as much light as the sun, so shade is hardly darker than light.',[['sunK','Sun',.6,2,.05],['skyK','Sky',.3,1.2,.05]]],
 ['ao','Ambient occlusion','Darkens the sky light where a place is closed in: under crowns, along walls, round tracks and hulls.',[['aoK','Strength',0,2,.05],['aoR','Reach, m',.5,12,.5]]],
 ['air','Distance haze','Replaces the grey wall at 1000 m. Haze follows distance and height and takes the colour of the sky behind it.',[['vis','Visibility, km',2,60,1],['airH','Height of the haze, m',50,1500,50]]],
 ['mist','Mist banks','Low mist over water and hollows, drifting with the wind.',[['mistK','Density',0,1,.02],['mistH','Height, m',2,40,1]]],
 ['shaft','Light shafts','Sun through trees and gaps in the clouds, seen in the haze and mist.',[['shaftK','Strength',0,3,.1]]],
 ['sky','Sky from the real sun height','The colours are computed from how air scatters sunlight, at the game\'s own brightness.',[['skyB','Brightness',.5,1.6,.05]]],
 ['cloud','Clouds with volume','Replaces the flat polygon clouds. Cover follows the island or the slider under Conditions.',[['clH','Base height, m',400,2500,50],['clS','Size',.4,2.5,.1]]],
 ['clsh','Cloud shadows','The same clouds shade the land and the sea as they drift.',[['clshK','Strength',0,1,.05]]],
 ['refl','Reflections in the water','Shore, ships and sky mirrored in the sea. Only what is in the picture can be mirrored.',[['reflK','Strength',0,1.5,.05],['reflW','Broken by waves',0,2,.1]]],
 ['sway','Trees move in the wind','Crowns lean with the gusts, more on a windy day.',[['swayK','Strength',0,3,.1]]],
 ['bloom','Glow','Lamps, fire and the sun glow. The game has this as Efterbehandling, off from the start.',[['blK','Strength',0,1.5,.05]]],
 ['grade','Colour and exposure','Applied in linear light. On 28 Oct the film curve was tried on display colours and bleached the picture.',[['curve','Curve (0 none, 1 soft, 2 film, 3 AgX)',0,3,1],['ex','Exposure',.5,2,.05],['sat','Saturation',.4,1.4,.05],['green','Calmer greens',0,1,.05],['con','Contrast',.8,1.4,.02]]],
 ['lens','Drone camera','Grain, darker corners and a little sharpening, as from a small sensor.',[['grain','Grain',0,1,.05],['vig','Dark corners',0,1,.05],['shp','Sharpening',0,1,.05]]]];
const GBD={shadK:1,shadS:1.4,sunK:1.25,skyK:.85,aoK:1,aoR:4,vis:14,airH:500,mistK:.25,mistH:9,shaftK:1,skyB:1,clH:1000,clS:1,clshK:.7,reflK:.9,reflW:1,swayK:1,blK:.35,curve:1,ex:1.05,sat:1,green:.45,con:1.04,grain:.25,vig:.35,shp:.3};
const GBP={
 today:{name:'Today',on:[]},
 light:{name:'Light',on:['shad','bal','air','sky','cloud','clsh','grade'],v:{}},
 rec:{name:'Recommended',on:['shad','bal','ao','air','sky','cloud','clsh','refl','sway','bloom','grade'],v:{}},
 full:{name:'Everything',on:GBX.map(x=>x[0]),v:{}}};
const GB={on:new Set(GBP.rec.on),v:{...GBD},mode:'bench',ready:false,split:0,hold:false,wipe:false,run:true,preset:'rec',
  U:{gbW:{value:null}},T:{ext:null,q:[],ms:{},cur:null},orb:null,sceneId:'beach',shT:-1e9,still:false};
function gbSway(sh,tree){if(!GB.U.gbW.value)GB.U.gbW.value=new THREE.Vector4(1,0,0,0);sh.uniforms.gbW=GB.U.gbW;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 gbW;').replace('#include <project_vertex>',`
  #ifdef USE_INSTANCING
  if(gbW.z>0.0){mat3 gm=mat3(instanceMatrix);vec3 g2=vec3(dot(gm[0],gm[0]),dot(gm[1],gm[1]),dot(gm[2],gm[2]));vec2 gp=instanceMatrix[3].xz;
    float gh=${tree==='cone'?'clamp(transformed.y/11.5+.5,0.0,1.0)':'1.0'},gph=dot(gp,vec2(.61,.47)),gu=.5+.5*sin(gbW.w*.7-dot(gp,gbW.xy)*.045+sin(gph)*.8);
    float ga=gbW.z*gh*gh*(.25+.75*gu*gu)*(.55+.45*sin(gbW.w*1.9+gph));
    vec3 gd=vec3(gbW.x*ga,0.0,gbW.y*ga)+${tree==='cone'?'vec3(0.0)':'normalize(position+.001)*gbW.z*.12*sin(gbW.w*4.3+gph*3.0+dot(position,vec3(5.0,3.0,4.0)))'};transformed+=(gd*gm)/g2;}
  #endif
  #include <project_vertex>`);}
/* ---------- shader parts ---------- */
const GBG={
 cam:`uniform highp sampler2D tD;uniform vec3 cP,cR,cU,cF;uniform vec2 nf,px;varying vec2 vUv;
  float vz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}float zAt(vec2 u){return vz(texture2D(tD,u).r);}
  vec3 ray(vec2 u){vec2 q=u*2.-1.;return cF+cR*q.x+cU*q.y;}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  vec3 nrm(vec2 u,vec3 p){vec3 a=ray(u+vec2(px.x,0.))*zAt(u+vec2(px.x,0.))-p,b=p-ray(u-vec2(px.x,0.))*zAt(u-vec2(px.x,0.)),c=ray(u+vec2(0.,px.y))*zAt(u+vec2(0.,px.y))-p,d=p-ray(u-vec2(0.,px.y))*zAt(u-vec2(0.,px.y));
    vec3 n=cross(dot(a,a)<dot(b,b)?a:b,dot(c,c)<dot(d,d)?c:d);float l=length(n);return l>0.?n/l:vec3(0.,1.,0.);}
 `,
 sky:`uniform sampler2D tSky;uniform vec3 sD;uniform float uB0,uAH;
  vec3 skyL(vec3 d){vec2 a=normalize(d.xz+1e-5),b=normalize(sD.xz+1e-5);float u=sqrt(acos(clamp(dot(a,b),-1.,1.))/3.14159265),v=sqrt(clamp(d.y,0.,1.));return texture2D(tSky,vec2((u*63.+.5)/64.,(v*31.+.5)/32.)).rgb;}
  /* the share of light that comes through the haze over a distance s from height y0 along d: thinner with height, and blue goes first */
  vec3 airT(float y0,float dy,float s){float k=dy/uAH,m=abs(k*s)<1e-3?s:(1.-exp(-k*s))/k;return exp(-uB0*exp(-max(y0,0.)/uAH)*m*vec3(.8,1.,1.3));}
  float seaF(float c){return .02+.98*pow(1.-clamp(c,0.,1.),5.);}`,
 cloud:`uniform sampler2D tCl;uniform vec4 uCl;uniform float uClS;
  float clB(vec2 p){return texture2D(tCl,(p+uCl.yz)/(9000.*uClS)).r-(1.-uCl.x);}
  float clD(vec2 p,float h){float b=clB(p);if(b<=0.)return 0.;float e=texture2D(tCl,(p*6.3+uCl.yz*7.)/(9000.*uClS)+vec2(h*.11,h*.043)).g;return smoothstep(0.,.16,b-.62*h*h-.2*e*(.25+h));}
  float clSh(vec3 w){if(sD.y<.03)return 1.;return 1.-smoothstep(.0,.16,clB(w.xz+sD.xz*(uCl.w-w.y)/max(sD.y,.12)));}`,
 /* the clouds are kept as a picture of the whole sky (flat colours as square roots, alpha how much they hide), two of them fading over */
 cmap:`uniform sampler2D tM0,tM1;uniform float uMf,uMn;vec4 clMap(vec3 d){if(d.y<.004)return vec4(0.);vec2 u=d.xz/(1.+d.y)/1.02*.5+.5;vec4 c=mix(texture2D(tM0,u),texture2D(tM1,u),uMf);return vec4(c.rgb*c.rgb*4.,c.a);}
  /* the same, smeared over w radians, from the picture's smaller copies */
  vec4 clSoft(vec3 d,float w){if(d.y<.004)return vec4(0.);vec2 u=d.xz/(1.+d.y)/1.02*.5+.5;float l=log2(max(1.,w*uMn*.49/(1.+d.y)));vec4 c=mix(texture2DLodEXT(tM0,u,l),texture2DLodEXT(tM1,u,l),uMf);return vec4(c.rgb*c.rgb*4.,c.a);}`,
 sun:`uniform highp sampler2D tS;uniform mat4 mS;uniform float shR;uniform vec3 lD;
  float sunTap(vec3 q,float b){return step(q.z-b,texture2D(tS,q.xy).r);}
  float sunAt(vec3 w){vec3 q=(mS*vec4(w,1.)).xyz;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;return sunTap(q,.00025);}`};
const GBS={
 clouds:GBG.sky+GBG.cloud+`varying vec2 vUv;uniform vec3 cP,cSun,cAmb;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){vec2 q=(vUv*2.-1.)*1.02;float r2=dot(q,q);vec3 d=vec3(2.*q.x,1.-r2,2.*q.y)/(1.+r2);gl_FragColor=vec4(0.);if(d.y<.008||uCl.x<.005)return;
   float t0=(uCl.w-cP.y)/d.y,th=340.*uClS,dt=th/d.y/32.,j=h2(gl_FragCoord.xy),ang=max(dot(d,sD),0.),gl=pow(ang,10.);vec2 ls=sD.xz/max(sD.y,.25);float T=1.;vec3 L=vec3(0.);
   for(int i=0;i<32;i++){float h=(float(i)+j)/32.;vec2 p=cP.xz+d.xz*(t0+h*th/d.y);float k=clD(p,h);if(k<=0.)continue;float a=1.-exp(-k*min(dt,300.)*.016/uClS),od=clD(p+ls*th*.14,min(h+.14,1.))+clD(p+ls*th*.4,min(h+.4,1.))*1.7;
    L+=T*a*(cSun*(.12+1.0*exp(-od*1.5))*(1.+gl*2.4*exp(-od*2.))+cAmb*(.42+.75*h));T*=1.-a;if(T<.015)break;}
   float A=1.-T;vec3 at=airT(cP.y,d.y,t0);L=mix(skyL(d)*A,L,at);A*=smoothstep(.008,.05,d.y);L*=smoothstep(.008,.05,d.y);gl_FragColor=vec4(sqrt(clamp(L*.25,0.,1.)),A);}`,
 ao:GBG.cam+`uniform float R,K,asp;/* half the size: every look goes to the middle of a full-size pixel, or flat ground shades itself in bands */vec2 mid(vec2 u){return(floor(u/px)+.5)*px;}
  void main(){vec2 v0=mid(vUv);float d=texture2D(tD,v0).r;if(d>=1.){gl_FragColor=vec4(1.);return;}float z=vz(d);vec3 p=ray(v0)*z;if(p.y+cP.y<.1||z>900.){gl_FragColor=vec4(1.);return;}
  vec3 n=nrm(v0,p);float g=ign(gl_FragCoord.xy),o=0.,a0=g*6.2832,bi=z*length(cU)*2.*px.y;
  for(int i=0;i<16;i++){float fi=float(i),rr=mod(fi,2.)<.5?R:R*.28,s=(floor(fi*.5)+.5+fract(g*7.3)*.9)/8.4,a=a0+fi*2.39996;float r=min(rr/(z*length(cU)*2.),.2);if(r*s<px.y)r=px.y*1.5/s;
    vec2 u=mid(v0+vec2(cos(a)/asp,sin(a))*r*s);float e=texture2D(tD,u).r;if(e>=1.)continue;vec3 q=ray(u)*vz(e)-p;float l=dot(q,q);o+=max(0.,(dot(n,q)-bi)/sqrt(l+1e-4)-.1)*(1.-smoothstep(rr*rr*.4,rr*rr*1.8,l));}
  float v=clamp(1.-o/16.*2.6*K,0.,1.);gl_FragColor=vec4(vec3(mix(v,1.,smoothstep(500.,900.,z))),1.);}`,
 blur:GBG.cam+`uniform sampler2D t;uniform vec2 dir;void main(){float z=zAt(vUv),W=0.;vec4 s=vec4(0.);for(int i=-3;i<=3;i++){vec2 u=vUv+dir*float(i);float w=exp(-float(i*i)*.16)*exp(-abs(zAt(u)-z)/(z*.02+.15));s+=texture2D(t,u)*w;W+=w;}gl_FragColor=s/max(W,1e-4);}`,
 /* mist banks and shafts: each step's own mist, lit by the sky and by the sun where the sunmap and the clouds let it through */
 air:GBG.cam+GBG.sky+GBG.cloud+GBG.sun+`uniform vec3 sL,aL;uniform float mK,mH,sK,uT,clK;uniform vec2 wD;
  void main(){float d=texture2D(tD,vUv).r;vec3 r=ray(vUv);float rl=length(r),far=min(vz(d)*rl,1100.);r/=rl;if(r.y<-.0005)far=min(far,-cP.y/r.y);
   float g=ign(gl_FragCoord.xy),T=1.,c=dot(r,lD),ph=.25*(1.-.5)/pow(1.5-1.4142*c,1.5)+.06;vec3 L=vec3(0.);float t0=0.;
   for(int i=0;i<22;i++){float f=(float(i)+g)/22.,t=far*f*f,dt=far*(pow((float(i)+1.)/22.,2.)-pow(float(i)/22.,2.));vec3 w=cP+r*t;
    float m=0.;if(mK>0.&&w.y<mH*5.){vec2 q=w.xz-wD*uT*1.6;float n=texture2D(tCl,q/1400.).r*.6+texture2D(tCl,q/330.+w.y*.004).g*.4;m=mK*.045*exp(-max(w.y,0.)/mH)*smoothstep(.3,.8,n);}
    float b=uB0*exp(-max(w.y,0.)/uAH),v=sunAt(w)*(clK>0.?mix(1.,clSh(w),clK):1.);
    L+=T*dt*(m*(aL+sL*ph*v)+b*sK*sL*ph*(v-.35)*2.);T*=exp(-m*dt);}
   gl_FragColor=vec4(L,T);}`,
 light:GBG.cam+GBG.sky+GBG.cloud+GBG.sun+GBG.cmap+`uniform sampler2D tC,tAO,tA,tW,tG;uniform vec2 gN;uniform float kCm;uniform vec3 hS,hG,sC;uniform float kAO,kSh,kCl,kR,kRW,kAir,kMi,ice,uT,wind;uniform mat4 mN,vp;uniform float hasN;uniform vec2 wD;
  vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
  vec4 up(sampler2D t,float z){vec2 h=px*1.0;vec4 s=vec4(0.);float W=0.;for(int i=0;i<4;i++){vec2 u=vUv+(vec2(mod(float(i),2.),floor(float(i)*.5))*2.-1.)*h;float w=1./(.05+abs(zAt(u)-z)/(z*.01+.05));s+=texture2D(t,u)*w;W+=w;}return s/W;}
  /* with antialiasing the depth is read a part of a pixel off its middle and the look lands between two, so a height is only good to a pixel and a half; the game's own map of the seabed says where the sea is */
  float hTol(float z){return .1+z*3.4*length(cU)*px.y;}
  bool seaAt(vec3 w,float z){if(abs(w.y)>.15+hTol(z))return false;vec2 u=(w.xz/2200.*gN+.5)/(gN+1.);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return true;return texture2D(tG,u).r*16.-8.<.03;}
  vec3 skyS(vec3 d,float w){vec3 c=skyL(d);if(kCm>0.){vec4 m=clSoft(d,w);c=c*(1.-m.a)+m.rgb;}return c;}
  vec3 skyC(vec3 d){vec3 c=skyL(d);if(kCm>0.){vec4 m=clMap(d);c=c*(1.-m.a)+m.rgb;}return c;}
  void main(){float d=texture2D(tD,vUv).r;vec3 c=texture2D(tC,vUv).rgb;if(!(dot(c,c)<1e8))c=vec3(0.);vec3 r=ray(vUv);float z=vz(d);vec3 p=r*z,w=cP+p,o;
   if(d>=1.){o=lin(c);
    /* a far mast covers part of this pixel although its depth says sky: the haze must take that part too, and changes nothing where it is only sky */
    if(kAir>0.){float e=min(min(texture2D(tD,vUv+vec2(px.x,0.)).r,texture2D(tD,vUv-vec2(px.x,0.)).r),min(texture2D(tD,vUv+vec2(0.,px.y)).r,texture2D(tD,vUv-vec2(0.,px.y)).r));if(e<1.){vec3 q=r*vz(e);float l=length(q);vec3 V=q/l,a=airT(cP.y,V.y,l);o=o*a+skyC(vec3(V.x,max(V.y,.012),V.z))*(1.-a);}}}
   else{bool sea=seaAt(w,z);if(sea){z=-cP.y/min(r.y,-1e-5);p=r*z;w=cP+p;}vec3 n=sea?vec3(0.,1.,0.):nrm(vUv,p);float dist=length(p);vec3 V=p/dist;
    /* the light on this point as the game drew it, and as it should be: H from the sky, S from the sun */
    vec3 H=mix(hG,hS,.5*n.y+.5),S=sC*max(dot(n,lD),0.);float s=1.;
    if(kSh>0.){vec3 q=(mS*vec4(w+n*(.5+z*.0006),1.)).xyz;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.&&q.z<1.){float a=ign(gl_FragCoord.xy)*6.2832;s=0.;for(int i=0;i<8;i++){float f=float(i),rr=sqrt((f+.5)/8.)*shR;s+=sunTap(vec3(q.xy+vec2(cos(a+f*2.39996),sin(a+f*2.39996))*rr,q.z),.00022);}s*=.125;}}
    float nw=0.;if(hasN>.5){vec3 q=(mN*vec4(w,1.)).xyz;float e=min(min(q.x,1.-q.x),min(q.y,1.-q.y));nw=q.z<1.?smoothstep(0.,.15,e):0.;}
    float was=mix(1.,s,nw),is=mix(1.,s,max(kSh,nw))*(kCl>0.?mix(1.,clSh(w),kCl):1.),ao=kAO>0.&&!sea?up(tAO,z).r:1.;
    vec3 rt=(H*ao+S*is)/max(H+S*was,vec3(1e-3));if(sea)rt=mix(vec3(1.),rt,.55);
    /* a wire or a mast thinner than a pixel is mostly the sky behind it: left as it is */
    {float zx=min(zAt(vUv+vec2(px.x,0.)),zAt(vUv-vec2(px.x,0.))),zy=min(zAt(vUv+vec2(0.,px.y)),zAt(vUv-vec2(0.,px.y)));if(max(zx,zy)>z*1.25+4.){rt=mix(rt,vec3(1.),.8);if(zx>z*1.25+4.)c=mix(c,(texture2D(tC,vUv+vec2(px.x,0.)).rgb+texture2D(tC,vUv-vec2(px.x,0.)).rgb)*.5,.55*smoothstep(200.,500.,z));}}c*=rt;o=lin(c);
    if(sea&&kR>0.){float fd=1./(1.+dist/90.);vec2 q=w.xz-wD*uT*1.3;vec4 a=texture2D(tW,q/210.)-.502,b=texture2D(tW,vec2(q.y,-q.x)/61.+uT*.004)-.502;vec2 g=(a.xy*cos(uT*.9)+a.zw*sin(uT*.9)+b.xy*cos(uT*1.7)+b.zw*sin(uT*1.7))*(.012+.045*wind)*kRW*(.25+.75*fd);
     vec3 N=normalize(vec3(-g.x,1.,-g.y)),R=reflect(V,N);float j=ign(gl_FragCoord.xy);R.y=abs(R.y)+.008;R=normalize(R);float F=seaF(dot(-V,N))*(1.-.35*wind*(1.-fd));float sp=(.03+.1*wind)*kRW;vec3 m=vec3(0.);/* the small waves smear the mirror image upwards. Each look is as soft as the step to the next, or the clouds lie as four copies on each other */for(int i=0;i<5;i++)m+=skyS(normalize(R+vec3(0.,sp*float(i)*.25,0.)),sp*.5)*(i==0||i==4?.125:.25);float hit=0.;vec2 hu;float t=1.2,pt=0.,ht=0.;
     t*=1.+j*.12;
     for(int i=0;i<30;i++){vec4 k=vp*vec4(p+R*t,1.);if(k.w<=0.)break;vec2 u=k.xy/k.w*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float e=texture2D(tD,u).r,y=vz(e);if(e<1.&&k.w>y+.05&&k.w<y+2.+t*.3&&cP.y+(ray(u)*y).y>hTol(y)){hit=1.;break;}pt=t;t*=1.24;if(t>900.)break;}
     if(hit>.5){for(int i=0;i<5;i++){float h=(pt+t)*.5;vec4 k=vp*vec4(p+R*h,1.);vec2 u=k.xy/k.w*.5+.5;if(k.w>zAt(u)+.05)t=h;else pt=h;}vec4 k=vp*vec4(p+R*t,1.);hu=k.xy/k.w*.5+.5;
      vec3 hw=w+R*t;vec2 e=min(hu,1.-hu);float ed=smoothstep(0.,.06,min(e.x,e.y));/* the sea itself is no mirror image */float zh=zAt(hu);if(cP.y+(ray(hu)*zh).y<hTol(zh))ed=0.;/* nor what the look passed far in front of or behind */ed*=1.-smoothstep(1.+t*.1,2.+t*.3,abs(k.w-zAt(hu)));vec3 hc=vec3(0.);for(int i=0;i<4;i++)hc+=lin(texture2D(tC,hu+vec2(0.,(float(i)-1.5)*sp*.05)).rgb)*.25;vec3 at=airT(w.y,R.y,t);if(kAir>0.)hc=mix(skyL(R),hc,at);m=mix(m,hc,ed);}
     o=mix(o,m,clamp(F*kR*(1.-ice),0.,1.));}
    if(kAir>0.){vec3 a=airT(cP.y,V.y,dist);o=o*a+skyL(normalize(vec3(V.x,max(V.y,.012),V.z)))*(1.-a);}}
   if(kMi>0.){vec4 a=up(tA,z);o=o*a.a+max(a.rgb,vec3(-o*.5));}
   /* one lamp must not outshine the whole glow */gl_FragColor=vec4(clamp(o,0.,5.),1.);}`,
 fin:`varying vec2 vUv;uniform sampler2D t,bl;uniform vec2 px;uniform float blK,ex,sat,green,con,grain,vig,shp,uT,on;uniform int curve;
  float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec3 aces(vec3 x){x*=.78;return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
  vec3 agx(vec3 v){v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*max(v*1.25,1e-6);v=clamp((log2(v)+12.47393)/16.5,0.,1.);
   vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;return clamp(v,0.,1.);}
  void main(){vec3 c=texture2D(t,vUv).rgb;
   if(shp>0.){vec3 b=(texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp(c-b,-.12,.12)*shp*.8,0.);}
   if(blK>0.)c+=texture2D(bl,vUv).rgb*blK*.2;
   if(on>.5){c*=ex;float gr=clamp((c.g-max(c.r,c.b))/max(c.g,1e-3)*1.6,0.,1.),l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,l*vec3(1.02,.93,.62),gr*green*.75);l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,sat),0.);c=.18*pow(c/.18,vec3(con));}
   vec3 g;if(on>.5&&curve==3)g=agx(c);else{if(on>.5&&curve==2)c=aces(c);else if(on>.5&&curve==1){vec3 k=vec3(.55);c=mix(c,k+(1.-k)*(1.-exp(-(c-k)/(1.-k))),step(k,c));}g=pow(clamp(c,0.,1.),vec3(1./2.2));}
   vec2 q=vUv-.5;g*=1.-vig*.55*pow(clamp(length(q)*1.35,0.,1.),2.4);
   float n=h2(gl_FragCoord.xy+fract(uT)*517.);g+=(n-.5)*(grain*.075*(1.1-dot(g,vec3(.33)))+1./255.);gl_FragColor=vec4(clamp(g,0.,1.),1.);}`};
/* ---------- textures made once ---------- */
/* clouds: r where they stand, g their ragged edge. Both are spread evenly over 0 to 1, so a cover of 40 % is 40 % of the sky */
function gbCloudTex(){const N=512,r=rng(88),out=new Uint8Array(N*N*4),tab=new Float32Array(4096).map(()=>r());
  const pn=(x,y,n,s)=>{const X=x/N*n,Y=y/N*n,i=Math.floor(X),j=Math.floor(Y);let u=X-i,v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const h=(a,b)=>tab[((a%n)*71+(b%n)*193+s*37)&4095];const a=h(i,j),b=h(i+1,j),c=h(i,j+1),d=h(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
  const eq=(f,o)=>{const F=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)F[y*N+x]=f(x,y);const S=Float32Array.from(F).sort();const M=N*N;for(let k=0;k<M;k++){let a=0,b=M-1;while(a<b){const m=(a+b)>>1;if(S[m]<F[k])a=m+1;else b=m;}out[k*4+o]=a/M*255;}};
  eq((x,y)=>pn(x,y,7,1)*.42+pn(x,y,15,2)*.3+(1-Math.abs(pn(x,y,31,3)*2-1))*.16+(1-Math.abs(pn(x,y,63,4)*2-1))*.09+pn(x,y,128,5)*.04,0);
  eq((x,y)=>(1-Math.abs(pn(x,y,16,6)*2-1))*.5+(1-Math.abs(pn(x,y,37,7)*2-1))*.3+pn(x,y,80,8)*.2,1);
  for(let k=0;k<N*N;k++)out[k*4+3]=255;
  const t=new THREE.DataTexture(out,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;}
/* the sky for one height of the sun: light scattered once by air, haze and with ozone taking its share, plus a small even part for the light
   scattered more than once; 64 directions from the sun by 32 heights, in linear light. Brightness is set to the game's own sky, so that day, dusk
   and night are as dark as the game's rules make them */
function gbSkyTex(el,haze,want,gray,night,gh,gz){const W=64,H=32,Rg=6360e3,Rt=6440e3,out=new Float32Array(W*H*3),bR=[5.8e-6,13.5e-6,33.1e-6],bM=4e-6+haze*16e-6,bO=[.65e-6,1.881e-6,.085e-6],sy=Math.sin(el),sx=Math.cos(el);
  const len=(x,y,z,dx,dy,dz,R)=>{const b=x*dx+y*dy+z*dz,c=x*x+y*y+z*z-R*R,D=b*b-c;return D<0?-1:-b+Math.sqrt(D);},hitG=(x,y,z,dx,dy,dz)=>{const b=x*dx+y*dy+z*dz,c=x*x+y*y+z*z-Rg*Rg,D=b*b-c;return D>0&&-b-Math.sqrt(D)>0;};
  const oz=h=>Math.max(0,1-Math.abs(h-25e3)/15e3);let sum=0,n=0;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const y=Math.max(.004,(j/(H-1))**2),az=(i/(W-1))**2*Math.PI,q=Math.sqrt(1-y*y),dx=q*Math.cos(az),dz=q*Math.sin(az),L=len(0,Rg+60,0,dx,y,dz,Rt),mu=dx*sx+y*sy,pR=3/(16*Math.PI)*(1+mu*mu),g=.76,pM=3/(8*Math.PI)*((1-g*g)*(1+mu*mu))/((2+g*g)*Math.pow(1+g*g-2*g*mu,1.5));
    let oR=0,oM=0,oO=0;const c=[0,0,0],K=18;for(let k=0;k<K;k++){const a=(k/K)**2*L,b=((k+1)/K)**2*L,t=(a+b)/2,dt=b-a,px=dx*t,py=Rg+60+y*t,pz=dz*t,h=Math.hypot(px,py,pz)-Rg,dR=Math.exp(-h/8e3)*dt,dM=Math.exp(-h/1200)*dt;oR+=dR;oM+=dM;oO+=oz(h)*dt;
      const shade=hitG(px,py,pz,sx,sy,0);let sR=0,sM=0,sO=0;if(!shade){const l=len(px,py,pz,sx,sy,0,Rt);for(let m=0;m<6;m++){const u=(m+.5)/6*l,H2=Math.hypot(px+sx*u,py+sy*u,pz)-Rg;sR+=Math.exp(-H2/8e3)*l/6;sM+=Math.exp(-H2/1200)*l/6;sO+=oz(H2)*l/6;}}
      for(let e=0;e<3;e++){const tv=Math.exp(-(bR[e]*oR+bM*1.1*oM+bO[e]*oO)),ts=shade?0:Math.exp(-(bR[e]*sR+bM*1.1*sM+bO[e]*sO));c[e]+=tv*(ts*(pR*bR[e]*dR+pM*bM*dM)+(shade?.004:.022+.02*ts)*Math.max(0,Math.min(1,(sy+.12)*4))*(bR[e]*dR+bM*dM));}}
    /* light scattered many times near the horizon evens out the colour, or a high sun gives a green rim */const wh=.55*Math.pow(1-y,5)*Math.max(0,Math.min(1,(sy-.03)/.16)),lu=.2126*c[0]+.7152*c[1]+.0722*c[2];c[0]+=(lu*.97-c[0])*wh;c[1]+=(lu*.99-c[1])*wh;c[2]+=(lu*1.12-c[2])*wh;const o=(j*W+i)*3;out[o]=c[0];out[o+1]=c[1];out[o+2]=c[2];if(j>5&&j<24){sum+=.2126*c[0]+.7152*c[1]+.0722*c[2];n++;}}
  const k=want/Math.max(1e-6,sum/n),d=new Uint16Array(W*H*4),hf=THREE.DataUtils.toHalfFloat,av=[0,0,0];
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=(j*W+i)*3,q=(j*W+i)*4,y=(j/(H-1))**2;let c=[out[o]*k,out[o+1]*k,out[o+2]*k];const l=.2126*c[0]+.7152*c[1]+.0722*c[2],gy=want*(.95-.15*y);c=c.map((v,e)=>{v=Math.min(v,want*9);v=v+(gy*[.97,1,1.05][e]-v)*gray;const G=[[gh.r,gz.r],[gh.g,gz.g],[gh.b,gz.b]][e];v=v+(G[0]+(G[1]-G[0])*Math.sqrt(y)-v)*night;return v;});
    for(let e=0;e<3;e++){d[q+e]=hf(c[e]);av[e]+=c[e]/(W*H);}d[q+3]=hf(1);}
  return{d,av};}
/* ---------- set up ---------- */
function gbInit(){const r=R3.renderer,vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',M=fs=>{const u={};for(const m of fs.matchAll(/uniform\s+(?:highp\s+)?(\w+)\s+([^;]+);/g))for(const n of m[2].split(',')){const k=n.trim();u[k]={value:m[1]==='float'||m[1]==='int'?0:null};}return new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false,toneMapped:false,fog:false});};
  GB.M={};for(const k in GBS)GB.M[k]=M(GBS[k]);GB.B=ppInit(r);GB.quad=GB.B.quad;GB.tCl=gbCloudTex();
  GB.tSky=new THREE.DataTexture(new Uint16Array(64*32*4),64,32,THREE.RGBAFormat,THREE.HalfFloatType);GB.tSky.magFilter=GB.tSky.minFilter=THREE.LinearFilter;GB.tSky.generateMipmaps=false;
  GB.skyAv=new THREE.Color();GB.sunCam=new THREE.OrthographicCamera(-1250,1250,1250,-1250,1,5000);GB.sunCam.layers.set(7);GB.sunMat=new THREE.MeshBasicMaterial({color:0,fog:false});GB.mS=new THREE.Matrix4();
  /* the dome: sky, clouds, sun, moon and stars, and below the horizon the sea that lies beyond the game's water */
  const S=R3.sky.material;GB.sky0=S;GB.skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,
    uniforms:{tSky:{value:GB.tSky},sD:{value:sunDir},uB0:{value:0},uAH:{value:500},tCl:{value:GB.tCl},uCl:{value:new THREE.Vector4()},uClS:{value:1},kC:{value:1},cSun:{value:new THREE.Color()},tM0:{value:null},tM1:{value:null},uMf:{value:1},cAmb:{value:new THREE.Color()},cSea:{value:new THREE.Color()},phys:{value:1},
      uHor:S.uniforms.uHor,uSea:S.uniforms.uSea,uZen:S.uniforms.uZen,uSunCol:S.uniforms.uSunCol,uSunVis:S.uniforms.uSunVis,uMoonDir:S.uniforms.uMoonDir,uMoonVis:S.uniforms.uMoonVis,uMoonK:S.uniforms.uMoonK,uMoonPh:S.uniforms.uMoonPh,uNight:S.uniforms.uNight,wnd:{value:.5}},
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:GBG.sky+GBG.cmap+`uniform vec3 cSun,cSea,uMoonDir;uniform float uSunVis,uMoonVis,uMoonK,uMoonPh,uNight,kC,wnd;varying vec3 vD;
     float h3(vec3 p){vec3 q=fract(p*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
     void main(){vec3 d=normalize(vD),c;float ang=dot(d,sD);
      if(d.y<0.){float t=max(cameraPosition.y,1.)/max(-d.y,1e-5);vec3 r=normalize(vec3(d.x,-d.y+.05*wnd+.02,d.z)),a=airT(cameraPosition.y,d.y,t);c=mix(cSea,skyL(r),seaF(-d.y+.12*wnd));c=mix(skyL(vec3(d.x,.012,d.z)),c,a);}
      else{c=skyL(d);float sn=smoothstep(.99990,.99996,ang),mc=max(dot(d,uMoonDir),0.),disc=smoothstep(.99985,.99992,mc),lit=1.;
       if(uMoonPh>.5&&disc>0.){vec3 q=(d-uMoonDir*mc)/.0165;float qq=clamp(dot(q,q),0.,1.);vec3 N=q-uMoonDir*sqrt(1.-qq);lit=.05+.95*smoothstep(-.04,.08,dot(N,normalize(sD)));}
       vec3 st=vec3(0.);float nk=clamp((uNight-.55)*2.5,0.,1.);if(nk>0.){vec3 q=d*330.,f=floor(q),e=fract(q)-.5;float h=h3(f);st=mix(vec3(.75,.85,1.),vec3(1.,.9,.75),fract(h*53.))*step(.9955,h)*pow(fract(h*971.),3.)*exp(-dot(e,e)*22.)*1.6*nk*smoothstep(.02,.3,d.y);}
       vec3 mo=vec3(.8,.84,.95)*(disc*lit*.85+pow(mc,700.)*.05*uMoonK)*uMoonVis;vec4 cl=vec4(0.);
       if(kC>0.)cl=clMap(d);
       c+=(cSun*sn*22.+cSun*pow(max(ang,0.),1800.)*.7)*uSunVis;c+=mo+st;c=c*(1.-cl.a)+cl.rgb;}
      gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}`});
  GB.ready=true;}
function gbSize(w,h){const F=(d,W=w,H=h)=>({type:THREE.HalfFloatType,format:THREE.RGBAFormat,depthBuffer:d,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  if(GB.R)for(const t of Object.values(GB.R).flat())if(t){if(t.depthTexture)t.depthTexture.dispose();t.dispose();}
  const R=GB.R={},ms=R3.renderer.capabilities.isWebGL2;R.sc=new THREE.WebGLMultisampleRenderTarget(w,h,F(true));R.sc.samples=GB.still?2:4;R.sc.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);
  const a=Math.max(1,w>>1),b=Math.max(1,h>>1),T=(x,y)=>new THREE.WebGLRenderTarget(x,y,F(false));R.ao=T(a,b);R.ao2=T(a,b);R.air=T(a,b);R.air2=T(a,b);R.lit=T(w,h);R.dn=[];R.up=[];let x=w,y=h;for(let i=0;i<6;i++){x=Math.max(1,x>>1);y=Math.max(1,y>>1);R.dn.push(T(x,y));R.up.push(i<5?T(x,y):null);}GB.w=w;GB.h=h;}
/* ---------- time on the graphics card, pass by pass ---------- */
function gbT(n){const T=GB.T,gl=R3.renderer.getContext();if(T.ext===null)T.ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')||false;if(!T.ext||DIAG.on||BENCH.on)return;
  if(T.cur){gl.endQuery(T.ext.TIME_ELAPSED_EXT);T.q.push(T.cur);T.cur=null;}
  if(n&&T.q.length<120){const q=gl.createQuery();gl.beginQuery(T.ext.TIME_ELAPSED_EXT,q);T.cur={q,n};const e=T.cur;T.cur=Object.assign(q,{n});}
  if(!n){const dis=gl.getParameter(T.ext.GPU_DISJOINT_EXT);while(T.q.length){const q=T.q[0];if(!dis&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))break;T.q.shift();if(!dis){const v=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6,o=T.ms[q.n];T.ms[q.n]={v:o?o.v+(v-o.v)*.08:v,t:performance.now()};}gl.deleteQuery(q);}}}
function gbPass(m,u,to){for(const k in u)if(m.uniforms[k])m.uniforms[k].value=u[k];GB.quad.material=m;const r=R3.renderer;r.setRenderTarget(to);r.render(GB.B.scene,GB.B.cam);}
/* ---------- the island seen from the sun ---------- */
function gbSunMap(){const r=R3.renderer,now=performance.now();if(!GB.lD0)GB.lD0=new THREE.Vector3();if(GB.seed===R3.seed&&GB.lD0.angleTo(vDir)<.004&&now-GB.shT<12000&&GB.sm)return;
  if(GB.seed!==R3.seed){GB.seed=R3.seed;const tile=new Set();for(const t of R3.treeTiles||[])t.g.traverse(o=>tile.add(o));
    R3.stat.traverse(o=>{if(!o.isMesh||o.userData.surround||o===R3.seabed)return;const m=Array.isArray(o.material)?o.material[0]:o.material;if(o===R3.terrain||tile.has(o)||o.castShadow&&!m.transparent)o.layers.enable(7);});}
  R3.ship.traverse(o=>{if(o.isMesh&&o.castShadow)o.layers.enable(7);});
  if(!GB.sm){const N=GB.still?2048:4096;GB.sm=new THREE.WebGLRenderTarget(N,N,{depthBuffer:true,stencilBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});GB.sm.depthTexture=new THREE.DepthTexture(N,N,THREE.UnsignedIntType);}
  GB.lD0.copy(vDir);GB.shT=now;const C=GB.sunCam;C.position.set(CX+vDir.x*2500,vDir.y*2500,CY+vDir.z*2500);C.lookAt(CX,0,CY);C.updateMatrixWorld();
  const s=R3.scene,keep=[],ic=[];for(const t of R3.treeTiles||[]){keep.push([t.g,t.g.visible]);t.g.visible=true;}
  /* three.js r128 does not see that one shared material needs another program for a mesh with its own colours per copy */
  s.traverse(o=>{if(o.isInstancedMesh&&o.instanceColor&&(o.layers.mask&128)){ic.push([o,o.instanceColor]);o.instanceColor=null;}});const bg=s.background,om=s.overrideMaterial,au=r.shadowMap.autoUpdate,ob=s.onBeforeRender;s.background=null;s.overrideMaterial=GB.sunMat;r.shadowMap.autoUpdate=false;s.onBeforeRender=()=>{};
  gbT('sunmap');r.setRenderTarget(GB.sm);r.clear();r.render(s,C);
  s.background=bg;s.overrideMaterial=om;r.shadowMap.autoUpdate=au;s.onBeforeRender=ob;for(const[g,v]of keep)g.visible=v;for(const[o,c]of ic)o.instanceColor=c;
  GB.mS.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(C.projectionMatrix).multiply(C.matrixWorldInverse);}
/* ---------- the clouds' picture of the sky: a sixteenth of it a frame, then a slow change over from the last one ---------- */
function gbClouds(P,all){if(!gbOn('cloud'))return;const N=GB.still&&!GB.fine?896:2048,U=GB.skyM.uniforms;let C=GB.C;if(!C){C=GB.C={t:[0,1,2].map(()=>new THREE.WebGLRenderTarget(N,N,{depthBuffer:false,stencilBuffer:false,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false})),i:0,n:0};all=true;}
  const one=()=>{const t=C.t[2],q=N/4;t.texture.generateMipmaps=C.i===15;/* the smaller copies once, when the picture is whole */if(!C.i)C.u={cP:P.clone(),uCl:U.uCl.value.clone(),cSun:U.cSun.value.clone(),cAmb:U.cAmb.value.clone(),sD:sunDir.clone()};t.scissorTest=true;t.scissor.set(C.i%4*q,(C.i>>2)*q,q,q);gbPass(GB.M.clouds,{tSky:GB.tSky,uB0:GB.b0,uAH:GB.v.airH,tCl:GB.tCl,uClS:GB.v.clS,...C.u},t);
    if(++C.i===16){C.i=0;C.t=[C.t[1],C.t[2],C.t[0]];C.n++;return true;}return false;};
  gbT('clouds');if(all){C.i=0;while(!one());}else one();U.tM0.value=C.t[all?1:0].texture;U.tM1.value=C.t[1].texture;U.uMf.value=all?1:C.i/16;}
/* ---------- the new look on, and today's back ---------- */
const gbOn=k=>GB.on.has(k);
function gbLook(on){const s=R3.scene;
  if(on){const V=GB.v;GB.keep={n:s.fog.near,f:s.fog.far,si:R3.sun.intensity,hi:R3.hemi.intensity,cv:R3.clouds.g.visible};
    if(gbOn('air')){s.fog.near=1e6;s.fog.far=2e6;}if(gbOn('bal')){R3.sun.intensity*=V.sunK;R3.hemi.intensity*=V.skyK;}
    if(gbOn('sky')||gbOn('cloud')||gbOn('air'))R3.sky.material=GB.skyM;if(gbOn('cloud'))R3.clouds.g.visible=false;
    const w=R3.water.material.userData.U;GB.U.gbW.value&&GB.U.gbW.value.set(w.uWindDir.value.x,w.uWindDir.value.y,gbOn('sway')?.34*V.swayK*w.uWind.value:0,performance.now()/1000);}
  else if(GB.keep){const K=GB.keep;s.fog.near=K.n;s.fog.far=K.f;R3.sun.intensity=K.si;R3.hemi.intensity=K.hi;R3.clouds.g.visible=K.cv;R3.sky.material=GB.sky0;if(GB.U.gbW.value)GB.U.gbW.value.z=0;GB.keep=null;}}
function gbSkyTick(){const S=R3.sky.material===GB.skyM?GB.sky0.uniforms:R3.sky.material.uniforms,V=GB.v,n=R3.night||0,el=Math.asin(clamp(sunDir.y,-1,1)),cov=cloudCover(G.seed),hz=clamp((20-V.vis)/18,0,1),phys=gbOn('sky')?1:0;
  const key=[el.toFixed(3),cov.toFixed(2),hz.toFixed(2),V.skyB,phys,n.toFixed(2),S.uHor.value.getHex(),S.uZen.value.getHex()].join();
  if(key!==GB.skyK){GB.skyK=key;const a=GBL(S.uHor.value),b=GBL(S.uZen.value),t=gbSkyTex(el,hz,(gbLum(a)*.45+gbLum(b)*.55)*V.skyB,clamp((cov-.5)/.45,0,1)*.85*phys,phys?clamp((n-.55)/.4,0,1):1,a,b);GB.tSky.image.data.set(t.d);GB.tSky.needsUpdate=true;GB.skyAv.setRGB(...t.av);}
  const U=GB.skyM.uniforms,A=gbOn('air'),tt=performance.now()/1000;GB.b0=A?3.912/(V.vis*1000):3.912/60000;U.uB0.value=GB.b0;U.uAH.value=V.airH;
  U.uCl.value.set(gbOn('cloud')?cov:0,-Math.cos(CLOUD.dir)*tt*9,-Math.sin(CLOUD.dir)*tt*9,V.clH);U.uClS.value=V.clS;U.kC.value=gbOn('cloud')?1:0;const nc=1-.6*n,sl=GBL(R3.sun.color).multiplyScalar(Math.min(1.2,R3.sun.intensity)*1.15*nc);
  U.cSun.value.copy(sl);U.cAmb.value.copy(GB.skyAv).lerp(cB.setRGB(1,1,1).multiplyScalar(gbLum(GB.skyAv)),.5).multiplyScalar(1.05*nc);U.cSea.value.copy(GBL(R3.water.material.color)).multiplyScalar(clamp(R3.hemi.intensity+R3.sun.intensity*.4,0,1)*.8);U.wnd.value=R3.water.material.userData.U.uWind.value;}
/* ---------- one picture in the new look ---------- */
function gbDraw(scene,cam,to){const r=R3.renderer;r.getDrawingBufferSize(_ppv);const w=_ppv.x|0,h=_ppv.y|0;if(GB.w!==w||GB.h!==h)gbSize(w,h);
  const R=GB.R,V=GB.v,M=GB.M,sc=r.getScissorTest(),au=r.shadowMap.autoUpdate;r.setScissorTest(false);r.info.autoReset=false;r.info.reset();
  cam.updateMatrixWorld();gbSkyTick();gbLook(true);if(!GB.still||GB.cut)gbClouds(cam.position,GB.cut);GB.cut=false;if(gbOn('shad')||gbOn('shaft')||gbOn('mist'))gbSunMap();
  gbT('scene');r.setRenderTarget(R.sc);r.render(scene,cam);r.shadowMap.autoUpdate=false;
  const e=cam.matrixWorld.elements,ty=1/cam.projectionMatrix.elements[5],tx=1/cam.projectionMatrix.elements[0],P=cam.position.clone().setFromMatrixPosition(cam.matrixWorld);
  const vr=cam.matrixWorldInverse.clone().setPosition(0,0,0),sun=GBL(R3.sun.color).multiplyScalar(Math.min(1.4,R3.sun.intensity)),SU=GB.skyM.uniforms,wu=R3.water.material.userData.U,time=performance.now()/1000%3600;
  const C={tD:R.sc.depthTexture,cP:P,cR:new THREE.Vector3(e[0],e[1],e[2]).multiplyScalar(tx),cU:new THREE.Vector3(e[4],e[5],e[6]).multiplyScalar(ty),cF:new THREE.Vector3(-e[8],-e[9],-e[10]),nf:new THREE.Vector2(cam.near,cam.far),px:new THREE.Vector2(1/w,1/h),asp:cam.aspect,
    tSky:GB.tSky,sD:sunDir,uB0:GB.b0,uAH:V.airH,tCl:GB.tCl,uCl:SU.uCl.value,uClS:V.clS,tS:GB.sm&&GB.sm.depthTexture,mS:GB.mS,shR:V.shadS/4096,lD:vDir,uT:time,wD:wu.uWindDir.value,wind:wu.uWind.value};
  const cs=gbOn('clsh')&&gbOn('cloud')?V.clshK:0;
  const half=new THREE.Vector2(2/w,2/h);
  if(gbOn('ao')){gbT('ao');gbPass(M.ao,{...C,R:V.aoR,K:V.aoK},R.ao);gbPass(M.blur,{...C,t:R.ao.texture,dir:new THREE.Vector2(half.x,0)},R.ao2);gbPass(M.blur,{...C,t:R.ao2.texture,dir:new THREE.Vector2(0,half.y)},R.ao);}
  const mi=gbOn('mist')||gbOn('shaft');if(mi){gbT('air');gbPass(M.air,{...C,sL:sun,aL:GB.skyAv,mK:gbOn('mist')?V.mistK:0,mH:V.mistH,sK:gbOn('shaft')?V.shaftK:0,clK:cs},R.air);gbPass(M.blur,{...C,t:R.air.texture,dir:new THREE.Vector2(half.x,0)},R.air2);gbPass(M.blur,{...C,t:R.air2.texture,dir:new THREE.Vector2(0,half.y)},R.air);}
  const H=R3.hemi,hc=c=>new THREE.Vector3(c.r,c.g,c.b);
  gbT('light');gbPass(M.light,{...C,tC:R.sc.texture,tAO:R.ao.texture,tA:R.air.texture,tW:seaTex(),tG:wu.uDepth.value,gN:wu.uGrid.value,kCm:gbOn('cloud')?1:0,tM0:SU.tM0.value,tM1:SU.tM1.value,uMf:SU.uMf.value,uMn:GB.C?GB.C.t[0].width:1,hS:hc(H.color).multiplyScalar(H.intensity),hG:hc(H.groundColor).multiplyScalar(H.intensity),sC:hc(R3.sun.color).multiplyScalar(R3.sun.intensity),
    kAO:gbOn('ao')?1:0,kSh:gbOn('shad')&&R3.sun.castShadow?V.shadK:0,kCl:cs,kR:gbOn('refl')?V.reflK:0,kRW:V.reflW,kAir:gbOn('air')?1:0,kMi:mi?1:0,ice:clamp((wu.uIce.value||0)*1.2,0,1),mN:R3.sun.shadow.matrix,hasN:R3.sun.castShadow?1:0,vp:new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,vr)},R.lit);
  if(gbOn('bloom')){gbT('bloom');const B=GB.B,p=t=>new THREE.Vector2(1/t.width,1/t.height);gbPass(B.pre,{t:R.lit.texture,px:p(R.lit),th:1.25},R.dn[0]);for(let i=1;i<6;i++)gbPass(B.dn,{t:R.dn[i-1].texture,px:p(R.dn[i-1])},R.dn[i]);let s=R.dn[5];for(let i=4;i>=0;i--){gbPass(B.upm,{t:s.texture,cur:R.dn[i].texture,px:p(s)},R.up[i]);s=R.up[i];}}
  const L=gbOn('lens');gbT('final');gbPass(M.fin,{t:R.lit.texture,bl:R.up[0].texture,px:C.px,blK:gbOn('bloom')?V.blK:0,ex:V.ex*(1+.5*(R3.night||0)),sat:V.sat,green:V.green,con:V.con,curve:V.curve|0,on:gbOn('grade')?1:0,grain:L?V.grain:0,vig:L?V.vig:0,shp:L?V.shp:0,uT:time},to||null);
  gbLook(false);r.setRenderTarget(null);r.shadowMap.autoUpdate=au;r.info.autoReset=true;r.setScissorTest(sc);}
/* ---------- the game's own functions, wrapped ---------- */
function updateSky(){updateSky0();}
function drawMain(scene,cam){const r=R3.renderer;if(!GB.ready)gbInit();if(FILM.on||!r.capabilities.isWebGL2){drawMain0(scene,cam);return;}
  const plain=GB.hold||!GB.on.size;EFTER.bloom=!plain&&gbOn('bloom');
  if(plain){gbT('today');if(GB.U.gbW.value)GB.U.gbW.value.z=0;r.render(scene,cam);gbT(null);return;}
  gbDraw(scene,cam);
  if(GB.wipe&&GB.mode==='bench'){const x=Math.round(size.cam.w*GB.split),au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setScissorTest(true);r.setScissor(0,0,x,size.cam.h);gbT('today');r.render(scene,cam);r.setScissorTest(false);r.shadowMap.autoUpdate=au;}
  gbT(null);}
function treeCull(cam,main,lim){treeCull0(cam,main,main&&GB.ready&&!GB.hold&&gbOn('air')&&!FILM.on?Math.min(2600,Math.max(1000,GB.v.vis*260)):lim);}
function frame(now){if(GB.mode==='play'&&!GB.boot){frame0(now);gbReadout(now);return;}if(!GB.still)requestAnimationFrame(frame);try{gbFrame(now);}catch(err){diagErr('graphics bench',err);if(GB.msg)GB.msg.textContent='The bench stopped: '+err.message;}}
/* ---------- the bench: scenes, camera, panel ---------- */
const GBC=[['beach','The landing beach','07-10','10:30',35],['evening','Low sun over the forest','07-10','20:15',35],['forest','Among the trees','07-10','08:00',25],['high','From 130 m up','07-10','14:00',40],['birka','Birka at sea','09-15','08:00',50],['shore','Along the shore','08-20','18:30',30],['dawn','Autumn dawn','09-26','07:20',20],['night','Night','09-15','22:30',40],['winter','Winter noon','01-20','12:00',30]];
function gbScene(id){const S=GBC.find(s=>s[0]===id)||GBC[0],L=WORLD.landing;GB.sceneId=S[0];const[m,d]=S[2].split('-').map(Number),[h,mi]=S[3].split(':').map(Number);G.doy=doyOf(m-1,d);G.tod=h+mi/60;CLOUD.force=S[4]/100;
  const at=(x,z,up,tx,tz,tu)=>{const p=new THREE.Vector3(L.x+x,0,L.y+z),t=new THREE.Vector3(L.x+tx,0,L.y+tz);p.y=groundY(p.x,p.z)+up;t.y=groundY(t.x,t.z)+tu;return[p,t];};let a;
  if(id==='high')a=at(-420,-60,130,100,0,0);else if(id==='evening')a=at(-160,120,20,-20,20,4);else if(id==='shore')a=at(70,30,3.5,-20,-70,3);
  else if(id==='birka'){const p=shipPos(-75,95),t=shipPos(0,10);a=[new THREE.Vector3(p[0],18,p[1]),new THREE.Vector3(t[0],8,t[1])];}
  else if(id==='forest'){/* the densest spot near the beach */let b=null,bs=-1;for(const t of WORLD.trees){const D=Math.hypot(t.x-L.x,t.y-L.y);if(D<120||D>420)continue;let n=0;for(const q of WORLD.trees)if(Math.abs(q.x-t.x)<30&&Math.abs(q.y-t.y)<30)n++;if(n>bs){bs=n;b=t;}if(bs>40)break;}b=b||{x:L.x,y:L.y};const e=sunVec(G.doy,G.tod,sunDir)&&sunDir,l=Math.hypot(e.x,e.z)||1,p=new THREE.Vector3(b.x-e.x/l*24+2,0,b.y-e.z/l*24),t=new THREE.Vector3(b.x+e.x/l*20,0,b.y+e.z/l*20);p.y=groundY(p.x,p.z)+3.2;t.y=groundY(t.x,t.z)+4;a=[p,t];}
  else a=at(-120,60,35,20,-20,4);
  const v=a[0].clone().sub(a[1]),R=v.length();GB.orb={t:a[1],R,yaw:Math.atan2(v.z,v.x),pit:Math.asin(v.y/R)};GB.shT=-1e9;GB.cut=true;GB.cutN=3;if(R3)R3.snap=true;gbSync();}
function gbCam(){const o=GB.orb,c=R3.cam,q=Math.cos(o.pit);if(c.fov!==CAM_FOV){c.fov=CAM_FOV;c.updateProjectionMatrix();}c.up.set(0,1,0);c.position.set(o.t.x+Math.cos(o.yaw)*q*o.R,o.t.y+Math.sin(o.pit)*o.R,o.t.z+Math.sin(o.yaw)*q*o.R);c.position.y=Math.max(c.position.y,groundY(c.position.x,c.position.z)+1.2);R3.lookAt.copy(o.t);c.lookAt(o.t);}
function gbFrame(now){const dt=Math.min(.05,(now-(GB.last||now))/1000);GB.last=now;if(!R3)return;
  if(!GB.stage)gbPanel();if(paneCam.parentElement!==GB.stage){GB.stage.appendChild(paneCam);fitPanes();}
  if(!GB.ready){gbInit();gbUnits();gbScene(GB.sceneId);}
  if(GB.run)G.tod=(G.tod+dt/240*GB.v0)%24;if(GB.cutN>0){GB.cutN--;GB.cut=true;GB.shT=-1e9;}/* the light settles over the first frames of a scene */const o=GB.orb,K=GB.keys,sp=o.R*dt*.9,f=(K.has('KeyW')?1:0)-(K.has('KeyS')?1:0),s=(K.has('KeyD')?1:0)-(K.has('KeyA')?1:0);if(f||s){o.t.x+=(-Math.cos(o.yaw)*f-Math.sin(o.yaw)*s)*sp;o.t.z+=(-Math.sin(o.yaw)*f+Math.cos(o.yaw)*s)*sp;o.t.y=groundY(o.t.x,o.t.z)+3;}
  G.time+=0;sync3D(dt);gbCam();updateSky();cloudTick();gbCam();treeCull(R3.cam,true);drawMain(R3.scene,R3.cam);gbReadout(now);}
/* a few vehicles to look at, as the game makes them */
function gbUnits(){if(GB.units)return;GB.units=true;const L=WORLD.landing;for(const[k,x,z,a]of[['tank',-14,-6,2.4],['tank',4,-22,2.2],['drone',-40,-40,2.6]])try{const u=makeUnit(k,L.x+x,L.y+z);u.heading=u.camH=a;if(u.turret!=null)u.turret=a;if(k==='drone')u.alt=groundY(u.x,u.y)+26;G.units.push(u);}catch(e){console.warn('bench unit',k,e.message);}}
const gbEl=(t,a,...c)=>{const e=document.createElement(t);for(const k in a||{})k==='on'?Object.entries(a.on).forEach(([n,f])=>e.addEventListener(n,f)):k in e&&k!=='list'?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c.filter(x=>x!=null));return e;};
function gbSave(){try{localStorage.setItem('gb.look',JSON.stringify({on:[...GB.on],v:GB.v}));}catch(_){}}
function gbPreset(k){const p=GBP[k];GB.preset=k;GB.on=new Set(p.on);GB.v={...GBD,...p.v};gbSave();gbSync();}
const gbTxt=()=>JSON.stringify({bench:'graphics',game:typeof VERSION!=='undefined'?VERSION:null,on:[...GB.on],values:Object.fromEntries(GBX.filter(x=>gbOn(x[0])).flatMap(x=>x[3].map(s=>[s[0],GB.v[s[0]]]))),scene:GB.sceneId,island:G.seed,hour:+G.tod.toFixed(2),day:G.doy,clouds:CLOUD.force,wind:SEA.wind});
const gbHM=t=>String(Math.floor(t)).padStart(2,'0')+':'+String(Math.floor(t%1*60)).padStart(2,'0');
/* the picture keeps to what the panel leaves free */
function gbShow(v){GB.p.hidden=!v;GB.open.hidden=v;document.body.classList.toggle('gbo',v&&GB.mode==='bench');if(GB.mode==='bench')fitPanes();}
function gbPlay(on){GB.mode=on?'play':'bench';document.body.classList.toggle('gb',!on);if(on){G.running=true;setPaused(false);R3.snap=true;const u=G.units.find(q=>q.kind==='tank');if(u)setCam(u.id);G.activeView='cam';placePanes();}else{setPaused(true);}GB.playB.textContent=on?'Back to the bench':'Play with this look';gbSync();gbShow(!on);}
function gbPanel(){GB.keys=new Set();GB.v0=0;document.body.classList.add('gb');const st=GB.stage=gbEl('div',{id:'gbStage'});
  if(TITLE.on)startGame();OP.on=false;$('opStage').hidden=true;setPaused(true);
  document.head.appendChild(gbEl('style',{textContent:`body.gb>*:not(#gbStage):not(#gbP):not(#gbO){display:none!important}#gbStage{position:fixed;inset:0;background:#000}body.gbo #gbStage{right:350px}#gbP,#gbP *,#gbO{box-sizing:border-box}body:not(.gb) #gbStage,body:not(.gb) #gbW{display:none}#gbStage #paneCam{position:absolute;inset:0;width:100%;height:100%;border:0}#gbStage #paneCam>*:not(#cGl){display:none!important}#gbStage #cGl{width:100%;height:100%;touch-action:none;cursor:grab}
  #gbP{position:fixed;z-index:9000;right:0;top:0;bottom:0;width:min(350px,100vw);background:#10181dee;color:#e6ecea;font:14px/1.4 system-ui,sans-serif;overflow-y:auto;padding:14px 16px 28px;letter-spacing:0;text-transform:none}#gbP[hidden]{display:none}
  #gbP h2{font:600 18px/1.2 system-ui,sans-serif;margin:0 0 4px;color:#fff}#gbP h3{font:600 14px/1.2 system-ui,sans-serif;margin:20px 0 8px;color:#fff}#gbP p{margin:0 0 8px;color:#aab8b8}#gbP button,#gbO{font:14px/1 system-ui,sans-serif;background:#26353d;color:#eef3f1;border:0;border-radius:4px;padding:0 11px;min-height:38px;cursor:pointer;letter-spacing:0;text-transform:none}#gbP button:hover,#gbO:hover{background:#35474f}#gbP button[aria-pressed=true]{background:#e0b33c;color:#14191c}
  #gbP :focus-visible,#gbO:focus-visible{outline:2px solid #ffd96b;outline-offset:2px}#gbP .r{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}#gbP .x{border-top:1px solid #2c3b42;padding:9px 0}#gbP .x>label{display:flex;gap:9px;align-items:center;font-weight:600;min-height:28px;cursor:pointer}#gbP .x>label span:nth-child(2){flex:1}#gbP .x small{font:13px system-ui,sans-serif;color:#e0b33c;font-variant-numeric:tabular-nums}
  #gbP .x p{font-size:13px;margin:2px 0 4px 27px}#gbP input[type=checkbox]{width:18px;height:18px;accent-color:#e0b33c;margin:0}#gbP .s{display:grid;grid-template-columns:minmax(0,1fr) 116px 44px;gap:8px;align-items:center;font-size:13px;margin-left:27px;min-height:28px}#gbP .c .s{margin-left:0}#gbP input[type=range]{width:100%;accent-color:#e0b33c}#gbP output{text-align:right;font-variant-numeric:tabular-nums}
  #gbP textarea{width:100%;height:74px;background:#0a1013;color:#cfe;border:1px solid #2c3b42;font:12px ui-monospace,monospace}#gbO{position:fixed;z-index:9001;right:12px;top:12px;background:#10181dee;min-height:44px}#gbO[hidden]{display:none}
  #gbW{position:absolute;top:0;bottom:0;width:44px;margin-left:-22px;cursor:ew-resize;touch-action:none}#gbW[hidden]{display:none}#gbW::before{content:"";position:absolute;left:21px;top:0;bottom:0;width:2px;background:#fff}#gbW span{position:absolute;top:14px;font:600 14px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000;white-space:nowrap}#gbW span:first-child{right:32px}#gbW span:last-child{left:32px}
  body:not(.gb) #gbO{top:50%}
  @media(max-width:700px){#gbP{top:auto;height:46vh;width:100vw}body.gbo #gbStage{right:0;bottom:46vh}}`}));
  GB.wh=gbEl('div',{id:'gbW',hidden:true},gbEl('span',{},'Today'),gbEl('span',{},'New'));st.append(GB.wh);document.body.append(st);new ResizeObserver(()=>{if(GB.mode==='bench'&&!GB.still)fitPanes();}).observe(st);
  const btn=(t,f,a)=>gbEl('button',{type:'button',...a,on:{click:f}},t),row=(...c)=>gbEl('div',{className:'r'},...c),P=gbEl('div',{id:'gbP',role:'region','aria-label':'Graphics bench'}),O=GB.open=gbEl('button',{id:'gbO',type:'button',hidden:true,on:{click:()=>gbShow(true)}},'Look');
  for(const ev of['keydown','keyup','pointerdown','click','wheel','contextmenu'])P.addEventListener(ev,e=>{if(e.key!=='Escape')e.stopPropagation();});
  GB.pB={};GB.sB={};GB.cB={};GB.rB={};GB.costs={};
  const slider=(k,n,a,b,s,get,set,fmt)=>{const out=gbEl('output',{}),i=gbEl('input',{type:'range',id:'gb-'+k,min:a,max:b,step:s,'aria-label':n,on:{input:()=>{set(+i.value);out.textContent=(fmt||String)(+i.value);}}});GB.rB[k]=()=>{const v=get();i.value=v;out.textContent=(fmt||String)(+(+v).toFixed(2));};return gbEl('div',{className:'s'},gbEl('span',{},n),i,out);};
  GB.playB=btn('Play with this look',()=>gbPlay(GB.mode!=='play'));GB.wB=btn('Side by side',()=>{GB.wipe=!GB.wipe;if(!GB.split)GB.split=.45;gbSync();});
  const hold=btn('Hold to see today',()=>{});hold.addEventListener('pointerdown',()=>{GB.hold=true;});for(const e of['pointerup','pointerleave','pointercancel'])hold.addEventListener(e,()=>{GB.hold=false;});
  GB.read=gbEl('p',{});GB.con=gbEl('p',{});GB.msg=gbEl('p',{role:'status'});GB.ta=gbEl('textarea',{id:'gb-json',readOnly:true,'aria-label':'Settings as text',on:{focus:()=>GB.ta.select()}});
  P.append(gbEl('h2',{},'Graphics bench'),gbEl('p',{},'The real game, version '+(typeof VERSION!=='undefined'?VERSION:'?')+', with a new light and air on top. Drag to turn, scroll to zoom, WASD to move.'),
    row(...Object.keys(GBP).map(k=>GB.pB[k]=btn(GBP[k].name,()=>gbPreset(k)))),row(GB.wB,hold,GB.playB,btn('Hide panel',()=>gbShow(false))),GB.read,GB.con,
    gbEl('h3',{},'Scenes'),row(...GBC.map(s=>GB.sB[s[0]]=btn(s[1],()=>gbScene(s[0])))),
    gbEl('h3',{},'Conditions'),gbEl('div',{className:'c'},slider('tod','Time',0,23.95,.05,()=>G.tod,v=>{G.tod=v;},gbHM),slider('doy','Day of the year',1,366,1,()=>G.doy,v=>{G.doy=v;}),slider('cov','Cloud cover, %',0,100,1,()=>(CLOUD.force??cloudCover(G.seed))*100,v=>{CLOUD.force=v/100;}),slider('wind','Wind',.3,1,.05,()=>SEA.wind||R3.water.material.userData.U.uWind.value,v=>{SEA.wind=v;}),slider('spd','Clock speed',0,60,1,()=>GB.v0,v=>{GB.v0=v;})),
    gbEl('h3',{},'Effects'),...GBX.map(x=>{const c=GB.cB[x[0]]=gbEl('input',{type:'checkbox',id:'gb-on-'+x[0],on:{change:()=>{c.checked?GB.on.add(x[0]):GB.on.delete(x[0]);GB.preset=null;gbSave();gbSync();}}});GB.costs[x[0]]=gbEl('small',{});
      return gbEl('div',{className:'x'},gbEl('label',{},c,gbEl('span',{},x[1]),GB.costs[x[0]]),gbEl('p',{},x[2]),...x[3].map(s=>slider(...s,()=>GB.v[s[0]],v=>{GB.v[s[0]]=v;GB.preset=null;gbSave();gbMark();})));}),
    gbEl('h3',{},'Your choice'),gbEl('p',{},'Copy this and paste it to Claude to say which look you want.'),row(btn('Copy settings',()=>{const t=gbTxt();GB.ta.value=t;GB.ta.select();navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>{GB.msg.textContent='Copied.';},()=>{GB.msg.textContent='Select the text and copy it.';});})),GB.ta,GB.msg);
  document.body.append(P,O);GB.p=P;if(!GB.still)gbShow(true);
  const cv=glC;let dr=null;const pts=new Map();cv.addEventListener('pointerdown',e=>{if(GB.mode!=='bench')return;e.stopImmediatePropagation();cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);dr=true;},true);
  cv.addEventListener('pointermove',e=>{if(GB.mode!=='bench')return;e.stopImmediatePropagation();const q=pts.get(e.pointerId);if(!q)return;const o=GB.orb;if(pts.size===2){const[a,b]=[...pts.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]);pts.set(e.pointerId,[e.clientX,e.clientY]);const[c,d]=[...pts.values()];o.R=clamp(o.R*d0/Math.max(1,Math.hypot(c[0]-d[0],c[1]-d[1])),6,900);return;}
    o.yaw+=(e.clientX-q[0])*.005;o.pit=clamp(o.pit+(e.clientY-q[1])*.004,-.25,1.5);pts.set(e.pointerId,[e.clientX,e.clientY]);},true);
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(GB.mode!=='bench')return;e.stopImmediatePropagation();pts.delete(e.pointerId);},true);
  cv.addEventListener('wheel',e=>{if(GB.mode!=='bench')return;e.preventDefault();e.stopImmediatePropagation();GB.orb.R=clamp(GB.orb.R*Math.exp(e.deltaY*.001),6,900);},{capture:true,passive:false});
  let wd=false;GB.wh.addEventListener('pointerdown',e=>{wd=true;GB.wh.setPointerCapture(e.pointerId);});GB.wh.addEventListener('pointermove',e=>{if(wd){GB.split=clamp(e.clientX/st.clientWidth,.02,.98);GB.wh.style.left=GB.split*100+'%';}});GB.wh.addEventListener('pointerup',()=>{wd=false;});
  addEventListener('keydown',e=>{if(GB.mode!=='bench')return;e.stopImmediatePropagation();if(e.code==='KeyC'){GB.wipe=!GB.wipe;if(!GB.split)GB.split=.45;gbSync();}else if(e.code==='KeyH')gbShow(P.hidden);else GB.keys.add(e.code);},true);
  addEventListener('keyup',e=>{if(GB.mode!=='bench')return;e.stopImmediatePropagation();GB.keys.delete(e.code);},true);
  try{const q=JSON.parse(localStorage.getItem('gb.look'));if(q&&q.on&&!GB.still){GB.on=new Set(q.on.filter(k=>GBX.some(x=>x[0]===k)));GB.v={...GBD,...q.v};GB.preset=null;}}catch(_){}
  R3.lookAt=R3.lookAt||new THREE.Vector3();gbSync();}
function gbMark(){for(const k in GB.pB)GB.pB[k].setAttribute('aria-pressed',String(GB.preset===k));}
function gbSync(){if(!GB.p)return;gbMark();for(const k in GB.sB)GB.sB[k].setAttribute('aria-pressed',String(GB.sceneId===k));for(const k in GB.cB)GB.cB[k].checked=GB.on.has(k);for(const k in GB.rB)GB.rB[k]();GB.wB.setAttribute('aria-pressed',String(GB.wipe));GB.wh.hidden=!GB.wipe;GB.wh.style.left=GB.split*100+'%';}
function gbReadout(now){if(!GB.p||GB.p.hidden||now-(GB.rT||0)<400)return;const dt=now-(GB.rT||now);GB.rT=now;GB.fn=(GB.fn||0);const T=GB.T,M=T.ms,g=k=>M[k]&&now-M[k].t<3000?M[k].v:0,f=v=>v.toFixed(2)+' ms';
  const sum=['clouds','scene','ao','air','light','bloom','final'].reduce((a,k)=>a+g(k),0);
  GB.read.textContent=T.ext===false?'This browser gives no time from the graphics card. Chrome or Edge on a computer does.':(sum?'Graphics card: '+f(sum)+' a picture'+(M.today?', today\'s look '+f(M.today.v):' (turn on Side by side, or hold, to time today\'s look too)')+'. '+[['scene','scene'],['clouds','clouds'],['ao','occlusion'],['air','mist'],['light','light'],['bloom','glow'],['final','final']].filter(q=>g(q[0])).map(q=>q[1]+' '+g(q[0]).toFixed(2)).join(', ')+'.':M.today?'Today\'s look: '+f(M.today.v)+' a picture.':'');
  for(const[k,q]of[['ao','ao'],['mist','air'],['cloud','clouds'],['bloom','bloom']])GB.costs[k].textContent=GB.on.has(k)&&g(q)?f(g(q)):'';GB.costs.shad.textContent=gbOn('shad')&&M.sunmap?f(M.sunmap.v)+' now and then':'';
  const b=(gbOn('air')?GB.b0:0)+(gbOn('mist')?GB.v.mistK*.045*.45*Math.exp(-5/GB.v.mistH):0),k=Math.round(Math.exp(-b*280)*100);GB.con.textContent=GB.on.size?'A target at 280 m, the longest reach on the ground, keeps '+k+' % of its contrast.'+(k<60?' That is low: the enemy sees you as if the air were clear.':''):'';GB.con.style.color=k<60&&GB.on.size?'#ff9a7a':'';
  if(GB.v0&&GB.rB.tod)GB.rB.tod();}
/* a picture for the builder's contact sheet */
globalThis.__GBstill=o=>{GB.still=true;GB.fine=!!o.fine;/* the clouds' picture as large as in the live page */GB.boot=null;if(!GB.stage)gbPanel();if(paneCam.parentElement!==GB.stage){GB.stage.appendChild(paneCam);fitPanes();}GB.p.hidden=true;GB.open.hidden=true;if(!GB.ready){gbInit();gbUnits();}
  GB.on=new Set(o.on||GBP[o.preset||'rec'].on);GB.v={...GBD,...(GBP[o.preset]||{}).v,...o.v};GB.wipe=!!o.split;GB.split=o.split||0;gbScene(o.scene);if(o.tod!=null)G.tod=o.tod;if(o.cov!=null)CLOUD.force=o.cov/100;if(o.wind)SEA.wind=o.wind;
  const go=()=>{sync3D(.016);gbCam();updateSky();cloudTick();gbCam();treeCull(R3.cam,true);if(GB.cut!==1)drawMain(R3.scene,R3.cam);};GB.cut=1;go();GB.cut=true;GB.shT=-1e9;/* the first settles the season, the second is the picture */go();return R3.renderer.domElement.toDataURL('image/jpeg',.9);};globalThis.__GB=GB;

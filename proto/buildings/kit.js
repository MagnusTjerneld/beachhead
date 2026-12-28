/* ================= THE BUILDING KIT (issue 349) =================
   The vehicles have a painted sheet each. The buildings are too many and too large for that, so they share one set of surfaces that repeat: boards, roof tiles, sheet metal,
   concrete, granite and so on, sixteen layers of one texture array, about 22 MB for all of them together. A part is built with a tag, hsM('lock',0x8e2b1f), instead of a colour;
   after the merge hsDress finds the tags, gives every triangle its place on its layer in metres, and the part's own colour tints the layer. The shader adds what does not repeat:
   uneven weathering over the whole house, damp at the foot, streaks down the walls, moss on tiled roofs, and snow on what faces up in winter */
const HS={N:512,T0:0x02a000,tags:[],opt:{},U:{uHt:{value:null},uHr:{value:1},uHs:{value:1},uHw:{value:1}},
  /* name: [metres across, metres up] */
  M:{farg:[4,4],lock:[3.2,3.2],panel:[2.6,2.56],tegel:[3.5,2.9],falsat:[4,4],korr:[3.2,3.2],betong:[3.2,3.2],sten:[2.6,2.4],mur:[2.08,2.46],plank:[2.8,2.32],stal:[5,5],papp:[4,4],tra:[1.6,1.6],jord:[4,4],duk:[3,3],brus:[1,1]}};
HS.K=Object.keys(HS.M);
/* o: r turned a quarter, w how much it weathers (1), wrap 'y'|'x'|'z' for a round part of radius R about the axis through at [x,y,z] */
function hsM(layer,color,o){const k=layer+color+JSON.stringify(o||0);let i=HS.tags.findIndex(t=>t.k===k);if(i<0)i=HS.tags.push({k,l:HS.K.indexOf(layer),c:color,...o})-1;if(HS.tags[i].l<0)throw new Error('no surface '+layer);return mat(HS.T0+i);}
/* ---------- the surfaces: every one a function of the pixel giving how light it is (1 = the part's own colour), how high (0 to 1) and how glossy ---------- */
function hsPaint(){const N=HS.N,nz=lvNoise(),n=(x,y)=>nz.at(x,y),H=(a,b,c)=>hash2(a,b,c),st=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},tri=(x,p)=>Math.abs(((x%p)+p)%p-p/2)/(p/2);
  const F={
    farg:(x,y)=>[.94+n(x*2,y*2)*.12,.5+n(x*6,y*6)*.05,.3],
    /* boards with a batten over every joint */
    lock:(x,y)=>{const p=32,i=x/p|0,q=x%p,d=Math.min(q,p-q),b=st(5.5,4,d),g=n(x*8,y);return[(.9+H(i,1,3)*.13+(g-.5)*.16)*(1-.36*st(3.8,5,d)*st(8.5,5.5,d))+b*.05,.32+b*.45+(g-.5)*.08,.22];},
    /* lying boards, each lapping over the one below */
    panel:(x,y)=>{const p=32,j=y/p|0,q=(y%p)/p,bx=Math.floor(H(j,2,5)*N),jt=Math.min(Math.abs(x-bx),N-Math.abs(x-bx)),g=n(x,y*8);return[(.93+H(j,x>bx?1:2,4)*.1+(g-.5)*.12)*(1-.42*st(.86,.97,q))*(jt<1.2?.68:1),q>.93?.15:.35+q*.4,.24];},
    /* double-curved clay tiles */
    tegel:(x,y)=>{const pw=32,ph=64,i=x/pw|0,j=y/ph|0,u=(x%pw)/pw,v=(y%ph)/ph,c=.5+.5*Math.cos((u-.3)*TAU),t=H(i,j,7),e=st(.9,.98,v);return[(.82+t*.3+(n(x*5,y*5)-.5)*.2)*(.72+.34*c)*(1-.5*e)*(1-.25*st(.06,0,v)),clamp(c*.62+v*.3-e*.3,0,1),.14];},
    /* sheet metal in strips with standing seams */
    falsat:(x,y)=>{const p=64,i=x/p|0,q=x%p,s=st(4,2,Math.abs(q-p/2)),yy=Math.floor(H(i,3,9)*N),d=Math.min(Math.abs(y-yy),N-Math.abs(y-yy)),l=d<1.6?1:0,o=n(x*1.2,y*.8);return[(.92+H(i,1,8)*.07+(n(x*3,y*2)-.5)*.14)*(1-.3*st(7,3.5,Math.abs(q-p/2))*(1-s))*(l?.75:1)+s*.08,.35+s*.55+(o-.5)*.16+l*.1,.75];},
    /* trapezoid sheet with rows of screws */
    korr:(x,y)=>{const p=32,q=tri(x,p),h=st(.3,.62,q),r=y%128,sc=Math.hypot((x%p)-p/2,r-64)<2.2;return[(.82+.2*h+(n(x*2,y)-.5)*.14)*(sc?.5:1)*(y<2?.7:1),sc?.95:.15+h*.7,.5];},
    /* concrete cast against boards, a joint every 1.6 m and the holes of the ties */
    betong:(x,y)=>{const p=256,qx=x%p,qy=y%p,j=Math.min(qx,p-qx,qy,p-qy),tx=Math.min(Math.abs(qx-56),Math.abs(qx-200)),ty=Math.min(Math.abs(qy-56),Math.abs(qy-200)),h=Math.hypot(tx,ty),pt=n(x*7,y*7)>.74?1:0,b=n(x*3+(y>>4)*37,y*.2);return[(.88+H(x/p|0,y/p|0,2)*.08+(n(x,y)-.5)*.3+(b-.5)*.07)*(j<1.6?.62:1)*(h<4?.45:1)*(pt?.86:1),j<1.6?.2:h<4?.1:.55-pt*.12+(b-.5)*.12,.08];},
    /* cut granite in courses */
    sten:(x,y)=>{const p=64,j=y/p|0,q=y%p,W=N/4,o=H(j,1,1)*W,k=Math.floor((x+o)/W)%4,u=(x+o)%W,s=(.32+H(j,k,6)*.36)*W,a=u<s?u:u-s,w=u<s?s:W-s,id=k*2+(u<s?0:1),m=Math.min(a,w-a,q,p-q)+(n(x*4,y*4)-.5)*5,e=st(1.5,6,m);return[lerp(1.02,(.74+H(j,id,3)*.4+(n(x*5,y*5)-.5)*.34),e),.12+e*.6+(n(x*3,y*3)-.5)*.35*e,.1];},
    mur:(x,y)=>{const pw=64,ph=16,j=y/ph|0,xx=(x+(j%2)*32)%N,i=xx/pw|0,d=Math.min(xx%pw,pw-xx%pw,y%ph,ph-y%ph),e=st(.6,1.9,d);return[lerp(1.12,.8+H(i,j,4)*.34+(n(x*6,y*6)-.5)*.18,e),.2+e*.55,.08];},
    /* a deck of planks along the part, with nails */
    plank:(x,y)=>{const p=32,j=y/p|0,q=y%p,d=Math.min(q,p-q),bx=Math.floor(H(j,4,2)*N),jt=Math.min(Math.abs(x-bx),N-Math.abs(x-bx)),nl=(Math.abs((x-bx+N)%128-6)<1.6)&&(Math.abs(q-9)<1.5||Math.abs(q-23)<1.5),g=n(x,y*9);return[(.82+H(j,x>bx?1:0,7)*.26+(g-.5)*.34)*(d<2?.36:1)*(jt<1.3?.45:1)*(nl?.45:1),d<2?.05:.6+(g-.5)*.2,.12];},
    /* welded plates */
    stal:(x,y)=>{const pw=256,ph=128,j=y/ph|0,xx=(x+(j%2)*128)%N,d=Math.min(xx%pw,pw-xx%pw,y%ph,ph-y%ph),o=n(x*1.3,y*1.3),r=n(x*5,y*5);return[(.93+H(xx/pw|0,j,3)*.07+(n(x*2,y)-.5)*.12)*(d<1.7?.74:1)*(r>.8?.86:1),d<2.2?.72:.45+(o-.5)*.2,.5];},
    papp:(x,y)=>{const p=128,q=y%p,s=q<3;return[(.86+H(1,y/p|0,2)*.1+(n(x*9,y*9)-.5)*.34)*(s?.55:1),s?.75:.45+(n(x*11,y*11)-.5)*.3,.06];},
    /* raw timber, the grain up the part */
    tra:(x,y)=>{const w=n(x*1.5,y*.5)*60,g=n(x*7+w,y*.6),c=n(x*13+w,y*.35);return[.74+g*.34+(c>.66?-.28*(c-.66)/.2:0),.5+(g-.5)*.3-(c>.66?.2:0),.12];},
    jord:(x,y)=>{const a=n(x*3,y*3),b=n(x*11,y*11);return[.6+a*.45+b*.36,.2+a*.4+b*.4,.02];},
    duk:(x,y)=>{const f=n(x*2,y*.7),w=((x>>1)+(y>>1))%2;return[.84+f*.26+w*.03,.3+f*.5+w*.05,.05];}};
  const D=new Uint8Array(N*N*4*HS.K.length),h=new Float32Array(N*N);
  HS.K.forEach((k,l)=>{const o=l*N*N*4;if(k==='brus'){for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=o+(y*N+x)*4;D[i]=255*clamp(n(x,y),0,1);D[i+1]=255*clamp(n(x*2+70,y*2+31),0,1);D[i+2]=255*clamp(n(x*3+190,y*3+77),0,1);D[i+3]=255*clamp((n(x*8,y)-.38)*2.2,0,1);}return;}
    const f=F[k],V=new Float32Array(N*N);let sum=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const e=y*N+x,q=f(x,N-1-y);sum+=V[e]=q[0];h[e]=q[1];D[o+e*4+3]=255*q[2];}
    /* every surface averages one, so that a building keeps the colour it was given */const g=N*N/sum/1.4;for(let e=0;e<N*N;e++)D[o+e*4]=255*clamp(V[e]*g,0,1);
    for(let y=0;y<N;y++){const u=((y+N-1)%N)*N,d=((y+1)%N)*N,m=y*N;for(let x=0;x<N;x++){const i=o+(m+x)*4;D[i+1]=128+(h[m+(x+N-1)%N]-h[m+(x+1)%N])*127;D[i+2]=128+(h[u+x]-h[d+x])*127;}}});
  return D;}
function hsTex(){if(HS.U.uHt.value)return;const t0=performance.now(),N=HS.N,t=new THREE.DataTexture2DArray(hsPaint(),N,N,HS.K.length);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;HS.U.uHt.value=t;HS.ms=performance.now()-t0;}
/* ---------- the shader: the game's Lambert light with the surface, its relief in the sun, a sheen, and the weather ---------- */
function hsMat(){if(HS.mat)return HS.mat;hsTex();const m=HS.mat=new THREE.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,HS.U);sh.uniforms.uSnow=SEASU.uSnow;
    const rep=(s,a,b)=>{if(!s.includes(a))throw new Error('building shader: not found: '+a);return s.replace(a,()=>b);};
    /* the surface's right and up in the model: level along the wall or roof, and up the slope */
    sh.vertexShader=rep(rep(sh.vertexShader,'#include <common>','#include <common>\nattribute vec3 lUv;attribute vec2 lLay;varying vec2 vLu;varying vec3 vLl,vLn,vLx,vLy,vLp,vHp;'),
      '#include <project_vertex>',`#include <project_vertex>
      {vec3 hn=normalize(objectNormal),up=abs(hn.y)>.97?vec3(1.,0.,0.):vec3(0.,1.,0.),ty=normalize(up-hn*dot(hn,up)),tx=cross(ty,hn);if(lUv.z>.5){vec3 q=tx;tx=ty;ty=q;}
      mat3 im=mat3(1.);
      #ifdef USE_INSTANCING
      im=mat3(instanceMatrix);
      #endif
      vLu=lUv.xy;vLl=vec3(lLay,hn.y);vLn=normalMatrix*(im*hn);vLx=normalMatrix*(im*tx);vLy=normalMatrix*(im*ty);vLp=mvPosition.xyz;vHp=position;}`);
    let f=rep(sh.fragmentShader,'#include <common>','#include <common>\nprecision mediump sampler2DArray;uniform sampler2DArray uHt;uniform float uHr,uHs,uHw,uSnow;varying vec2 vLu;varying vec3 vLl,vLn,vLx,vLy,vLp,vHp;');
    f=rep(f,'#include <color_fragment>',`#include <color_fragment>
      float lMs=getShadowMask(),hL=floor(vLl.x+.5),hW=vLl.y*uHw,hSn=0.;vec4 ht=texture(uHt,vec3(vLu,hL));diffuseColor.rgb*=ht.r*1.4;
      {vec2 q=vec2(vHp.x+vHp.z*.83,vHp.y+vHp.z*.31);vec4 a=texture(uHt,vec3(q/17.,15.)),b=texture(uHt,vec3(vec2(vHp.x-vHp.z,vHp.y*.12)/5.,15.));float wl=1.-smoothstep(.35,.7,abs(vLl.z));
        diffuseColor.rgb*=mix(1.,.86+.32*a.r,hW);
        diffuseColor.rgb*=1.-wl*hW*.2*b.a*smoothstep(.35,.75,a.g);
        float d=wl*hW*smoothstep(1.1,-.1,vHp.y+(a.b-.5)*1.4+(b.a-.5)*.5)*step(-.6,vHp.y);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55+vec3(.035,.035,.02),d*.5);
        float ms=(hL==3.||hL==11.?1.:0.)*hW*smoothstep(.55,.72,a.g*.6+texture(uHt,vec3(vLu*.5,15.)).b*.45);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.16,.05),ms*.6);
        hSn=uSnow*smoothstep(.42,.7,vLl.z+(a.b-.5)*.3)*smoothstep(-.4,.1,vHp.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.94),hSn*.93);}`);
    f=f.includes('* getShadowMask() + lamp')?f.replace('* getShadowMask() + lamp','* lMs + lamp'):rep(f,'* getShadowMask();','* lMs;');
    f=rep(f,'#include <aomap_fragment>',`{vec2 q=(ht.gb*2.-1.)*uHr*2.2*(1.-hSn*.75);vec3 n0=normalize(vLn),n1=normalize(n0+vLx*q.x+vLy*q.y),v=normalize(-vLp);float gl=ht.a*uHs*(1.-hSn*.8);
      #if NUM_DIR_LIGHTS > 0
      for(int i=0;i<NUM_DIR_LIGHTS;i++){vec3 l=directionalLights[i].direction,k=directionalLights[i].color*lMs;float a0=max(dot(n0,l),0.),a1=max(dot(n1,l),0.);reflectedLight.directDiffuse+=k*(a1-a0)*diffuseColor.rgb;
        reflectedLight.directDiffuse+=k*gl*smoothstep(0.,.15,a0)*(pow(max(dot(n1,normalize(l+v)),0.),30.)*.3+pow(max(dot(n1,normalize(l+v)),0.),6.)*.05);}
      #endif
      #if NUM_HEMI_LIGHTS > 0
      vec3 hd=hemisphereLights[0].direction,sk=hemisphereLights[0].skyColor,gr=hemisphereLights[0].groundColor;reflectedLight.indirectDiffuse+=(sk-gr)*.5*(dot(n1,hd)-dot(n0,hd))*diffuseColor.rgb;
      float fr=(.03+.4*pow(1.-clamp(dot(n1,v),0.,1.),4.))*gl;reflectedLight.indirectDiffuse+=mix(gr*.35,sk,smoothstep(-.15,.35,dot(reflect(-v,n1),hd)))*fr;
      #endif
      }
      #include <aomap_fragment>`);sh.fragmentShader=f;};
  m.customProgramCacheKey=()=>'house';return m;}
/* ---------- a merged building gets its surfaces ---------- */
function hsDress(g){const c=new THREE.Color(),A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3(),n=new THREE.Vector3(),tx=new THREE.Vector3(),ty=new THREE.Vector3(),done=[];g.traverse(o=>{if(o.isMesh&&o.material===vcMat())done.push(o);});
  for(const o of done){const ge=o.geometry,P=ge.attributes.position,C=ge.attributes.color,U=new Float32Array(P.count*3),L=new Float32Array(P.count*2);
    for(let i=0;i<P.count;i+=3){const t=HS.tags[c.setRGB(C.getX(i),C.getY(i),C.getZ(i)).getHex()-HS.T0],q=t||{l:0},[mw,mh]=HS.M[HS.K[q.l]];A.fromBufferAttribute(P,i);B.fromBufferAttribute(P,i+1);D.fromBufferAttribute(P,i+2);n.copy(B).sub(A).cross(tx.copy(D).sub(A)).normalize();
      const up=Math.abs(n.y)>.97?tx.set(1,0,0):tx.set(0,1,0);ty.copy(up).addScaledVector(n,-n.dot(up)).normalize();tx.crossVectors(ty,n);if(t)c.set(t.c);
      const W=q.wrap,at=q.at||[0,0,0],an=v=>W==='y'?Math.atan2(v.z-at[2],v.x-at[0]):W==='x'?Math.atan2(v.y-at[1],v.z-at[2]):Math.atan2(v.y-at[1],v.x-at[0]),side=W&&Math.abs(n[W])<.7,a0=side?an(tx.copy(A).add(B).add(D).divideScalar(3)):0,k=side?Math.max(1,Math.round(TAU*q.R/mw))/TAU:0;if(side)tx.crossVectors(ty,n);
      [A,B,D].forEach((v,j)=>{const e=i+j;let u,w;if(side){const a=an(v);u=(a0+Math.atan2(Math.sin(a-a0),Math.cos(a-a0)))*k;w=v[W]/mh;}else{u=v.dot(tx);w=v.dot(ty);if(q.r)[u,w]=[w,u];u/=mw;w/=mh;}
        U.set([u,w,q.r?1:0],e*3);L.set([q.l,q.w==null?1:q.w],e*2);if(t)C.setXYZ(e,c.r,c.g,c.b);});}
    C.needsUpdate=true;ge.setAttribute('lUv',new THREE.BufferAttribute(U,3));ge.setAttribute('lLay',new THREE.BufferAttribute(L,2));o.material=hsMat();}
  return g;}
/* ================= shapes ================= */
/* what a house is built with; B.g is the group, y0 where its walls start */
const HSF={'x+':PI/2,'x-':-PI/2,'z+':0,'z-':PI};
function hsKit(){const g=new THREE.Group(),K={g,
    add(ge,m,x,y,z,rx,ry,rz){const o=new THREE.Mesh(ge,m);o.position.set(x||0,y||0,z||0);if(rx||ry||rz)o.rotation.set(rx||0,ry||0,rz||0);(K.to||g).add(o);return o;},
    box(m,x,y,z,w,h,d,rx,ry,rz){return K.add(box(w,h,d),m,x,y,z,rx,ry,rz);},
    cyl(m,x,y,z,r,h,n,r2){return K.add(cyl(r2==null?r:r2,r,h,n||10),m,x,y,z);},
    rod(m,a,b,r,n){return K.add(pkRod(a,b,r,n||6),m);},
    /* a wall to put things on: along it x, up y, out from it z; side as in HSF or an angle, d metres from the middle, s along it */
    face(side,d,s,f){const q=new THREE.Group(),a=HSF[side]??side,old=K.to;q.rotation.y=a;q.position.set(Math.sin(a)*d,0,Math.cos(a)*d);const i=new THREE.Group();i.position.x=s||0;q.add(i);(K.to||g).add(q);K.to=i;f(K);K.to=old;return i;},
    /* a body with a gable at each end: walls and gables in one, l along x, w wide, from y0 to the wall's top y1 and up at the pitch p */
    gable(m,l,w,y0,y1,p,x){const q=w/2,r=y1+q*Math.tan(p),S=[[-q,y0],[q,y0],[q,y1],[0,r],[-q,y1]];return K.add(pkBody([[-l/2,S],[l/2,S]]),m,x||0);},
    /* its roof: two slabs t thick that reach e out over the walls and o over the gables, boards along the gables, a ridge, and gutters with a pipe down */
    roof(m,l,w,y1,p,o){o=Object.assign({e:.45,o:.4,t:.2,x:0,tr:null,ridge:m,gut:null,vb:.24},o);const T=Math.tan(p),a=w/2+o.e,ye=y1-o.e*T+.03,yr=y1+w/2*T+.03,t=o.t/Math.cos(p),L=l+2*o.o;
      for(const s of[-1,1]){K.add(pkBody([[-L/2,[[0,yr],[s*a,ye],[s*a,ye+t],[0,yr+t]]],[L/2,[[0,yr],[s*a,ye],[s*a,ye+t],[0,yr+t]]]]),m,o.x);
        if(o.tr)for(const e of[-1,1]){const x=o.x+e*(L/2+.02),v=o.vb,A=[[0,yr+t+.05-v/Math.cos(p)*1],[s*(a+.02),ye+t+.05-v/Math.cos(p)],[s*(a+.02),ye+t+.05],[0,yr+t+.05]];K.add(pkBody([[x-.035,A],[x+.035,A]]),o.tr);}
        if(o.tr)K.box(o.tr,o.x,ye+t*.45,s*(a+.015),L-.04,t*.9,.05);
        if(o.gut){const z=s*(a+.11),y=ye+t*.55;K.rod(o.gut,[o.x-L/2+.05,y,z],[o.x+L/2-.05,y,z],.075,6);if(o.pipe!==false)for(const e of o.pipe||[1]){const x=o.x+e*(l/2-.12);K.rod(o.gut,[x,y-.05,z],[x,y1-.45,s*(w/2+.08)],.045,5);K.rod(o.gut,[x,y1-.45,s*(w/2+.08)],[x,(o.y0||0)+.25,s*(w/2+.08)],.045,5);}}}
      if(o.ridge){const h=yr+t+.02;K.rod(o.ridge,[o.x-L/2,h,0],[o.x+L/2,h,0],.12,8);}return{yr:yr+t,ye:ye+t,y:z=>yr+t-Math.abs(z)*T};},
    /* a window on a wall (inside face): the casing, the sash with its bars, the pane, a sill and a small roof over it */
    win(x,y,w,h,o){o=Object.assign({n:2,m:2,c:.12,d:.06},o);const T=o.tr,c=o.c,d=o.d;if(c){for(const s of[-1,1])K.box(T,x+s*(w/2+c/2),y,d/2,c,h+.02,d+.04);K.box(T,x,y+h/2+c/2,d/2+.01,w+2*c+.06,c,d+.06);K.box(T,x,y-h/2-c*.35,d/2+.02,w+2*c+.1,c*.7,d+.12);}
      const S=o.sash||T,b=.055;for(const s of[-1,1]){K.box(S,x+s*(w/2-b/2),y,.03,b,h,.06);K.box(S,x,y+s*(h/2-b/2),.03,w-2*b,b,.055);}
      for(let i=1;i<o.n;i++)K.box(S,x-w/2+w*i/o.n,y,.028,o.bw||.045,h-2*b,.05);for(let j=1;j<o.m;j++)K.box(S,x,y-h/2+h*j/o.m,.026,w-2*b,o.bw||.04,.046);
      K.box(o.gl,x,y,.012,w-.04,h-.04,.024);if(o.lintel)K.box(T,x,y+h/2+c+.07,.09,w+2*c+.16,.06,.2);},
    door(x,y0,w,h,o){o=Object.assign({c:.12},o);const T=o.tr,D=o.m;if(o.c){for(const s of[-1,1])K.box(T,x+s*(w/2+o.c/2),y0+h/2,.04,o.c,h,.1);K.box(T,x,y0+h+o.c/2,.05,w+2*o.c+.06,o.c,.13);}K.box(D,x,y0+h/2,.02,w,h,.05);
      const gh=o.pane||0;if(gh){K.box(o.gl,x,y0+h*.72,.042,w*.56,h*gh,.02);}for(const v of o.plates||[]){K.box(D,x,y0+h*v,.05,w*.66,h*.2,.03);}K.box(hsM('stal',0x9a9c98,{w:0}),x+w*.4,y0+h*.48,.06,.05,.16,.05);if(o.step)K.box(o.step,x,y0-.09,.42,w+.6,.18,.84);},
    chimney(m,x,z,w,d,y0,y1,o){o=o||{};K.box(m,x,(y0+y1)/2,z,w,y1-y0,d);const t=o.cap||hsM('stal',0x35383a);K.box(m,x,y1-.12,z,w+.14,.14,d+.14);K.box(t,x,y1+.03,z,w+.2,.06,d+.2);for(const s of o.pots||[0])K.add(pkTurn([[0,.12],[.3,.1]],8,'y'),hsM('stal',0x23211f),x+s,y1+.06,z);},
    done(o){const L=o&&o.keep;for(const k in o||{})if(k!=='keep')g.userData[k]=o[k];return hsDress(sh(bake(g,true,L?{strict:true,keep:L}:undefined)));}};return K;}
/* a railing: points along it at the deck, posts, a hand rail and n rails or a lattice of upright bars */
function hsRail(K,m,P,h,o){o=o||{};for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(l/(o.gap||1.6))),t=o.t||.05,at=f=>[lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f)],ry=-Math.atan2(b[2]-a[2],b[0]-a[0]),rz=Math.atan2(b[1]-a[1],l),L=Math.hypot(l,b[1]-a[1]);
    const c=at(.5);K.box(m,c[0],c[1]+h,c[2],L+t,t*1.1,t*1.6,0,ry,rz);for(const r of o.rails||(o.bars?[.12]:[.5]))K.box(m,c[0],c[1]+h*r,c[2],L,t*.8,t*.8,0,ry,rz);for(let k=i?1:0;k<=n;k++){const q=at(k/n);K.box(m,q[0],q[1]+h/2,q[2],t*1.3,h,t*1.3,0,ry);}
    if(o.bars){const q=Math.round(l/o.bars);for(let k=1;k<q;k++){const e=at(k/q);K.box(m,e[0],e[1]+h*.55,e[2],.022,h*.86,.022,0,ry);}}}}
/* steps down along +x from (x,y) at the top to the ground, w wide */
function hsSteps(K,m,x,y,z,w,n,dir){const a=dir||0;for(let i=0;i<n;i++){const h=y*(n-i)/(n+1),d=.3*(i+.5);K.box(m,x+Math.cos(a)*d,h/2,z-Math.sin(a)*d,.32,h,w,0,a);}}

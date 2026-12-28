/* ================= KROK'S PAINT BENCH (built by proto/krok.js from this file and index.html; the game itself is unchanged) =================
   Three KROK side by side in the real game's light: today's model, the same model with a painted surface, and the painted one with finer shapes.
   The paint is a sheet drawn in code and laid on the model from its sides, top, belly and ends, so nothing is unwrapped by hand. One sheet serves every KROK. */
/* The hull's measures: the bevel stands outside the drawn profile, so the side is flat from y 0 to 1.95, the roof lies at 2.37 (2.26 on the narrower middle), the
   belly at -.42, and roof and belly are flat out to z .73. */
/* ---------- the sheet: where each side of the model lies on it (metres in KROK's own frame, b in mkUnitMesh, to pixels) ---------- */
const LV={N:2048,S:128,x0:-7.2,x1:7.45,yb:-.5,yt:4.1,hz:1.2,off:[.6,-.44],opt:{camo:true,wear:true,rel:true,sheen:true,text:true}};
{const S=LV.S,H=Math.round((LV.yt-LV.yb)*S),Z=Math.round(2*LV.hz*S);LV.row={l:4,r:4+H+4,t:4+2*H+8,b:4+2*H+Z+12};LV.ex=Math.round((LV.x1-LV.x0)*S)+10;LV.es=(LV.N-LV.ex-4)/(2*LV.hz);LV.ey=[4,Math.round(4+(LV.yt-LV.yb)*LV.es+6)];
  LV.py=4+2*H+2*Z+18;LV.ps=LV.N-LV.py-4;}/* the patches for parts that are not the hull: metal, rubber, glass, plain */
const LVP={metal:0,rubber:1,glass:2,plain:3};
/* a side of the model: u and v in metres to pixels, and the directions of the sheet's right and up in the model */
const LVR={l:{X:x=>4+(x-LV.x0)*LV.S,Y:y=>LV.row.l+(LV.yt-y)*LV.S,tx:[1,0,0],ty:[0,1,0]},
  r:{X:x=>4+(LV.x1-x)*LV.S,Y:y=>LV.row.r+(LV.yt-y)*LV.S,tx:[-1,0,0],ty:[0,1,0],flip:true},
  t:{X:x=>4+(x-LV.x0)*LV.S,Y:z=>LV.row.t+(z+LV.hz)*LV.S,tx:[1,0,0],ty:[0,0,-1]},
  b:{X:x=>4+(x-LV.x0)*LV.S,Y:z=>LV.row.b+(LV.hz-z)*LV.S,tx:[1,0,0],ty:[0,0,1]},
  f:{X:z=>LV.ex+(LV.hz-z)*LV.es,Y:y=>LV.ey[0]+(LV.yt-y)*LV.es,tx:[0,0,-1],ty:[0,1,0]},
  a:{X:z=>LV.ex+(z+LV.hz)*LV.es,Y:y=>LV.ey[1]+(LV.yt-y)*LV.es,tx:[0,0,1],ty:[0,1,0]}};
/* ---------- the painting ---------- */
const lvHex=(h,k,to)=>{const c=new THREE.Color(h);if(to!=null)c.lerp(new THREE.Color(to),k);else c.multiplyScalar(k);return'#'+c.getHexString();};
function lvNoise(){if(LV.nz)return LV.nz;const N=512,F=new Float32Array(N*N),r=rng(77);for(const[n,a]of[[8,.5],[16,.3],[32,.2],[64,.14],[128,.1],[256,.07]]){const g=new Float32Array(n*n).map(()=>r());
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*n,v=y/N*n,i=u|0,j=v|0,a0=u-i,b0=v-j,s=a0*a0*(3-2*a0),t=b0*b0*(3-2*b0),q=(p,o)=>g[(o%n)*n+p%n];F[y*N+x]+=a*((q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t);}}
  return LV.nz={N,F,at:(x,y)=>F[(((y|0)%N+N)%N)*N+(((x|0)%N+N)%N)]/1.31};}
/* camouflage in the way of the Swedish splinter pattern: straight-edged pieces, painted on the hull unrolled round its girth so that they run on from side to roof */
function lvCamo(c,R,girth,seed){const K=unitSkin(),sn=+K.key.split(':')[1],cols=sn>.5?[lvHex(K.a,.80),lvHex(K.a,.55,0xffffff),lvHex(K.a,.62)]:[lvHex(K.a,.72),lvHex(K.a,.34,0xb7ab7c),lvHex(K.a,.52)],r=rng(seed);
  for(const[k,n,big]of[[0,22,1],[1,17,.85],[2,15,.55]])for(let i=0;i<n;i++){const cx=LV.x0+(i+r())/n*(LV.x1-LV.x0),cs=-2+r()*8.8,a=(r()<.5?.5:-.62)+(r()-.5)*.5,L=(1+r()*1.5)*big,W=(.32+r()*.5)*big,ca=Math.cos(a),sa=Math.sin(a);
    /* a long shard: two blunt ends and a notch, never a curve */
    const P=[[-L,-W*.2],[-L*.45,-W],[L*.25,-W*.55],[L*.6,-W*1.05],[L,W*.1],[L*.35,W*.9],[-L*.1,W*.45],[-L*.55,W]];c.fillStyle=cols[k];c.beginPath();
    P.forEach(([u,v],j)=>{const x=cx+u*ca-v*sa,s=cs+u*sa+v*ca,X=R.X(x),Y=girth(s);j?c.lineTo(X,Y):c.moveTo(X,Y);});c.closePath();c.fill();}}
function lvPaint(){const t0=performance.now(),N=LV.N,O=LV.opt,K=unitSkin(),C=mkCanvas(N,N),H=mkCanvas(N,N),c=C.getContext('2d',{willReadFrequently:true}),h=H.getContext('2d',{willReadFrequently:true}),r=rng(4711),S=LV.S;
  c.fillStyle=lvHex(K.a,1);c.fillRect(0,0,N,N);h.fillStyle='rgb(128,128,128)';h.fillRect(0,0,N,N);
  const clip=(R,f)=>{const w=[R.X(LV.x0),R.X(LV.x1)],v=R===LVR.l||R===LVR.r?[R.Y(LV.yt),R.Y(LV.yb)]:[R.Y(-LV.hz),R.Y(LV.hz)],x=Math.min(...w),y=Math.min(...v);for(const q of[c,h]){q.save();q.beginPath();q.rect(x-3,y-2,Math.abs(w[1]-w[0])+6,Math.abs(v[1]-v[0])+4);q.clip();}f();c.restore();h.restore();};
  const line=(R,x0,y0,x1,y1,w,d)=>{for(const[q,s]of[[c,`rgba(12,14,16,${.55*(d||1)})`],[h,`rgba(40,40,40,${d||1})`]]){q.strokeStyle=s;q.lineWidth=w||2.2;q.beginPath();q.moveTo(R.X(x0),R.Y(y0));q.lineTo(R.X(x1),R.Y(y1));q.stroke();}};
  const box2=(R,x,y,w,d)=>[Math.min(R.X(x),R.X(x+w)),Math.min(R.Y(y),R.Y(y+d)),Math.abs(R.X(x+w)-R.X(x)),Math.abs(R.Y(y+d)-R.Y(y))];
  const rivets=(R,x0,y0,x1,y1,st)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/(st||.13)));for(let i=0;i<=n;i++){const X=R.X(x0+(x1-x0)*i/n),Y=R.Y(y0+(y1-y0)*i/n);c.fillStyle='rgba(15,18,20,.28)';c.beginPath();c.arc(X,Y+.7,1.7,0,7);c.fill();h.fillStyle='rgb(176,176,176)';h.beginPath();h.arc(X,Y,1.7,0,7);h.fill();}};
  /* a hatch: a groove round a plate that stands a little proud, a screw in each corner, and a latch */
  const hatch=(R,x,y,w,d,o)=>{const[X,Y,W,D]=box2(R,x,y,w,d),q=6,rr=(g,a,b,e,f,z)=>{g.beginPath();g.moveTo(a+z,b);g.lineTo(a+e-z,b);g.lineTo(a+e,b+z);g.lineTo(a+e,b+f-z);g.lineTo(a+e-z,b+f);g.lineTo(a+z,b+f);g.lineTo(a,b+f-z);g.lineTo(a,b+z);g.closePath();};
    rr(h,X,Y,W,D,q);h.fillStyle='rgb(150,150,150)';h.fill();h.strokeStyle='rgb(40,40,40)';h.lineWidth=3;h.stroke();rr(c,X,Y,W,D,q);c.fillStyle=o&&o.fill||'rgba(255,255,255,.045)';c.fill();c.strokeStyle='rgba(10,12,14,.62)';c.lineWidth=2.4;c.stroke();
    for(const[a,b]of[[8,8],[W-8,8],[8,D-8],[W-8,D-8]]){c.fillStyle='rgba(10,12,14,.5)';c.beginPath();c.arc(X+a,Y+b,2,0,7);c.fill();h.fillStyle='rgb(90,90,90)';h.beginPath();h.arc(X+a,Y+b,2,0,7);h.fill();}
    if(W>50&&D>40){c.fillStyle='rgba(10,12,14,.55)';c.fillRect(X+W/2-8,Y+D-13,16,5);h.fillStyle='rgb(80,80,80)';h.fillRect(X+W/2-8,Y+D-13,16,5);}};
  const grille=(R,x,y,w,d,n,up)=>{const[X,Y,W,D]=box2(R,x,y,w,d);c.fillStyle='#15181b';c.fillRect(X,Y,W,D);h.fillStyle='rgb(60,60,60)';h.fillRect(X,Y,W,D);for(let i=0;i<n;i++){const a=(i+.5)/n;c.fillStyle=lvHex(K.a,.55);h.fillStyle='rgb(170,170,170)';if(up){c.fillRect(X+W*a-W/n*.27,Y,W/n*.54,D);h.fillRect(X+W*a-W/n*.27,Y,W/n*.54,D);}else{c.fillRect(X,Y+D*a-D/n*.27,W,D/n*.54);h.fillRect(X,Y+D*a-D/n*.27,W,D/n*.54);}}
    c.strokeStyle='rgba(8,10,12,.8)';c.lineWidth=3;c.strokeRect(X,Y,W,D);h.strokeStyle='rgb(185,185,185)';h.lineWidth=4;h.strokeRect(X-2,Y-2,W+4,D+4);};
  const MARK='#'+new THREE.Color(svTone()).getHexString(),txt=(R,t,x,y,m,o)=>{if(!O.text)return;o=o||{};c.save();c.translate(R.X(x),R.Y(y));if(o.rot)c.rotate(o.rot);c.font=`${o.w||600} ${m*S}px "Arial Narrow","Helvetica Neue",Arial,sans-serif`;c.textAlign=o.al||'center';c.textBaseline='middle';c.globalAlpha=o.a||.85;c.fillStyle=o.c||MARK;c.fillText(t,0,0);c.restore();};
  const stripes=(R,x,y,w,d)=>{if(!O.text)return;const[X,Y,W,D]=box2(R,x,y,w,d);c.save();c.beginPath();c.rect(X,Y,W,D);c.clip();c.fillStyle='#d9a522';c.fillRect(X,Y,W,D);c.fillStyle='#1b1c1e';for(let i=-D;i<W+D;i+=D*1.5){c.beginPath();c.moveTo(X+i,Y+D);c.lineTo(X+i+D*.75,Y+D);c.lineTo(X+i+D*1.75,Y);c.lineTo(X+i+D,Y);c.fill();}c.restore();};
  const soft=(R,x,y,rx,ry,a,col)=>{c.save();c.translate(R.X(x),R.Y(y));c.scale(rx*S,ry*S);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${col||'8,10,12'},${a})`);g.addColorStop(.55,`rgba(${col||'8,10,12'},${a*.45})`);g.addColorStop(1,`rgba(${col||'8,10,12'},0)`);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();};
  const JOIN=[4.2,1.9,-3.05,-5.4],FR=[6.15,5.25,3.05,.75,-.95,-2.1,-4.15];
  /* the two sides */
  for(const[k,R,sg]of[['l',LVR.l,1],['r',LVR.r,-1]])clip(R,()=>{
    if(O.camo)lvCamo(c,R,s=>R.Y(sg>0?s:6.2-s),19);
    /* closed-in light: under the pylons, along the belly and at the joints of the three sections */
    {const g=c.createLinearGradient(0,R.Y(.7),0,R.Y(-.42));g.addColorStop(0,'rgba(8,10,12,0)');g.addColorStop(1,'rgba(8,10,12,.34)');c.fillStyle=g;c.fillRect(0,R.Y(.7),N,1.2*S);}
    for(const x of[1.9,-3.05]){soft(R,x,1,.24,1.7,.5);}for(const x of[4.25,-4.9])soft(R,x,2.42,1.2,.3,.45);
    for(const x of JOIN)line(R,x,-.45,x,2.4,3.4);for(const x of FR)line(R,x,-.45,x,2.4,2,.75);
    line(R,LV.x0,1.53,LV.x1,1.53,1.8,.6);line(R,LV.x0,.42,LV.x1,.42,1.8,.6);line(R,LV.x0,1.95,LV.x1,1.95,1.4,.4);line(R,LV.x0,0,LV.x1,0,1.4,.4);line(R,-5.4,.98,-6.9,.98,1.6,.5);line(R,4.2,.7,6.9,.7,1.6,.5);
    for(const x of[...JOIN,...FR])for(const d of[-.055,.055])rivets(R,x+d,-.36,x+d,2.32,.12);rivets(R,-5.3,1.475,7,1.475,.14);rivets(R,-5.3,.48,7,.48,.14);
    hatch(R,4.45,.8,.68,.6);hatch(R,2.2,.62,.62,.72);hatch(R,3.2,.62,.8,.38);hatch(R,5.42,.78,.5,.32);hatch(R,-1.95,.62,.8,.66);hatch(R,.9,.58,.72,.76);hatch(R,-5.28,1.02,.34,.36);hatch(R,-3.55,.1,.36,.26);
    grille(R,-.72,.66,1.25,.42,7);/* the cooling air's outlet, below the vent slot */
    /* the pylons: a frame round the foot, a service hatch and a louvre */
    line(R,-6.2,2.5,-3.6,2.5,2.4);rivets(R,-6.2,2.56,-3.6,2.56,.12);line(R,-5.8,3.34,-4,3.34,2);hatch(R,-5.2,2.64,.6,.52);grille(R,-5.12,3.42,.44,.28,5);line(R,3.3,2.45,5.2,2.45,2.2);rivets(R,3.3,2.5,5.2,2.5,.12);
    if(O.wear){/* water and dust run down from the seams, the hot air has greyed the paint behind the outlet, grease at the hips */
      for(let i=0;i<150;i++){const x=LV.x0+r()*14,y=[1.53,.98,1.9,.62][i&3],l=.15+r()*.6,g=c.createLinearGradient(0,R.Y(y),0,R.Y(y-l)),d=r()<.55?'14,15,14':'196,190,168';g.addColorStop(0,`rgba(${d},${.10+r()*.16})`);g.addColorStop(1,`rgba(${d},0)`);c.fillStyle=g;c.fillRect(R.X(x),R.Y(y),1.5+r()*5,l*S);}
      for(let i=0;i<9;i++)soft(R,-.9-i*.17,.86-i*.012,.34,.2-.008*i,.13,'22,22,22');for(const x of[4.0,-4.3])soft(R,x,.12,.6,.34,.5,'16,15,13');}
    stripes(R,-1.52,.455,1.84,.09);txt(R,'LYFTOK',-.6,.36,.085);
    txt(R,'HMS BIRKA',3.05,1.72,.25,{w:700,a:.95});txt(R,'BÄRGNING',3.6,1.12,.1);txt(R,'EJ STEG',2.52,.52,.08);txt(R,'LADDNING',1.26,1.42,.08);txt(R,'JORDNING',-1.55,1.36,.08);txt(R,'KYLLUFT',-.1,1.17,.08);txt(R,'SENSOR',5.67,1.19,.08);
    if(O.text){/* the danger line in the plane of the aft rotor's pylon */c.fillStyle='#b3362a';const[X,Y,W,D]=box2(R,-6.3,3.78,2.8,.09);c.fillRect(X,Y,W,D);txt(R,'FARA ROTOR',-4.9,3.25,.085,{c:'#e2ddd0'});c.fillStyle='#d9a522';for(const x of[4.0,-4.3]){const[a,b,w,d]=box2(R,x-.07,.24,.14,.05);c.fillRect(a,b,w,d);}}});
  /* the roof and the belly */
  clip(LVR.t,()=>{const R=LVR.t;if(O.camo)lvCamo(c,R,s=>R.Y(3.1-s),19);
    for(const x of JOIN)line(R,x,-1.2,x,1.2,3.4);for(const x of FR)line(R,x,-1.2,x,1.2,2,.75);line(R,-6.7,.52,7,.52,1.8,.7);line(R,-6.7,-.52,7,-.52,1.8,.7);
    for(const x of[...JOIN,...FR])for(const d of[-.055,.055])rivets(R,x+d,-1.1,x+d,1.1,.12);
    for(const x of[1.9,-3.05])soft(R,x,0,.22,1.9,.5);soft(R,4.25,0,1.35,.95,.62);soft(R,-4.9,0,1.75,1.25,.62);soft(R,-.2,0,.7,.5,.42);
    hatch(R,-2.75,-.4,1.0,.8);hatch(R,2.15,-.42,.8,.84);hatch(R,5.35,-.36,.55,.72);grille(R,-1.42,-.38,.38,.76,5,true);
    /* a walkway with a rough surface: the only place to step on */
    for(const z of[-.66,.6]){const[X,Y,W,D]=box2(R,-2.95,z,4.7,.06);c.fillStyle='rgba(20,22,24,.7)';c.fillRect(X,Y,W,D);}txt(R,'GÅ HÄR',-.2,-.52,.085);
    if(O.wear)for(let i=0;i<60;i++)soft(R,-6.5+r()*13.5,-1+r()*2,.12+r()*.5,.08+r()*.25,.05+r()*.08,r()<.5?'16,17,16':'205,200,180');});
  clip(LVR.b,()=>{const R=LVR.b;if(O.camo)lvCamo(c,R,s=>R.Y(s+1.15),23);c.fillStyle='rgba(8,10,12,.22)';c.fillRect(0,R.Y(1.2),N,2.4*S);
    for(const x of JOIN)line(R,x,-1.2,x,1.2,3.4);for(const x of FR)line(R,x,-1.2,x,1.2,2,.75);hatch(R,4.6,-.5,1.1,1);hatch(R,2.5,-.5,1.2,1);hatch(R,-5.1,-.5,1.3,1);stripes(R,-1.6,-1,2,.12);stripes(R,-1.6,.88,2,.12);
    if(O.wear)for(let i=0;i<50;i++)soft(R,-6.5+r()*13.5,-1+r()*2,.15+r()*.5,.1+r()*.3,.1+r()*.12,'22,20,17');});
  /* the ends: the nose, the tail and the pylons' fronts and backs */
  for(const[R,y0]of[[LVR.f,0],[LVR.a,1]]){c.save();h.save();for(const q of[c,h]){q.beginPath();q.rect(LV.ex-2,LV.ey[y0]-2,N-LV.ex+2,(LV.yt-LV.yb)*LV.es+4);q.clip();}
    if(O.camo){c.fillStyle=lvHex(K.a,.66);c.beginPath();c.moveTo(R.X(-1.2),R.Y(3.9));c.lineTo(R.X(.3),R.Y(3.1));c.lineTo(R.X(-.2),R.Y(2.4));c.lineTo(R.X(-1.2),R.Y(2.7));c.fill();c.beginPath();c.moveTo(R.X(1.2),R.Y(1.9));c.lineTo(R.X(.2),R.Y(1.2));c.lineTo(R.X(1.2),R.Y(.5));c.fill();}
    line(R,-1.2,2.5,1.2,2.5,1.6);line(R,-1.2,3.34,1.2,3.34,1.4);c.restore();h.restore();}
  /* the patches for the other parts, in greys that the part's own colour shines through */
  const nz=lvNoise(),P=LV.ps,pat=(i,f)=>{const x0=4+i*(P+4),w=P,im=c.createImageData(w,w),hm=h.createImageData(w,w);for(let y=0;y<w;y++)for(let x=0;x<w;x++){const[a,b]=f(x,y),o=(y*w+x)*4;im.data[o]=im.data[o+1]=im.data[o+2]=clamp(a,0,1)*255;hm.data[o]=hm.data[o+1]=hm.data[o+2]=clamp(b,0,1)*255;im.data[o+3]=hm.data[o+3]=255;}c.putImageData(im,x0,LV.py);h.putImageData(hm,x0,LV.py);};
  pat(0,(x,y)=>{const a=nz.at(x*2.1,y*2.1),b=nz.at(x*5+a*40,y*1.3+x*.2);return[.74+a*.24+(b>.7?(b-.7)*1.6:0),.5+(a-.5)*.1];});pat(1,(x,y)=>{const a=nz.at(x*3,y*3);return[.78+a*.22,.5+((x/11|0)+(y/11|0)&1?.1:-.1)];});pat(2,(x,y)=>[1,.5]);pat(3,(x,y)=>[.94+nz.at(x*2,y*2)*.06,.5]);
  /* the last coat over the hull: uneven sun-bleached paint, and bare spots where it has worn off along the seams */
  const cw=LV.py-2,cd=c.getImageData(0,0,N,cw),hd=h.getImageData(0,0,N,N),D=cd.data,A=hd.data,G=new Uint8ClampedArray(N*N);
  for(let y=0;y<cw;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4,a=nz.at(x*.45,y*.45),b=nz.at(x*1.9+90,y*1.9+37),hh=A[o];let k=O.wear?.86+a*.22+b*.06:1,g=O.wear?.42+a*.3-b*.1:.5;if(D[o]+D[o+1]+D[o+2]<100)g*=.45;
    if(O.wear){const e=Math.max(Math.abs(hh-(A[o-16]??hh)),Math.abs(hh-(A[o+16]??hh)),Math.abs(hh-(A[o-16*N/4*1]??hh)));if(e>18&&b>.60&&hh>120){const m=clamp((b-.60)*7,0,.8);D[o]+=(172-D[o])*m;D[o+1]+=(174-D[o+1])*m;D[o+2]+=(170-D[o+2])*m;g=.9;}}
    D[o]*=k;D[o+1]*=k;D[o+2]*=k;G[y*N+x]=g*255;}
  c.putImageData(cd,0,0);[[0,.55],[1,.04],[2,1],[3,.3]].forEach(([i,g])=>{const x0=2+i*(P+4);for(let y=cw;y<N;y++)G.fill(g*255,y*N+x0,Math.min(y*N+N,y*N+x0+P+4));});
  /* the relief as slopes, so that the smaller copies of the sheet even it out by themselves */
  const Q=hd.data,V=new Uint8ClampedArray(N*N);for(let i=0;i<V.length;i++)V[i]=Q[i*4];for(let y=0;y<N;y++){const u=(y?y-1:0)*N,d=(y<N-1?y+1:y)*N,m=y*N;for(let x=0;x<N;x++){const o=(m+x)*4;Q[o]=128+(V[m+(x?x-1:0)]-V[m+(x<N-1?x+1:x)])*.5;Q[o+1]=128+(V[d+x]-V[u+x])*.5;Q[o+2]=G[m+x];Q[o+3]=255;}}
  h.putImageData(hd,0,0);
  const tx=(q,cv)=>{const t=new THREE.CanvasTexture(cv);t.anisotropy=Math.min(8,R3.renderer.capabilities.getMaxAnisotropy());return t;};
  if(LV.U){LV.U.uLc.value.dispose();LV.U.uLn.value.dispose();LV.U.uLc.value=tx(0,C);LV.U.uLn.value=tx(0,H);}else LV.U={uLc:{value:tx(0,C)},uLn:{value:tx(0,H)},uLr:{value:1},uLs:{value:1}};
  LV.key=K.key;LV.C=C;LV.H=H;LV.ms=performance.now()-t0;}
/* ---------- the material: the game's own Lambert paint with the sheet, the sheet's relief in the sun's light, and a satin sheen ---------- */
function lvMat(){if(LV.mat)return LV.mat;const m=LV.mat=new THREE.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,LV.U);
    const rep=(s,a,b)=>{if(!s.includes(a))throw new Error('paint shader: not found: '+a);return s.replace(a,()=>b);};
    sh.vertexShader=rep(rep(sh.vertexShader,'#include <common>','#include <common>\nattribute vec2 lUv;attribute vec3 lTx;attribute vec3 lTy;varying vec2 vLu;varying vec3 vLn,vLx,vLy,vLp;'),
      '#include <project_vertex>','#include <project_vertex>\nvLu=lUv;vLn=normalMatrix*objectNormal;vLx=normalMatrix*lTx;vLy=normalMatrix*lTy;vLp=mvPosition.xyz;');
    let f=rep(sh.fragmentShader,'#include <common>','#include <common>\nuniform sampler2D uLc,uLn;uniform float uLr,uLs;varying vec2 vLu;varying vec3 vLn,vLx,vLy,vLp;');
    f=rep(f,'#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=texture2D(uLc,vLu).rgb;float lMs=getShadowMask();');
    f=rep(f,'reflectedLight.directDiffuse * getShadowMask() + lamp','reflectedLight.directDiffuse * lMs + lamp');
    f=rep(f,'#include <aomap_fragment>',`{vec3 lt=texture2D(uLn,vLu).xyz;vec2 q=(lt.xy*2.-1.)*uLr*1.7;vec3 n0=normalize(vLn),n1=normalize(n0+vLx*q.x+vLy*q.y),v=normalize(-vLp);float gl=lt.z*uLs;
      #if NUM_DIR_LIGHTS > 0
      for(int i=0;i<NUM_DIR_LIGHTS;i++){vec3 l=directionalLights[i].direction,k=directionalLights[i].color*lMs;float a0=max(dot(n0,l),0.),a1=max(dot(n1,l),0.);reflectedLight.directDiffuse+=k*(a1-a0)*diffuseColor.rgb;
        reflectedLight.directDiffuse+=k*gl*smoothstep(0.,.15,a0)*(pow(max(dot(n1,normalize(l+v)),0.),38.)*.55+pow(max(dot(n1,normalize(l+v)),0.),7.)*.06);}
      #endif
      #if NUM_HEMI_LIGHTS > 0
      vec3 hd=hemisphereLights[0].direction,sk=hemisphereLights[0].skyColor,gr=hemisphereLights[0].groundColor;reflectedLight.indirectDiffuse+=(sk-gr)*.5*(dot(n1,hd)-dot(n0,hd))*diffuseColor.rgb;
      float fr=(.05+.12*step(.95,lt.z)+.6*pow(1.-clamp(dot(n1,v),0.,1.),4.))*gl;/* glass mirrors more of the sky than paint */reflectedLight.indirectDiffuse+=mix(gr*.35,sk,smoothstep(-.15,.35,dot(reflect(-v,n1),hd)))*fr;
      #endif
      }
      #include <aomap_fragment>`);sh.fragmentShader=f;};
  m.customProgramCacheKey=()=>'livery';return m;}
/* ---------- a finished model gets the sheet: every triangle finds its side, and other parts than the hull a patch by their colour ---------- */
function lvDress(g){const hull='#'+new THREE.Color(unitSkin().a).getHexString(),kind={'#2a2c30':'metal','#7d7a72':'metal','#22282e':'metal','#1b1c1e':'rubber','#15181c':'glass'},done=[];
  g.traverse(o=>{if(o.isMesh&&o.material===vcMat())done.push(o);});let n=0;
  for(const o of done){const ge=o.geometry,P=ge.attributes.position,M=ge.attributes.normal,C=ge.attributes.color,c=new THREE.Color(),U=new Float32Array(P.count*2),X=new Float32Array(P.count*3),Y=new Float32Array(P.count*3),ox=o.parent===g||o===g?LV.off:[0,0];
    const e1=new THREE.Vector3(),e2=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3(),nn=new THREE.Vector3();
    /* the triangles of one flat piece keep together, so that a patch has no seam in the middle of a face */
    const face=i=>{a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);d.fromBufferAttribute(P,i+2);return nn.copy(e1.subVectors(b,a)).cross(e2.subVectors(d,a)).normalize();},col=i=>'#'+c.setRGB(C.getX(i),C.getY(i),C.getZ(i)).getHexString();
    for(let i=0;i<P.count;){const n0=face(i).clone(),k=col(i);let j=i+3;while(j<P.count&&j<i+36&&col(j)===k&&face(j).dot(n0)>.999)j+=3;
      const ax=Math.abs(n0.x),ay=Math.abs(n0.y),az=Math.abs(n0.z),s=az>=ay-.02&&az>=ax*.8?(n0.z>0?'l':'r'):ax>ay*1.6?(n0.x>0?'f':'a'):n0.y>0?'t':'b',R=LVR[s],uv=q=>{const x=P.getX(q)-ox[0],y=P.getY(q)-ox[1],z=P.getZ(q);return s==='l'||s==='r'?[x,y]:s==='t'||s==='b'?[x,z]:[z,y];};
      const isH=k===hull&&ox===LV.off;let px;if(isH){px=q=>{const[u,v]=uv(q);return[R.X(u),R.Y(v)];};for(let q=i;q<j;q++)C.setXYZ(q,1,1,1);}
      else{let u0=1e9,v0=1e9,u1=-1e9,v1=-1e9;for(let q=i;q<j;q++){const[u,v]=uv(q);u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);}const w=LV.ps-12,sc=Math.min(LV.S*1.4,w/Math.max(u1-u0,v1-v0,.01)),p0=4+LVP[kind[k]||'plain']*(LV.ps+4)+6,h0=(w-(u1-u0)*sc)*hash2(i,j,5),h1=(w-(v1-v0)*sc)*hash2(j,i,9),fu=R.tx[0]+R.tx[1]+R.tx[2],fv=R.ty[0]+R.ty[1]+R.ty[2];
        px=q=>{const[u,v]=uv(q);return[p0+h0+(fu>0?u-u0:u1-u)*sc,LV.py+6+h1+(fv>0?v1-v:v-v0)*sc];};}
      const tx=new THREE.Vector3(...R.tx),ty=new THREE.Vector3(...R.ty);tx.addScaledVector(n0,-tx.dot(n0)).normalize();ty.addScaledVector(n0,-ty.dot(n0)).normalize();
      for(let q=i;q<j;q++){const[u,v]=px(q);U[q*2]=u/LV.N;U[q*2+1]=1-v/LV.N;X[q*3]=tx.x;X[q*3+1]=tx.y;X[q*3+2]=tx.z;Y[q*3]=ty.x;Y[q*3+1]=ty.y;Y[q*3+2]=ty.z;}i=j;}
    C.needsUpdate=true;ge.setAttribute('lUv',new THREE.BufferAttribute(U,2));ge.setAttribute('lTx',new THREE.BufferAttribute(X,3));ge.setAttribute('lTy',new THREE.BufferAttribute(Y,3));o.material=lvMat();n++;}
  return n;}
/* ---------- the finer shapes: KROK 02A as it is, with the same measures and the same moving parts, only better made ---------- */
function krokFine(u){const g=new THREE.Group(),SK=unitSkin(),CS=svCall(u),V=(x,y,z)=>new THREE.Vector3(x,y,z),Y=mat(SK.a),DK=mat(0x2a2c30),BLK=mat(0x1b1c1e),MET=mat(0x7d7a72),SEN=mat(0x15181c),WH=new THREE.MeshBasicMaterial({color:0xf4f6f8}),RED=new THREE.MeshBasicMaterial({color:0xd8261c}),b=new THREE.Group();
  b.position.set(LV.off[0],LV.off[1],0);g.add(b);g.userData.spin=[];
  const facet=(pts,depth,bev,taper,seg)=>{const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);
    const ge=new THREE.ExtrudeGeometry(s,{depth:depth-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:seg||1,curveSegments:1});ge.translate(0,0,-(depth-2*bev)/2);if(taper){const p=ge.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*taper(p.getX(i)));ge.computeVertexNormals();}return ge;};
  const add=(geo,m,x,y,z)=>{const o=mesh(geo,m,x,y,z);b.add(o);return o;},rod=(p,q,r0,r1,m,n,to)=>{const d=new THREE.Vector3().subVectors(q,p),o=mesh(cyl(r1,r0,Math.round(d.length()*1000)/1000,n||8),m);o.position.copy(p).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());(to||b).add(o);return o;};
  const loft=(R)=>vLoft(R),nose=x=>x>4.2?1-.4*(x-4.2)/2.6:1,tail=x=>x<-5.4?1-.22*(-5.4-x)/1.3:1;
  /* the hull: the same five pieces with a rounder edge, and a raised frame at each joint */
  add(facet([[1.6,.5],[2.2,0],[4.2,0],[4.2,1.95],[1.6,1.95]],2.3,.42,null,2),Y);add(facet([[4.2,0],[6.2,0],[6.75,.5],[6.75,1.0],[5.6,1.55],[4.2,1.95]],2.3,.42,nose,2),Y);add(facet([[2.0,.45],[2.0,1.9],[-3.3,1.9],[-3.3,.45]],2.05,.36,null,2),Y);
  add(facet([[-2.8,.45],[-2.8,1.95],[-5.4,1.95],[-5.4,0],[-3.3,0]],2.3,.42,null,2),Y);add(facet([[-5.4,1.95],[-6.1,1.95],[-6.7,1.35],[-6.7,.55],[-6.2,0],[-5.4,0]],2.3,.42,tail,2),Y);
  for(const x of[4.2,-5.4]){const o=[[1.17,-.01],[1.17,1.96],[.745,2.385],[-.745,2.385],[-1.17,1.96],[-1.17,-.01],[-.745,-.435],[.745,-.435]];add(loft([[x-.05,o],[x+.05,o]]),Y);}
  /* the nose: glass in a frame with two bars, lamps in round housings, a turning camera under the chin and a probe */
  add(facet([[5.95,0],[7.24,.38],[7.24,1.12],[6.0,1.45]],1.6,.12,null,2),SEN);for(const z of[-.28,.28])add(box(.05,.8,.05),DK,7.355,.75,z);
  for(const z of[-.66,.66]){add(cyl(.15,.17,.2,12),DK,7.36,.5,z).rotation.z=-PI/2;const l=add(cyl(.105,.105,.04,12),WH,7.46,.5,z);l.rotation.z=PI/2;}
  add(cyl(.2,.24,.14,12),DK,5.55,-.12,0);add(new THREE.SphereGeometry(.22,14,9),SEN,5.55,-.26,0);rod(V(6.9,1.0,.62),V(7.9,1.02,.66),.025,.012,MET,6);
  add(facet([[-6.45,.42],[-6.79,.6],[-6.79,1.32],[-6.45,1.58]],1.86,.1),SEN);for(const z of[-.8,.8])add(box(.1,.1,.12),RED,-6.8,1.25,z);
  /* the pylons: the same outline with a foot, a collar and the gear's cooling ribs under the rotor */
  const pyl=(x,y,rt,rb,h,sx)=>{const ge=new THREE.CylinderGeometry(rt,rb,h,16).toNonIndexed();ge.scale(sx,1,1);ge.computeVertexNormals();add(ge,Y,x,y,0);const f=new THREE.CylinderGeometry(rb*1.03,rb*1.13,.12,16).toNonIndexed();f.scale(sx,1,1);f.computeVertexNormals();add(f,Y,x,y-h/2+.07,0);};
  pyl(4.25,2.3,.42,.72,.7,1.35);pyl(-4.9,3.0,.55,1.05,2.1,1.3);for(const[x,y,r]of[[4.25,2.68,.34],[-4.9,4.08,.42]])for(let i=0;i<3;i++)add(cyl(r-i*.03,r-i*.03,.05,14),DK,x,y+i*.085,0);
  add(cyl(.17,.2,.4,12),MET,4.25,2.86,0);add(cyl(.2,.24,.44,12),MET,-4.9,4.28,0);add(box(.3,.05,.08),WH,3.55,2.5,0);add(box(.4,.05,.08),WH,-4.2,3.95,0);
  /* cooling air: a scoop on each side of the tall pylon and an outlet behind it */
  for(const s of[-1,1]){add(facet([[-3.75,2.2],[-3.62,2.52],[-4.5,2.62],[-4.6,2.2]],.34,.06),Y,0,0,s*.8);add(box(.04,.22,.22),SEN,-3.635,2.36,s*.8);const q=add(cyl(.17,.2,.5,12),DK,-6.02,2.36,s*.42);q.rotation.z=PI/2+.12;const i=add(cyl(.13,.13,.02,12),SEN,-6.275,2.33,s*.42);i.rotation.z=PI/2+.12;}
  /* the rotors: gripped blades with a wing's section, a slow twist and a tip that narrows */
  const T=mat(0xe8b224),BL=mat(0x22282e),sec=(x,w,t,tw,sw)=>{const c=Math.cos(tw),s=Math.sin(tw);return[x,[[-.5,0],[-.28,.5],[.1,.42],[.5,-.05],[.1,-.38],[-.28,-.45]].map(([z,y])=>{const Z=z*w+(sw||0),W=y*t;return[Z*c-W*s,Z*s+W*c];})];};
  const rot=()=>{const r=new THREE.Group();r.add(mesh(cyl(.34,.4,.2,12),MET,0,-.02,0));r.add(mesh(new THREE.SphereGeometry(.26,14,7,0,TAU,0,PI/2),DK,0,.08,0));r.add(mesh(cyl(.5,.5,.05,14),DK,0,-.2,0));
    for(let i=0;i<4;i++){const q=new THREE.Group();q.rotation.y=i*TAU/4;q.add(mesh(box(.5,.13,.26),DK,.52,0,0));const gp=mesh(cyl(.09,.11,.34,8),MET,.88,0,0);gp.rotation.z=PI/2;q.add(gp);rod(V(.62,-.2,.24),V(.72,.02,.24),.025,.025,MET,5,q);
      q.add(mesh(loft([sec(.98,.24,.13,.16),sec(1.35,.5,.12,.15),sec(4.05,.5,.085,.03)]),BL));q.add(mesh(loft([sec(4.05,.505,.088,.03),sec(4.55,.5,.075,.01),sec(4.85,.3,.05,0,.08)]),T));r.add(q);}return r;};
  for(const[x,y,a,sp]of[[4.25,2.98,0,14],[-4.9,4.42,PI/4,-14]]){const r=rot();r.position.set(x,y,0);r.rotation.y=a;b.add(r);g.userData.spin.push([r,'y',sp]);}
  /* on the back: the sensor box with its lens, two blade aerials, a whip, the light, and a rail along the walkway */
  add(facet([[.2,2.1],[.2,2.45],[-.6,2.45],[-.6,2.1]],.6,.06),DK);add(cyl(.12,.12,.04,12),SEN,.27,2.28,0).rotation.z=PI/2;add(cyl(.12,.15,.08,10),DK,-1.6,2.29,0);add(new THREE.SphereGeometry(.12,10,6),new THREE.MeshBasicMaterial({color:0xff3020}),-1.6,2.38,0);
  for(const x of[1.25,-2.45])add(facet([[x,2.2],[x-.1,2.55],[x-.24,2.55],[x-.34,2.2]],.05,.012),DK);rod(V(-2.1,2.2,-.45),V(-2.5,3.35,-.5),.014,.008,BLK,5);
  for(const s of[-1,1]){rod(V(1.7,2.5,s*.62),V(-2.7,2.5,s*.62),.02,.02,MET,6);for(const x of[1.65,.2,-1.25,-2.65])rod(V(x,2.2,s*.62),V(x,2.51,s*.62),.018,.018,MET,5);}
  for(const z of[-1.03,1.03])add(box(.9,.06,.03),BLK,-.4,1.35,z);
  for(const sz of[-1,1])b.add(svOn(svRoundel(.48),V(-4.15,.98,sz*1.155),V(0,0,sz),V(0,1,0)));for(const sz of[-1,1])svPut(b,CS,.09,V(-5.95,.95,sz*1.042),V(-.1946,0,sz),V(0,1,0));
  /* the legs: a thick sleeve with a bright piston, a collar at the knee, a fork, and round tyres on dished rims; the pose is krokLegs' as before */
  const tyre=new THREE.LatheGeometry([[.2,-.12],[.36,-.13],[.43,-.1],[.45,-.04],[.45,.04],[.43,.1],[.36,.13],[.2,.12]].map(q=>new THREE.Vector2(...q)),20),rim=new THREE.LatheGeometry([[.24,.125],[.2,.075],[.13,.05],[.1,.09],[0,.09]].map(q=>new THREE.Vector2(...q)),14);
  g.userData.legs=[];g.userData.legDef=[];for(const[hx,bx,fx]of[[4.0,2.3,5.2],[-4.3,-2.6,-5.5]])for(const s of[-1,1]){const hip=V(hx,.12,s*.95),dU=V(fx-hx,-1.92,s*1.3);
    add(facet([[hx-.4,-.08],[hx-.25,.3],[hx+.25,.3],[hx+.4,-.08]],.5,.05),DK,0,0,s*.95);const hb=add(cyl(.2,.2,.6,12),MET,hx,.1,s*.95);hb.rotation.x=PI/2;
    const U=new THREE.Group();U.position.copy(hip);const e=dU.clone();rod(V(0,0,0),e.clone().multiplyScalar(.62),.19,.17,DK,10,U);rod(e.clone().multiplyScalar(.6),e.clone().multiplyScalar(.66),.2,.2,MET,10,U);rod(e.clone().multiplyScalar(.6),e,.125,.125,MET,10,U);b.add(U);
    const Kn=new THREE.Group();Kn.position.copy(hip).add(dU);const kc=mesh(cyl(.21,.21,.42,12),DK);kc.rotation.x=PI/2;Kn.add(kc);const ls=mesh(cyl(.11,.13,.6,10),DK,0,-.3,s*.05);ls.rotation.x=s*.16;Kn.add(ls);const ax=mesh(cyl(.07,.07,.7,8),MET,0,-.6,s*.1);ax.rotation.x=PI/2;Kn.add(ax);
    for(const dz of[-.21,.21]){const w=mesh(tyre,BLK,0,-.6,s*.1+dz);w.rotation.x=PI/2;Kn.add(w);const h=mesh(rim,MET,0,-.6,s*.1+dz);h.rotation.x=dz>0?PI/2:-PI/2;Kn.add(h);}b.add(Kn);
    const B=new THREE.Group();B.add(mesh(cyl(.075,.075,1,8),DK));B.add(mesh(cyl(.1,.1,.3,8),MET,0,.1,0));b.add(B);
    const qU=new THREE.Quaternion().setFromUnitVectors(dU.clone().normalize(),V(-1,-.05,s*.2).normalize()),qK=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-PI/2);g.userData.legs.push(U,Kn,B);g.userData.legDef.push({U,K:Kn,B,hip,dU,qU,qK,bA:V(bx,.12,s*.8)});}
  krokLegs(g.userData,1);
  /* the winch: a drum with its wire between two cheeks, and the lamp under the nose */
  add(box(1.4,.1,.5),DK,-.6,.49,0);for(const z of[-.27,.27])add(facet([[-1.0,.46],[-.86,.12],[-.34,.12],[-.2,.46]],.05,.012),DK,0,0,z);const dr=add(cyl(.15,.15,.5,14),MET,-.6,.29,0);dr.rotation.x=PI/2;for(let i=0;i<5;i++){const w=add(cyl(.175,.175,.05,14),BLK,-.6,.29,-.16+i*.08);w.rotation.x=PI/2;}
  add(box(.5,.2,.5),R3.lampMat,6.0,-.45,0);
  const sw=new THREE.Group();sw.position.y=-.35;g.add(sw);g.userData.sw=sw;return sh(bake(g,true));}
/* the big call number on the roof, to be read from the drone */
function lvRoof(g,u){const q=new THREE.Group();svPut(q,svCall(u),.12,new THREE.Vector3(1.12+LV.off[0],2.263+LV.off[1],0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,-1));const m=sh(bake(q,true));for(const c of[...m.children])g.add(c);return g;}
/* ================= the stage ================= */
const KB={on:new Set(['a','b','c']),names:{a:'Today',b:'Painted',c:'Painted and finer'},m:{},scene:'ground',legs:1,spin:true,ang:0};
const kbTri=g=>{let t=0,d=0;g.traverse(o=>{if(o.isMesh&&o.visible){d++;t+=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;}});return[Math.round(t),d];};
function kbBuild(){for(const k in KB.m)R3.scene.remove(KB.m[k]);lvPaint();const mk=n=>({kind:'krok',num:n,color:'#e2b84a'}),A=mkUnitMesh(mk(1)),B=mkUnitMesh(mk(2)),C=krokFine(mk(3));lvRoof(B,mk(2));lvRoof(C,mk(3));lvDress(B);lvDress(C);KB.m={a:A,b:B,c:C};KB.tri={a:kbTri(A),b:kbTri(B),c:kbTri(C)};for(const k in KB.m)R3.scene.add(KB.m[k]);KB.sk=unitSkin().key;if(KB.info)kbInfo();}
/* a flat open place near the landing beach, 60 m long */
function kbSpot(){if(KB.at)return KB.at;const L=WORLD.landing,sv=new THREE.Vector3();sunVec(doyOf(6,10),10,sv);const az=Math.atan2(sv.z,sv.x),stuff=[];for(const k of['trees','walls','bushes','junipers','ridgeStones','coastStones'])for(const q of WORLD[k]||[])if(Math.abs(q.x-L.x)<520&&Math.abs(q.y-L.y)<520)stuff.push([q.x,q.y,k==='trees'?2:1]);for(const k in WORLD.decor)if(Array.isArray(WORLD.decor[k]))for(const q of WORLD.decor[k])if(q&&q.x!=null)stuff.push([q.x,q.y,12]);
  let best=null;for(let r=0;r<420;r+=18)for(let i=0;i<Math.max(1,Math.round(r/3));i++){const a=i/Math.max(1,Math.round(r/3))*TAU,x=L.x+Math.cos(a)*r,y=L.y+Math.sin(a)*r;if(heightAt(x,y)<1.4)continue;const near=stuff.filter(q=>Math.abs(q[0]-x)<62&&Math.abs(q[1]-y)<62);
    for(let k=0;k<8;k++){const t=k/8*TAU,c=Math.cos(t),n=Math.sin(t);let lo=1e9,hi=-1e9;for(let s=-30;s<=30;s+=10)for(let w=-30;w<=10;w+=10){const h=heightAt(x+c*s-n*w,y+n*s+c*w);lo=Math.min(lo,h);hi=Math.max(hi,h);}if(lo<.6)continue;
      let m=0;for(const q of near){const dx=q[0]-x,dy=q[1]-y,s=dx*c+dy*n,w=-dx*n+dy*c;if(Math.abs(s)<32&&w>-42&&w<13)m+=q[2];}const v=(hi-lo)*2.5+m*1.2+r*.004+(1-Math.cos(t-PI/2-az-.6))*9;if(!best||v<best.v)best={x,y,t,v};}}return KB.at=best;}
const KBS={ground:['On the ground, morning','07-10','10:00',25,{R:28,yaw:-1.5,pit:.17}],close:['Close up','07-10','10:00',25,{R:13,yaw:-1.35,pit:.14,one:1}],low:['Low morning sun','07-10','07:30',30,{R:28,yaw:-1.6,pit:.13}],drone:['From the drone','07-10','13:00',35,{R:80,yaw:-1.5,pit:.85}],air:['In the air','07-10','10:30',40,{R:31,yaw:-1.5,pit:-.08,air:1}],grey:['Grey October day','10-20','12:00',100,{R:28,yaw:-1.5,pit:.17}],winter:['Winter','01-20','11:30',30,{R:28,yaw:-1.5,pit:.17}],night:['Night','09-15','23:30',30,{R:28,yaw:-1.5,pit:.17}]};
function kbScene(id){const S=KBS[id];KB.scene=id;const[m,d]=S[1].split('-').map(Number),[h,mi]=S[2].split(':').map(Number);G.doy=doyOf(m-1,d);G.tod=h+mi/60;CLOUD.force=S[3]/100;const v=S[4];KB.air=!!v.air;KB.orb={R:v.R,yaw:v.yaw+kbSpot().t,pit:v.pit,t:new THREE.Vector3()};KB.legs=v.air?0:1;KB.focus=v.one?(KB.on.has('b')?'b':[...KB.on][0]):null;LK.cut=true;LK.shT=-1e9;KB.snap=3;kbSync();}
function kbPlace(){const s=kbSpot(),on=[...KB.on],n=on.length,gap=n>1?17:0;KB.pos={};for(const k in KB.m){const g=KB.m[k],i=on.indexOf(k);g.visible=i>=0;if(i<0)continue;const o=((n-1)/2-i)*gap,x=s.x+Math.cos(s.t)*o,z=s.y+Math.sin(s.t)*o,q=s.t-PI*.5+.85;/* the nose towards the camera, a quarter turned */let y=0;for(const[a,b]of[[0,0],[5,2.5],[5,-2.5],[-5,2.5],[-5,-2.5]])y=Math.max(y,groundY(x+Math.cos(q)*a-Math.sin(q)*b,z+Math.sin(q)*a+Math.cos(q)*b));
    g.position.set(x,y+(KB.air?16:3.27),z);g.rotation.set(0,-q,KB.air?-.05:0);KB.pos[k]=g.position;krokLegs(g.userData,KB.legs);for(const[r,,w]of g.userData.spin)r.rotation.y=(w<0?PI/4:0)+KB.ang*Math.sign(w);}
  if(KB.focus&&!KB.pos[KB.focus])KB.focus=on[0];const t=KB.focus?KB.pos[KB.focus]:null;KB.orb.t.set(t?t.x:s.x,(t?t.y:Object.values(KB.pos)[0].y)+.6,t?t.z:s.y);}
/* a phone held upright has room for one at a time */
const kbSlim=()=>KB.stage.clientWidth<KB.stage.clientHeight*1.15;
function kbCam(){if(!KB.still&&KB.on.size>1&&kbSlim()){KB.on=new Set([KB.on.has('b')?'b':[...KB.on][0]]);kbSync();kbPlace();}const o=KB.orb,c=R3.cam,q=Math.cos(o.pit),wide=!KB.focus?(KB.on.size>1?Math.max(1,1.8/c.aspect):Math.max(.6,Math.min(1,.75/c.aspect))):1,R=o.R*wide;if(c.fov!==CAM_FOV){c.fov=CAM_FOV;c.updateProjectionMatrix();}c.up.set(0,1,0);c.position.set(o.t.x+Math.cos(o.yaw)*q*R,o.t.y+Math.sin(o.pit)*R,o.t.z+Math.sin(o.yaw)*q*R);c.position.y=Math.max(c.position.y,groundY(c.position.x,c.position.z)+.8);R3.lookAt.copy(o.t);c.lookAt(o.t);c.updateMatrixWorld();}
function kbStep(dt){if(KB.spin&&KB.air)KB.ang+=dt*14;sync3D(dt);if(KB.sk!==unitSkin().key)kbBuild();kbPlace();for(const k of R3.kroks.values())k.visible=false;R3.scene.traverse(o=>{if(o.isSprite&&!o.material.depthTest)o.visible=false;});/* the map's signs are not part of the comparison */kbCam();updateSky();cloudTick();kbCam();treeCull(R3.cam,true);drawMain(R3.scene,R3.cam);}
function kbFrame(now){const dt=Math.min(.05,(now-(KB.last||now))/1000);KB.last=now;if(!R3)return;if(!KB.p)kbPanel();if(paneCam.parentElement!==KB.stage){KB.stage.appendChild(paneCam);fitPanes();}if(KB.snap>0){KB.snap--;LK.cut=true;LK.shT=-1e9;}kbStep(dt);kbLabels();}
function frame(now){if(!KB.still)requestAnimationFrame(frame);try{kbFrame(now);}catch(err){diagErr('KROK bench',err);if(KB.msg)KB.msg.textContent='The bench stopped: '+err.message;}}
/* ---------- panel ---------- */
const kbEl=(t,a,...c)=>{const e=document.createElement(t);for(const k in a||{})k==='on'?Object.entries(a.on).forEach(([n,f])=>e.addEventListener(n,f)):k in e?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c.filter(x=>x!=null));return e;};
const _kbv=new THREE.Vector3();
function kbLabels(){const w=KB.stage.clientWidth,h=KB.stage.clientHeight;for(const k in KB.lab){const l=KB.lab[k],p=KB.pos&&KB.on.has(k)&&KB.pos[k];if(!p){l.hidden=true;continue;}_kbv.copy(p);_kbv.y+=5.4;_kbv.project(R3.cam);l.hidden=_kbv.z>1||Math.abs(_kbv.x)>1;l.style.left=(_kbv.x*.5+.5)*w+'px';l.style.top=clamp((.5-_kbv.y*.5)*h,18,h-18)+'px';}}
function kbInfo(){for(const k in KB.nB){const[t,d]=KB.tri[k];KB.nB[k].lastChild.textContent=t.toLocaleString('en')+' triangles, '+d+' draw calls';}KB.info.textContent='The sheet is '+LV.N+' × '+LV.N+' pixels, 7.8 mm a pixel, drawn in '+Math.round(LV.ms)+' ms. One sheet serves every KROK.';}
function kbSync(){if(!KB.p)return;for(const k in KB.nB)KB.nB[k].setAttribute('aria-pressed',String(KB.on.has(k)));for(const k in KB.sB)KB.sB[k].setAttribute('aria-pressed',String(KB.scene===k));for(const k in KB.oB)KB.oB[k].checked=LV.opt[k];if(KB.tI){KB.tI.value=G.tod;KB.tO.textContent=String(Math.floor(G.tod)).padStart(2,'0')+':'+String(Math.floor(G.tod%1*60)).padStart(2,'0');}}
function kbPanel(){document.body.classList.add('kb');const st=KB.stage=kbEl('div',{id:'kbStage'});if(TITLE.on)startGame();OP.on=false;$('opStage').hidden=true;setPaused(true);G.activeView='cam';for(const u of G.units)u.offNet=false;
  document.head.appendChild(kbEl('style',{textContent:`body.kb>*:not(#kbStage):not(#kbP){display:none!important}#kbStage{position:fixed;inset:0 340px 0 0;background:#000;overflow:hidden}#kbP,#kbP *{box-sizing:border-box}#kbStage #paneCam{position:absolute;inset:0;width:100%;height:100%;border:0}#kbStage #paneCam>*:not(#cGl){display:none!important}#kbStage #cGl{width:100%;height:100%;touch-action:none;cursor:grab}
  #kbStage .l{position:absolute;z-index:5;transform:translate(-50%,-50%);font:600 15px/1.2 system-ui,sans-serif;color:#fff;background:#10181dcc;padding:5px 10px;border-radius:4px;white-space:nowrap;pointer-events:none;letter-spacing:0;text-transform:none}#kbStage .l[hidden]{display:none}
  #kbP{position:fixed;right:0;top:0;bottom:0;width:340px;background:#10181d;color:#e6ecea;font:15px/1.45 system-ui,sans-serif;overflow-y:auto;padding:16px 16px 28px;letter-spacing:0;text-transform:none}#kbP h2{font:600 20px/1.2 system-ui,sans-serif;margin:0 0 6px;color:#fff}#kbP h3{font:600 15px/1.2 system-ui,sans-serif;margin:20px 0 8px;color:#fff}#kbP p{margin:0 0 8px;color:#b4c0c0;font-size:14px}
  #kbP button{display:block;width:100%;text-align:left;font:15px/1.3 system-ui,sans-serif;background:#26353d;color:#eef3f1;border:0;border-radius:4px;padding:9px 12px;min-height:44px;margin:0 0 6px;cursor:pointer;letter-spacing:0;text-transform:none}#kbP button small{display:block;font-size:13px;opacity:.8}#kbP button:hover{background:#35474f}#kbP button[aria-pressed=true]{background:#d9a522;color:#14191c}#kbP :focus-visible{outline:2px solid #fff;outline-offset:2px}
  #kbP .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}#kbP .g button{margin:0}#kbP label{display:flex;gap:10px;align-items:center;min-height:40px;cursor:pointer}#kbP input[type=checkbox]{width:20px;height:20px;accent-color:#d9a522;margin:0}#kbP input[type=range]{flex:1;min-width:0;accent-color:#d9a522}
  @media(max-width:800px){#kbStage{inset:0 0 48vh 0}#kbP{top:auto;left:0;width:auto;height:48vh}}`}));
  KB.lab={};for(const k in KB.names)st.append(KB.lab[k]=kbEl('div',{className:'l',hidden:true},KB.names[k]));document.body.append(st);new ResizeObserver(()=>{if(!KB.still)fitPanes();}).observe(st);
  const btn=(t,f,s)=>kbEl('button',{type:'button',on:{click:f}},t,s!=null?kbEl('small',{},s):null),P=KB.p=kbEl('div',{id:'kbP',role:'region','aria-label':'KROK paint bench'});for(const ev of['keydown','keyup','pointerdown','click','wheel','contextmenu'])P.addEventListener(ev,e=>e.stopPropagation());
  KB.nB={};KB.sB={};KB.oB={};KB.info=kbEl('p',{});KB.msg=kbEl('p',{role:'status'});
  const tog=(k,n)=>kbEl('label',{},KB.oB[k]=kbEl('input',{type:'checkbox',id:'kb-'+k,on:{change:e=>{LV.opt[k]=e.target.checked;if(k==='rel')LV.U.uLr.value=+LV.opt.rel;else if(k==='sheen')LV.U.uLs.value=+LV.opt.sheen;else kbBuild();}}}),n);
  KB.tO=kbEl('output',{});KB.tI=kbEl('input',{type:'range',id:'kb-tod',min:0,max:23.9,step:.1,'aria-label':'Time of day',on:{input:()=>{G.tod=+KB.tI.value;LK.shT=-1e9;kbSync();}}});
  P.append(kbEl('h2',{},'KROK: paint and detail'),kbEl('p',{},'Three KROK in the game\'s own light. Drag to turn, scroll or pinch to zoom. Press 1, 2 or 3 to see one alone in the same place, 4 for all.'),
    ...Object.keys(KB.names).map((k,i)=>KB.nB[k]=btn((i+1)+'. '+KB.names[k],()=>{if(kbSlim())KB.on=new Set([k]);else if(KB.on.has(k)&&KB.on.size>1)KB.on.delete(k);else KB.on=new Set(['a','b','c'].filter(q=>q===k||KB.on.has(q)));kbSync();},'')),
    kbEl('h3',{},'Scenes'),kbEl('div',{className:'g'},...Object.keys(KBS).map(k=>KB.sB[k]=btn(KBS[k][0],()=>kbScene(k)))),kbEl('label',{},'Time',KB.tI,KB.tO),
    kbEl('h3',{},'The paint'),tog('camo','Splinter camouflage'),tog('text','Markings and warning stripes'),tog('wear','Wear and dirt'),tog('rel','Relief in the light'),tog('sheen','Satin sheen'),KB.info,KB.msg);document.body.append(P);
  const cv=glC,pts=new Map(),stop=e=>e.stopImmediatePropagation();cv.addEventListener('pointerdown',e=>{stop(e);cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);},true);
  cv.addEventListener('pointermove',e=>{stop(e);const q=pts.get(e.pointerId);if(!q)return;const o=KB.orb;if(pts.size===2){const[a,b]=[...pts.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]);pts.set(e.pointerId,[e.clientX,e.clientY]);const[c,d]=[...pts.values()];o.R=clamp(o.R*d0/Math.max(1,Math.hypot(c[0]-d[0],c[1]-d[1])),5,300);return;}o.yaw+=(e.clientX-q[0])*.005;o.pit=clamp(o.pit+(e.clientY-q[1])*.004,-.4,1.5);pts.set(e.pointerId,[e.clientX,e.clientY]);},true);
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{stop(e);pts.delete(e.pointerId);},true);cv.addEventListener('wheel',e=>{e.preventDefault();stop(e);KB.orb.R=clamp(KB.orb.R*Math.exp(e.deltaY*.001),5,300);},{capture:true,passive:false});
  addEventListener('keydown',e=>{stop(e);const i='1234'.indexOf(e.key);if(i<0||!e.key)return;KB.on=new Set(i===3?['a','b','c']:['abc'[i]]);kbSync();},true);
  R3.lookAt=R3.lookAt||new THREE.Vector3();kbBuild();kbScene(KB.scene);}
/* a picture for the builder's sheet: o = {scene, on:'abc', cam:{R,yaw,pit}, focus, opt} */
globalThis.__KBstill=o=>{KB.still=true;if(!KB.p)kbPanel();if(paneCam.parentElement!==KB.stage)KB.stage.appendChild(paneCam);KB.stage.style.inset='0';KB.p.hidden=true;fitPanes();if(o.opt){Object.assign(LV.opt,o.opt);kbBuild();}LV.U.uLr.value=+LV.opt.rel;LV.U.uLs.value=+LV.opt.sheen;KB.on=new Set((o.on||'abc').split(''));kbScene(o.scene);
  if(o.focus)KB.focus=o.focus;if(o.cam){const s=kbSpot().t;if(o.cam.R)KB.orb.R=o.cam.R;if(o.cam.yaw!=null)KB.orb.yaw=o.cam.yaw+s;if(o.cam.pit!=null)KB.orb.pit=o.cam.pit;}if(o.ang!=null)KB.ang=o.ang;for(let i=0;i<2;i++){LK.cut=true;LK.shT=-1e9;kbStep(.016);}return glC.toDataURL('image/jpeg',.92);};
/* what a still cannot show: how much the picture flickers while the camera pans by a quarter of a pixel or so a frame (a pixel that goes up and down again, by
   1000, over the middle of the picture), and how long a picture takes, each model alone in the same place */
globalThis.__KBmeasure=(o,n)=>{const cv=document.createElement('canvas'),W=cv.width=glC.width,H=cv.height=glC.height,g=cv.getContext('2d',{willReadFrequently:true}),out={},B=o.box||[.3,.25,.7,.75],x0=W*B[0]|0,y0=H*B[1]|0,w=W*(B[2]-B[0])|0,h=H*(B[3]-B[1])|0,pn=performance.now;
  for(const k of['a','b','c']){__KBstill({...o,on:k});let t=pn.call(performance);performance.now=()=>t;const F=[];try{for(let i=0;i<n;i++){t+=33;KB.orb.yaw+=.00027;kbStep(.033);g.drawImage(glC,0,0);const d=g.getImageData(x0,y0,w,h).data,f=new Float32Array(w*h);for(let q=0;q<f.length;q++)f[q]=(d[q*4]*.21+d[q*4+1]*.72+d[q*4+2]*.07)/255;F.push(f);}}finally{performance.now=pn;}
    let s=0;for(let q=0;q<w*h;q++)for(let i=1;i<n-1;i++){const a=F[i][q]-F[i-1][q],b=F[i+1][q]-F[i][q];if(a*b<0)s+=Math.min(Math.abs(a),Math.abs(b));}out[k]={flicker:+(s/(w*h)/(n-2)*1000).toFixed(3),ms:[]};}
  const gl=R3.renderer.getContext(),px=new Uint8Array(4);for(let i=0;i<36;i++)for(const k of i%2?['a','b','c']:['c','b','a']){KB.on=new Set([k]);kbPlace();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();for(let q=0;q<4;q++)drawMain(R3.scene,R3.cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>3)out[k].ms.push((performance.now()-t)/4);}
  for(const k in out)out[k].ms=+out[k].ms.sort((a,b)=>a-b)[out[k].ms.length>>1].toFixed(2);return out;};
globalThis.__KB=KB;globalThis.__LV=LV;

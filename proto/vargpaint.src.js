/* ================= VARG'S PAINT BENCH (issue 344, built by proto/vargpaint.js from this file and index.html) =================
   Three VARG side by side in the real game's light: the game's own today (01B, Magnus's design, issue 110), the same model with a painted surface, and the painted
   one with finer shapes inside the same outline. The paint's shader is KROK's (lvMat in index.html); the sheet (VG, vg...) and the finer model (mkVarg) are here. */
/* ---------- the sheet: every side of the hull and of the turret has its own area, 128 pixels a metre (160 on the model, which is drawn at 0.8) ---------- */
const VG={N:2048,S:128,opt:{camo:true,wear:true,text:true},uLr:LV.uLr,uLs:LV.uLs};
/* an area: its corner on the sheet, what runs to the right (axis, sign, from, to) and what runs up */
const vgArea=(px,py,ua,us,u0,u1,va,vs,v0,v1)=>{const S=VG.S,ax=(a,s)=>[0,1,2].map(i=>i===a?s:0);return{px,py,w:(u1-u0)*S,h:(v1-v0)*S,u0,u1,v0,v1,X:u=>px+(us>0?u-u0:u1-u)*S,Y:v=>py+(vs>0?v1-v:v-v0)*S,tx:ax(ua,us),ty:ax(va,vs),uv:(x,y,z)=>[[x,y,z][ua],[x,y,z][va]]};};
const VGR={hull:{l:vgArea(4,4,0,1,-4.65,4.55,1,1,.95,3.45),r:vgArea(4,332,0,-1,-4.65,4.55,1,1,.95,3.45),t:vgArea(4,660,0,1,-4.65,4.55,2,-1,-2.85,2.85),f:vgArea(1190,4,2,-1,-2.85,2.85,1,1,.95,3.45),a:vgArea(1190,332,2,1,-2.85,2.85,1,1,.95,3.45)},
  tur:{l:vgArea(1190,660,0,1,-2.5,2.7,1,1,-.55,.95),r:vgArea(1190,860,0,-1,-2.5,2.7,1,1,-.55,.95),t:vgArea(1190,1060,0,1,-2.5,2.7,2,-1,-1.7,1.7),f:vgArea(4,1400,2,-1,-1.7,1.7,1,1,-.55,.95),a:vgArea(447,1400,2,1,-1.7,1.7,1,1,-.55,.95)},
  skirt:{px:4,py:1600,w:666,h:243,seg:4}};
const VGP={y:1600,w:330,x:i=>680+i*334};/* the patches for other parts: metal, rubber, glass, plain, as KROK's (LVP) */
/* ---------- the painting ---------- */
function vgPaint(rd){const t0=performance.now(),N=VG.N,S=VG.S,O=VG.opt,K=unitSkin(),C=mkCanvas(N,N),H=mkCanvas(N,N),c=C.getContext('2d',{willReadFrequently:true}),h=H.getContext('2d',{willReadFrequently:true}),r=rng(1101),nz=lvNoise();
  c.fillStyle=lvHex(K.a,1);c.fillRect(0,0,N,N);h.fillStyle='rgb(128,128,128)';h.fillRect(0,0,N,N);
  const clip=(R,f)=>{for(const q of[c,h]){q.save();q.beginPath();q.rect(R.px-2,R.py-2,R.w+4,R.h+4);q.clip();}f(R);c.restore();h.restore();};
  const line=(R,x0,y0,x1,y1,w,d)=>{for(const[q,s]of[[c,`rgba(12,14,16,${.55*(d||1)})`],[h,`rgba(40,40,40,${d||1})`]]){q.strokeStyle=s;q.lineWidth=w||2.2;q.beginPath();q.moveTo(R.X(x0),R.Y(y0));q.lineTo(R.X(x1),R.Y(y1));q.stroke();}};
  const box2=(R,x,y,w,d)=>[Math.min(R.X(x),R.X(x+w)),Math.min(R.Y(y),R.Y(y+d)),w*S,d*S];
  const rivets=(R,x0,y0,x1,y1,st)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/(st||.16)));for(let i=0;i<=n;i++){const X=R.X(x0+(x1-x0)*i/n),Y=R.Y(y0+(y1-y0)*i/n);c.fillStyle='rgba(15,18,20,.3)';c.beginPath();c.arc(X,Y+.8,2.1,0,7);c.fill();h.fillStyle='rgb(182,182,182)';h.beginPath();h.arc(X,Y,2.1,0,7);h.fill();}};
  const cut=(g,a,b,e,f,z)=>{g.beginPath();g.moveTo(a+z,b);g.lineTo(a+e-z,b);g.lineTo(a+e,b+z);g.lineTo(a+e,b+f-z);g.lineTo(a+e-z,b+f);g.lineTo(a+z,b+f);g.lineTo(a,b+f-z);g.lineTo(a,b+z);g.closePath();};
  const hatch=(R,x,y,w,d,fill)=>{const[X,Y,W,D]=box2(R,x,y,w,d);cut(h,X,Y,W,D,7);h.fillStyle='rgb(152,152,152)';h.fill();h.strokeStyle='rgb(38,38,38)';h.lineWidth=3.2;h.stroke();cut(c,X,Y,W,D,7);c.fillStyle=fill||'rgba(255,255,255,.05)';c.fill();c.strokeStyle='rgba(10,12,14,.62)';c.lineWidth=2.6;c.stroke();
    for(const[a,b]of[[9,9],[W-9,9],[9,D-9],[W-9,D-9]]){c.fillStyle='rgba(10,12,14,.5)';c.beginPath();c.arc(X+a,Y+b,2.3,0,7);c.fill();h.fillStyle='rgb(88,88,88)';h.beginPath();h.arc(X+a,Y+b,2.3,0,7);h.fill();}
    if(W>50&&D>40){c.fillStyle='rgba(10,12,14,.55)';c.fillRect(X+W/2-9,Y+D-14,18,5);h.fillStyle='rgb(80,80,80)';h.fillRect(X+W/2-9,Y+D-14,18,5);}};
  /* a rough surface to step on: dark, grainy, with cut corners */
  const grip=(R,x,y,w,d)=>{const[X,Y,W,D]=box2(R,x,y,w,d);cut(c,X,Y,W,D,9);c.fillStyle=lvHex(K.a,.5);c.globalAlpha=.8;c.fill();c.globalAlpha=1;for(let i=0;i<W*D/14;i++){const a=X+4+r()*(W-8),b=Y+4+r()*(D-8),k=r();c.fillStyle=k<.5?'rgba(10,12,12,.35)':'rgba(190,190,175,.16)';c.fillRect(a,b,1.6,1.6);h.fillStyle=k<.5?'rgb(108,108,108)':'rgb(152,152,152)';h.fillRect(a,b,1.6,1.6);}};
  const MARK='#'+new THREE.Color(svTone()).getHexString(),txt=(R,t,x,y,m,o)=>{if(!O.text)return;o=o||{};c.save();c.translate(R.X(x),R.Y(y));if(o.rot)c.rotate(o.rot);c.font=`${o.w||600} ${m*S}px "Arial Narrow","Helvetica Neue",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.globalAlpha=o.a||.85;c.fillStyle=o.c||MARK;c.fillText(t,0,0);c.restore();};
  const stripes=(R,x,y,w,d)=>{if(!O.text)return;const[X,Y,W,D]=box2(R,x,y,w,d),q=Math.min(W,D);c.save();c.beginPath();c.rect(X,Y,W,D);c.clip();c.fillStyle='#d9a522';c.fillRect(X,Y,W,D);c.fillStyle='#1b1c1e';for(let i=-D-q;i<W+D;i+=q*1.6){c.beginPath();c.moveTo(X+i,Y+D);c.lineTo(X+i+q*.8,Y+D);c.lineTo(X+i+q*.8+D,Y);c.lineTo(X+i+D,Y);c.fill();}c.restore();};
  const soft=(R,x,y,rx,ry,a,col)=>{c.save();c.translate(R.X(x),R.Y(y));c.scale(rx*S,ry*S);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${col||'8,10,12'},${a})`);g.addColorStop(.55,`rgba(${col||'8,10,12'},${a*.45})`);g.addColorStop(1,`rgba(${col||'8,10,12'},0)`);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();};
  /* the splinter camouflage: straight-edged pieces on the hull unrolled round its girth, so that they run on from the side over the edge to the top */
  const sn=+K.key.split(':')[1],cols=sn>.5?[lvHex(K.a,.80),lvHex(K.a,.55,0xffffff),lvHex(K.a,.62)]:[lvHex(K.a,.70),lvHex(K.a,.36,0xb7ab7c),lvHex(K.a,.50)];
  const shards=(x0,x1,g,k0,seed)=>{const q=rng(seed),L=[];for(const[k,n,big]of[[0,11,1],[1,9,.85],[2,8,.55]])for(let i=0;i<n*k0;i++){const cx=x0+(i+q())/(n*k0)*(x1-x0),cs=-g+q()*2*g,a=(q()<.5?.5:-.62)+(q()-.5)*.5,l=(.8+q()*1.1)*big,w=(.3+q()*.38)*big;L.push({k,P:[[-l,-w*.2],[-l*.45,-w],[l*.25,-w*.55],[l*.6,-w*1.05],[l,w*.1],[l*.35,w*.9],[-l*.1,w*.45],[-l*.55,w]].map(([u,v])=>[cx+u*Math.cos(a)-v*Math.sin(a),cs+u*Math.sin(a)+v*Math.cos(a)])});}return L.sort((a,b)=>a.k-b.k);};
  const camo=(R,L,m)=>{if(O.camo)for(const{k,P}of L){c.fillStyle=cols[k];c.beginPath();P.forEach(([x,s],j)=>{const[u,v]=m(x,s);j?c.lineTo(R.X(u),R.Y(v)):c.moveTo(R.X(u),R.Y(v));});c.closePath();c.fill();}};
  const runs=(R,x0,x1,Y,n,len)=>{if(!O.wear)return;for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=Y[i%Y.length],l=(.1+r()*.4)*(len||1),d=r()<.55?'14,15,14':'196,190,168',g=c.createLinearGradient(0,R.Y(y),0,R.Y(y-l));g.addColorStop(0,`rgba(${d},${.10+r()*.17})`);g.addColorStop(1,`rgba(${d},0)`);c.fillStyle=g;c.fillRect(R.X(x),R.Y(y),1.5+r()*5,l*S);}};
  const blots=(R,n,k)=>{if(O.wear)for(let i=0;i<n;i++)soft(R,R.u0+r()*(R.u1-R.u0),R.v0+r()*(R.v1-R.v0),.12+r()*.5,.08+r()*.25,(.05+r()*.08)*(k||1),r()<.5?'16,17,16':'205,200,180');};
  const h1=VGR.hull,LH=shards(-4.7,4.6,4.2,1.5,19),JX=[-2.62,-.98,.62,2.4];
  /* the hull's sides: bolted plates between the frames, dust thrown up from the skirt along the foot */
  for(const[R,sg]of[[h1.l,1],[h1.r,-1]])clip(R,()=>{camo(R,LH,(x,s)=>[x,1.75-(s*sg-2.35)]);
    {const g=c.createLinearGradient(0,R.Y(1.5),0,R.Y(1.02));g.addColorStop(0,'rgba(8,10,12,0)');g.addColorStop(1,'rgba(8,10,12,.42)');c.fillStyle=g;c.fillRect(R.px,R.Y(1.5),R.w,.6*S);}
    for(const x of JX){line(R,x,1.05,x,1.76,3);for(const d of[-.06,.06])rivets(R,x+d,1.12,x+d,1.7,.14);}line(R,-3.95,1.69,4.2,1.69,1.8,.6);line(R,-3.95,1.13,4.2,1.13,1.8,.6);
    hatch(R,-3.72,1.2,.8,.42);hatch(R,1.62,1.2,.62,.42);hatch(R,2.66,1.16,.5,.32);txt(R,'LADDNING',1.93,1.655,.065);txt(R,'KYLLUFT',-.2,1.665,.065);txt(R,'EJ STEG',-3.32,1.15,.06);
    /* the fans' mounts, above the hull's edge */line(R,-3.75,2.5,-2.7,2.5,2,.8);rivets(R,-3.68,2.56,-2.8,2.56,.13);rivets(R,-3.68,2.1,-2.75,2.1,.13);txt(R,'FARA',-3.25,2.86,.12,{c:'#e2ddd0',w:700});txt(R,'FLÄKT',-3.25,2.74,.09,{c:'#e2ddd0'});stripes(R,-3.7,2.97,.92,.08);
    runs(R,-3.9,4.2,[1.69,1.75,1.5],130);if(O.wear)for(let i=0;i<46;i++)soft(R,-4+r()*8.2,1.06+r()*.1,.14+r()*.4,.06+r()*.16,.12+r()*.14,sn>.5?'208,208,204':'150,138,108');});
  /* the top: the chamfers, the spine, the bow's slope and the engine deck */
  clip(h1.t,()=>{const R=h1.t;camo(R,LH,(x,s)=>[x,s]);for(const x of JX){line(R,x,-2.35,x,2.35,3);for(const d of[-.07,.07])rivets(R,x+d,-2.25,x+d,2.25,.17);}
    for(const s of[-1,1]){line(R,-3.95,s*1.75,2.4,s*1.75,2,.7);line(R,2.4,s*1.75,4.3,s*1.55,2,.7);rivets(R,-3.9,s*1.82,2.35,s*1.82,.2);line(R,2.4,s*.38,4.2,s*.34,1.8,.7);line(R,3.98,0,3.98,s*1.5,2.2);rivets(R,4.06,s*.1,4.06,s*1.45,.15);
      grip(R,.2,s*1.36-.24,2.05,.48);txt(R,'GÅ HÄR',1.2,s*1.36,.1,{a:.7});hatch(R,2.55,s*.2-.13,.36,.26);txt(R,'LYFTÖGLA',2.0,s*1.66,.06);soft(R,-2,s*1.9,1.4,.3,.4);}
    soft(R,.1,0,1.75,1.55,.7);/* closed-in light under the turret */soft(R,-3.3,0,.9,2.4,.5);
    hatch(R,2.62,-.95,.34,.44);hatch(R,2.62,.51,.34,.44);line(R,-2.8,-1.8,-1.1,-1.8,2.2);line(R,-2.8,1.8,-1.1,1.8,2.2);
    if(O.wear){for(let i=0;i<24;i++)soft(R,-2.6+r()*1.4,-1.7+r()*3.4,.1+r()*.3,.06+r()*.16,.12+r()*.12,'20,19,17');for(let i=0;i<30;i++)soft(R,3.4+r()*.9,-1.6+r()*3.2,.1+r()*.3,.05+r()*.14,.10+r()*.12,sn>.5?'208,208,204':'150,138,108');}blots(R,70);});
  /* the bow's edge and the stern */
  const LE=shards(-2.9,2.9,1.3,.8,31);
  clip(h1.f,()=>{const R=h1.f;camo(R,LE,(z,s)=>[z,1.9+s]);line(R,-2.1,1.3,2.1,1.3,2);rivets(R,-2,1.36,2,1.36,.2);line(R,0,1,0,1.75,2);if(O.wear)for(let i=0;i<30;i++)soft(R,-2.2+r()*4.4,1.06+r()*.14,.14+r()*.3,.05+r()*.14,.14+r()*.14,sn>.5?'208,208,204':'150,138,108');});
  clip(h1.a,()=>{const R=h1.a;camo(R,LE,(z,s)=>[-z,1.9+s]);for(const s of[-1,1]){line(R,s*.74,1.1,s*.74,2.3,2.8);for(const d of[-.06,.06])rivets(R,s*.74+d,1.2,s*.74+d,2.2,.14);txt(R,'BOGSERING',s*1.4,1.26,.07);}line(R,-2.3,1.76,2.3,1.76,1.8,.6);txt(R,'MUS',0,2.02,.17,{w:700});txt(R,'HÅLL AVSTÅND 10 M',0,1.26,.07);
    stripes(R,-.62,1.31,1.24,.06);runs(R,-2.3,2.3,[2.2,1.76],60);if(O.wear)for(let i=0;i<30;i++)soft(R,-2.3+r()*4.6,1.06+r()*.2,.14+r()*.3,.06+r()*.16,.14+r()*.14,sn>.5?'208,208,204':'150,138,108');});
  /* the turret */
  const t1=VGR.tur,LT=shards(-2.6,2.8,2.1,.8,47);
  for(const[R,sg]of[[t1.l,1],[t1.r,-1]])clip(R,()=>{camo(R,LT,(x,s)=>[x,.05-(s*sg-1.35)]);line(R,-2.4,.05,2.6,.05,2,.7);for(const x of[-1.1,.75]){line(R,x,-.5,x,.6,2.6);for(const d of[-.055,.055])rivets(R,x+d,-.4,x+d,.45,.12);}rivets(R,-1.9,-.02,.7,-.02,.15);runs(R,-2,1.8,[.05,.45],50,.7);
    {const g=c.createLinearGradient(0,R.Y(-.1),0,R.Y(-.45));g.addColorStop(0,'rgba(8,10,12,0)');g.addColorStop(1,'rgba(8,10,12,.45)');c.fillStyle=g;c.fillRect(R.px,R.Y(-.1),R.w,.5*S);}});
  clip(t1.t,()=>{const R=t1.t;camo(R,LT,(x,s)=>[x,s]);for(const s of[-1,1]){line(R,-2,s*.95,.75,s*.95,2,.7);line(R,.75,s*.95,1.75,s*.5,2,.7);rivets(R,-1.95,s*.88,.7,s*.88,.16);}for(const x of[-1.1,.75]){line(R,x,-1.35,x,1.35,2.6);for(const d of[-.055,.055])rivets(R,x+d,-.85,x+d,.85,.15);}
    hatch(R,-1.86,-.42,.62,.84);hatch(R,.86,-.3,.42,.6);grip(R,.02,-.82,.62,.5);soft(R,-.85,-.55,.55,.55,.5);soft(R,-.55,.3,.8,.65,.3);txt(R,'SIKTE',.32,.62,.07);blots(R,34);});
  for(const R of[t1.f,t1.a])clip(R,()=>{camo(R,LT,(x,s)=>[x*.7,s]);line(R,-1.4,.05,1.4,.05,1.8,.7);blots(R,8);});
  /* the last coat: uneven sun-bleached paint, and bare metal where it has worn off along the edges */
  const cd=c.getImageData(0,0,N,VGP.y-4),hd0=h.getImageData(0,0,N,VGP.y-4),D=cd.data,A=hd0.data,G=new Uint8ClampedArray(N*N).fill(.42*255);
  for(let y=0;y<VGP.y-4;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4,a=nz.at(x*.45,y*.45),b=nz.at(x*1.9+90,y*1.9+37),hh=A[o];let k=O.wear?.86+a*.22+b*.06:1,g=O.wear?.42+a*.3-b*.1:.5;if(D[o]+D[o+1]+D[o+2]<100)g*=.45;
    if(O.wear){const e=Math.max(Math.abs(hh-(A[o-16]??hh)),Math.abs(hh-(A[o+16]??hh)),Math.abs(hh-(A[o-16*N]??hh)));if(e>18&&b>.58&&hh>120){const m=clamp((b-.58)*7,0,.8);D[o]+=(172-D[o])*m;D[o+1]+=(174-D[o+1])*m;D[o+2]+=(170-D[o+2])*m;g=.9;}}
    D[o]*=k;D[o+1]*=k;D[o+2]*=k;G[y*N+x]=g*255;}
  c.putImageData(cd,0,0);
  /* the skirt, four segments of rubberised cloth side by side: seams, a clamped upper edge, fingers cut at the foot, dust and salt from below */
  {const Q=VGR.skirt,W=Q.w/Q.seg,im=c.createImageData(Q.w,Q.h),hm=h.createImageData(Q.w,Q.h);for(let y=0;y<Q.h;y++)for(let x=0;x<Q.w;x++){const o=(y*Q.w+x)*4,t=1-y/Q.h,u=(x%W)/W,a=nz.at(x*1.3+7,y*1.3),b=nz.at(x*4,y*.8+50),d=nz.at(x*.6+300,y*.6+(x/W|0)*70);
      let v=44+a*22+b*7,dust=O.wear?clamp((.62-t)*1.5+(d-.5)*1.3,0,1)*.6+(t>.8?clamp(d-.35,0,1)*.3:0):0;const e=Math.min(u,1-u)*W;let k=.5;if(e<3){v*=.55;k=.3;}else if(e<9){v*=1.18;k=.62;}/* the seam and its doubled edge */
      if(t<.36){const f=(u*7)%1,q=Math.min(f,1-f)*W/7;if(q<1.7){v*=.4;k=.2;}}if(Math.abs(t-.37)<.012){v*=.7;k=.35;}if(t>.80&&t<.825){v*=.6;k=.3;}
      const du=sn>.5?[188,190,190]:[128,118,94];im.data[o]=v+(du[0]-v)*dust;im.data[o+1]=v*1.01+(du[1]-v)*dust;im.data[o+2]=v*1.03+(du[2]-v)*dust;im.data[o+3]=hm.data[o+3]=255;hm.data[o]=hm.data[o+1]=hm.data[o+2]=clamp(k+(a-.5)*.12,0,1)*255;G[(y+Q.py)*N+x+Q.px]=(.16-dust*.12)*255;}
    c.putImageData(im,Q.px,Q.py);h.putImageData(hm,Q.px,Q.py);}
  /* the patches for the other parts, in greys that the part's own colour shines through */
  const P=VGP.w,pat=(i,g,f)=>{const x0=VGP.x(i),im=c.createImageData(P,P),hm=h.createImageData(P,P);for(let y=0;y<P;y++)for(let x=0;x<P;x++){const[a,b]=f(x,y),o=(y*P+x)*4;im.data[o]=im.data[o+1]=im.data[o+2]=clamp(a,0,1)*255;hm.data[o]=hm.data[o+1]=hm.data[o+2]=clamp(b,0,1)*255;im.data[o+3]=hm.data[o+3]=255;}c.putImageData(im,x0,VGP.y);h.putImageData(hm,x0,VGP.y);for(let y=VGP.y-2;y<VGP.y+P+2;y++)G.fill(g*255,y*N+x0-2,y*N+x0+P+2);};
  pat(0,.55,(x,y)=>{const a=nz.at(x*2.1,y*2.1),b=nz.at(x*5+a*40,y*1.3+x*.2);return[.74+a*.24+(O.wear&&b>.7?(b-.7)*1.6:0),.5+(a-.5)*.1];});pat(1,.04,(x,y)=>{const a=nz.at(x*3,y*3);return[.78+a*.22,.5+((x/11|0)+(y/11|0)&1?.1:-.1)];});pat(2,1,()=>[1,.5]);pat(3,.16,(x,y)=>{const a=nz.at(x*.7,y*.7),b=nz.at(x*2.3+40,y*2.3);return O.wear?[.84+a*.18-(b>.72?(b-.72)*1.2:0),.5+(b-.5)*.05]:[.97,.5];});
  /* the relief as slopes, so that the smaller copies of the sheet even it out by themselves */
  const hd=h.getImageData(0,0,N,N),Q=hd.data,V=new Uint8ClampedArray(N*N);for(let i=0;i<V.length;i++)V[i]=Q[i*4];for(let y=0;y<N;y++){const u=(y?y-1:0)*N,d=(y<N-1?y+1:y)*N,m=y*N;for(let x=0;x<N;x++){const o=(m+x)*4;Q[o]=128+(V[m+(x?x-1:0)]-V[m+(x<N-1?x+1:x)])*.5;Q[o+1]=128+(V[d+x]-V[u+x])*.5;Q[o+2]=G[m+x];Q[o+3]=255;}}
  h.putImageData(hd,0,0);
  const an=Math.min(8,rd?rd.capabilities.getMaxAnisotropy():1),tx=(cv,n)=>{let k=cv;if(n<N){k=mkCanvas(n,n);const q=k.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(cv,0,0,n,n);}const t=new THREE.CanvasTexture(k);t.anisotropy=an;return t;};
  if(!VG.U)VG.U=[N,N/2,N/4].map(n=>({n,uLc:{value:null},uLn:{value:null},uLr:VG.uLr,uLs:VG.uLs}));for(const u of VG.U)for(const[k,cv]of[['uLc',C],['uLn',H]]){if(u[k].value)u[k].value.dispose();u[k].value=tx(cv,u.n);}
  VG.key=K.key;VG.C=C;VG.H=H;VG.ms=performance.now()-t0;}
/*VG-MAT*/
/* ---------- a finished model gets the sheet: every flat piece finds its side of the hull or the turret, the skirt its segment, other parts a patch by their colour ---------- */
function vgDress(g,plan){const K=unitSkin(),hx=v=>'#'+new THREE.Color(v).getHexString(),A=new THREE.Color(K.a),B=new THREE.Color(K.b),tone={[hx(K.a)]:[1,1,1],[hx(K.b)]:[B.r/A.r,B.g/A.g,B.b/A.b]},kind={'#232629':'metal','#3b4046':'metal','#4e565d':'metal','#7d7a72':'metal','#2a2c2f':'metal','#1a1b1d':'rubber','#15181c':'glass'},done=[],pl=plan||vPlan(1.3),Q=VGR.skirt;
  /* the skirt's outline from its foot up, to lay the cloth along it */const pr=[[-.3,.06],[.1,0],[.3,.06],[.45,.28],[.49,.52],[.42,.8],[.24,1.02],[-.1,1.12],[-.24,1.12]],al=[0];for(let i=1;i<pr.length;i++)al.push(al[i-1]+Math.hypot(pr[i][0]-pr[i-1][0],pr[i][1]-pr[i-1][1]));
  const along=(o,y)=>{let b=9,v=0;for(let i=1;i<pr.length;i++){const[ax,ay]=pr[i-1],dx=pr[i][0]-ax,dy=pr[i][1]-ay,t=clamp(((o-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1),d=Math.hypot(o-ax-dx*t,y-ay-dy*t);if(d<b){b=d;v=al[i-1]+(al[i]-al[i-1])*t;}}return v/al[al.length-1];};
  g.traverse(o=>{if(o.isMesh&&o.material===vcMat())done.push(o);});
  for(const o of done){const ge=o.geometry,P=ge.attributes.position,C=ge.attributes.color,c=new THREE.Color(),U=new Float32Array(P.count*2),X=new Float32Array(P.count*3),Y=new Float32Array(P.count*3),part=o.parent===g.userData.tur?'tur':o.parent===g?'hull':null;
    const a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3(),nn=new THREE.Vector3();
    const face=i=>{a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);d.fromBufferAttribute(P,i+2);return nn.copy(e1.subVectors(b,a)).cross(e2.subVectors(d,a)).normalize();},col=i=>'#'+c.setRGB(C.getX(i),C.getY(i),C.getZ(i)).getHexString();
    for(let i=0;i<P.count;){const n0=face(i).clone(),k=col(i);
      if(k==='#1b1c1e'&&part==='hull'&&a.y<1.2){/* the skirt */const mx=(a.x+b.x+d.x)/3,mz=(a.z+b.z+d.z)/3;let s=0,bd=1e9;for(let q=0;q<pl.length;q++){const A0=pl[q],B0=pl[(q+1)%pl.length],dx=B0[0]-A0[0],dz=B0[1]-A0[1],t=clamp(((mx-A0[0])*dx+(mz-A0[1])*dz)/(dx*dx+dz*dz),0,1),D=Math.hypot(mx-A0[0]-dx*t,mz-A0[1]-dz*t);if(D<bd){bd=D;s=q;}}
        const A0=pl[s],B0=pl[(s+1)%pl.length],L=Math.hypot(B0[0]-A0[0],B0[1]-A0[1]),tx=[(B0[0]-A0[0])/L,(B0[1]-A0[1])/L];let nx=tx[1],nz=-tx[0];if(nx*mx+nz*mz<0){nx=-nx;nz=-nz;}const T=new THREE.Vector3(tx[0],0,tx[1]),W=Q.w/Q.seg;T.addScaledVector(n0,-T.dot(n0)).normalize();const R=new THREE.Vector3().crossVectors(n0,T);if(R.y<0)R.negate();
        for(let q=i;q<i+3;q++){const x=P.getX(q)-A0[0],y=P.getY(q),z=P.getZ(q)-A0[1],u=clamp((x*tx[0]+z*tx[1])/L,.004,.996),w=clamp(along(x*nx+z*nz,y),.01,.99);U[q*2]=(Q.px+(s%Q.seg+u)*W)/VG.N;U[q*2+1]=1-(Q.py+(1-w)*Q.h)/VG.N;X.set([T.x,T.y,T.z],q*3);Y.set([R.x,R.y,R.z],q*3);C.setXYZ(q,1,1,1);}i+=3;continue;}
      let j=i+3;while(j<P.count&&j<i+36&&col(j)===k&&face(j).dot(n0)>.999)j+=3;
      const ax=Math.abs(n0.x),ay=Math.abs(n0.y),az=Math.abs(n0.z),s=ay>.6?'t':az>=ax*.8?(n0.z>0?'l':'r'):n0.x>0?'f':'a',R=VGR[part||'hull'][s];let hi=-9;for(let q=i;q<j;q++)hi=Math.max(hi,P.getY(q));const isH=part&&tone[k]&&!(part==='hull'&&hi>3.4);let px;
      if(isH){px=q=>{const[u,v]=R.uv(P.getX(q),P.getY(q),P.getZ(q));return[R.X(u),R.Y(v)];};for(let q=i;q<j;q++)C.setXYZ(q,...tone[k]);}
      else{let u0=1e9,v0=1e9,u1=-1e9,v1=-1e9;for(let q=i;q<j;q++){const[u,v]=R.uv(P.getX(q),P.getY(q),P.getZ(q));u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);}const w=VGP.w-12,sc=Math.min(VG.S*1.4,w/Math.max(u1-u0,v1-v0,.01)),p0=VGP.x(LVP[kind[k]||'plain'])+6,h0=(w-(u1-u0)*sc)*hash2(i,j,5),h1=(w-(v1-v0)*sc)*hash2(j,i,9),fu=R.tx[0]+R.tx[1]+R.tx[2],fv=R.ty[0]+R.ty[1]+R.ty[2];
        px=q=>{const[u,v]=R.uv(P.getX(q),P.getY(q),P.getZ(q));return[p0+h0+(fu>0?u-u0:u1-u)*sc,VGP.y+6+h1+(fv>0?v1-v:v-v0)*sc];};}
      const tx=new THREE.Vector3(...R.tx),ty=new THREE.Vector3(...R.ty);tx.addScaledVector(n0,-tx.dot(n0)).normalize();ty.addScaledVector(n0,-ty.dot(n0)).normalize();
      for(let q=i;q<j;q++){const[u,v]=px(q);U[q*2]=u/VG.N;U[q*2+1]=1-v/VG.N;X.set([tx.x,tx.y,tx.z],q*3);Y.set([ty.x,ty.y,ty.z],q*3);}i=j;}
    C.needsUpdate=true;ge.setAttribute('lUv',new THREE.BufferAttribute(U,2));ge.setAttribute('lTx',new THREE.BufferAttribute(X,3));ge.setAttribute('lTy',new THREE.BufferAttribute(Y,3));o.material=vgMat();}
  return g;}
/* ---------- the finer model ---------- */
/* VARG 01B (Magnus's design, issue 110) with finer shapes inside the same outline: the length, the turret's place and turning point, the gun's height and length, the
   panels in the unit's colour, the flag, the number and the lifting lugs are where they were */
/* the skirt's outline, narrower than 01B's (Magnus 28 Dec: "slightly less wide"): 0.3 m on each side, taken from the empty deck, the hull as it was */
const VGW=2.85;
/* the fans' height: 0.11 m over 01B's, so that the ring clears the hull's roof */
const VGF=3.36;
function vgPlan(step){const half=[[4.4,0],[4.4,1.7],[3.4,VGW]],r=.85,pts=[];
  for(let a=0;a<=4;a++){const t=a/4*PI/2;half.push([-3.6-Math.sin(t)*r,VGW-r+Math.cos(t)*r]);}
  half.push([-4.45,0]);const full=half.concat(half.slice(1,-1).reverse().map(([x,z])=>[x,-z]),[half[0]]);
  for(let i=0;i<full.length-1;i++){const[x0,z0]=full[i],[x1,z1]=full[i+1],L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/step));for(let j=0;j<n;j++)pts.push([x0+(x1-x0)*j/n,z0+(z1-z0)*j/n]);}
  return pts;}
const VARG2={};
function mkVarg(g,u,SK,CS){const V=(x,y,z)=>new THREE.Vector3(x,y,z),HULL=mat(SK.a),HULL2=mat(SK.b),RING=mat(SK.c),DK=mat(0x232629),GR=mat(0x3b4046),SKIRT=mat(0x1b1c1e),RUB=mat(0x1a1b1d),T=mat(u.color),GUN=mat(0x4e565d),MET=mat(0x7d7a72),SEN=mat(0x15181c),RED=mat(0xb8382a),YEL=mat(0xe8b224);
  const add=(to,geo,m,x,y,z)=>{const o=mesh(geo,m,x,y,z);to.add(o);return o;},rod=(to,p,q,r0,r1,m,n)=>{const d=V(0,0,0).subVectors(q,p),o=mesh(cyl(r1,r0,Math.round(d.length()*1000)/1000,n||6),m);o.position.copy(p).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());to.add(o);return o;};
  /* a box with cut edges; a plate standing t proud of a face given by its four corners, over a part of it (0 to 1 along AB and along AD) */
  const cbox=(l,h,w,c)=>{const k='vb'+[l,h,w,c];if(!GEOS.has(k)){const p=(q)=>{const y=h/2-q,z=w/2-q,e=c;return[[-z,-y+e],[-z,y-e],[-z+e,y],[z-e,y],[z,y-e],[z,-y+e],[z-e,-y],[-z+e,-y]];};GEOS.set(k,vLoft([[-l/2,p(c)],[-l/2+c,p(0)],[l/2-c,p(0)],[l/2,p(c)]]));}return GEOS.get(k);};
  const plate=(to,F,[u0,u1],[v0,v1],t,m,out,cut)=>{const[A,B,C,D]=F.map(q=>V(...q)),at=(a,b)=>A.clone().lerp(B,a).lerp(D.clone().lerp(C,a),b),n=V(0,0,0).crossVectors(V(0,0,0).subVectors(B,A),V(0,0,0).subVectors(D,A)).normalize(),o=V(...out);if(n.dot(at(.5,.5).sub(o))<0)n.negate();
    const lu=A.distanceTo(B),lv=A.distanceTo(D),k=cut==null?t*.8:cut,q=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],lo=q.map(([a,b])=>at(a,b).addScaledVector(n,-.004)),hi=q.map(([a,b],i)=>at(a+(i===0||i===3?k:-k)/lu,b+(i<2?k:-k)/lv).addScaledVector(n,t)),P=[];for(let i=0;i<4;i++){const j=(i+1)%4;P.push(lo[i],lo[j],hi[j],lo[i],hi[j],hi[i]);}P.push(hi[0],hi[1],hi[2],hi[0],hi[2],hi[3]);
    const c=at((u0+u1)/2,(v0+v1)/2).addScaledVector(n,-.3);to.add(new THREE.Mesh(vFaces(P,()=>c),m));return n;};
  const lathe=(R,n)=>{const L=new THREE.LatheGeometry(R.map(([r,y])=>new THREE.Vector2(r,y)),n);L.rotateZ(-PI/2);return L;};/* turned to lie along x, the profile's height towards the bow */
  if(!VARG2.skirt){
    /* the skirt: cloth swept along the old plan, smooth within a segment and pinched at every joint */
    const pl=vgPlan(1.3),N=pl.length,pr=[[-.3,.06],[.1,0],[.3,.06],[.45,.28],[.49,.52],[.42,.8],[.24,1.02],[-.1,1.12],[-.24,1.12]],nrm=i=>{const a=pl[(i-1+N)%N],b=pl[(i+1)%N],p=pl[i%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let x=(b[1]-a[1])/l,z=-(b[0]-a[0])/l;if(x*p[0]+z*p[1]<0){x=-x;z=-z;}return[x,z];},pos=[],nor=[];
    for(let i=0;i<N;i++){const a=pl[i],b=pl[(i+1)%N],na=nrm(i),nb=nrm((i+1)%N),G=[],I=[],M=5,W=pr.length;for(let j=0;j<M;j++){const t=j/(M-1),k=[.76,.95,1,.95,.76][j],x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;let nx=na[0]+(nb[0]-na[0])*t,nz=na[1]+(nb[1]-na[1])*t;const l=Math.hypot(nx,nz);nx/=l;nz/=l;for(const[o,y]of pr){const q=o>0?o*k:o;G.push(x+nx*q,y,z+nz*q);}}
      for(let j=0;j<M-1;j++)for(let w=0;w<W-1;w++){const e=j*W+w;I.push(e,e+W,e+1,e+1,e+W,e+W+1);}let ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(G,3));ge.setIndex(I);ge.computeVertexNormals();/* outwards */const p=ge.attributes.position,m=ge.attributes.normal,c=(M>>1)*W+4;if(m.getX(c)*na[0]+m.getZ(c)*na[1]<0){for(let e=0;e<I.length;e+=3)[I[e+1],I[e+2]]=[I[e+2],I[e+1]];ge.setIndex(I);ge.computeVertexNormals();}ge=ge.toNonIndexed();pos.push(...ge.attributes.position.array);nor.push(...ge.attributes.normal.array);}
    const s=VARG2.skirt=new THREE.BufferGeometry();s.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));s.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));VARG2.pl=pl;VARG2.nrm=nrm;
    const sh2=new THREE.Shape(pl.map(([x,z])=>new THREE.Vector2(x,z)));VARG2.deck=new THREE.ExtrudeGeometry(sh2,{depth:.12,bevelEnabled:false});VARG2.deck.rotateX(PI/2);VARG2.deck.translate(0,1.04,0);
    /* the deck round the hull: a plate from the hull's foot out to the rail for every length of cloth, so that the plates' joints, the clamps and the skirt's seams are one line */
    const foot=[[-3.95,-2.35],[2.4,-2.35],[3.85,-2.05],[3.85,2.05],[2.4,2.35],[-3.95,2.35]],near=([x,z])=>{let b=1e9,o=null;foot.forEach((A,i)=>{const B=foot[(i+1)%foot.length],dx=B[0]-A[0],dz=B[1]-A[1],t=clamp(((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz),0,1),q=[A[0]+dx*t,A[1]+dz*t],d=Math.hypot(q[0]-x,q[1]-z);if(d<b){b=d;o=q;}});return o;};
    const off=(i,o)=>{const a=pl[(i-1+N)%N],b=pl[i%N],c=pl[(i+1)%N],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),k=1/Math.sqrt((1+((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/(l1*l2))/2),[nx,nz]=nrm(i);return[b[0]+nx*o*k,b[1]+nz*o*k];};
    VARG2.off=off;VARG2.inn=pl.map((q,i)=>near(off(i,-.2)));
    /* the rail that holds the cloth's edge, mitred at every joint */
    const rs=[[-.2,1.09],[-.2,1.15],[-.175,1.175],[.0,1.175],[.03,1.15],[.03,1.07]];VARG2.rail=pl.map((q,i)=>{const P=[];for(let w=0;w<rs.length-1;w++){const v=(j,e)=>{const[x,z]=off(j,rs[e][0]);return V(x,rs[e][1],z);},a=v(i,w),b=v(i+1,w),c=v(i+1,w+1),d=v(i,w+1);P.push(a,b,c,a,c,d);}const m0=off(i,-.09),m1=off(i+1,-.09),c=V((m0[0]+m1[0])/2,1.1,(m0[1]+m1[1])/2);return vFaces(P,()=>c);});
    /* the hull: 01B's corners, each cut to a narrow edge that catches the light */
    const mir=h=>[...h.map(([z,y,d])=>[-z,y,d]),[0,h.top],...h.slice().reverse()],M=Object.assign([[2.28,1.05],[2.35,1.13],[2.35,1.69],[2.29,1.8],[1.83,2.19],[1.68,2.257]],{top:2.4}),Mi=Object.assign([[2.2,1.07],[2.27,1.15],[2.27,1.67],[2.21,1.77],[1.78,2.13],[1.64,2.19]],{top:2.33}),B=Object.assign([[1.98,1.05,-.45],[2.05,1.1,-.45],[2.05,1.27,-.45],[1.99,1.33,-.4],[1.62,1.475,-.05],[1.5,1.505,0]],{top:1.72});
    VARG2.hull=vLoft([[-3.95,mir(Mi)],[-3.87,mir(M)],[2.4,mir(M)],[4.3,mir(B)]]);
    /* the turret, its hips and roof edges cut the same way */
    const tm=h=>[...h.map(([z,y])=>[-z,y]),...h.slice().reverse()],Tr=[[1.12,-.42],[1.17,-.37],[1.335,0],[1.32,.09],[.99,.455],[.92,.5]],Ti=[[1.06,-.36],[1.1,-.31],[1.26,0],[1.245,.08],[.94,.41],[.88,.44]],Tf=[[.73,-.38],[.765,-.345],[.845,-.03],[.83,.03],[.52,.262],[.48,.28]];VARG2.tur=vLoft([[-2.0,tm(Ti)],[-1.92,tm(Tr)],[.75,tm(Tr)],[1.75,tm(Tf)]]);
    /* what carries the fans is cut to the ring's curve, with nothing inside it (Magnus 28 Dec: the blades went through their base): a cradle across the deck, and a fairing on each side */
    const arc=(sz,a0,a1,n)=>Array.from({length:n+1},(_,k)=>{const a=a0+(a1-a0)*k/n;return[sz*1.4+Math.cos(a)*1.1,VGF-Math.sin(a)*1.1];}),ext=(q,x0,x1,b)=>{const e=new THREE.ExtrudeGeometry(new THREE.Shape(q.map(([z,y])=>new THREE.Vector2(z,y))),{depth:x1-x0-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1,curveSegments:1});e.translate(0,0,-x1+b);e.rotateY(-PI/2);return e;};
    const am=.755,an=2.51;VARG2.cradle=ext([[-2.2,2.15],[2.2,2.15],...arc(1,am,an,9),...arc(-1,PI-an,PI-am,9)],-3.85,-2.75,.04);
    VARG2.fair=[1,-1].map(sz=>ext([[1.95,2.05],[2.4,1.6],[2.78,2.9],[2.62,VGF+.02],...arc(1,.04,1.15,7)].map(([z,y])=>[sz*z,y]),-3.75,-3.0,.05));
    VARG2.fairF=[1,-1].map(sz=>vLoft([[-3.05,[[2.02,2.12],[2.4,1.68],[2.7,2.62],[2.58,2.74],[2.32,2.46]]],[-2.62,[[2.08,2.05],[2.36,1.76],[2.5,2.2],[2.42,2.3],[2.24,2.24]]]].map(([x,q])=>[x,q.map(([z,y])=>[sz*z,y])])));
    /* the fan: a ring with a rolled lip in front, and a blade twisted from the root to the tip */
    VARG2.duct=lathe([[1.0,-.28],[1.13,-.28],[1.17,-.2],[1.19,.05],[1.2,.18],[1.17,.26],[1.1,.29],[1.03,.25],[1.0,.14],[.985,-.05],[1.0,-.28]],30);VARG2.lip=lathe([[1.185,.19],[1.205,.2],[1.18,.268],[1.16,.262]],30);
    const sec=(w,t,tw)=>{const c=Math.cos(tw),s=Math.sin(tw);return[[-.5,0],[-.2,.5],[.2,.4],[.5,0],[.2,-.3],[-.2,-.4]].map(([a,b])=>[a*w*c-b*t*s,a*w*s+b*t*c]);};VARG2.blade=vLoft([[.2,sec(.24,.08,1.0)],[.55,sec(.36,.07,.72)],[.86,sec(.33,.05,.5)]]);VARG2.tip=vLoft([[.86,sec(.334,.054,.5)],[.965,sec(.27,.04,.44)]]);for(const b of[VARG2.blade,VARG2.tip])b.rotateZ(PI/2);
    VARG2.spin=lathe([[.0,.34],[.1,.3],[.19,.17],[.24,0],[.25,-.2],[.2,-.27],[0,-.27]],14);
    /* the gun: a sleeve in four lengths with clamps between, and the fume extractor */
    VARG2.bar=lathe([[.0,-1.95],[.215,-1.95],[.215,-1.72],[.19,-1.7],[.188,-.75],[.205,-.74],[.205,-.68],[.185,-.67],[.183,-.1],[.25,-.02],[.255,.42],[.18,.5],[.175,1.2],[.192,1.21],[.192,1.27],[.165,1.28],[.16,1.95]],14);
    VARG2.eye=new THREE.TorusGeometry(.12,.035,5,9);VARG2.cap=lathe([[0,.11],[.12,.105],[.27,.05],[.3,-.02],[.32,-.16]],14);}
  slingLugs(g,[[2,2.25,1.7],[2,2.25,-1.7],[-2.65,2.6,1.62],[-2.65,2.6,-1.62]]);
  add(g,VARG2.skirt,SKIRT);add(g,VARG2.deck,mat(0x2a2c2f));add(g,VARG2.hull,HULL);const O=[0,1.4,0];
  /* the deck's plates, the rail with its bolts at an even pitch, and a clamp across the rail on every joint, gripping the seam below it */
  {const TREAD=mat('#'+new THREE.Color(SK.a).multiplyScalar(.62).getHexString()),N=VARG2.pl.length;for(let i=0;i<N;i++){const a=VARG2.off(i,-.2),b=VARG2.off(i+1,-.2),c=VARG2.inn[(i+1)%N],d=VARG2.inn[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),y=1.075,e=.022/L;add(g,VARG2.rail[i],GR);
    plate(g,[[a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[d[0],y,d[1]]],[e,1-e],[0,1],.03,TREAD,[(a[0]+c[0])/2,0,(a[1]+c[1])/2],.012);
    const n=Math.max(1,Math.round(L/.3)-1),p=VARG2.off(i,-.09),q=VARG2.off(i+1,-.09),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);for(let k=1;k<=n;k++){const t=k/(n+1);add(g,box(.05,.025,.05),MET,p[0]+(q[0]-p[0])*t,1.183,p[1]+(q[1]-p[1])*t).rotation.y=ry;}
    const[nx,nz]=VARG2.nrm(i),at=(l,h,w,o,yy)=>{const k=add(g,box(l,h,w),DK,VARG2.pl[i][0]+nx*o,yy,VARG2.pl[i][1]+nz*o);k.rotation.y=-Math.atan2(nz,nx);};at(.44,.05,.12,-.03,1.185);at(.05,.2,.12,.19,1.1);}}
  for(const s of[-1,1]){
    /* bolted armour on the sides and the chamfers, the unit's colour on the same panels as before */
    const side=[[-3.87,1.13,s*2.35],[2.4,1.13,s*2.35],[2.4,1.69,s*2.35],[-3.87,1.69,s*2.35]],ch=[[-3.87,1.8,s*2.29],[2.4,1.8,s*2.29],[2.4,2.19,s*1.83],[-3.87,2.19,s*1.83]],bow=[[2.4,2.257,s*1.68],[4.3,1.505,s*1.5],[4.3,1.72,0],[2.4,2.4,0]],bs=[[2.4,1.13,s*2.35],[3.85,1.1,s*2.05],[3.85,1.27,s*2.05],[2.4,1.69,s*2.35]];
    for(const[a,b]of[[.02,.185],[.21,.455],[.725,.985]])plate(g,side,[a,b],[.08,.94],.05,HULL,O,.045);plate(g,bs,[.05,.93],[.1,.92],.05,HULL,O,.04);
    for(const[a,b]of[[.23,.42],[.445,.6]])plate(g,ch,[a,b],[.08,.92],.045,HULL,O,.04);plate(g,ch,[.655,.925],[.1,.92],.05,T,O,.03);
    plate(g,bow,[.17,.83],[.17,.76],.03,HULL2,O,.03);plate(g,bow,[.2,.8],[.21,.72],.06,T,O,.03);
    /* the grilles in the side: a frame with slats */
    add(g,box(1.14,.44,.05),DK,-.17,1.42,s*2.362);for(let i=0;i<4;i++){const q=add(g,box(1.04,.05,.07),GR,-.17,1.28+i*.095,s*2.385);q.rotation.x=s*.5;}add(g,cbox(1.26,.06,.1,.02),HULL2,-.17,1.67,s*2.4);
    const fl=svFlag(.6,s);fl.position.set(-1.62,1.44,s*2.41);g.add(fl);
    /* the bow: lamps in deep housings with a guard, towing eyes */
    add(g,cbox(.34,.32,.84,.05),DK,4.19,1.24,s*1.3);add(g,box(.06,.13,.6),R3.lampMat,4.36,1.25,s*1.3);for(const z of[-.16,.16])add(g,box(.05,.28,.03),DK,4.385,1.25,s*(1.3+z));const e=add(g,VARG2.eye,MET,4.3,1.2,s*.55);e.rotation.y=PI/2;add(g,box(.08,.14,.3),DK,4.24,1.2,s*.55);
    /* the breakwater across the bow, and a grab rail along the walkway, below the turret's sweep */
    const bw=add(g,box(.05,.2,1.5),HULL,3.96,1.785,s*.752);bw.rotation.set(s*.137,s*.06,-.3);rod(g,V(2.25,2.36,s*1.6),V(.35,2.36,s*1.6),.018,.018,MET);for(const x of[2.2,1.3,.4])rod(g,V(x,2.24,s*1.62),V(x,2.36,s*1.6),.016,.016,MET,5);
    /* a tow cable along the chamfer behind the turret */
    rod(g,V(-2.45,2.13,s*2.03),V(-1.35,2.13,s*2.03),.032,.032,RUB);rod(g,V(-1.35,2.13,s*2.03),V(-1.2,2.24,s*1.9),.032,.032,RUB);for(const x of[-2.3,-1.5])add(g,box(.07,.12,.12),DK,x,2.13,s*2.02);
    /* the fans' mounts, with a rib and a cooling slot */
    add(g,VARG2.fair[s>0?0:1],HULL2);add(g,VARG2.fairF[s>0?0:1],HULL2);for(const x of[-3.52,-3.3,-3.08]){const q=add(g,box(.07,.5,.05),DK,x,2.28,s*2.62);q.rotation.x=s*-.285;}}
  /* the driver's place taken by sensors: a low hood on the bow with three glass eyes */
  add(g,cbox(.5,.16,.7,.05),HULL2,2.72,2.34,0).rotation.z=-.36;for(const z of[-.2,0,.2])add(g,box(.03,.08,.13),SEN,2.965,2.26,z).rotation.z=-.36;
  /* the stern: a hatch with hinges, a wheel to lock it and a step, louvres, lamps with guards, a rubbing strip and towing eyes */
  {const X=-3.95;add(g,cbox(.12,.66,1.16,.04),HULL2,X-.01,1.6,0);for(const s of[-1,1]){add(g,box(.08,.12,.14),MET,X-.07,1.32,s*.42);const st=[[X,1.24,s*.86],[X,1.24,s*1.94],[X,1.76,s*1.94],[X,1.76,s*.86]];plate(g,st,[0,1],[0,1],.05,DK,[0,1.5,s*1.4],.04);for(let i=0;i<4;i++){const q=add(g,box(.07,.05,.94),GR,X-.055,1.34+i*.105,s*1.4);q.rotation.z=.5;}
      add(g,cbox(.1,.2,.4,.03),DK,X-.02,1.62,s*2.12);add(g,box(.05,.12,.3),RED,X-.075,1.62,s*2.12);const e=add(g,VARG2.eye,MET,X-.24,1.12,s*.75);e.rotation.y=PI/2;add(g,box(.2,.14,.12),DK,X-.13,1.12,s*.75);}
    const w=add(g,new THREE.TorusGeometry(.13,.02,5,12),MET,X-.13,1.7,0);w.rotation.y=PI/2;add(g,box(.1,.03,.26),MET,X-.12,1.7,0);add(g,cbox(.24,.18,4.5,.04),RUB,X-.08,1.13,0);}
  /* the engine deck: two louvred intakes flush with the roof, so that the turret turns clear above them, and behind its reach a step with two exhausts */
  add(g,cbox(.5,.36,3.6,.06),HULL2,-2.6,2.37,0);add(g,VARG2.cradle,GR);
  for(const s of[-1,1]){const w=new THREE.Group();w.position.set(-1.78,2.2,s*1.0);w.position.y=2.4-.0851*1.0;w.rotation.x=s*.0849;g.add(w);add(w,box(1.0,.02,.92),DK,0,.008,0);for(let i=0;i<7;i++)add(w,box(.05,.035,.86),GR,-.42+i*.14,.016,0).rotation.z=-.3;for(const z of[-.46,.46])add(w,box(1.08,.05,.05),HULL2,0,.008,z);for(const x of[-.52,.52])add(w,box(.05,.05,.92),HULL2,x,.008,0);
    const ex=rod(g,V(-2.72,2.6,s*.35),V(-2.72,2.95,s*.35),.1,.1,DK,10);add(g,cyl(.075,.075,.02,10),SEN,-2.72,2.955,s*.35);
    add(g,cyl(.05,.07,.2,8),DK,-2.62,2.7,s*1.25);rod(g,V(-2.62,2.75,s*1.25),V(-2.66,4.62,s*1.27),.026,.012,DK,5);}
  /* the two fans: a ring with a rolled lip and a yellow warning edge, six twisted blades with yellow tips, five stays, a hub, three rudders on a rod */
  const FY=VGF;for(const s of[-1,1]){const z=s*1.4;add(g,VARG2.duct,RING,-3.3,FY,z);add(g,VARG2.lip,YEL,-3.3,FY,z);const fan=new THREE.Group();fan.position.set(-3.3,FY,z);fan.rotation.x=s>0?0:.5;g.add(fan);(g.userData.spin||(g.userData.spin=[])).push([fan,'x',10]);
    for(let i=0;i<6;i++){const arm=new THREE.Group();arm.rotation.x=i/6*TAU;arm.add(mesh(VARG2.blade,DK));arm.add(mesh(VARG2.tip,YEL));fan.add(arm);}
    add(g,VARG2.spin,GR,-3.3,FY,z);for(let i=0;i<5;i++){const a=i/5*TAU+.3;rod(g,V(-3.52,FY+Math.cos(a)*.18,z+Math.sin(a)*.18),V(-3.5,FY+Math.cos(a)*1.02,z+Math.sin(a)*1.02),.035,.03,GR,5);}
    for(const dz of[-.55,0,.55]){const h=dz?.78:.95,q=vLoft([[-4.16,[[-.008,-h],[-.008,h],[.008,h],[.008,-h]]],[-3.7,[[-.045,-h],[-.045,h],[.045,h],[.045,-h]]],[-3.6,[[-.02,-h],[-.02,h],[.02,h],[.02,-h]]]]);add(g,q,HULL2,0,FY-.03,z+dz);}for(const y of[-.62,.62])rod(g,V(-3.72,FY+y,z-.82),V(-3.72,FY+y,z+.82),.028,.028,MET);}
  add(g,cbox(.6,1.5,.32,.06),GR,-3.3,3.21,0);add(g,box(.03,.14,.14),RED,-3.62,3.81,0);
  /* the turret: bolted armour on its cheeks and sides, a sensor box, sights, a rack at the back, the mantlet, the gun and its machine gun */
  const t=new THREE.Group(),Z=[0,0,0];t.position.set(.15,2.82,0);add(t,cyl(1.0,1.06,.2,24),GR,-.2,-.42,0);add(t,VARG2.tur,HULL);
  for(const s of[-1,1]){const up=[[-1.92,.09,s*1.32],[.75,.09,s*1.32],[.75,.455,s*.99],[-1.92,.455,s*.99]],lo=[[-1.92,-.37,s*1.17],[.75,-.37,s*1.17],[.75,0,s*1.335],[-1.92,0,s*1.335]],ck=[[.75,.09,s*1.32],[1.75,.03,s*.83],[1.75,.262,s*.52],[.75,.455,s*.99]],cl=[[.75,-.37,s*1.17],[1.75,-.345,s*.765],[1.75,-.03,s*.845],[.75,0,s*1.335]];
    const n=plate(t,up,[.42,.985],[.06,.94],.05,HULL,Z,.04);if(s<0)plate(t,up,[.03,.4],[.06,.94],.05,HULL,Z,.04);for(const[a,b]of[[.36,.66],[.68,.985]])plate(t,lo,[a,b],[.08,.94],.045,HULL,Z,.04);plate(t,ck,[.03,.95],[.06,.94],.08,HULL,Z,.05);plate(t,cl,[.03,.95],[.06,.94],.06,HULL,Z,.05);
    svPut(t,CS,.1,V(.05,.2725,s*1.155).addScaledVector(n,.052),n.clone(),V(0,1,0));}
  add(t,cbox(.8,.62,.55,.07),DK,-1.45,.12,1.35);add(t,box(.03,.3,.34),SEN,-1.04,.18,1.35);add(t,box(.12,.04,.42),DK,-1.0,.36,1.35);for(const y of[-.06,.12,.3])add(t,box(.5,.03,.03),GR,-1.5,y,1.63);
  {const R=[[-1.92,.5,-.92],[.75,.5,-.92],[.75,.5,.92],[-1.92,.5,.92]];plate(t,R,[.288,.7],[.418,.907],.055,T,Z,.03);}
  /* the commander's sight on a low ring, with the lamp slit it had; the gunner's sight in a hood with a door */
  add(t,VARG2.cap,DK,-.85,.68,-.55).rotation.z=PI/2;add(t,cyl(.36,.38,.1,16),GR,-.85,.53,-.55);add(t,cbox(.34,.2,.42,.04),DK,-.8,.79,-.55);add(t,box(.04,.1,.3),R3.lampMat,-.62,.8,-.55);
  add(t,cbox(.52,.2,.42,.05),HULL2,.78,.56,-.58);add(t,box(.03,.13,.3),SEN,1.035,.57,-.58);add(t,box(.16,.03,.44),DK,1.08,.67,-.58);
  /* a rack for stowage behind the turret */
  for(const y of[-.16,.12,.36]){rod(t,V(-1.95,y,-.86),V(-2.4,y,-.78),.02,.02,MET,5);rod(t,V(-1.95,y,.86),V(-2.4,y,.78),.02,.02,MET,5);rod(t,V(-2.4,y,-.78),V(-2.4,y,.78),.02,.02,MET,5);}for(const z of[-.78,-.26,.26,.78])rod(t,V(-2.4,-.16,z),V(-2.4,.36,z),.018,.018,MET,5);
  add(t,cbox(.34,.3,.62,.05),HULL2,-2.17,.03,-.4);const rl=add(t,cyl(.15,.15,.6,10),RUB,-2.17,.04,.38);rl.rotation.x=PI/2;for(const z of[.22,.54]){const q=add(t,cyl(.158,.158,.04,10),MET,-2.17,.04,z);q.rotation.x=PI/2;}
  /* the mantlet in two steps with a cloth collar */
  add(t,vLoft([[1.5,[[-.62,-.33],[-.62,.27],[.62,.27],[.62,-.33]]],[1.95,[[-.5,-.29],[-.5,.29],[.5,.29],[.5,-.29]]],[2.25,[[-.33,-.22],[-.33,.24],[.33,.24],[.33,-.22]]]]),DK);add(t,lathe([[.25,-.14],[.27,-.06],[.24,0],[.265,.07],[.215,.16]],14),RUB,2.34,0,0);
  add(t,VARG2.bar,GUN,4.1,0,0);rod(t,V(1.95,.1,.4),V(2.62,.1,.4),.045,.03,DK,8);
  add(t,cbox(.6,.36,.44,.06),DK,6.1,0,0);for(const dx of[-.14,.14])for(const s of[-1,1])add(t,box(.1,.22,.03),SEN,6.1+dx,0,s*.215);add(t,cyl(.11,.11,.02,12),SEN,6.405,0,0).rotation.z=PI/2;
  add(t,cyl(.05,.07,.16,8),DK,-1.6,.56,-.85);rod(t,V(-1.6,.6,-.85),V(-1.64,2.2,-.86),.024,.01,DK,5);
  g.add(t);g.userData.tur=t;}
/* ================= the stage ================= */
const KB={on:new Set(['a','b','c']),names:{a:'Today',b:'Today, painted',c:'Finer, painted'},m:{},scene:'ground',aim:.35,spin:true,ang:0};
const kbTri=g=>{let t=0,d=0;g.traverse(o=>{if(o.isMesh&&o.visible){d++;t+=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;}});return[Math.round(t),d];};
/* one VARG as the game builds it (mkUnitMesh's last step): merged, painted, with its shadow on the ground, at 0.8 */
function vargNew(u){const g=new THREE.Group();mkVarg(g,u,unitSkin(),svCall(u));const r=sh(bake(g,true));vgDress(r,VARG2.pl);contactShadow(r,.02-HOVER_Y);r.scale.setScalar(.8);return r;}
function kbBuild(){for(const k in KB.m)R3.scene.remove(KB.m[k]);vgPaint(R3.renderer);const mk=n=>({kind:'tank',num:n,color:TYPES.tank.color||'#6f8fb8',heading:0,turret:0}),us=G.units.find(u=>u.kind==='tank'),q=n=>({...mk(n),color:us?us.color:KB.col||(KB.col=__BH.makeUnit('tank',0,0).color)}),A=mkUnitMesh(q(1)),B=vgDress(mkUnitMesh(q(2))),C=vargNew(q(3));KB.m={a:A,b:B,c:C};KB.tri={a:kbTri(A),b:kbTri(B),c:kbTri(C)};for(const k in KB.m)R3.scene.add(KB.m[k]);KB.sk=unitSkin().key;if(KB.info)kbInfo();}
/* a flat open place near the landing beach, 60 m long */
function kbSpot(){if(KB.at)return KB.at;const L=WORLD.landing,sv=new THREE.Vector3();sunVec(doyOf(6,10),10,sv);const az=Math.atan2(sv.z,sv.x),stuff=[];for(const k of['trees','walls','bushes','junipers','ridgeStones','coastStones'])for(const q of WORLD[k]||[])if(Math.abs(q.x-L.x)<520&&Math.abs(q.y-L.y)<520)stuff.push([q.x,q.y,k==='trees'?2:1]);for(const k in WORLD.decor)if(Array.isArray(WORLD.decor[k]))for(const q of WORLD.decor[k])if(q&&q.x!=null)stuff.push([q.x,q.y,12]);
  let best=null;for(let r=0;r<420;r+=18)for(let i=0;i<Math.max(1,Math.round(r/3));i++){const a=i/Math.max(1,Math.round(r/3))*TAU,x=L.x+Math.cos(a)*r,y=L.y+Math.sin(a)*r;if(heightAt(x,y)<1.4)continue;const near=stuff.filter(q=>Math.abs(q[0]-x)<62&&Math.abs(q[1]-y)<62);
    for(let k=0;k<8;k++){const t=k/8*TAU,c=Math.cos(t),n=Math.sin(t);let lo=1e9,hi=-1e9;for(let s=-30;s<=30;s+=10)for(let w=-30;w<=10;w+=10){const h=heightAt(x+c*s-n*w,y+n*s+c*w);lo=Math.min(lo,h);hi=Math.max(hi,h);}if(lo<.6)continue;
      let m=0;for(const q of near){const dx=q[0]-x,dy=q[1]-y,s=dx*c+dy*n,w=-dx*n+dy*c;if(Math.abs(s)<32&&w>-42&&w<13)m+=q[2];}const v=(hi-lo)*2.5+m*1.2+r*.004+(1-Math.cos(t-PI/2-az-.6))*9;if(!best||v<best.v)best={x,y,t,v};}}return KB.at=best;}
const KBS={ground:['On the ground, morning','07-10','10:00',25,{R:21,yaw:-1.5,pit:.2}],close:['Close up','07-10','10:00',25,{R:9.5,yaw:-1.35,pit:.2,one:1}],low:['Low morning sun','07-10','07:30',30,{R:21,yaw:-1.6,pit:.13}],drone:['From the drone','07-10','13:00',35,{R:62,yaw:-1.5,pit:.85}],stern:['From behind','07-10','10:00',25,{R:11,yaw:1.5,pit:.24,one:1}],grey:['Grey October day','10-20','12:00',100,{R:21,yaw:-1.5,pit:.2}],winter:['Winter','01-20','11:30',30,{R:21,yaw:-1.5,pit:.2}],night:['Night','09-15','23:30',30,{R:21,yaw:-1.5,pit:.2}]};
function kbScene(id){const S=KBS[id];KB.scene=id;const[m,d]=S[1].split('-').map(Number),[h,mi]=S[2].split(':').map(Number);G.doy=doyOf(m-1,d);G.tod=h+mi/60;CLOUD.force=S[3]/100;const v=S[4];KB.orb={R:v.R,yaw:v.yaw+kbSpot().t,pit:v.pit,t:new THREE.Vector3()};KB.focus=v.one?(KB.on.has('b')?'b':[...KB.on][0]):null;LK.cut=true;LK.shT=-1e9;KB.snap=3;kbSync();}
function kbPlace(){const s=kbSpot(),on=[...KB.on],n=on.length,gap=n>1?11.5:0;KB.pos={};for(const k in KB.m){const g=KB.m[k],i=on.indexOf(k);g.visible=i>=0;if(i<0)continue;const o=((n-1)/2-i)*gap,x=s.x+Math.cos(s.t)*o,z=s.y+Math.sin(s.t)*o,q=s.t-PI*.5+.85;/* the nose towards the camera, a quarter turned */let y=0;for(const[a,b]of[[0,0],[3.6,2.7],[3.6,-2.7],[-3.6,2.7],[-3.6,-2.7]])y=Math.max(y,groundY(x+Math.cos(q)*a-Math.sin(q)*b,z+Math.sin(q)*a+Math.cos(q)*b));
    g.position.set(x,y+HOVER_Y,z);g.rotation.set(0,-q,0);KB.pos[k]=g.position;g.userData.tur.rotation.y=-KB.aim;g.userData.spin.forEach(([r],i)=>r.rotation.x=i*.5+KB.ang);}
  if(KB.focus&&!KB.pos[KB.focus])KB.focus=on[0];const t=KB.focus?KB.pos[KB.focus]:null;KB.orb.t.set(t?t.x:s.x,(t?t.y:Object.values(KB.pos)[0].y)+1.5,t?t.z:s.y);}
/* a phone held upright has room for one at a time */
const kbSlim=()=>KB.stage.clientWidth<KB.stage.clientHeight*1.15;
function kbCam(){if(!KB.still&&KB.on.size>1&&kbSlim()){KB.on=new Set([KB.on.has('b')?'b':[...KB.on][0]]);kbSync();kbPlace();}const o=KB.orb,c=R3.cam,q=Math.cos(o.pit),wide=!KB.focus?(KB.on.size>1?Math.max(1,1.8/c.aspect):Math.max(.6,Math.min(1,.75/c.aspect))):1,R=o.R*wide;if(c.fov!==CAM_FOV){c.fov=CAM_FOV;c.updateProjectionMatrix();}c.up.set(0,1,0);c.position.set(o.t.x+Math.cos(o.yaw)*q*R,o.t.y+Math.sin(o.pit)*R,o.t.z+Math.sin(o.yaw)*q*R);c.position.y=Math.max(c.position.y,groundY(c.position.x,c.position.z)+.8);R3.lookAt.copy(o.t);c.lookAt(o.t);c.updateMatrixWorld();}
function kbStep(dt){if(KB.spin)KB.ang+=dt*10;sync3D(dt);if(KB.sk!==unitSkin().key)kbBuild();kbPlace();for(const k of[...R3.kroks.values(),...R3.units.values()])k.visible=false;R3.scene.traverse(o=>{if(o.isSprite&&!o.material.depthTest)o.visible=false;});/* the map's signs are not part of the comparison */kbCam();updateSky();cloudTick();kbCam();treeCull(R3.cam,true);drawMain(R3.scene,R3.cam);}
function kbFrame(now){const dt=Math.min(.05,(now-(KB.last||now))/1000);KB.last=now;if(!R3)return;if(!KB.p)kbPanel();if(paneCam.parentElement!==KB.stage){KB.stage.appendChild(paneCam);fitPanes();}if(KB.snap>0){KB.snap--;LK.cut=true;LK.shT=-1e9;}kbStep(dt);kbLabels();}
function frame(now){if(!KB.still)requestAnimationFrame(frame);try{kbFrame(now);}catch(err){diagErr('VARG bench',err);if(KB.msg)KB.msg.textContent='The bench stopped: '+err.message;}}
/* ---------- panel ---------- */
const kbEl=(t,a,...c)=>{const e=document.createElement(t);for(const k in a||{})k==='on'?Object.entries(a.on).forEach(([n,f])=>e.addEventListener(n,f)):k in e?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c.filter(x=>x!=null));return e;};
const _kbv=new THREE.Vector3();
function kbLabels(){const w=KB.stage.clientWidth,h=KB.stage.clientHeight;for(const k in KB.lab){const l=KB.lab[k],p=KB.pos&&KB.on.has(k)&&KB.pos[k];if(!p){l.hidden=true;continue;}_kbv.copy(p);_kbv.y+=4.4;_kbv.project(R3.cam);l.hidden=_kbv.z>1||Math.abs(_kbv.x)>1;l.style.left=(_kbv.x*.5+.5)*w+'px';l.style.top=clamp((.5-_kbv.y*.5)*h,18,h-18)+'px';}}
function kbInfo(){for(const k in KB.nB){const[t,d]=KB.tri[k];KB.nB[k].lastChild.textContent=t.toLocaleString('en')+' triangles, '+d+' draw calls';}KB.info.textContent='The sheet is '+VG.N+' × '+VG.N+' pixels, 6 mm a pixel, drawn in '+Math.round(VG.ms)+' ms. One sheet serves every VARG.';}
function kbSync(){if(!KB.p)return;for(const k in KB.nB)KB.nB[k].setAttribute('aria-pressed',String(KB.on.has(k)));for(const k in KB.sB)KB.sB[k].setAttribute('aria-pressed',String(KB.scene===k));for(const k in KB.oB)KB.oB[k].checked=VG.opt[k]??true;if(KB.tI){KB.tI.value=G.tod;KB.tO.textContent=String(Math.floor(G.tod)).padStart(2,'0')+':'+String(Math.floor(G.tod%1*60)).padStart(2,'0');}}
function kbPanel(){document.body.classList.add('kb');const st=KB.stage=kbEl('div',{id:'kbStage'});if(TITLE.on)startGame();OP.on=false;$('opStage').hidden=true;setPaused(true);G.activeView='cam';for(const u of G.units)u.offNet=false;
  document.head.appendChild(kbEl('style',{textContent:`body.kb>*:not(#kbStage):not(#kbP){display:none!important}#kbStage{position:fixed;inset:0 340px 0 0;background:#000;overflow:hidden}#kbP,#kbP *{box-sizing:border-box}#kbStage #paneCam{position:absolute;inset:0;width:100%;height:100%;border:0}#kbStage #paneCam>*:not(#cGl){display:none!important}#kbStage #cGl{width:100%;height:100%;touch-action:none;cursor:grab}
  #kbStage .l{position:absolute;z-index:5;transform:translate(-50%,-50%);font:600 15px/1.2 system-ui,sans-serif;color:#fff;background:#10181dcc;padding:5px 10px;border-radius:4px;white-space:nowrap;pointer-events:none;letter-spacing:0;text-transform:none}#kbStage .l[hidden]{display:none}
  #kbP{position:fixed;right:0;top:0;bottom:0;width:340px;background:#10181d;color:#e6ecea;font:15px/1.45 system-ui,sans-serif;overflow-y:auto;padding:16px 16px 28px;letter-spacing:0;text-transform:none}#kbP h2{font:600 20px/1.2 system-ui,sans-serif;margin:0 0 6px;color:#fff}#kbP h3{font:600 15px/1.2 system-ui,sans-serif;margin:20px 0 8px;color:#fff}#kbP p{margin:0 0 8px;color:#b4c0c0;font-size:14px}
  #kbP button{display:block;width:100%;text-align:left;font:15px/1.3 system-ui,sans-serif;background:#26353d;color:#eef3f1;border:0;border-radius:4px;padding:9px 12px;min-height:44px;margin:0 0 6px;cursor:pointer;letter-spacing:0;text-transform:none}#kbP button small{display:block;font-size:13px;opacity:.8}#kbP button:hover{background:#35474f}#kbP button[aria-pressed=true]{background:#d9a522;color:#14191c}#kbP :focus-visible{outline:2px solid #fff;outline-offset:2px}
  #kbP .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}#kbP .g button{margin:0}#kbP label{display:flex;gap:10px;align-items:center;min-height:40px;cursor:pointer}#kbP input[type=checkbox]{width:20px;height:20px;accent-color:#d9a522;margin:0}#kbP input[type=range]{flex:1;min-width:0;accent-color:#d9a522}
  @media(max-width:800px){#kbStage{inset:0 0 48vh 0}#kbP{top:auto;left:0;width:auto;height:48vh}}`}));
  KB.lab={};for(const k in KB.names)st.append(KB.lab[k]=kbEl('div',{className:'l',hidden:true},KB.names[k]));document.body.append(st);new ResizeObserver(()=>{if(!KB.still)fitPanes();}).observe(st);
  const btn=(t,f,s)=>kbEl('button',{type:'button',on:{click:f}},t,s!=null?kbEl('small',{},s):null),P=KB.p=kbEl('div',{id:'kbP',role:'region','aria-label':'VARG paint bench'});for(const ev of['keydown','keyup','pointerdown','click','wheel','contextmenu'])P.addEventListener(ev,e=>e.stopPropagation());
  KB.nB={};KB.sB={};KB.oB={};KB.info=kbEl('p',{});KB.msg=kbEl('p',{role:'status'});
  const tog=(k,n)=>kbEl('label',{},KB.oB[k]=kbEl('input',{type:'checkbox',id:'kb-'+k,on:{change:e=>{VG.opt[k]=e.target.checked;if(k==='rel')VG.uLr.value=+(VG.opt.rel??1);else if(k==='sheen')VG.uLs.value=+(VG.opt.sheen??1);else kbBuild();}}}),n);
  KB.tO=kbEl('output',{});KB.tI=kbEl('input',{type:'range',id:'kb-tod',min:0,max:23.9,step:.1,'aria-label':'Time of day',on:{input:()=>{G.tod=+KB.tI.value;LK.shT=-1e9;kbSync();}}});
  P.append(kbEl('h2',{},'VARG: paint and detail'),kbEl('p',{},'Three VARG in the game\'s own light. Drag to turn, scroll or pinch to zoom. Press 1, 2 or 3 to see one alone in the same place, 4 for all.'),
    ...Object.keys(KB.names).map((k,i)=>KB.nB[k]=btn((i+1)+'. '+KB.names[k],()=>{if(kbSlim())KB.on=new Set([k]);else if(KB.on.has(k)&&KB.on.size>1)KB.on.delete(k);else KB.on=new Set(['a','b','c'].filter(q=>q===k||KB.on.has(q)));kbSync();},'')),
    kbEl('h3',{},'Scenes'),kbEl('div',{className:'g'},...Object.keys(KBS).map(k=>KB.sB[k]=btn(KBS[k][0],()=>kbScene(k)))),kbEl('label',{},'Time',KB.tI,KB.tO),
    kbEl('label',{},'Turret',kbEl('input',{type:'range',id:'kb-aim',min:-3.1,max:3.1,step:.05,value:KB.aim,'aria-label':'Turn the turret',on:{input:e=>{KB.aim=+e.target.value;}}})),
    kbEl('h3',{},'The paint'),tog('camo','Splinter camouflage'),tog('text','Markings and warning stripes'),tog('wear','Wear and dirt'),tog('rel','Relief in the light'),tog('sheen','Satin sheen'),KB.info,KB.msg);document.body.append(P);
  const cv=glC,pts=new Map(),stop=e=>e.stopImmediatePropagation();cv.addEventListener('pointerdown',e=>{stop(e);cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);},true);
  cv.addEventListener('pointermove',e=>{stop(e);const q=pts.get(e.pointerId);if(!q)return;const o=KB.orb;if(pts.size===2){const[a,b]=[...pts.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]);pts.set(e.pointerId,[e.clientX,e.clientY]);const[c,d]=[...pts.values()];o.R=clamp(o.R*d0/Math.max(1,Math.hypot(c[0]-d[0],c[1]-d[1])),4,300);return;}o.yaw+=(e.clientX-q[0])*.005;o.pit=clamp(o.pit+(e.clientY-q[1])*.004,-.4,1.5);pts.set(e.pointerId,[e.clientX,e.clientY]);},true);
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{stop(e);pts.delete(e.pointerId);},true);cv.addEventListener('wheel',e=>{e.preventDefault();stop(e);KB.orb.R=clamp(KB.orb.R*Math.exp(e.deltaY*.001),4,300);},{capture:true,passive:false});
  addEventListener('keydown',e=>{stop(e);const i='1234'.indexOf(e.key);if(i<0||!e.key)return;KB.on=new Set(i===3?['a','b','c']:['abc'[i]]);kbSync();},true);
  R3.lookAt=R3.lookAt||new THREE.Vector3();kbBuild();kbScene(KB.scene);}
/* a picture for the builder's sheet: o = {scene, on:'abc', cam:{R,yaw,pit}, focus, opt, aim: the turret's angle} */
globalThis.__KBstill=o=>{KB.still=true;if(!KB.p)kbPanel();if(paneCam.parentElement!==KB.stage)KB.stage.appendChild(paneCam);KB.stage.style.inset='0';KB.p.hidden=true;fitPanes();if(o.opt){Object.assign(VG.opt,o.opt);kbBuild();}VG.uLr.value=+(VG.opt.rel??1);VG.uLs.value=+(VG.opt.sheen??1);KB.on=new Set((o.on||'abc').split(''));kbScene(o.scene);
  if(o.focus)KB.focus=o.focus;if(o.cam){const s=kbSpot().t;if(o.cam.R)KB.orb.R=o.cam.R;if(o.cam.yaw!=null)KB.orb.yaw=o.cam.yaw+s;if(o.cam.pit!=null)KB.orb.pit=o.cam.pit;}if(o.ang!=null)KB.ang=o.ang;if(o.aim!=null)KB.aim=o.aim;for(let i=0;i<2;i++){LK.cut=true;LK.shT=-1e9;kbStep(.016);}return glC.toDataURL('image/jpeg',.92);};
/* what a still cannot show: how much the picture flickers while the camera pans by a quarter of a pixel or so a frame (a pixel that goes up and down again, by
   1000, over the middle of the picture), and how long a picture takes, each model alone in the same place */
globalThis.__KBmeasure=(o,n)=>{const cv=document.createElement('canvas'),W=cv.width=glC.width,H=cv.height=glC.height,g=cv.getContext('2d',{willReadFrequently:true}),out={},B=o.box||[.3,.25,.7,.75],x0=W*B[0]|0,y0=H*B[1]|0,w=W*(B[2]-B[0])|0,h=H*(B[3]-B[1])|0,pn=performance.now;
  for(const k of['a','b','c']){__KBstill({...o,on:k});let t=pn.call(performance);performance.now=()=>t;const F=[];try{for(let i=0;i<n;i++){t+=33;KB.orb.yaw+=.00027;kbStep(.033);g.drawImage(glC,0,0);const d=g.getImageData(x0,y0,w,h).data,f=new Float32Array(w*h);for(let q=0;q<f.length;q++)f[q]=(d[q*4]*.21+d[q*4+1]*.72+d[q*4+2]*.07)/255;F.push(f);}}finally{performance.now=pn;}
    let s=0;for(let q=0;q<w*h;q++)for(let i=1;i<n-1;i++){const a=F[i][q]-F[i-1][q],b=F[i+1][q]-F[i][q];if(a*b<0)s+=Math.min(Math.abs(a),Math.abs(b));}out[k]={flicker:+(s/(w*h)/(n-2)*1000).toFixed(3),ms:[]};}
  /* o.n: that many of the kind at once, in rows behind the first */const more={};for(const k of o.n?['a','b','c']:[]){more[k]=[];for(let i=1;i<o.n;i++){const q=KB.m[k].clone();q.userData={};more[k].push(q);R3.scene.add(q);}}
  const gl=R3.renderer.getContext(),px=new Uint8Array(4);for(let i=0;i<36;i++)for(const k of i%2?['a','b','c']:['c','b','a']){KB.on=new Set([k]);kbPlace();for(const j in more)more[j].forEach((q,n)=>{const m=n+1,c=Math.ceil(m/2)%3*(m%2?1:-1),d=Math.floor(m/5);q.visible=j===k;q.position.copy(KB.m[k].position);q.position.x+=c*9;q.position.z-=d*11;});gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();for(let q=0;q<4;q++)drawMain(R3.scene,R3.cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>3)out[k].ms.push((performance.now()-t)/4);}
  for(const j in more)for(const q of more[j])R3.scene.remove(q);
  for(const k in out)out[k].ms=+out[k].ms.sort((a,b)=>a-b)[out[k].ms.length>>1].toFixed(2);return out;};
globalThis.__KB=KB;globalThis.__LV=VG;

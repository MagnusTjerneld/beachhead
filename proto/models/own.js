/* ================= our own remaining models =================
   Each keeps the design, the measures and the named moving parts of the model it is made from (mkUnitMesh in index.html) */
Object.assign(PKKIND,{'#2a2c2f':'rubber','#232629':'metal','#2e2e2c':'metal','#3c3f3a':'metal','#111316':'rubber','#4b4632':'plain'});
const pkDone=(L,r,k)=>{pkDress(PMK.L[L],r);contactShadow(r,.02);r.scale.setScalar(k||1);return r;};
const pkCS=u=>svCall(u.kind==='bjorn'?Object.assign({},u,{kind:'tank',ty:'bjorn'}):u);
/* ---------- BJÖRN ---------- */
pkDef('bjorn',{seed:91,mud:{band:[.1,1.9,.8],hull:[.7,1.7,.7],skirt:[.85,1.75,.95],flap:[.6,1.1,1]},g:{gun:{wrap:'x',R:.25},wire:{soft:true}},refs:()=>[bjBuild({kind:'bjorn'})],paint:k=>{const{T,O}=k;
  k.camo(['hull','skirt'],{seed:19,m:1.25});k.camo('tur',{seed:44,m:1.15});k.camo('cheek',{seed:45,m:1.15});k.camo('era',{seed:46,m:1.2});k.on('era','t',R=>{for(let i=0;i<2;i++)for(const z of[-1.12,-.56,0,.56,1.12]){const x=3.3+i*.62;for(const a of[-.19,.19])for(const b of[-.17,.17])k.bolts(R,x+a,z+b,.001,1,.02);}k.blots(R,20);});k.fill('flap','#242526');k.fill('band','#35322c');k.on('band',null,(R,s)=>{if(s==='l'||s==='r')return;k.blots(R,60,1.5);});k.on('band','t',R=>{for(let x=-5.4;x<5.3;x+=.235)k.line(R,x,-3,x,3,.03);});k.on('band','fa',R=>{for(let y=.1;y<1.8;y+=.2)k.line(R,-3,y,3,y,.05);});k.fill('bin',lvHex(T.a,.82));k.fill('gun',lvHex(T.a,.6));
  k.on('hull','t',R=>{/* the deck: plates, the driver's hatch, the engine's covers, walkways */
    for(const x of[2.42,-1.0,-2.68])k.line(R,x,-2.5,x,2.5,.026);pkBoth(s=>{k.line(R,-4.9,s*1.62,2.4,s*1.62,.018,.8);for(const x of[2.34,2.5,-.93,-1.07])k.rivets(R,x,s*.2,x,s*2.35,.16);k.rivets(R,-2.6,s*1.7,2.3,s*1.7,.2);
      k.hatch(R,-.7,s*2.02-.2,.9,.4,{hinge:1});k.hatch(R,.5,s*2.02-.2,1.1,.4,{hinge:1});k.hatch(R,-2.45,s*2.02-.2,1.2,.4,{hinge:1});k.grip(R,2.6,s*1.95-.3,.5,.6);k.txt(R,'EJ STEG',-3.7,s*2.2,.1,{a:.7});
      k.line(R,4.62,s*.1,2.5,s*1.45,.02,.8);k.grille(R,-4.55,s*.86-.62,1.5,1.24,12,true);k.soft(R,-3.8,s*.86,1.1,.8,.3);});
    k.hatch(R,2.62,-.42,.78,.84,{hinge:1});k.txt(R,'FÖRARE',2.98,-.56,.085);k.rivets(R,3.6,-1.4,3.6,1.4,.16);k.line(R,3.7,-1.5,3.7,1.5,.02);k.soft(R,.1,0,2.4,2.1,.5);k.shade(R,-5,0,-4.2,0,.35);k.blots(R,60);});
  k.on('hull','lr',R=>{k.line(R,2.42,1,2.42,2.4,.026);k.line(R,2.5,1.62,4.8,1.5,.018);k.rivets(R,2.6,2.0,4.1,1.75,.16);k.hatch(R,2.75,1.72,.6,.26);k.runs(R,2.3,50,1);k.blots(R,20);k.shade(R,0,.9,0,1.5,.5);});
  k.on('hull','fa',(R,s)=>{k.line(R,-1.5,1,-1.5,2.4,.022);k.line(R,1.5,1,1.5,2.4,.022);if(s==='a'){k.hatch(R,-1.2,1.42,1.0,.6,{hinge:1});k.hatch(R,.2,1.42,1.0,.6,{hinge:1});k.txt(R,'BOGSERING',0,1.24,.1);k.runs(R,2.2,30,1);}else{k.rivets(R,-1.35,1.3,1.35,1.3,.18);}k.blots(R,16);});
  k.on('skirt','lr',(R,s)=>{const X=[-4.6,-3.2,-1.8,-.4,1,2.4];for(let i=0;i<5;i++){const x=X[i];k.line(R,x+.06,1.45,x+1.34,1.45,.014,.7);for(const y of[1.12,1.86])for(const f of[.16,1.24])k.bolts(R,x+f,y,.001,1,.026);k.rivets(R,x+.3,1.86,x+1.1,1.86,.2);k.rivets(R,x+.3,1.12,x+1.1,1.12,.2);k.hatch(R,x+.52,1.95,.36,.2);}
    k.txt(R,'BJÖRN 01',-2.5,1.27,.19,{w:700,a:1});k.txt(R,'LYFT',-3.95,1.62,.09);k.txt(R,'DIESEL',.3,1.62,.09);k.stripes(R,-4.55,1.06,.5,.1);k.runs(R,1.9,90,1.1);k.runs(R,1.42,50,.8);k.shade(R,0,.95,0,1.25,.4);k.blots(R,34);});
  k.on('skirt','t',R=>{k.blots(R,20);});
  k.on('tur','t',R=>{k.line(R,.95,-1.6,.95,1.6,.022);k.line(R,-1.5,-1.5,-1.5,1.5,.022);pkBoth(s=>{k.rivets(R,-1.4,s*1.34,.85,s*1.34,.17);k.line(R,-2.1,s*1.42,.95,s*1.42,.016,.7);});k.grip(R,-1.42,-.35,.6,.5);k.hatch(R,-.35,-.28,.42,.44);k.txt(R,'KANON 12 CM',.62,.95,.09,{rot:-PI/2});k.soft(R,-.6,.72,.62,.62,.4);k.soft(R,-.75,-.75,.55,.55,.4);k.runs(R,0,0);k.blots(R,40);});
  k.on('tur','lr',R=>{k.line(R,-1.5,0,-1.5,1.05,.02);k.line(R,-.1,0,-.1,1.05,.02);k.rivets(R,-1.42,.1,-.2,.1,.17);k.hatch(R,-2.1,.18,.46,.36,{hinge:1});k.txt(R,'AMMO',-1.86,.62,.08);k.stripes(R,-2.12,.08,.5,.06);k.runs(R,.95,40,.7);k.blots(R,16);k.shade(R,0,0,0,.35,.45);});
  k.on('tur','a',R=>{k.blots(R,10);});k.on('tur','f',R=>{k.blots(R,6);});
  k.on('cheek',null,(R,s)=>{if(s==='l'||s==='r'){for(const x of[.85,1.6,2.2])k.line(R,x,0,x,1.05,.022);k.line(R,.1,.5,2.65,.46,.014,.6);for(const x of[.3,.75,.95,1.5,1.7,2.1])for(const y of[.18,.78])k.bolts(R,x,y-.02*x,.001,1,.024);k.runs(R,.9,24,.6);}if(s==='t'){for(const x of[.85,1.6,2.2])k.line(R,x,-2.2,x,2.2,.022);pkBoth(q=>k.rivets(R,.3,q*1.15,2.3,q*.72,.2));}k.blots(R,14);});
  k.on('bin','lrtfa',(R,s)=>{if(s==='l'||s==='r'){k.hatch(R,R.u0+.04,R.v0+.04,R.u1-R.u0-.08,R.v1-R.v0-.08);}k.blots(R,10);});
  k.on('gun','w',R=>{for(const x of[.75,1.55,2.35,3.15,3.95]){k.line(R,x,-2,x,2,.02);k.line(R,x+.06,-2,x+.06,2,.02);}k.soft(R,4.3,0,.7,1.2,.5,'10,10,10');k.blots(R,20);});}});
function bjBuild(u){if(!VARG_GEO.bjTrack)mkUnitMesh({kind:'bjorn',color:'#5fb6cc'});const L=PMK.L.bjorn,g=new THREE.Group(),SK=unitSkin(),CS=pkCS(u),v3=PV,tag=n=>pkTag(L,n),add=(p,ge,m,x,y,z)=>{const o=mesh(ge,m,x,y,z);p.add(o);return o;},
    HU=tag('hull'),SKT=tag('skirt'),FL=tag('flap'),TU=tag('tur'),CH=tag('cheek'),BIN=tag('bin'),GN=tag('gun'),DK=mat(0x232629),GR=mat(0x3b4046),TRK=mat(0x1b1c1e),BAND=mat(0x2a2c2f),MET=mat(0x7d7a72),GL=mat(0x15181c),RED=mat(0xb8382a),TC=mat(u.color||'#5fb6cc');
  const TW=1.1,TZ=2.15,XF=4.5,XR=-4.7,YW=1.02;
  /* the running gear: the game's band, pads and road wheels as they are; turned sprocket and idler, a hub on each road wheel's arm */
  pkBoth(s=>{const z=s*TZ;add(g,VARG_GEO.bjTrack[s>0?0:1],tag('band'),0,0,z);
    add(g,pkTurn([[TW*.3,.44],[TW*.42,.44],[TW*.42,.34],[TW*.36,.3],[TW*.36,.16],[TW*.46,.16],[TW*.46,0]].map(([l,r])=>[l*s,r]),14,'z'),GR,XR,YW,z);add(g,pkTurn([[TW*.3,.42],[TW*.42,.42],[TW*.42,.33],[TW*.36,.3],[TW*.36,.14],[TW*.45,.14],[TW*.45,0]].map(([l,r])=>[l*s,r]),14,'z'),GR,XF,YW,z);
    for(let i=0;i<9;i++){const a=i/9*TAU;add(g,pkBox(.1,.1,.08,.02),MET,XR+Math.cos(a)*.38,YW+Math.sin(a)*.38,z+s*TW*.44);}
    for(let i=0;i<7;i++)add(g,pkTurn([[TW*.42,.2],[TW*.5,.17],[TW*.5,0]].map(([l,r])=>[l*s,r]),8,'z'),GR,-3.6+i*1.17,.56,z);/* the hubs stand still in the light; the game's own wheel turns behind them */
    const w=add(g,VARG_GEO.bjBack,DK,-.1,.85,s*(TZ-TW*.3));w.rotation.y=s>0?0:PI;});
  {const gm=mkBjGear(),C=gm.geometry.attributes.color,q=new THREE.Color();gm.userData.pk=true;for(let i=0;i<C.count;i++){q.setRGB(C.getX(i),C.getY(i),C.getZ(i));q.set({'1b1c1e':0x37342e,'232629':0x343532,'3b4046':0x4d504b}[q.getHexString()]||0x37342e);C.setXYZ(i,q.r,q.g,q.b);}/* dusty steel, not black */g.add(gm);g.userData.gearM=gm;g.userData.gs=[0,0];}
  add(g,box(9.0,1.0,3.0),DK,0,1.1,0);
  /* the hull behind the front, narrow enough for the skirts to hang outside it */
  const sec=(w,a,t,c)=>[[-w,a],[-w,t-c],[-w+c*.9,t],[w-c*.9,t],[w,t-c],[w,a]];
  add(g,pkBody([[-4.98,sec(2.3,1.16,2.2,.3)],[-4.9,sec(2.42,1.1,2.28,.34)],[-4.6,sec(2.52,1.02,2.4,.36)],[2.45,sec(2.52,1.02,2.4,.36)]]),HU);
  pkBoth(s=>add(g,pkBody([[2.44,[[1.4,1.0],[1.4,2.4],[2.44,2.4],[2.84,1.95],[2.84,1.45],[2.7,1.0]]],[4.3,[[1.4,1.05],[1.4,2.08],[2.42,2.08],[2.8,1.8],[2.8,1.42],[2.68,1.05]]],[4.78,[[1.4,1.16],[1.4,1.86],[2.38,1.86],[2.7,1.65],[2.7,1.4],[2.6,1.16]]],[4.86,[[1.46,1.24],[1.46,1.78],[2.32,1.78],[2.6,1.58],[2.6,1.42],[2.52,1.24]]]].map(([x,A])=>[x,A.map(([z,y])=>[s*z,y])])),HU));
  add(g,pkBody([[2.4,[[-1.5,.95],[-1.5,2.32],[-.12,2.45],[.12,2.45],[1.5,2.32],[1.5,.95]]],[4.6,[[-1.5,.85],[-1.5,1.44],[-.12,1.58],[.12,1.58],[1.5,1.44],[1.5,.85]]],[5.04,[[-1.3,.74],[-1.3,1.1],[-.12,1.2],[.12,1.2],[1.3,1.1],[1.3,.74]]],[5.12,[[-1.18,.8],[-1.18,1.02],[-.1,1.1],[.1,1.1],[1.18,1.02],[1.18,.8]]]]),HU);
  /* extra armour on the glacis: two rows of blocks with their gaps */
  for(let r=0;r<2;r++)for(const z of[-1.12,-.56,0,.56,1.12]){const x=2.95+r*.62,y=x=>2.455-(x-2.4)*.395-Math.abs(z)*.087,b=add(g,pkBox(.56,.11,.5,.03),tag('era'),x+.35,y(x+.35)+.05,z);b.rotation.set(-Math.sign(z)*.07,0,-.383,'ZXY');if(r===0&&z===0)b.visible=false;}
  /* the skirts: five plates a side, creased as the hull was, with a rubber flap under each */
  const SX=[-4.6,-3.2,-1.8,-.4,1,2.4],SP=[[2.46,2.36],[2.56,2.4],[2.88,1.96],[2.88,1.46],[2.76,1.04],[2.64,1.04],[2.7,1.5],[2.7,1.9]];
  pkBoth(s=>{for(let i=0;i<5;i++){const a=SX[i]+.03,b=SX[i+1]-.03,I=SP.map(([z,y])=>[s*(z<2.7?z:z-.03),y+(y>2?-.03:y<1.1?.03:0)]),P=SP.map(([z,y])=>[s*z,y]);add(g,pkBody([[a,I],[a+.04,P],[b-.04,P],[b,I]]),SKT);add(g,pkBox(b-a-.04,.32,.05,.015),FL,(a+b)/2,.92,s*2.68);}
    add(g,pkBox(.05,.42,1.02,.015),FL,-5.02,.98,s*2.14);
    /* mud guards ahead of the idlers, lamps behind a guard, towing hooks */
    add(g,pkBox(.12,.36,1.06,.04),DK,4.86,1.5,s*1.98);add(g,box(.06,.1,.82),R3.lampMat,4.91,1.52,s*1.98);for(const d of[-.36,0,.36])add(g,box(.05,.34,.03),GR,4.95,1.5,s*(1.98+d));
    pkTube(g,DK,[[5.02,.95,s*.95],[5.2,.95,s*.95],[5.2,.78,s*.95],[5.02,.78,s*.95]],.035,6);
    /* a towing wire along the deck's edge, and the tools */
    pkTube(g,mat(0x3c3f3a),[[-4.2,2.46,s*1.78],[-2.4,2.47,s*1.74],[-.6,2.46,s*1.8],[1.4,2.47,s*1.76],[2.2,2.44,s*1.7]],.028,5);
    add(g,pkTurn([[0,.11],[.05,.11],[.05,.05],[.1,.05]],10,'x'),DK,3.62,2.34,s*1.18);
    /* the unit's colour, a slanted panel on each shoulder, and a vision slot */
    const p=onFace(mesh(pkBox(1.2,.035,.42,.012),TC),[2.4,2.4,s*1.5],[2.4,2.4,s*2.4],[4.3,2.08,s*2.0],3.45,s*1.95);p.rotateY(s*.28);g.add(p);g.add(onFace(mesh(box(.5,.09,.3),GL),[2.4,2.4,s*1.5],[2.4,2.4,s*2.4],[4.3,2.08,s*2.0],2.52,s*2.05));
    const fl=svFlag(.72,s);fl.position.set(-1.1,1.71,s*2.89);g.add(fl);g.add(svOn(svRoundel(.24,1),v3(1.7,1.7,s*2.888),v3(0,0,s),v3(0,1,0)));
    /* the engine deck: exhausts with a heat shield, tail lamps */
    add(g,pkBox(.62,.22,.52,.05),DK,-4.42,2.48,s*2.0);for(let i=0;i<4;i++)add(g,box(.03,.24,.4),GR,-4.62+i*.13,2.49,s*2.0);add(g,pkBox(.07,.18,.46,.03),DK,-4.98,1.78,s*2.02);add(g,box(.05,.1,.34),RED,-5.02,1.78,s*2.02);});
  /* fans under round grilles, the stern plate, the infantry telephone, the towing bar */
  pkBoth(s=>{add(g,pkTurn([[2.4,.52],[2.47,.52],[2.47,.46],[2.44,.44],[2.44,0]],16,'y'),DK,-2.0,0,s*.86);for(let i=0;i<4;i++){const b=add(g,box(.92,.03,.05),GR,-2.0,2.47,s*.86);b.rotation.y=i*PI/4;}});
  add(g,pkBox(.08,.16,3.2,.03),DK,-5.02,1.16,0);add(g,pkBox(.14,.34,.26,.03),BIN,-5.03,1.78,1.5);pkTube(g,DK,[[-5.0,1.5,-1.3],[-5.12,1.5,-1.3],[-5.12,1.5,1.2],[-5.0,1.5,1.2]],.04,6);
  slingLugs(g,[[3.3,2.24,2.1],[3.3,2.24,-2.1],[-4.2,2.4,2.25],[-4.2,2.4,-2.25]]);
  /* the turret: a core, a wedge of armour blocks on each cheek, a stowage basket, hatches with their rings of periscopes */
  const t=new THREE.Group();t.position.set(.1,2.58,0);const tS=(w,h,k)=>[[-1.86*w,.02],[-2.02*w,.5*h],[-1.98*w,.62*h],[-1.56*w,1.03*h],[-1.44*w,1.07*h],[1.44*w,1.07*h],[1.56*w,1.03*h],[1.98*w,.62*h],[2.02*w,.5*h],[1.86*w,.02]];
  add(t,pkTurn([[-.18,1.75],[.06,1.68]],24,'y'),DK,-.3,0,0);
  add(t,pkBody([[-2.3,tS(.84,.86)],[-2.22,tS(.87,.9)],[-1.9,tS(1,1)],[.2,tS(1,1)],[.95,tS(.8,1)],[2.45,tS(.36,.74)]]),TU);
  pkBoth(s=>{const A=[[.62,.06],[1.9,.06],[2.14,.5],[2.1,.6],[1.64,1.0],[.62,1.08]],B=[[.42,.14],[.74,.14],[.92,.46],[.9,.54],[.66,.78],[.42,.84]],at=f=>A.map((a,i)=>[s*(a[0]+(B[i][0]-a[0])*f),a[1]+(B[i][1]-a[1])*f]);
    for(const[a,b]of[[.0,.28],[.3,.6],[.62,.82],[.84,1]]){const x=f=>.12+f*2.55,sm=A=>{const m=[A.reduce((q,p)=>q+p[0],0)/6,A.reduce((q,p)=>q+p[1],0)/6];return A.map(([z,y])=>[z+(m[0]-z)*.05,y+(m[1]-y)*.07]);};add(t,pkBody([[x(a),sm(at(a))],[x(a)+.04,at(a+.016)],[x(b)-.04,at(b-.016)],[x(b),sm(at(b))]]),CH);}
    /* the sensor boxes with their lamp lines, smoke dischargers, the basket's side bins */
    add(t,pkBox(.95,.36,.3,.05),DK,.0,.64,s*2.08);add(t,box(.04,.1,.24),R3.lampMat,.48,.66,s*2.08);add(t,box(.5,.05,.32),GR,-.05,.84,s*2.08);
    for(let i=0;i<4;i++){const m=add(t,pkTurn([[0,.075],[.34,.075],[.34,.055],[.3,.05],[.3,0]],8,'x'),GR,.42+i*.17,1.02,s*(1.62-.07*i));m.rotation.set(0,-s*(.35+i*.12),.55,'YXZ');}
    add(t,pkBox(.85,.4,.26,.04),BIN,-1.62,.3,s*2.02);
    svPut(t,CS,.13,v3(-.72,.85,s*1.785),v3(0,.743,s*.669),v3(0,1,0));});
  add(t,box(.1,.5,3.0),DK,-2.3,.42,0);
  for(const y of[.14,.48,.82])pkTube(t,DK,[[-2.28,y,-1.55],[-2.82,y,-1.5],[-2.82,y,1.5],[-2.28,y,1.55]],.022,5);for(const z of[-1.5,-.75,0,.75,1.5])pkTube(t,DK,[[-2.3,.14,z],[-2.82,.14,z],[-2.82,.82,z]],.018,5);
  add(t,pkBox(.42,.4,1.1,.06),BIN,-2.55,.36,-.8);add(t,pkTurn([[-.55,.17],[-.5,.2],[.5,.2],[.55,.17]],10,'z'),mat(0x4b4632),-2.55,.36,.72);add(t,pkBox(.4,.26,.6,.05),mat(0x4b4632),-2.55,.68,-.7);
  add(t,pkBox(.5,.035,1.0,.012),TC,-1.72,1.085,0);
  const cup=(x,z,r,hi)=>{add(t,pkTurn([[1.02,r+.06],[1.02+hi,r],[1.03+hi,r-.08],[1.08+hi,r-.16],[1.08+hi,0]],16,'y'),DK,x,0,z);for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,b=add(t,pkBox(.09,.1,.17,.02),GL,x+Math.cos(a)*(r+.01),1.05+hi*.62,z+Math.sin(a)*(r+.01));b.rotation.y=-a;}add(t,pkBox(.24,.05,.05,.01),GR,x-.05,1.12+hi,z);};
  cup(-.55,.88,.42,.2);cup(-.75,-.92,.38,.1);
  /* the optic on the roof, turned forward, and the crosswind mast */
  add(t,pkTurn([[1.04,.2],[1.16,.17]],10,'y'),DK,.35,0,-.85);add(t,pkBox(.5,.32,.44,.06),DK,.35,1.32,-.85);add(t,box(.03,.16,.3),GL,.605,1.34,-.85);add(t,box(.04,.04,.3),R3.lampMat,.61,1.21,-.85);
  for(const z of[-1.15,1.15]){add(t,pkTurn([[1.02,.1],[1.2,.05]],8,'y'),DK,-1.95,0,z);add(t,cyl(.012,.022,2.0,5),TRK,-1.95,2.15,z);}add(t,cyl(.015,.02,.5,5),DK,-1.95,1.3,0);add(t,pkBox(.12,.08,.12,.02),DK,-1.95,1.56,0);
  /* the gun: a mantlet with its canvas collar, the sleeve's rings, the extractor, a brake with slots */
  const b=new THREE.Group();b.position.set(2.5,.5,0);add(b,pkBox(.62,.62,.92,.12),TU,-.05,0,0);add(b,pkTurn([[.2,.34],[.34,.36],[.5,.3],[.62,.27]],12,'x'),TRK,0,0,0);
  add(b,pkTurn([[.5,.25],[1.5,.24],[1.5,.3],[2.05,.3],[2.1,.24],[4.6,.205]],14,'x'),GN,0,0,0);for(const x of[.98,2.7,3.4,4.1])add(b,pkTurn([[x,.262],[x+.05,.262]],14,'x'),GR,0,0,0);
  add(b,pkTurn([[4.55,.27],[4.62,.29],[4.8,.29],[4.8,.17],[4.92,.17],[4.92,.29],[5.08,.29],[5.08,.17],[5.18,.17],[5.18,.29],[5.28,.27],[5.28,.13],[5.1,.12],[5.1,0]],14,'x'),DK,0,0,0);for(const z of[-.2,.2])add(b,box(.66,.36,.07),DK,4.92,0,z);
  add(b,pkBox(.1,.1,.12,.02),DK,4.42,.24,0);add(t,pkTurn([[2.2,.05],[3.1,.045],[3.1,.02],[3.05,0]],8,'x'),TRK,0,.62,.36);
  t.add(b);g.add(t);g.userData.tur=t;return sh(bake(g,true));}
const mkBjorn2=u=>pkDone('bjorn',bjBuild(u),.8);
/* ---------- BÄVER and BÄVER v2 ---------- */
pkDef('eng',{seed:68,S:200,mud:{hull:[.5,1.9,.9],body:[1.2,2.4,.5],blade:[.2,1.5,1.1],side:[1.2,2.2,.8],bucket:[1.9,2.9,.7]},
  g:{warn:{at:[[3.9,1.62,0],[-3.03,1.83,0],[-4.73,3.85,0]]},box:{at:[[-.98,3.12,-1.3],[-1.62,3.1,-1.42],[-3.02,2.42,-.5],[-3.02,2.42,0],[-3.02,2.42,.5]]},wheel:{soft:true,wrap:'z',R:.78,at:[-2.1,0,2.1].flatMap(x=>[[x,.78,1.75],[x,.78,-1.75,1]])}},refs:()=>[engBuild({kind:'eng',v2:true}),engBuild({kind:'eng'})],paint:k=>{const{T,O}=k;
  k.camo(['body','side'],{seed:31,m:.95});k.camo('cab',{seed:32,m:.9});k.camo('arm',{seed:33,m:.8});k.camo('hull',{seed:34,m:1});k.fill('blade',lvHex(T.a,.86));k.camo('blade',{seed:35,m:.9});k.fill('box',lvHex(T.a,.8));k.fill('bucket','#c79a24');k.fill('crane','#c26a1e');k.fill('cab2','#4f6d7e');
  k.wheel('wheel',.78,.4,{bolts:10,holes:6,lug:22});
  k.on('body','t',R=>{for(const x of[-2.0,.2,1.9])k.line(R,x,-1.9,x,1.9,.022);pkBoth(s=>{k.rivets(R,-2.8,s*1.66,1.7,s*1.66,.17);k.grip(R,-1.7,s*1.42-.2,1.6,.4);});k.grille(R,-2.78,-.1,.7,1.0,8,true);k.hatch(R,.4,.55,.9,.8,{hinge:1});k.hatch(R,2.1,-1.2,.7,.9,{hinge:1});k.txt(R,'EJ STEG',2.45,.9,.1,{a:.7});k.soft(R,-.4,.85,2.4,.5,.4);k.soft(R,.8,-.75,1.2,1.1,.45);k.blots(R,50);});
  k.on('body','lr',R=>{for(const x of[-2.0,-.75,1.22,1.85])k.line(R,x,1.6,x,2.95,.02);k.line(R,-2.9,2.05,3,2.05,.014,.7);k.rivets(R,-2.8,2.0,1.8,2.0,.17);for(const x of[-2.0,-.75,1.22,1.85])k.rivets(R,x+.06,2.1,x+.06,2.85,.15);k.hatch(R,-.6,2.16,.5,.56,{hinge:1});k.hatch(R,-2.75,2.2,.55,.45,{hinge:1});k.txt(R,'VERKTYG',-2.47,2.13,.075);k.runs(R,2.9,70,1);k.runs(R,2.05,30,.7);k.blots(R,24);});
  k.on('body','a',R=>{k.line(R,-1.8,2.0,1.8,2.0,.016);k.hatch(R,-1.35,2.1,.9,.6,{hinge:1});k.hatch(R,.45,2.1,.9,.6,{hinge:1});k.txt(R,'VINSCH',0,2.05,.09);k.runs(R,2.8,30,.9);k.blots(R,14);});k.on('body','f',R=>{k.line(R,-1.7,1.75,1.7,1.75,.018);k.line(R,-.75,1.5,-.75,2.9,.018);k.line(R,.75,1.5,.75,2.9,.018);k.rivets(R,-1.6,1.68,1.6,1.68,.17);k.blots(R,14);});
  k.on('side','lr',R=>{for(const x of[-1.05,1.05])k.line(R,x,1,x,2.2,.02);k.rivets(R,-2.95,1.92,2.95,1.92,.2);k.stripes(R,-3.0,1.56,.6,.09);k.stripes(R,2.4,1.56,.6,.09);k.txt(R,'LYFT',-1.6,1.77,.09);k.txt(R,'TRYCK 4 BAR',1.6,1.77,.075);k.blots(R,10);});
  k.on('hull','lr',R=>{k.line(R,-1.05,.6,-1.05,1.7,.02);k.line(R,1.05,.6,1.05,1.7,.02);k.shade(R,0,1.7,0,1,.6);k.blots(R,20,1.4);});k.on('hull','fa',R=>{k.shade(R,0,.6,0,1.2,.4);k.blots(R,10);});
  for(const n of['cab','cab2']){k.on(n,'t',R=>{k.hatch(R,.55,-1.05,.7,.62,{hinge:1});k.rivets(R,-.05,-1.6,1.6,-1.6,.14);k.rivets(R,-.05,.1,1.6,.1,.14);k.blots(R,12);});k.on(n,'lr',R=>{k.line(R,.62,2.8,.62,4,.018);k.rivets(R,-.05,3.02,1.6,3.02,.14);k.runs(R,3.8,16,.6);k.blots(R,8);});k.on(n,'fa',R=>{k.rivets(R,-1.6,3.02,.1,3.02,.14);k.blots(R,6);});}
  k.on('arm',null,(R,s)=>{if(s==='l'||s==='r'){k.rivets(R,-1.8,3.52,1.8,3.62,.2);k.txt(R,'EJ UNDER ARMEN',-.4,3.63,.13,{w:700});k.runs(R,3.8,16,.4);}k.blots(R,14);});
  k.on('blade','fa',R=>{for(const z of[-1.32,-.44,.44,1.32])k.line(R,z,.3,z,1.6,.03);k.bolts(R,0,.42,.001,1);for(let z=-1.9;z<1.95;z+=.24)k.bolts(R,z,.47,.001,1,.03);for(const y of[.75,1.05])k.line(R,-2,y,2,y,.014,.6);if(O.wear){k.c.globalAlpha=.55;for(let i=0;i<90;i++)k.soft(R,-1.9+k.r()*3.8,.35+k.r()*.7,.05+k.r()*.3,.03+k.r()*.05,.35,'186,182,170');k.c.globalAlpha=1;}k.runs(R,1.2,30,.8);});
  k.on('warn',null,R=>k.stripes(R,R.u0-.1,R.v0-.1,R.u1-R.u0+.2,R.v1-R.v0+.2,null,null,.17));
  k.on('bucket',null,R=>{k.blots(R,16,2);if(O.wear)for(let i=0;i<30;i++)k.soft(R,R.u0+k.r()*(R.u1-R.u0),R.v0+k.r()*.35,.04+k.r()*.16,.03+k.r()*.06,.4,'150,146,138');});
  k.on('box',null,(R,s)=>{if(R.u1-R.u0>.5&&(s==='l'||s==='r'||s==='t'))k.rivets(R,R.u0+.05,R.v1-.05,R.u1-.05,R.v1-.05,.12);k.blots(R,14);});
  k.on('crane',null,(R,s)=>{k.blots(R,16,1.4);if(s==='l'||s==='r')k.txt(R,'MAX 6 TON',-3.45,4.75,.17,{rot:s==='l'?.6:-.6,c:'#1b1c1e',w:700});});}});
function engBuild(u){const L=PMK.L.eng,g=new THREE.Group(),CS=svCall(u),v3=PV,tag=n=>pkTag(L,n),add=(p,ge,m,x,y,z)=>{const o=mesh(ge,m,x,y,z);p.add(o);return o;},
    BO=tag('body'),SI=tag('side'),HU=tag('hull'),CB=tag(u.v2?'cab2':'cab'),AR=tag('arm'),BL=tag('blade'),BX=tag('box'),BU=tag('bucket'),WA=tag('warn'),WH=tag('wheel'),DK=mat(0x232629),GR=mat(0x3b4046),BLK=mat(0x1b1c1e),MET=mat(0x7d7a72),GL=mat(0x15181c),RED=mat(0xb02a20),T=mat(u.color||'#5fb6cc'),CV=mat(0x4b4632);
  /* six driven wheels: tyre with a rounded shoulder, a dished rim, on swing arms */
  for(const x of[-2.1,0,2.1])pkBoth(s=>{add(g,pkTurn([[-.27,.52],[-.27,.68],[-.2,.77],[-.1,.78],[.1,.78],[.2,.77],[.27,.68],[.27,.5],[.2,.42],[.14,.38],[.14,.14],[.3,.12],[.3,0]].map(([l,r])=>[l*s,r]),22,'z'),WH,x,.78,s*1.75);
    add(g,pkBox(.75,.2,.16,.05),DK,x-.3,.92,s*1.36).rotation.z=.32;add(g,pkRod([x-.1,1.0,s*1.3],[x-.45,1.55,s*1.3],.07,8),GR);});
  /* the lower hull, a boat's bottom between the wheels */
  add(g,pkBody([[-3.05,[[-1.2,.95],[-1.3,1.3],[-1.3,1.66],[1.3,1.66],[1.3,1.3],[1.2,.95]]],[-2.9,[[-1.2,.68],[-1.36,1.0],[-1.36,1.7],[1.36,1.7],[1.36,1.0],[1.2,.68]]],[2.5,[[-1.2,.68],[-1.36,1.0],[-1.36,1.7],[1.36,1.7],[1.36,1.0],[1.2,.68]]],[3.1,[[-1.1,1.0],[-1.3,1.25],[-1.3,1.66],[1.3,1.66],[1.3,1.25],[1.1,1.0]]]]),HU);
  /* the armoured body: sides leaning in, chamfered roof edges, a long sloping bow */
  const q=(w,a,t,k)=>[[-w,a],[-w,t-.62],[-w+.16*k,t-.12],[-w+.32*k,t],[w-.32*k,t],[w-.16*k,t-.12],[w,t-.62],[w,a]];
  add(g,pkBody([[-3.0,q(1.7,1.66,2.78,1)],[-2.9,q(1.8,1.62,2.9,1)],[1.86,q(1.8,1.62,2.9,1)],[2.95,[[-1.8,1.62],[-1.8,1.78],[-1.72,2.06],[-1.56,2.14],[1.56,2.14],[1.72,2.06],[1.8,1.78],[1.8,1.62]]],[3.16,[[-1.66,1.64],[-1.66,1.74],[-1.6,1.9],[-1.46,1.96],[1.46,1.96],[1.6,1.9],[1.66,1.74],[1.66,1.64]]]]),BO);
  pkBoth(s=>{/* the fenders over the wheels, with a cut above each, and their rubber edge */
    add(g,pkSide([[-3.05,1.64],[-3.05,1.86],[-2.95,1.98],[2.95,1.98],[3.08,1.86],[3.08,1.64]],.3,.03),SI,0,0,s*1.88);add(g,pkBox(6.0,.1,.05,.015),BLK,0,1.6,s*2.0);
    const fl=svFlag(.72,s);fl.position.set(-1.35,2.46,s*1.812);g.add(fl);svPut(g,CS,.13,v3(.58,2.44,s*1.806),v3(0,0,s),v3(0,1,0));
    /* lamps behind a guard, mirrors on stays, grab rails, the steps, a spade and a pry bar in their clips */
    add(g,pkBox(.24,.36,.56,.05),DK,3.08,1.72,s*1.38);add(g,box(.05,.2,.4),R3.lampMat,3.2,1.72,s*1.38);for(const d of[-.12,.12])add(g,box(.03,.34,.03),GR,3.24,1.72,s*1.38+d);
    pkTube(g,DK,[[1.9,2.86,s*1.74],[2.05,3.1,s*2.0],[2.05,3.35,s*2.06]],.02,5);add(g,pkBox(.06,.34,.22,.02),DK,2.05,3.3,s*2.08);
    pkTube(g,GR,[[-2.7,2.92,s*1.45],[-2.7,3.06,s*1.45],[-1.3,3.06,s*1.45],[-1.3,2.92,s*1.45]],.02,5);
    for(const y of[1.05,1.35])add(g,pkBox(.42,.05,.16,.015),DK,1.05,y,s*1.72);pkTube(g,DK,[[.86,1.62,s*1.74],[.86,1.05,s*1.76]],.02,4);pkTube(g,DK,[[1.24,1.62,s*1.74],[1.24,1.05,s*1.76]],.02,4);
    add(g,pkBox(.07,.22,.34,.02),DK,-3.06,1.86,s*1.45);add(g,box(.04,.14,.26),RED,-3.09,1.86,s*1.45);});
  pkTube(g,mat(0x6a4a2c),[[-2.6,2.05,1.85],[-1.75,2.05,1.86]],.025,6);add(g,pkBox(.34,.22,.03,.01),MET,-2.72,2.05,1.86);pkTube(g,MET,[[-2.6,2.16,-1.85],[-1.7,2.16,-1.86]],.022,6);
  /* a band in the unit's colour round the roof's edge */
  pkBoth(s=>add(g,pkBox(4.5,.07,.05,.015),T,-.5,2.83,s*1.7));add(g,pkBox(.05,.07,3.1,.015),T,-3.0,2.72,0);
  /* the low armoured cab on the left, its blocks of glass set in frames */
  add(g,pkBody([[-.16,[[-1.62,2.88],[-1.62,3.62],[-1.46,3.84],[-.04,3.84],[.12,3.62],[.12,2.88]]],[-.08,[[-1.7,2.88],[-1.7,3.66],[-1.5,3.9],[0,3.9],[.2,3.66],[.2,2.88]]],[1.32,[[-1.7,2.88],[-1.7,3.66],[-1.5,3.9],[0,3.9],[.2,3.66],[.2,2.88]]],[1.78,[[-1.62,2.88],[-1.62,3.3],[-1.46,3.42],[-.04,3.42],[.12,3.3],[.12,2.88]]]]),CB);
  for(const z of[-1.2,-.75,-.3]){const w=add(g,pkBox(.06,.3,.38,.02),GL,1.58,3.67,z);w.rotation.z=.76;const f=add(g,pkBox(.05,.38,.46,.03),DK,1.56,3.66,z);f.rotation.z=.76;}
  pkBoth(s=>{const z=s>0?.2:-1.7;for(const x of[.25,.95]){add(g,pkBox(.5,.3,.05,.04),DK,x,3.46,z);add(g,pkBox(.38,.18,.05,.02),GL,x,3.46,z+s*.012);}});add(g,pkBox(.05,.28,.9,.04),DK,-.15,3.46,-.75);add(g,pkBox(.05,.17,.76,.02),GL,-.165,3.46,-.75);
  add(g,pkTurn([[3.88,.22],[3.95,.22],[3.95,.15],[4.14,.13],[4.18,.08],[4.18,0]],12,'y'),mat(0xf0a020),.3,0,-1.25);add(g,pkTurn([[3.88,.24],[3.94,.24]],12,'y'),DK,.3,0,-1.25);
  add(g,pkBox(.14,.16,.7,.03),DK,1.16,3.98,-.75);add(g,box(.03,.09,.6),R3.lampMat,1.235,3.98,-.75);add(g,pkTurn([[3.85,.07],[4.0,.04]],8,'y'),DK,-.02,0,-1.45);add(g,cyl(.012,.025,2.0,5),DK,-.02,5.0,-1.45);
  /* the dozer blade: a curved plate with end plates and ribs, a bolted cutting edge, a warning edge on top, and its push arms with rams */
  {const B=[[4.12,.24],[3.93,.42],[3.8,.72],[3.77,1.05],[3.83,1.36],[3.95,1.58]],b=B.map(([x,y])=>[x-.11,y+.02]).reverse();for(let i=0;i<5;i++){const a=B[i],c=B[i+1],d=b[4-i],e=b[5-i];add(g,pkSide([a,c,d,e],3.96,0),BL);}
    add(g,pkBox(.13,.09,4.0,.02),WA,3.9,1.62,0);add(g,pkSide([[4.14,.2],[4.17,.24],[3.97,.52],[3.92,.5]],3.98,0),MET);pkBoth(s=>{add(g,pkSide([[4.16,.22],[3.88,.42],[3.68,.72],[3.66,1.1],[3.78,1.62],[4.0,1.62],[4.1,1.2],[4.14,.7]],.06,.012),BL,0,0,s*2.0);
      for(const z of[.55,1.5])add(g,pkSide([[3.72,.6],[3.5,.75],[3.5,1.25],[3.76,1.4]],.07,0),BL,0,0,s*z);
      add(g,pkRod([2.6,1.0,s*1.02],[3.6,.72,s*1.02],.1,8),DK);add(g,pkRod([2.75,1.5,s*.6],[3.15,1.36,s*.6],.09,10),DK);add(g,pkRod([3.1,1.38,s*.6],[3.62,1.2,s*.6],.045,8),MET);add(g,pkBox(.16,.24,.3,.04),GR,3.58,.76,s*1.02);});}
  /* the excavator's arm along the roof: a slewing ring, a boom of three plates' depth with its ram, the stick bent down over the bow, the bucket with teeth */
  add(g,pkTurn([[2.88,.62],[3.0,.62],[3.0,.52],[3.08,.52],[3.08,0]],18,'y'),DK,-2.0,0,.85);add(g,pkBox(.9,.42,.8,.07),AR,-2.02,3.27,.85);pkBoth(s=>add(g,pkSide([[-2.3,3.4],[-1.62,3.4],[-1.72,3.88],[-1.98,3.92]],.07,.015),AR,0,0,.85+s*.27));
  add(g,pkSide([[-1.98,3.56],[-1.9,3.82],[-.2,3.98],[1.1,3.92],[2.05,3.72],[2.02,3.5],[1.0,3.62],[-.2,3.6],[-1.7,3.46]],.36,.035),AR,0,0,.85);
  add(g,pkRod([-1.5,3.42,.85],[-.7,3.46,.85],.1,10),DK);add(g,pkRod([-.8,3.46,.85],[.1,3.55,.85],.05,8),MET);add(g,pkRod([-.1,4.06,.85],[.9,4.08,.85],.09,10),DK);add(g,pkRod([.85,4.08,.85],[1.95,3.86,.85],.045,8),MET);add(g,pkBox(.2,.16,.2,.03),GR,-.15,4.02,.85);
  add(g,pkSide([[1.86,3.62],[1.98,3.88],[2.2,3.84],[2.98,2.76],[2.86,2.62],[2.66,2.66]],.28,.03),AR,0,0,.85);add(g,pkTurn([[-.24,.09],[.24,.09]],10,'z'),MET,2.03,3.66,.85);add(g,pkTurn([[-.24,.07],[.24,.07]],10,'z'),MET,2.84,2.76,.85);
  for(const d of[-.12,.12])pkTube(g,BLK,[[-1.6,3.86,.85+d],[-.4,4.03,.85+d],[1.2,3.98,.85+d],[2.05,3.92,.85+d],[2.5,3.4,.85+d*1.3]],.02,4);
  {/* open towards the arm: a curved shell between two side plates */const A=[[2.74,2.92],[3.0,2.9],[3.18,2.72],[3.22,2.46],[3.08,2.24],[2.84,2.16],[2.5,2.22]],I=A.map(([x,y])=>[x+(2.8-x)*.13,y+(2.58-y)*.13]);for(let i=0;i<6;i++)add(g,pkSide([A[i],A[i+1],I[i+1],I[i]],.84,0),BU,0,0,.85);
    pkBoth(s=>add(g,pkSide([[2.7,2.94],[3.02,2.93],[3.21,2.73],[3.25,2.45],[3.1,2.21],[2.84,2.13],[2.48,2.2]],.05,.01),BU,0,0,.85+s*.43));for(let i=0;i<5;i++)add(g,pkSide([[2.6,2.17],[2.6,2.26],[2.42,2.24],[2.24,2.12],[2.42,2.15]],.09,.012),MET,0,0,.85-.36+i*.18);}
  /* stowage: a tool chest, boxes under a tarpaulin, jerrycans, a coil of hose */
  add(g,pkBox(1.15,.46,.56,.05),BX,-.98,3.12,-1.3);for(const x of[-1.35,-.6])add(g,pkBox(.08,.12,.04,.01),GR,x,3.2,-1.0);add(g,pkBox(.98,.42,.95,.07),CV,-2.42,3.1,-.72);for(const z of[-1.0,-.45])add(g,pkBox(1.0,.44,.05,.01),DK,-2.42,3.11,z);
  for(let i=0;i<3;i++){add(g,pkBox(.18,.44,.34,.04),BX,-1.62+i*.0,3.1,-1.42+i*.0);}add(g,pkTurn([[-.1,.2],[-.1,.3],[.1,.3],[.1,.2]],16,'y'),BLK,-1.0,3.0,-.4);
  /* the stern: the winch on its brackets with wire, fairlead and hook, a warning strip, the towing eye */
  add(g,pkTurn([[-.62,.34],[-.54,.34],[-.54,.24],[.54,.24],[.54,.34],[.62,.34]],16,'z'),DK,-3.16,1.3,0);add(g,pkTurn([[-.53,.29],[.53,.29]],16,'z'),MET,-3.16,1.3,0);pkBoth(s=>add(g,pkBox(.4,.46,.08,.03),DK,-3.12,1.3,s*.7));
  add(g,pkBox(.05,.14,2.5,.015),WA,-3.03,1.76,0).position.y=1.83;pkTube(g,DK,[[-3.0,.95,-.3],[-3.2,.9,-.3],[-3.2,.9,.3],[-3.0,.95,.3]],.045,6);for(const z of[-.5,0,.5])add(g,pkBox(.08,.42,.34,.03),BX,-3.02,2.42,z);
  if(u.v2){/* the recovery crane: a mast on a turntable, a boom of two lengths with its ram, sheaves, the wire and the hook */
    const OR=tag('crane');add(g,pkTurn([[2.88,.42],[3.0,.42],[3.0,.32],[3.1,.3],[3.1,0]],14,'y'),DK,-2.45,0,0);add(g,pkSide([[-2.72,3.05],[-2.2,3.05],[-2.28,3.7],[-2.38,4.0],[-2.58,4.0],[-2.68,3.7]],.34,.04),OR);
    const D=[-Math.cos(.6),Math.sin(.6)],at=(l,h)=>[-2.45+D[0]*l-D[1]*h*-1*0+(-D[1])*-h*0+h*Math.sin(.6),3.85+D[1]*l+h*Math.cos(.6)];
    add(g,pkSide([at(-.16,-.14),at(-.16,.14),at(1.6,.13),at(1.6,-.13)],.3,.03),OR);add(g,pkSide([at(1.5,-.09),at(1.5,.09),at(2.62,.08),at(2.62,-.08)],.2,.02),OR);add(g,pkBox(.1,.32,.36,.02),DK,...at(1.6,0),0).rotation.z=PI-.6;
    add(g,pkRod([-2.72,3.3,0],[-3.2,4.05,0],.07,8),DK);add(g,pkRod([-3.1,3.9,0],[-3.42,4.4,0],.035,6),MET);const e=at(2.62,0);add(g,pkTurn([[-.07,.13],[.07,.13]],12,'z'),DK,e[0],e[1],0);
    pkTube(g,BLK,[[e[0]-.12,e[1],0],[e[0]-.12,3.95,0]],.018,4);add(g,pkBox(.18,.26,.14,.03),tag('warn'),e[0]-.12,3.85,0);pkTube(g,MET,[[e[0]-.12,3.74,0],[e[0]-.02,3.62,0],[e[0]-.08,3.52,0],[e[0]-.2,3.56,0]],.025,5);
    pkBoth(s=>add(g,pkBox(5.6,.07,.05,.015),OR,-.05,2.06,s*1.815));}
  slingLugs(g,[[1.0,3.9,-1.3],[1.65,2.97,1.5],[-2.75,2.92,-1.38],[-2.75,2.92,1.4]]);
  return sh(bake(g,true));}
const mkEng2=u=>pkDone('eng',engBuild(u),.8);
/* ---------- GÄDDA ---------- */
pkDef('gadda',{seed:113,S:200,mud:{},g:{bot:{soft:true}},refs:()=>[gaBuild({kind:'gadda'})],paint:k=>{const{T,O}=k;
  k.camo(['hull','ridge'],{seed:51,m:1.1});k.camo('box',{seed:52,m:.9});k.fill('bot','#1d1f22');k.fill('plinth',lvHex(T.a,.8));k.fill('deck',lvHex(T.a,.78));
  k.on('hull','lr',(R,s)=>{for(const x of[-3.2,-1.6,0,1.6,3.0])k.line(R,x,.2,x,1.1,.016);k.line(R,-4.4,.8,4.6,.93,.014,.8);k.rivets(R,-4.2,.835,4.3,.965,.14);
    for(const x of[-3.2,-1.6,0,1.6])k.rivets(R,x+.05,.5,x+.05,.78,.1);k.hatch(R,-1.35,.52,.5,.24);k.hatch(R,.3,.5,.42,.24);k.grille(R,-2.75,.55,.7,.2,9,true);k.txt(R,'KYLVATTEN',-2.4,.48,.06);k.txt(R,'OBEMANNAD',1.05,.62,.12,{w:700,a:1});k.txt(R,'HÅLL AVSTÅND',1.05,.5,.075);
    /* the draught marks at bow and stern, and the line of the water with salt above it */
    for(let i=0;i<4;i++)for(const x of[-4.1,3.72])k.txt(R,String(6-i),x,.78-i*.1,.075,{a:.9});k.runs(R,.86,90,.6);k.runs(R,.6,40,.5);if(O.wear)for(let i=0;i<60;i++)k.soft(R,-4.3+k.r()*8.8,.34+k.r()*.16,.1+k.r()*.4,.02+k.r()*.05,.28,'206,208,198');k.blots(R,24);});
  k.on('hull','t',R=>{for(const x of[-3.2,-1.6,0,1.6,3.0,3.9])k.line(R,x,-1.3,x,1.3,.016);pkBoth(s=>{k.grip(R,-1.3,s*1.05-.13,4.2,.26,.36);k.rivets(R,-4.2,s*1.22,2.2,s*1.17,.14);});k.hatch(R,3.12,-.34,.6,.68,{hinge:1});k.txt(R,'ANKARE',3.42,.48,.07);k.soft(R,.6,0,2.4,1.1,.45);k.soft(R,-2.6,0,1.7,1.1,.45);k.blots(R,50);});
  k.on('hull','fa',(R,s)=>{if(s==='a'){k.line(R,-1.3,.7,1.3,.7,.014);k.txt(R,'HMS BIRKA',0,.79,.12,{w:700,a:1});k.runs(R,.7,20,.5);}k.blots(R,8);});
  k.on('bot',null,R=>{if(O.wear)for(let i=0;i<60;i++)k.soft(R,R.u0+k.r()*(R.u1-R.u0),R.v0+k.r()*(R.v1-R.v0),.1+k.r()*.4,.05+k.r()*.12,.2,'70,84,60');});
  k.on('ridge','lr',R=>{for(const x of[-.6,.35,1.5])k.line(R,x,.9,x,1.7,.014);k.rivets(R,-.95,1.0,2.4,1.0,.12);k.hatch(R,-.42,1.06,.62,.3,{hinge:1});k.txt(R,'BATTERI',-.11,1.44,.07);k.grille(R,.52,1.08,.72,.24,8,true);k.line(R,2.6,.96,2.6,1.4,.014);k.runs(R,1.5,40,.5);k.blots(R,14);});
  k.on('ridge','t',R=>{k.line(R,1.5,-.6,1.5,.6,.016);k.line(R,-.7,-.6,-.7,.6,.016);k.hatch(R,-.55,-.24,.72,.48,{hinge:1});k.hatch(R,.98,-.22,.42,.44);k.line(R,1.6,0,2.65,0,.012,.7);pkBoth(s=>k.rivets(R,1.6,s*.24,2.65,s*.18,.1));k.blots(R,14);});k.on('ridge','fa',R=>k.blots(R,6));
  k.on('box','lr',R=>{for(const x of[.3,1.0,1.7,2.25])k.line(R,x,0,x,.75,.02);k.txt(R,'ROBOT 15',1.35,.36,.17,{w:700,a:1});k.txt(R,'HÅLL UNDAN',.64,.13,.065);k.stripes(R,.06,.03,.2,.62,null,null,.07);k.hatch(R,1.82,.12,.34,.3);k.runs(R,.62,30,.5);k.blots(R,10);});
  k.on('box','t',R=>{for(const x of[.3,1.0,1.7,2.25])k.line(R,x,-.8,x,.8,.02);k.txt(R,'EJ STEG',.65,0,.11);pkBoth(s=>k.rivets(R,.36,s*.48,2.2,s*.48,.12));k.hatch(R,1.78,-.2,.4,.4);k.blots(R,16);});
  k.on('box','fa',(R,s)=>{if(s==='f')for(const y of[.42,.16])for(const z of[-.27,.27]){k.ring(R,z,y,.165,.02);k.bolts(R,z,y,.165,8,.009);}k.blots(R,6);});
  k.on('plinth',null,R=>{k.blots(R,16);});k.on('deck',null,(R,s)=>{if(s==='t')k.grip(R,R.u0,R.v0,R.u1-R.u0,R.v1-R.v0,.2);});}});
function gaBuild(o){const L=PMK.L.gadda,SC=1.084,g=new THREE.Group(),CS=svCall(o),V=PV,tag=n=>pkTag(L,n),add=(p,ge,m,x,y,z)=>{const q=mesh(ge,m,x,y,z);p.add(q);return q;},HU=tag('hull'),BT=tag('bot'),RI=tag('ridge'),BX=tag('box'),PL=tag('plinth'),DK=mat(0x232629),GR=mat(0x3b4046),BLK=mat(0x1b1c1e),MET=mat(0x7d7a72),GL=mat(0x15181c),T=mat(o.color||'#5fb6cc'),
    B=c=>new THREE.MeshBasicMaterial({color:c}),WH=B(0xf4f6f8),RED=B(0xd8261c),GRN=B(0x1fbf4a),CAP=mat(0xd8dde0);
  /* the hull's stations as designed (GÄDDA 01), with more of them forward so that the bow's sides are a clean curve, a rubbing strake along the knuckle and a low toe rail */
  const ST=[[-4.35,-.36,[1.08,-.12],[1.3,.48],[1.26,.9]],[0,-.5,[1.02,-.2],[1.3,.36],[1.26,.92]],[1.2,-.49,[.97,-.18],[1.25,.33],[1.21,.935]],[2.2,-.46,[.88,-.14],[1.14,.28],[1.1,.95]],[3.0,-.33,[.65,-.06],[.86,.24],[.84,.972]],[3.7,-.12,[.38,.04],[.52,.21],[.52,1.0]],[4.3,.1,[.17,.17],[.24,.28],[.26,1.017]],[4.8,.3,[.03,.32],[.04,.36],[.05,1.03]]];
  add(g,pkBody(ST.map(([x,k,c,s])=>[x,[[-c[0],c[1]],[-.02,k],[.02,k],[c[0],c[1]],[s[0],s[1]],[-s[0],s[1]]]])),BT);add(g,pkBody(ST.map(([x,k,c,s,d])=>[x,[[-s[0],s[1]],[s[0],s[1]],[d[0],d[1]-.04],[d[0]*.97,d[1]],[0,d[1]+.03],[-d[0]*.97,d[1]],[-d[0],d[1]-.04]]])),HU);
  pkBoth(s=>{for(let i=0;i<ST.length-1;i++){const a=ST[i],b=ST[i+1],m=(p,h)=>{const f=(h-p[3][1])/(p[4][1]-p[3][1]);return p[3][0]+(p[4][0]-p[3][0])*f;};const ya=a[4][1]-.13,yb=b[4][1]-.13;add(g,pkRod([a[0],ya,s*m(a,ya)],[b[0],yb,s*m(b,yb)],.035,6),BLK);if(i<6)add(g,pkRod([a[0]+(i?0:.1),a[4][1]+.05,s*(a[4][0]-.05)],[b[0],b[4][1]+.05,s*(b[4][0]-.05)],.016,5),GR);}
    for(const x of[-3.9,-1.2,1.0,2.6]){const w=x>2?.97:1.24;add(g,pkBox(.05,.07,.04,.01),GR,x,.95,s*(w-.02));}
    /* cleats: a base and two horns */
    for(const x of[-4.05,1.9]){const z=s*(x>0?1.03:1.1);add(g,pkBox(.2,.05,.1,.015),DK,x,.945,z);add(g,pkRod([x-.17,1.03,z],[x+.17,1.03,z],.022,6),DK);for(const d of[-.06,.06])add(g,box(.03,.08,.03),DK,x+d,.99,z);}
    /* tyres' worth of rubber along the side where she lies against Birka */
    for(const x of[-3.4,-.7]){add(g,pkTurn([[-.3,.03],[-.25,.075],[.25,.075],[.3,.03]],8,'x'),BLK,x,.62,s*1.345);}
    svPut(g,CS,.076,V(2.6,.64,s*1.0),V(.35,.03,s),V(0,1,0),true);});
  /* the bow: a roller, the anchor in its pocket, the towing eye */
  add(g,pkTurn([[-.09,.05],[-.05,.035],[.05,.035],[.09,.05]],10,'z'),MET,4.66,1.09,0);pkBoth(s=>add(g,pkBox(.2,.12,.02,.005),DK,4.62,1.08,s*.1));pkTube(g,MET,[[3.95,1.045,0],[4.62,1.13,0]],.02,5);pkTube(g,DK,[[4.74,.78,0],[4.92,.74,0],[4.9,.6,0],[4.74,.62,0]],.028,6);
  add(g,pkTurn([[1.0,.12],[1.04,.12],[1.04,.07],[1.14,.06],[1.14,0]],12,'y'),DK,3.88,0,0);
  /* the ridge: low, faceted, no windows */
  {const p=(bz,yb,sz,ys,rz,yr)=>[[-bz,yb],[-sz,ys-.05],[-sz+.03,ys],[-rz,yr],[rz,yr],[sz-.03,ys],[sz,ys-.05],[bz,yb]];add(g,pkBody([[-.62,p(.82,.9,.6,1.3,.3,1.44)],[-.54,p(.86,.9,.62,1.42,.32,1.58)],[-.4,p(.86,.9,.62,1.5,.32,1.68)],[1.5,p(.86,.9,.62,1.5,.32,1.68)],[2.7,p(.68,.93,.48,1.36,.26,1.48)],[3.5,p(.42,.97,.31,1.06,.17,1.09)],[3.58,p(.36,.97,.27,1.02,.14,1.045)]]),RI);
    pkBoth(s=>{/* the side's colour on the shoulder of the slope, the flag, the running light in its shade */
      const f=svFlag(.42,s);g.add(svOn(f,V(1.92,1.2,s*.715),V(.12,.42,s).normalize(),V(0,1,0)));const c=add(g,pkBox(.75,.02,.17,.006),T,2.02,1.535,s*.435);c.rotation.set(s*.55,0,-.1,'ZXY');
      add(g,pkBox(.2,.12,.05,.012),DK,1.32,1.36,s*.72);add(g,pkTurn([[-.045,.035],[.045,.035]],8,'x'),s<0?RED:GRN,1.35,1.37,s*.755);
      pkTube(g,GR,[[-.32,1.52,s*.6],[-.32,1.6,s*.66],[.75,1.6,s*.66],[.75,1.52,s*.6]],.016,5);});
    add(g,pkBox(.34,.12,.24,.03),DK,-.35,1.73,-.14);add(g,pkTurn([[1.66,.07],[1.8,.07],[1.8,.1],[1.86,.09],[1.88,0]],10,'y'),GR,.2,0,.16);add(g,pkTurn([[1.66,.07],[1.78,.07],[1.78,.1],[1.84,.09],[1.86,0]],10,'y'),GR,-.05,0,-.16);}
  /* the sensor module: a chamfered block on a swivel, four lenses in hoods, a light and a wiper bar */
  add(g,pkTurn([[1.05,.24],[1.14,.2]],12,'y'),DK,3.12,0,0);add(g,pkBody([[2.9,[[-.24,1.12],[-.29,1.2],[-.29,1.48],[-.22,1.56],[.22,1.56],[.29,1.48],[.29,1.2],[.24,1.12]]],[3.34,[[-.27,1.1],[-.31,1.17],[-.31,1.46],[-.25,1.54],[.25,1.54],[.31,1.46],[.31,1.17],[.27,1.1]]],[3.4,[[-.24,1.13],[-.28,1.18],[-.28,1.44],[-.23,1.51],[.23,1.51],[.28,1.44],[.28,1.18],[.24,1.13]]]]),DK);
  for(const[y,z,r]of[[1.22,-.14,.075],[1.22,.1,.075],[1.41,-.14,.06],[1.41,.1,.075]]){add(g,pkTurn([[3.38,r+.02],[3.46,r+.02],[3.46,r-.004],[3.42,r-.01]],12,'x'),BLK,0,y,z);add(g,pkTurn([[3.4,r-.008],[3.425,r-.014],[3.436,0]],12,'x'),GL,0,y,z);}add(g,box(.04,.1,.07),WH,3.4,1.31,.24);add(g,pkBox(.46,.05,.5,.015),GR,3.1,1.575,0);
  /* the mast: a faceted foot, a lattice of stays, the radar's dome over a ring in the side's colour, a wind sensor and whips */
  {const mx=.6;add(g,pkTurn([[1.62,.32],[1.72,.3],[2.36,.15],[2.36,.3],[2.4,.33]],6,'y'),DK,mx,0,0);for(let i=0;i<3;i++){const a=(i+.5)/3*TAU;add(g,pkRod([mx+Math.cos(a)*.42,1.66,Math.sin(a)*.28],[mx+Math.cos(a)*.2,2.34,Math.sin(a)*.2],.018,5),GR);}
    add(g,pkTurn([[2.4,.35],[2.47,.35]],18,'y'),T,mx,0,0);add(g,pkTurn([[2.47,.36],[2.58,.37],[2.7,.33],[2.79,.22],[2.83,.1],[2.84,0]],18,'y'),mat(0xdfe3e6),mx,0,0);add(g,pkRod([mx-.22,2.4,0],[mx-.36,2.96,0],.016,5),DK);add(g,pkTurn([[2.95,.035],[3.03,.035]],8,'y'),WH,mx-.36,0,0);add(g,pkRod([mx-.5,2.98,0],[mx-.22,2.98,0],.008,4),DK);
    pkBoth(s=>{add(g,pkTurn([[1.66,.06],[1.8,.035]],8,'y'),DK,mx-.95,0,s*.2);add(g,cyl(.008,.018,1.6,5),BLK,mx-.95,2.58,s*.2);});}
  /* the launcher on its turntable: a ribbed box of four tubes on trunnions, hinged at its after end, the ram beneath it */
  const TT=new THREE.Group();TT.position.set(-2.5,1.02,0);g.add(TT);const LL=new THREE.Group();LL.position.set(-1.25,0,0);TT.add(LL);
  const q=(w,h,c)=>[[-w,.03],[-w-.03,.08],[-w-.03,h-.16],[-c,h],[c,h],[w+.03,h-.16],[w+.03,.08],[w,.03]];add(LL,pkBody([[.03,q(.66,.64,.5)],[.08,q(.72,.7,.55)],[2.3,q(.72,.7,.55)],[2.57,q(.63,.61,.46)],[2.6,q(.6,.58,.43)]]),BX);
  for(const x of[.55,1.32,2.05]){const r=q(.735,.715,.56);for(let i=1;i<7;i++){const a=r[i],b=r[(i+1)%8];if(i<6)add(LL,pkRod([x,a[1],a[0]],[x,b[1],b[0]],.022,4),DK);}}add(LL,pkBox(.5,.025,.5,.008),T,1.7,.71,0);
  pkBoth(s=>{add(LL,pkBox(.36,.56,.12,.03),DK,.14,.3,s*.77);add(LL,pkTurn([[-.09,.12],[.09,.12]],14,'z'),GR,.05,.06,s*.82);pkTube(LL,GR,[[.5,.45,s*.76],[.5,.45,s*.82],[1.9,.45,s*.82],[1.9,.45,s*.76]],.016,5);});
  const caps=[];for(const[y,z]of[[.42,-.27],[.42,.27],[.16,-.27],[.16,.27]]){const c=add(LL,pkTurn([[0,.13],[.035,.13],[.05,.1],[.05,0]],14,'x'),CAP,2.59,y,z);add(LL,pkTurn([[2.56,.118],[2.603,.118]],14,'x'),BLK,0,y,z);caps.push(c);}
  add(TT,pkBox(.42,.1,1.44,.03),DK,-1.25,.01,0);add(TT,pkTurn([[-.06,.8],[-.02,.8],[-.02,.66],[0,.64]],22,'y'),DK,0,0,0);
  add(g,pkSlab([[-3.88,-.86],[-1.15,-.86],[-1.12,-.7],[-1.12,.7],[-1.15,.86],[-3.88,.86]],.88,.985,.03),PL);pkBoth(s=>{for(const x of[-3.5,-2.5,-1.5])add(g,pkBox(.16,.1,.08,.02),DK,x,.96,s*.9);});
  const ram=add(TT,cyl(.055,.075,1,10).clone(),MET,0,0,0),rob=o.robots==null?4:o.robots;caps.forEach((c,i)=>{c.visible=i<rob;});
  /* the stern: two water jets with their steering buckets, bumpers, a step, the stern light, the charging socket */
  for(const z of[-.62,.62]){add(g,pkTurn([[-.6,.18],[-.6,.2],[-.3,.2],[-.3,.27],[-.24,.27],[-.24,.24],[.05,.24]],14,'x'),DK,-4.36,.12,z);add(g,pkTurn([[-.59,.165],[-.4,.15],[-.4,0]],14,'x'),BLK,-4.36,.12,z);pkBoth(s=>add(g,pkRod([-4.6,.12,z+s*.24],[-4.98,.2,z+s*.2],.022,5),GR));const b=add(g,pkBox(.26,.05,.46,.015),GR,-4.98,.33,z);b.rotation.z=-.35;add(g,pkRod([-4.4,.4,z],[-4.9,.34,z],.025,6),MET);}
  pkBoth(s=>add(g,pkBox(.2,.46,.26,.06),BLK,-4.42,.66,s*1.1));add(g,pkBox(.2,.05,1.7,.015),DK,-4.45,.47,0);for(const z of[-.7,.7])add(g,pkBox(.2,.12,.05,.01),DK,-4.4,.42,z);add(g,box(.05,.07,.14),WH,-4.385,.84,-.75);add(g,pkTurn([[-.05,.07],[0,.08]],10,'x'),BLK,-4.35,.62,-.25);
  /* the size as in the game: 9.53 m drawn, 8.4 % larger built. The kit's shapes are shared, so each is copied before it is scaled */
  g.traverse(p=>{if(p===g)return;p.position.multiplyScalar(SC);if(p.isMesh)p.geometry=p.geometry.clone().scale(SC,SC,SC);});
  slingLugs(g,[[2.5,1.04,1],[2.5,1.04,-1],[-4.4,.99,1],[-4.4,.99,-1]]);
  Object.assign(g.userData,{trav:TT,launcher:LL,ram,caps,lift:0});sh(bake(g,true));
  g.userData.setLift=t=>{LL.rotation.z=t*.62;LL.updateMatrix();const a=V(.6,-.04,0).multiplyScalar(SC),b=V(1.6,.05,0).multiplyScalar(SC).applyAxisAngle(V(0,0,1),t*.62).add(LL.position),d=b.clone().sub(a);ram.position.copy(a).addScaledVector(d,.5);ram.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());ram.scale.set(1,Math.max(.2,d.length()/SC),1);};
  g.userData.setTrain=t=>{TT.rotation.y=-t;};g.userData.setLift(o.lift||0);return g;}
const mkGadda2=u=>pkDress(PMK.L.gadda,gaBuild(u));
/* ---------- GETING ---------- */
pkDef('scout',{W:1024,max:1024,z:.3,seed:7,S:900,mud:{},g:{guard:{at:[[.75,.12,.75],[.75,.12,-.75],[-.75,.12,.75],[-.75,.12,-.75]],wrap:'y',R:.47}},refs:()=>[scBuild({kind:'scout'})],paint:k=>{const{T,O}=k;
  k.camo('body',{seed:3,m:.28});k.camo('arm',{seed:5,m:.25});k.fill('pack',lvHex(T.a,.72));k.fill('guard',lvHex(T.a,.62));k.fill('charge','#6d2f27');
  k.on('body','lr',R=>{k.line(R,-.5,.03,.55,.03,.012);k.line(R,.2,-.2,.2,.2,.012);k.rivets(R,-.4,.075,.4,.075,.12);k.txt(R,'GETING',-.1,.108,.045,{w:700});k.blots(R,10);});
  k.on('body','t',R=>{k.line(R,.2,-.4,.2,.4,.012);k.hatch(R,.24,-.1,.17,.2);k.blots(R,12);});k.on('body','fab',R=>k.blots(R,6));
  k.on('pack',null,(R,s)=>{if(s==='l'||s==='r'){k.txt(R,'BATTERI 48 V',-.25,.27,.04,{c:'#e2ddd0'});}if(s==='t')k.stripes(R,-.5,-.19,.05,.38,null,null,.03);k.blots(R,6);});
  k.on('charge',null,(R,s)=>{if(s!=='b')k.stripes(R,-1,-.115,2,.03,null,null,.03);k.txt(R,'SPRÄNGLADDNING',0,-.17,.036,{c:'#efe6d0',w:700});});
  k.on('arm',null,R=>{k.blots(R,10);});k.on('guard','w',R=>{for(let i=-3;i<4;i++){const x=i*TAU*.47/6;k.rect(R,x-.06,R.v0-1,.12,2+R.v1-R.v0,'#d9a522');}});}});
function scBuild(u){const L=PMK.L.scout,g=new THREE.Group(),CS=svCall(u),V=PV,tag=n=>pkTag(L,n),add=(p,ge,m,x,y,z)=>{const q=mesh(ge,m,x,y,z);p.add(q);return q;},BO=tag('body'),AM=tag('arm'),PA=tag('pack'),GU=tag('guard'),CH=tag('charge'),DK=mat(0x232629),GR=mat(0x3b4046),BLK=mat(0x1b1c1e),MET=mat(0x7d7a72),GL=mat(0x101418),T=mat(u.color||'#5fb6cc');g.userData.spin=[];
  /* the body: a wedge with a lid, chamfered all round */
  const q=(w,a,b,c)=>[[-w+c,a],[-w,a+c],[-w,b-c],[-w+c,b],[w-c,b],[w,b-c],[w,a+c],[w-c,a]];add(g,pkBody([[-.5,q(.2,-.09,.1,.04)],[-.42,q(.28,-.14,.15,.05)],[.12,q(.3,-.16,.16,.05)],[.42,q(.22,-.12,.1,.05)],[.52,q(.15,-.07,.05,.03)]]),BO);
  /* the battery under its strap, the colour, the aerials, the charge along the belly */
  add(g,pkBox(.52,.17,.36,.035),PA,-.22,.24,0);for(const x of[-.36,-.08])add(g,pkBox(.035,.18,.375,.008),BLK,x,.24,0);add(g,pkBox(.12,.025,.34,.006),T,.17,.17,0);g.add(svOn(svRoundel(.1),V(-.22,.33,0),V(0,1,0),V(1,0,0)));
  add(g,pkTurn([[-.34,.02],[-.3,.075],[.22,.075],[.32,.045],[.36,0]],12,'x'),CH,-.04,-.17,0);for(const x of[-.26,.1])add(g,pkBox(.03,.1,.19,.01),DK,x,-.14,0);
  pkBoth(s=>{svPut(g,CS,.03,V(-.1,-.03,s*.303),V(0,0,s),V(0,1,0));add(g,pkRod([-.44,.13,s*.12],[-.6,.42,s*.17],.008,4),BLK);add(g,pkTurn([[0,.02],[.05,.02]],6,'y'),BLK,-.6,.42,s*.17);});
  for(const[ax,az]of[[.75,.75],[.75,-.75],[-.75,.75],[-.75,-.75]]){const sx=Math.sign(ax),sz=Math.sign(az),D=[sx*.7071,sz*.7071],N=[-D[1],D[0]],at=(l,w,y)=>V(D[0]*l+N[0]*w,y,D[1]*l+N[1]*w);
    /* a tapering arm with a cable along it, the motor in its cup, the guard's ring on three struts, a leg with a foot */
    add(g,hkSkin([[.26,.075,.05],[.62,.05,.04],[1.02,.045,.035]].map(([l,w,h])=>[at(l,-w,-h),at(l,-w*.6,h),at(l,w*.6,h),at(l,w,-h)])),AM);pkTube(g,BLK,[[.3,.055],[.65,.05],[.98,.05]].map(([l,y])=>at(l,0,y).toArray()),.012,4);
    add(g,pkTurn([[-.06,.07],[-.03,.1],[.03,.1],[.05,.08],[.09,.08],[.095,0]],12,'y'),GR,ax,0,az);add(g,pkTurn([[.0,.104],[.018,.104]],12,'y'),T,ax,0,az);
    {const R=[[.45,.085],[.485,.09],[.49,.12],[.485,.15],[.45,.155],[.443,.12]],n=24,P=[],F=[];for(let i=0;i<n;i++)for(let j=0;j<6;j++){const c=(a,b)=>{const t=a%n/n*TAU,r=R[b%6];return V(Math.cos(t)*r[0],r[1],Math.sin(t)*r[0]);};P.push(c(i,j),c(i+1,j),c(i+1,j+1),c(i,j),c(i+1,j+1),c(i,j+1));}const ge=new THREE.BufferGeometry(),A=[],e1=V(),e2=V();for(let i=0;i<P.length;i+=3){const[a,b,c]=[P[i],P[i+1],P[i+2]],m=V().add(a).add(b).add(c).divideScalar(3),t=Math.atan2(m.z,m.x),o=V(Math.cos(t)*.467,.12,Math.sin(t)*.467),nn=e1.subVectors(b,a).cross(e2.subVectors(c,a)),f=nn.dot(m.sub(o))>0?[a,b,c]:[a,c,b];for(const p of f)A.push(p.x,p.y,p.z);}
      ge.setAttribute('position',new THREE.Float32BufferAttribute(A,3));ge.computeVertexNormals();add(g,ge,GU,ax,0,az);}
    for(let i=0;i<3;i++){const t=Math.atan2(sz,sx)+PI+(i-1)*TAU/3;add(g,pkRod([ax+Math.cos(t)*.08,.0,az+Math.sin(t)*.08],[ax+Math.cos(t)*.455,.075,az+Math.sin(t)*.455],.012,5),DK);}
    pkTube(g,DK,[at(.42,0,-.03).toArray(),at(.6,0,-.42).toArray()],.016,6);pkTube(g,DK,[[at(.6,0,0).x-.09,-.475,at(.6,0,0).z],[at(.6,0,0).x+.09,-.475,at(.6,0,0).z]],.02,5);add(g,pkRod(at(.6,0,-.4).toArray(),at(.6,0,-.475).toArray(),.018,5),DK);
    const rr=new THREE.Group(),dir=ax*az>0?1:-1;add(rr,pkTurn([[-.02,.045],[.03,.045],[.055,0]],10,'y'),GR);for(const h of[0,PI]){const S=[[.03,.03,.28],[.12,.05,.34],[.26,.042,.24],[.36,.03,.16],[.4,.012,.12]].map(([l,c,t])=>[[-c,-.004],[-c*.2,.007],[c,.003],[c*.2,-.006]].map(([a,b])=>V(l,b*1.4+a*Math.sin(t)*dir,a*Math.cos(t)).applyAxisAngle(V(0,1,0),h)));add(rr,hkSkin(S),DK);add(rr,pkBox(.05,.012,.04,.003),mat(0xd8dde0),Math.cos(h)*.375,.0,-Math.sin(h)*.375);}
    rr.position.set(ax,.135,az);rr.rotation.y=(ax+az*2)*.7;g.add(rr);g.userData.spin.push([rr,'y',dir*16]);}
  /* the camera: a yoke and a ball with a large and a small lens, the lamp */
  add(g,pkTurn([[-.1,.06],[-.06,.075]],12,'y'),DK,.42,0,0);pkBoth(s=>add(g,pkBox(.05,.16,.02,.006),GR,.42,-.17,s*.125));add(g,pkTurn([[-.11,.0],[-.09,.07],[0,.115],[.09,.07],[.11,0]],14,'z'),DK,.42,-.2,0);add(g,pkTurn([[.08,.062],[.13,.058],[.13,.045],[.118,0]],12,'x'),BLK,.42,-.2,-.02);add(g,pkTurn([[.1,.044],[.128,.036],[.134,0]],12,'x'),GL,.42,-.2,-.02);add(g,pkTurn([[.07,.024],[.12,.022],[.122,0]],8,'x'),GL,.42,-.18,.06);
  add(g,box(.1,.05,.12),R3.lampMat,.12,-.262,0);return sh(bake(g,true));}
const mkScout2=u=>pkDress(PMK.L.scout,scBuild(u));
/* ---------- MUS ---------- */
pkDef('mus',{W:1024,max:1024,z:.36,seed:12,S:900,mud:{body:[.3,.8,.9],fend:[.5,.8,.6]},g:{wheel:{soft:true,wrap:'z',R:.3,at:[.52,-.52].flatMap(x=>[[x,.3,.6],[x,.3,-.6,1]])}},refs:()=>[muBuild({kind:'mus'})],paint:k=>{const{T,O}=k;
  k.camo('body',{seed:8,m:.34});k.camo('fend',{seed:9,m:.3});k.fill('charge','#4a4a3a');k.fill('head',lvHex(T.a,.7));k.wheel('wheel',.3,.15,{bolts:6,lug:18});
  k.on('body','lr',R=>{for(const x of[-.36,.4])k.line(R,x,.3,x,.9,.012);k.rivets(R,-.55,.79,.55,.79,.1);k.hatch(R,-.33,.5,.16,.2);k.runs(R,.8,24,.5);k.blots(R,14);});
  k.on('body','t',R=>{k.hatch(R,.42,-.2,.26,.4,{hinge:1});k.grille(R,-.12,-.36,.28,.14,6,true);k.rivets(R,-.55,-.4,.6,-.4,.12);k.rivets(R,-.55,.4,.6,.4,.12);k.blots(R,18);});k.on('body','fa',R=>{k.line(R,-.5,.55,.5,.55,.01);k.blots(R,8);});
  k.on('fend',null,R=>k.blots(R,10));k.on('charge',null,(R,s)=>{k.stripes(R,-2,R.v0,4,s==='t'?.05:.045,null,null,.05);if(s==='l'||s==='r')k.txt(R,'LADDNING 6 KG',-.35,1.03,.045,{c:'#efe6d0',w:700});if(s==='a')k.txt(R,'FARA',-.05,1.03,.075,{c:'#efe6d0',w:700});k.blots(R,8);});}});
function muBuild(u){const L=PMK.L.mus,g=new THREE.Group(),CS=svCall(u),V=PV,tag=n=>pkTag(L,n),add=(p,ge,m,x,y,z)=>{const q=mesh(ge,m,x,y,z);p.add(q);return q;},BO=tag('body'),FE=tag('fend'),WH=tag('wheel'),CH=tag('charge'),HD=tag('head'),DK=mat(0x232629),GR=mat(0x3b4046),BLK=mat(0x1b1c1e),MET=mat(0x7d7a72),GL=mat(0x101418),T=mat(u.color||'#5fb6cc');
  const q=(w,a,b,c)=>[[-w+c,a],[-w,a+c],[-w,b-c],[-w+c,b],[w-c,b],[w,b-c],[w,a+c],[w-c,a]];add(g,pkBody([[-.88,q(.36,.5,.68,.03)],[-.82,q(.42,.44,.72,.04)],[-.54,q(.45,.36,.87,.05)],[.56,q(.45,.36,.87,.05)],[.84,q(.42,.42,.7,.04)],[.9,q(.36,.48,.64,.03)]]),BO);
  for(const x of[.52,-.52])pkBoth(s=>{add(g,pkTurn([[-.12,.2],[-.12,.26],[-.08,.298],[.08,.298],[.12,.26],[.12,.18],[.07,.155],[.05,.06],[.13,.05],[.13,0]].map(([l,r])=>[l*s,r]),18,'z'),WH,x,.3,s*.6);
    add(g,pkSide([[-.34,.52],[-.3,.62],[-.18,.68],[.18,.68],[.3,.62],[.34,.52],[.3,.52],[.27,.59],[.16,.645],[-.16,.645],[-.27,.59],[-.3,.52]].slice(0,6),.27,.02),FE,x,.015,s*.6);add(g,pkRod([x,.32,s*.3],[x,.5,s*.44],.03,6),DK);add(g,pkRod([x-.1,.34,s*.4],[x-.02,.6,s*.46],.022,6),MET);});
  /* the colour along the deck's edges, the flag, the number on the tail's slope */
  pkBoth(s=>{add(g,pkBox(1.0,.03,.05,.008),T,0,.865,s*.4);const f=svFlag(.24,s);f.position.set(-.02,.66,s*.4545);g.add(f);});svPut(g,CS,.036,V(-.695,.803,0),V(-.47,.88,0),V(.88,.47,0));
  /* the bumper bar, lamps in cages, the towing eye */
  pkTube(g,DK,[[.84,.5,-.44],[1.0,.44,-.44],[1.0,.44,.44],[.84,.5,.44]],.03,6);pkBoth(s=>{add(g,pkBox(.07,.13,.18,.02),DK,.885,.6,s*.26);add(g,box(.03,.08,.13),R3.lampMat,.925,.6,s*.26);});add(g,pkTurn([[-.02,.05],[.02,.05]],8,'z'),MET,-.94,.55,0);
  /* the mast with its camera head: two eyes, a hood, a heat camera, cables */
  add(g,pkTurn([[.86,.1],[.9,.09],[.92,.045],[1.14,.04],[1.14,.07],[1.17,.07]],12,'y'),DK,.3,0,0);pkTube(g,BLK,[[.24,.88,.06],[.21,1.0,.07],[.25,1.16,.05]],.01,4);add(g,pkBody([[.18,q(.1,1.17,1.32,.03)],[.21,q(.15,1.16,1.35,.035)],[.42,q(.16,1.16,1.35,.035)],[.46,q(.14,1.18,1.33,.03)]]),HD);add(g,pkBox(.3,.02,.36,.006),DK,.35,1.36,0);
  for(const[z,r]of[[-.075,.05],[.075,.05]]){add(g,pkTurn([[.45,r+.012],[.5,r+.012],[.5,r-.004],[.48,r-.006]],12,'x'),BLK,0,1.26,z);add(g,pkTurn([[.46,r-.005],[.482,r-.012],[.488,0]],12,'x'),GL,0,1.26,z);}pkBoth(s=>add(g,pkBox(.1,.09,.03,.008),DK,.3,1.25,s*.17));
  /* the whip on a spring, with its flag */
  add(g,pkTurn([[.86,.045],[.9,.045],[.91,.025],[.98,.025]],8,'y'),DK,-.5,0,.32);add(g,cyl(.007,.014,1.28,5),BLK,-.5,1.62,.32);add(g,pkSide([[-.5,2.14],[-.5,2.26],[-.68,2.2]],.012,0),mat(0xd8641e),0,0,.32);
  /* the charge on the back, strapped down, with its fuse */
  add(g,pkBox(.36,.2,.5,.03),CH,-.35,.975,-.05);for(const z of[-.2,.1])add(g,pkBox(.375,.21,.035,.006),BLK,-.35,.978,z);add(g,pkTurn([[1.07,.045],[1.12,.045],[1.12,.02],[1.15,.02]],10,'y'),MET,-.28,0,-.05);pkTube(g,mat(0xb8382a),[[-.28,1.14,-.05],[-.18,1.12,.02],[-.14,.98,.06],[-.1,.88,.08]],.01,4);
  return sh(bake(g,true));}
const mkMus2=u=>pkDone('mus',muBuild(u),1);
/* ---------- a man, for our crew and the enemy's teams ----------
   Built from joints: hips, knees and feet, shoulders, elbows and hands, so that hands reach what they hold. x forward, z to his right. o: x, z, a (turned), pose,
   hands [[x,y,z],[x,y,z]] left and right in his own frame, lean, and the materials' tags */
function pkMan(add0,M,o){const K=new THREE.Group();K.position.set(o.x||0,0,o.z||0);K.rotation.y=-(o.a||0);add0(K);const V=PV,P=o.pose||'stand',add=(ge,m,x,y,z)=>{const q=mesh(ge,m,x,y,z);K.add(q);return q;},limb=(a,b,r1,r2,m)=>add(pkRod(a.toArray(),b.toArray(),r1,7,r2),m);
  /* the middle joint of two rods of given lengths between two points, bent towards a direction */
  const mid=(a,b,l1,l2,d)=>{const D=b.clone().sub(a),l=Math.min(D.length(),(l1+l2)*.999);D.normalize();const x=(l1*l1-l2*l2+l*l)/(2*l),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=d.clone().addScaledVector(D,-d.dot(D)).normalize();return a.clone().addScaledVector(D,x).addScaledVector(n,h);};
  const hp={stand:.93,walk:.9,kneel:.5,sit:.16}[P],ln=o.lean||0,H=V(0,hp,0),up=V(Math.sin(ln),Math.cos(ln),0),fw=V(Math.cos(ln),-Math.sin(ln),0),at=(x,y,z)=>H.clone().addScaledVector(up,y).addScaledVector(fw,x).add(V(0,0,z));
  const feet={stand:[[.06,-.15],[-.08,.16]],walk:[[.3,-.12],[-.34,.12]],kneel:[[.4,-.16],[-.5,.15]],sit:[[.72,-.17],[.6,.2]]}[P];
  [-1,1].forEach((s,i)=>{const a=V(0,hp,s*.11),f=feet[i],low=P==='kneel'&&i===1,an=low?V(f[0],.1,f[1]):V(f[0],.11,f[1]),kn=low?V(-.04,.1,.15):mid(a,an,.44,.43,P==='sit'?V(0,1,0):V(1,.15,0));limb(a,kn,.108,.082,M.legs);limb(kn,an,.084,.06,M.legs);
    const b=add(pkBox(.29,.12,.12,.03),M.boot,an.x+(low?-.04:.07),low?.07:.065,an.z);if(low)b.rotation.z=-.9;else if(P==='sit'){b.position.set(an.x+.04,.14,an.z);b.rotation.z=1.1;}add(pkBox(.05,.13,.12,.02),M.kit,kn.x+.055,kn.y,kn.z);});
  /* the trunk in sections up the back, then the vest with its pouches, the pack */
  const sec=(y,w,d,x)=>[[-1,-.5],[-1,.5],[-.6,1],[.6,1],[1,.5],[1,-.5],[.6,-1],[-.6,-1]].map(([a,b])=>at(b*d+(x||0),y,a*w));
  add(hkSkin([sec(-.09,.13,.09),sec(.02,.18,.12),sec(.16,.165,.11),sec(.36,.2,.125),sec(.47,.2,.11),sec(.53,.1,.07)]),M.coat);if(M.vest)add(hkSkin([sec(.12,.185,.135),sec(.17,.2,.15),sec(.42,.2,.15),sec(.47,.15,.12)]),M.vest);
  const rot=q=>{q.rotation.z=-ln;return q;};if(M.vest)for(const z of[-.11,0,.11]){const p=at(.17,.19,z);rot(add(pkBox(.07,.13,.09,.015),M.kit,p.x,p.y,p.z));}{const p=at(0,.03,0);rot(add(pkBox(.27,.05,.38,.015),M.kit,p.x,p.y,p.z));}
  if(o.pack){const p=at(-.24,.3,0);rot(add(pkBox(.2,.42,.34,.05),M.pack||M.kit,p.x,p.y,p.z));const q=at(-.24,.56,0);const r=add(pkTurn([[-.2,.06],[-.18,.08],[.18,.08],[.2,.06]],9,'z'),M.legs,q.x,q.y,q.z);}
  /* arms to the hands */
  (o.hands||[[.12,-.02,-.3],[.1,-.02,.3]]).forEach((h,i)=>{const s=i?1:-1,a=at(0,.43,s*.23),b=V(...h),e=mid(a,b,.29,.27,V(-.35,-1,s*.7));add(pkTurn([[-.09,.03],[-.05,.075],[.03,.08],[.08,.04]],8,'y'),M.coat,a.x,a.y,a.z);const d=b.clone().sub(a);if(d.length()>.56)b.copy(a).addScaledVector(d.normalize(),.555);limb(a,e,.072,.058,M.coat);limb(e,b,.058,.042,M.coat);add(pkBox(.085,.07,.06,.02),M.glove||M.skin,b.x,b.y,b.z);});
  /* neck, head, helmet with its band and goggles */
  const hd=at(.03,.68,0);limb(at(0,.5,0),at(.02,.62,0),.055,.05,M.skin);add(pkTurn([[-.12,.03],[-.1,.065],[-.03,.092],[.05,.095],[.1,.08]],10,'y'),M.skin,hd.x,hd.y,hd.z);
  add(pkTurn([[-.03,.128],[.02,.135],[.08,.122],[.125,.085],[.148,.03],[.15,0]],12,'y'),M.helm,hd.x-.008,hd.y+.015,hd.z);add(pkBox(.1,.09,.22,.03),M.helm,hd.x-.09,hd.y-.03,hd.z);add(pkBox(.04,.02,.17,.006),M.helm,hd.x+.125,hd.y-.005,hd.z);if(o.gog)add(pkBox(.03,.05,.17,.012),mat(0x101418),hd.x+.125,hd.y+(o.gog>1?0:.055),hd.z);
  return K;}
/* ---------- the downed crew ---------- */
pkDef('crew',{W:1024,max:1024,z:.4,seed:5,S:600,mud:{legs:[.05,.7,.8]},refs:()=>[crBuild({kind:'crew'})],paint:k=>{const{T,O}=k;
  k.fill('suit','#d8601e');k.fill('legs','#d05a1c');k.fill('vest','#3c4238');k.fill('panel','#e8641e');k.fill('helm','#d9d9cf');k.fill('pack','#4a4f3e');k.fill('chute','#d7d3c4');
  k.on(['suit','legs'],null,R=>{for(let i=0;i<70;i++){const x=R.u0+k.r()*(R.u1-R.u0),y=R.v0+k.r()*(R.v1-R.v0);k.soft(R,x,y,.03+k.r()*.1,.012+k.r()*.03,.2,k.r()<.6?'70,24,6':'255,190,130');}k.blots(R,20);});
  k.on('suit','lrfa',R=>{for(const y of[1.28,1.5])k.rect(R,-9,y-.018,18,.036,'#dfe3dc');});k.on('legs','lrfa',R=>k.rect(R,-9,.3,18,.05,'#dfe3dc'));
  k.on('vest',null,R=>{for(let y=R.v0;y<R.v1;y+=.06)k.line(R,R.u0,y,R.u1,y,.012,.6);k.blots(R,10);});
  k.on('panel','t',R=>{k.rect(R,R.u0-1,R.v0-1,9,9,'#e8641e');const m=(R.u0+R.u1)/2,n=(R.v0+R.v1)/2;k.rect(R,m-.62,n-.06,1.24,.12,'#f2f0e6');k.rect(R,m-.06,n-.42,.12,.84,'#f2f0e6');for(let i=0;i<26;i++)k.soft(R,R.u0+k.r()*1.5,R.v0+k.r()*1.1,.05+k.r()*.25,.02+k.r()*.03,.25,'90,30,8');});
  k.on('helm',null,R=>{k.rect(R,-9,-.012+R.v0,18,.03,'#c23a28');k.blots(R,6);});k.on('chute',null,R=>{for(let i=0;i<50;i++)k.soft(R,R.u0+k.r()*(R.u1-R.u0),R.v0+k.r()*(R.v1-R.v0),.04+k.r()*.14,.01+k.r()*.02,.3,'96,92,80');});k.on('pack',null,R=>k.blots(R,8));}});
function crBuild(u){const L=PMK.L.crew,g=new THREE.Group(),tag=n=>pkTag(L,n),add=(ge,m,x,y,z)=>{const q=mesh(ge,m,x,y,z);g.add(q);return q;},SK=mat(0xc9a27e),M={legs:tag('legs'),coat:tag('suit'),vest:tag('vest'),kit:mat(0x2e2e2c),boot:mat(0x1b1c1e),skin:SK,helm:tag('helm'),glove:mat(0x2e2e2c),pack:tag('pack')},put=o=>pkMan(K=>g.add(K),M,o),DK=mat(0x232629);
  /* one waves a smoke torch, one kneels at the radio, one sits with a bandaged leg */
  put({x:-.75,z:-.35,a:-.3,pose:'stand',gog:1,hands:[[.16,1.86,-.36],[.22,1.02,.3]]});add(pkRod([-.62,1.9,-.8],[-.6,2.08,-.84],.022,7),mat(0xb8382a));
  put({x:.35,z:-.55,a:.5,pose:'kneel',gog:1,hands:[[.34,.78,-.16],[.16,1.12,.2]]});const rd=add(pkBox(.34,.3,.2,.03),M.pack,.72,.15,-.42);rd.rotation.y=-.5;add(cyl(.006,.01,1.1,4),DK,.66,.84,-.36);
  put({x:1.05,z:.4,a:1.1,pose:'sit',lean:-.18,gog:1,hands:[[.36,.42,-.16],[-.16,.05,.34]]});add(pkBox(.4,.36,.5,.09),M.pack,.93,.18,.12).rotation.y=-1.1;
  /* the signal panel pegged to the ground, and a gathered parachute */
  const p=add(pkBox(1.4,.035,1,.008),tag('panel'),-.35,.03,.95);p.rotation.y=.12;for(const[x,z]of[[-.66,.46],[.66,.46],[-.66,-.46],[.66,-.46]])add(pkBox(.05,.05,.05,.01),DK,-.35+x*.99+z*.12,.05,.95+z*.99-x*.12);
  add(hkSkin([[-.42,.05],[-.3,.17],[-.05,.23],[.2,.18],[.4,.05]].map(([x,r],i)=>pkCirc(1,9,.3*i).map(([a,b])=>PV(-1.45+x*.8+a*r*.25,Math.max(.01,.09+b*r),.45+a*r*1.5+x*.4)))),tag('chute'));
  return sh(bake(g,true));}
const mkCrew2=u=>pkDress(PMK.L.crew,crBuild(u));/* on foot: no contact shadow, as before */

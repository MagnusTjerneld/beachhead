/* ================= the small boats; W: their waterline ================= */
const BSW=-.15,BSC=[[0x23395b,0x5a2a22],[0x9c2a24,0x2a3036],[0x2f6a5a,0x5a2a22],[0x3a4046,0x23395b]];
/* bands of a white hull: the bottom paint, a line at the water, the side, a stripe under the sheer */
function bsWhite(H,top,stripe,bot,o){o=o||{};const S=bsM(o.sf||'farg',top,{pl:'z',w:.35}),L=bsM('farg',stripe,{pl:'z'}),B=bsM('farg',bot,{pl:'z',w:.6}),w=BSW,a=o.a||.2,b=o.b||.1;H.band(B,-9,w+.05,4);H.band(L,w+.05,w+.11,1);H.band(S,w+.11,u=>H.s(u)-a,3);H.band(L,u=>H.s(u)-a,u=>H.s(u)-b,1);H.band(S,u=>H.s(u)-b,9,1);
  H.transom(B,-9,w+.05,2);H.transom(L,w+.05,w+.11,1);H.transom(S,w+.11,9,2);}
/* the cabin boat with an outboard: 7.7 m */
function bsCamp(o){o=o||{};const K=hsKit(),M=BSM(),C=BSC[(o.v||0)%4],H=bsHull(K,{x0:-3.45,x1:4.25,b:[[0,1.08],[.35,1.2],[.62,1.12],[.82,.74],[.94,.32],[1,0]],s:[[0,.86],[.5,.95],[1,1.3]],k:[[0,-.5],[.6,-.52],[.85,-.32],[1,.12]],tc:[[0,.36],[.6,.42],[1,.62]],wc:[[0,.93],[.6,.86],[1,.45]],rake:1.0,n:14}),WH=M.WH;
  bsWhite(H,0xefece4,C[0],C[1]);H.rail(M.BLK,.07,.07,-.03,.02);const sy=x=>H.s(H.u(x))-.02;
  H.deck(WH,H.u(-.3),1,{d:.02,cam:.05});H.deck(WH,0,H.u(-.3),{d:.02,c:.82});bsWell(K,M.GREY,M.TEAK,-3.0,-.3,.82,sy,.3);K.box(WH,-3.22,.83,0,.46,.03,1.68);K.box(M.TEAK,-3.62,.06,0,.34,.06,1.7);
  /* the cabin: a low coaming, glass all round with white posts, and a hard top that reaches aft over the cockpit */
  const P=bsPlan([[2.15,.42],[1.75,.76],[-.45,.9]]),Q=bsPlan([[2.05,.4],[1.68,.73],[-.45,.88]]),T=bsPlan([[1.02,.42],[.8,.7],[-.62,.8]]),y1=x=>lerp(1.24,1.2,clamp((x+.4)/2.4,0,1));bsBlock(K,WH,P,sy,Q,y1);bsBlock(K,M.GL,Q,y1,T,1.98);
  for(const i of[0,1,2]){const e=(a,b)=>K.rod(WH,[a[0],y1(a[0]),a[1]],[b[0],1.99,b[1]],.035,4);e(Q[i],T[i]);e(Q[5-i],T[5-i]);}for(const s of[1,-1])K.rod(WH,[.65,1.22,s*.8],[.15,1.99,s*.76],.028,4);
  K.add(bsLoft([bsPlan([[1.16,.4],[.95,.74],[-1.9,.84],[-2.0,.7]]),bsPlan([[1.18,.42],[.97,.78],[-1.92,.88],[-2.05,.72]]),bsPlan([[.95,.34],[.8,.6],[-1.8,.7],[-1.9,.6]])].map((R,i)=>R.map(([x,z])=>[x,[1.97,2.04,2.12][i],z])),30),WH);for(const s of[1,-1])K.rod(M.SS,[-1.85,.95,s*.92],[-1.75,2.0,s*.8],.022,5);
  /* the foredeck: a low trunk with a hatch, the pulpit, a cleat */
  {const A=bsPlan([[3.25,.2],[3.0,.42],[2.0,.62]]),B=bsPlan([[3.05,.16],[2.85,.34],[2.0,.52]]);bsBlock(K,WH,A,x=>sy(x),B,x=>sy(x)+.16);K.box(M.GL,2.5,sy(2.5)+.18,0,.46,.03,.46,0,0,.02);}
  {const L=e=>[2.2,2.95,3.6].map(x=>{const u=H.u(x);return[x,H.s(u),e*(H.b(u)-.07)];}),R=[...L(1),[4.12,1.27,0],...L(-1).reverse()];if(!o.cov)bsTube(K,M.SS,R,f=>.3+.1*Math.sin(PI*f),.017);}
  /* the cockpit: a seat across the stern, the helmsman's chair, the well for the engine */
  const CU=bsM('duk',o.v%2?0x7d8a8c:0xcfc6b2);K.box(WH,-2.55,.46,0,.5,.32,1.5);K.add(pkBox(.5,.1,1.46,.03),CU,-2.55,.66,0);K.add(pkBox(.1,.34,1.46,.03),CU,-2.83,.86,0);K.cyl(M.SS,-.95,.5,.4,.05,.4,6);K.add(pkBox(.42,.1,.44,.03),CU,-.95,.74,.4);K.add(pkBox(.09,.42,.42,.03),CU,-1.16,1.0,.4);
  if(!o.cov)bsOutboard(K,-3.68,.72,0,1.05);if(!o.cov){bsFlag(K,-3.4,.86,.72,.8);K.rod(M.WH,[-1.5,2.1,-.5],[-1.75,3.3,-.5],.018,4,.01);}K.cyl(M.WH,-.6,2.18,0,.05,.16,6);
  if(o.moor)for(const s of[-1,1])for(const x of[-2.2,.2,1.9])bsFender(K,x,.5,s*(H.b(H.u(x))+.1));
  if(!o.land)K.g.userData.navL=[[NAV_R,1.6,1.32,-.82,'p'],[NAV_G,1.6,1.32,.82,'s'],[NAV_W,-.6,2.32,0,'m'],[NAV_W,-3.35,1.05,0,'t']];const g=bsDone(K);g.userData.H=H;return g;}
/* the open launch of wood (snipa): clinker, a canvas hood, an engine box: 7.3 m */
function bsSnipa(o){o=o||{};const K=hsKit(),M=BSM(),wh=!!((o.v||0)%2),H=bsHull(K,{x0:-3.35,x1:3.95,b:[[0,.5],[.12,.84],[.42,1.1],[.7,.94],[.88,.5],[1,0]],s:[[0,.86],[.42,.74],[1,1.22]],k:[[0,-.28],[.45,-.5],[.85,-.42],[1,-.12]],p:[[0,.45],[.5,.36],[.85,.62],[1,.8]],rake:.45,tr:.22,n:15}),V=bsM('panel',wh?0xe9e5d8:0x8c4a22,{pl:'z',w:.25}),VS=bsM('panel',0x7c3f1c,{pl:'z',w:.2}),B=bsM('farg',wh?0x3a5a44:0x6a2a20,{pl:'z',w:.6}),L=bsM('farg',0xeeeadd,{pl:'z'}),IN=bsM('panel',0xa86a38,{pl:'z',w:.2}),y=BSW;
  H.band(B,-9,y+.05,5);H.band(L,y+.05,y+.09,1);H.band(V,y+.09,u=>H.s(u)-.17,4);H.band(VS,u=>H.s(u)-.17,9,1);H.transom(B,-9,y+.05,2);H.transom(VS,y+.05,9,3);H.band(IN,.12,9,3,{in:.05,u1:.8});H.floor(M.TEAK,.14,.01,.8,.06);
  H.rail(M.MAH,.1,.06,.01,-.02);H.rail(M.PINE,.04,.05,-.17,.02);H.stem(M.MAH,.09,-.12,1.25);H.deck(M.TEAK,.72,1,{d:.0,cam:.05});H.bulk(M.MAH,1.9,.13,1.0,.05);
  /* a windscreen of three panes and the hood behind it */
  {const x=1.75,s0=H.s(H.u(x))+.02;for(const[z0,z1,a,b]of[[-.36,.36,x+.28,x+.28],[.36,.84,x+.28,x-.12],[-.84,-.36,x-.12,x+.28]]){const p=[a,s0,z0],q=[b,s0,z1],P=[a-.18,s0+.42,z0*.94],Q=[b-.18,s0+.42,z1*.94],G=bsGeo();for(const e of[1,-1])G.quad(p,q,Q,P,[e,.3*e,0]);K.add(G.done(),M.GL);for(const[c,d]of[[p,q],[P,Q],[p,P],[q,Q]])K.rod(M.MAH,c,d,.024,4);}
    if(!o.cov)bsHood(K,bsM('duk',wh?0x2c4a5e:0x3c5a3e),[[1.62,.8,s0+.02,s0+.44],[1.1,.9,s0-.1,s0+.72],[.35,.98,s0-.18,s0+.78],[.2,.98,s0-.18,s0+.72]]);}
  K.box(M.MAH,-.75,.42,0,1.0,.52,.62);K.box(M.PINE,-.75,.7,0,1.08,.04,.7);for(const s of[-1,1]){K.box(M.PINE,-.75,.46,s*.62,2.3,.045,.3);for(const x of[-1.7,.2])K.box(M.MAH,x,.3,s*.58,.05,.32,.22);}H.bulk(M.PINE,-2.6,.42,.48,.46);
  K.rod(M.MAH,[-3.2,.95,0],[-2.2,1.02,.12],.026,5);K.box(M.MAH,-3.42,.35,0,.06,1.2,.32);if(!o.cov)bsFlag(K,-3.25,.88,-.24,.9);K.cyl(M.SS,3.35,1.16,0,.03,.18,6);
  if(o.moor)for(const s of[-1,1])for(const x of[-1.6,.9])bsFender(K,x,.42,s*(H.b(H.u(x))+.1));
  K.g.userData.navL=[[NAV_R,1.5,1.3,-.95,'p'],[NAV_G,1.5,1.3,.95,'s'],[NAV_W,.3,1.75,0,'m'],[NAV_W,-3.3,1.3,0,'t']];const g=bsDone(K);g.userData.H=H;return g;}
/* the open aluminium boat with a console: 6 m */
function bsAlu(o){o=o||{};const K=hsKit(),M=BSM(),C=[0xb8322a,0x2a5a9a,0xd98a1e][(o.v||0)%3],AL=bsM('stal',0xaab1b5,{pl:'z',s:1.6,w:.35}),ALd=bsM('stal',0x8d9498,{pl:'z',s:1.6,w:.5}),AI=bsM('stal',0x9aa1a5,{w:.3}),H=bsHull(K,{x0:-2.9,x1:3.1,b:[[0,.98],[.4,1.06],[.7,.96],[.88,.6],[1,.06]],s:[[0,.76],[.5,.82],[1,1.08]],k:[[0,-.42],[.6,-.44],[.85,-.24],[1,.16]],tc:[[0,.36],[.6,.42],[1,.6]],wc:[[0,.92],[.6,.86],[1,.5]],rake:.7,n:12});
  H.band(ALd,-9,.0,4);H.band(AL,0,u=>H.s(u)-.34,2);H.band(bsM('farg',C,{pl:'z'}),u=>H.s(u)-.34,u=>H.s(u)-.14,1);H.band(AL,u=>H.s(u)-.14,9,1);H.transom(ALd,-9,0,2);H.transom(AL,0,9,2);H.band(AI,.16,9,2,{in:.09,u1:.86});H.floor(bsM('stal',0x7f878b,{pl:'y',s:3,w:.5}),.18,.01,.86,.09);
  H.rail(AI,.15,.05,.02,-.04);H.rail(M.BLK,.05,.09,-.03,.03);H.deck(AI,.78,1,{d:0,cam:.02});H.bulk(AI,1.78,.17,.98,.04,.1);
  /* the console with its screen, the seat behind, a thwart, a rail forward */
  {const P=bsPlan([[.72,.34],[.12,.42]]),Q=bsPlan([[.55,.32],[.1,.4]]),T=bsPlan([[.3,.28],[.02,.36]]);bsBlock(K,M.WH,P,.18,Q,1.06);bsBlock(K,M.GL,Q,1.06,T,1.48);K.add(new THREE.TorusGeometry(.17,.018,4,10),M.BLK,.02,1.0,.1,0,PI/2-.0,0);K.rod(M.SS,[.0,1.06,-.42],[.0,1.6,-.3],.018,4);K.rod(M.SS,[.0,1.06,.42],[.0,1.6,.3],.018,4);K.rod(M.SS,[0,1.6,-.3],[0,1.6,.3],.018,4);}
  const CU=bsM('duk',0x3a4146);K.box(M.WH,-.75,.4,0,.5,.44,.84);K.add(pkBox(.5,.1,.84,.03),CU,-.75,.67,0);K.add(pkBox(.08,.36,.84,.03),CU,-1.0,.86,0);H.bulk(AI,-2.25,.46,.52,.4,.1);H.bulk(M.WH,1.3,.18,.58,.4,.12);
  {const L=e=>[.9,1.6,2.3].map(x=>{const u=H.u(x);return[x,H.s(u)+.03,e*(H.b(u)-.09)];});for(const e of[1,-1])bsTube(K,M.SS,L(e),.2,.018);}bsOutboard(K,-3.12,.62,0,1.0,0x1a1d20);
  if(o.moor)for(const s of[-1,1])bsFender(K,-.8,.4,s*(H.b(.35)+.12));
  K.g.userData.navL=[[NAV_R,2.4,1.15,-.6,'p'],[NAV_G,2.4,1.15,.6,'s'],[NAV_W,0,1.75,0,'m'],[NAV_W,-2.8,.95,0,'t']];const g=bsDone(K);g.userData.H=H;return g;}
/* the sailing boats. st 'kryss' the white cruiser, 'folk' the wooden one with clinker planks. sails: under way; land: ashore with its keel, nomast: the mast lies in the shed */
const BSR=.017;
function bsYacht(o){o=o||{};const folk=o.st==='folk',K=hsKit(),M=BSM(),C=BSC[(o.v||0)%4],y=BSW,H=bsHull(K,folk?{x0:-3.6,x1:4.1,b:[[0,.4],[.18,.78],[.48,1.1],[.75,.78],[.92,.3],[1,0]],s:[[0,.74],[.42,.64],[1,1.08]],k:[[0,.12],[.14,-.28],[.5,-.72],[.8,-.5],[1,.12]],p:[[0,.5],[.5,.42],[.85,.66],[1,.85]],rake:1.0,ru:5,tr:.45,n:15}:{x0:-4.15,x1:4.75,b:[[0,.95],[.32,1.32],[.58,1.2],[.82,.66],[.94,.24],[1,0]],s:[[0,1.0],[.4,.98],[1,1.36]],k:[[0,-.02],[.14,-.26],[.48,-.6],[.8,-.44],[1,-.08]],p:[[0,.42],[.5,.36],[.85,.62],[1,.8]],rake:.6,tr:-.38,n:16}),sy=x=>H.s(H.u(x)),DK=bsM('farg',folk?0xcfc8b2:0xe2dfd6);
  if(folk){const V=bsM('panel',0x8a4720,{pl:'z',w:.2}),B=bsM('farg',0x5e2a20,{pl:'z',w:.6}),L=bsM('farg',0xeeeadd,{pl:'z'});H.band(B,-9,y+.04,5);H.band(L,y+.04,y+.1,1);H.band(V,y+.1,9,5);H.transom(B,-9,y+.04,1);H.transom(M.MAH,y+.04,9,3);H.rail(M.PINE,.05,.05,-.05,.015);H.rail(M.MAH,.05,.07,.03,-.03);H.stem(M.MAH,.07,.1,1.1);}
  else{bsWhite(H,0xf0ede6,C[0],C[1],{a:.24,b:.15});H.rail(bsM('stal',0x9aa0a4,{w:0}),.045,.05,.02,-.02);}
  /* the deck round the cockpit and the cabin */
  const xc=folk?-1.15:-1.55,xa=folk?-2.95:-3.75,hw=folk?.52:.64,fl=folk?.12:.4;H.deck(DK,H.u(xc),1,{d:.0,cam:.05});H.deck(folk?DK:M.TEAK,0,H.u(xc),{d:0,c:x=>x<H.u(xa)?0:hw});bsWell(K,folk?M.MAH:DK,M.TEAK,xa,xc,hw,sy,fl);
  for(const s of[-1,1])K.box(folk?M.PINE:M.TEAK,(xa+xc)/2,fl+.36,s*(hw-.17),xc-xa,.05,.34);for(const s of[-1,1])K.add(bsSweep([[xa,sy(xa)+.08,s*(hw+.03)],[(xa+xc)/2,sy((xa+xc)/2)+.1,s*(hw+.03)],[xc,sy(xc)+.14,s*(hw+.03)]],.05,.18),folk?M.MAH:DK);
  /* the cabin: its sides, the long windows, the hatch */
  const f=folk?[2.05,.3,1.75,.52,.74]:[2.75,.3,2.35,.58,.9],P=bsPlan([[f[0],f[1]],[f[2],f[3]],[xc,f[4]]]),T=bsPlan([[f[0]-(folk?.12:.55),f[1]*.85],[f[2]-(folk?.1:.4),f[3]*.86],[xc,f[4]*.86]]),h=folk?.36:.46,yt=x=>lerp(sy(xc)+h,sy(f[2])+(folk?.24:.2),clamp((x-xc)/(f[2]-xc),0,1)),CB=folk?M.MAH:DK;bsBlock(K,CB,P,sy,T,yt);
  K.add(bsLoft([T.map(([x,z])=>[x,yt(x),z]),pkIn(T,.05).map(([x,z])=>[x,yt(x)+.05,z]),pkIn(T,.2).map(([x,z])=>[x,yt(x)+.08,z])],0),folk?bsM('farg',0xe4dcc4):DK);
  for(const i of[1,3]){if(folk)for(const[a,b]of i===1?[[.16,.36],[.46,.66]]:[[.34,.54],[.64,.84]])bsPane(K,M.GL,P,sy,T,yt,i,a,b,.3,.75,.012);else{const a=i===1?.1:.24;bsPane(K,M.GL,P,sy,T,yt,i,a,a+.66,.3,.74,.012);}}
  K.box(folk?M.MAH:DK,xc+.55,yt(xc+.5)+.1,0,1.0,.06,.62);K.box(M.GL,xc-.012,sy(xc)+h*.45,0,.02,h*1.05,.5);if(!folk){K.box(M.GL,1.55,yt(1.55)+.1,0,.5,.04,.5,0,0,-.05);if(!o.nomast)bsHood(K,bsM('duk',C[0]),[[xc+.95,.62,yt(xc)+.03,yt(xc)+.12],[xc+.45,.7,yt(xc)+.0,yt(xc)+.5],[xc-.12,.74,yt(xc)-.04,yt(xc)+.55]]);}
  /* steering: a wheel, or a tiller; the rudder is drawn on the wooden one's stern */
  if(folk){K.rod(M.PINE,[-3.45,.8,0],[-2.2,.88,.06],.028,5);K.box(M.MAH,-3.52,.36,0,.2,.86,.05);}else{K.box(DK,-3.0,.75,0,.16,.72,.22);K.add(new THREE.TorusGeometry(.4,.02,4,16),M.SS,-3.12,1.15,0,0,PI/2,0);for(const a of[0,PI/3,-PI/3])K.box(M.SS,-3.12,1.15,0,.02,.78,.03,a);K.box(DK,-3.96,1.0,0,.4,.05,1.5);}
  if(!folk)for(const s of[-1,1])K.cyl(M.SS,xc-.5,sy(xc)+.24,s*(hw+.05),.07,.13,8);
  /* mast, boom and rigging. The wires are a little thicker than real ones, or they come and go at a distance */
  const mx=.6,mb=yt(mx)+.04,mt=folk?10.1:11.4,MM=folk?M.PINE:bsM('stal',0xd3d7d9,{w:0}),by=mb+(folk?.75:.85),bx=folk?-2.75:-3.0,W=M.WI,sail=o.sails,G=new THREE.Group();
  if(!o.nomast){K.rod(MM,[mx,mb-.05,0],[mx-.1,mt,0],.085,8,.05);const at=q=>[mx-.1*(q-mb)/(mt-mb),q,0],bow=[H.at(1,9,1)[0]-.12,H.s(1)+.03,0],stern=[H.at(0,9,1)[0]+.06,H.s(0)+.02,0],hs=folk?mt*.8:mt-.15,ch=[mx-.18,sy(mx)+.02,H.b(H.u(mx))-.05];
    const sp=folk?[[.52,.62]]:[[.4,.82],[.7,.62]];for(const s of[-1,1]){let p=[ch[0],ch[1],s*ch[2]];for(const[q,w]of sp){const c=at(lerp(mb,mt,q)),e=[c[0]-.12,c[1]+.06,s*w];K.rod(MM,c,e,.024,4);K.rod(W,p,e,BSR,3);p=e;}K.rod(W,p,at(hs),BSR,3);K.rod(W,[ch[0]-.3,ch[1],s*ch[2]],at(lerp(mb,mt,sp[0][0])-.05),BSR,3);}
    K.rod(W,stern,at(mt-.03),BSR,3);if(sail||folk)K.rod(W,bow,at(hs),BSR,3);else{const a=at(hs),v=t=>[0,1,2].map(i=>lerp(bow[i],a[i],t));K.rod(bsM('duk',C[0]),v(.05),v(.5),.075,6,.06);K.rod(bsM('duk',C[0]),v(.5),v(.93),.06,6,.03);K.rod(W,v(0),v(1),BSR,3);K.cyl(M.BLK,...v(.035),.09,.12,8);}
    K.rod(M.BLK,[mx-.1,mt,0],[mx-.1,mt+.35,0],.012,3);K.box(bsM('farg',0xc23020,{w:0}),mx-.2,mt+.35,0,.3,.05,.02);
    /* the boom hangs out to leeward when she sails */
    const old=K.to;G.position.set(mx-.06,by,0);G.rotation.y=sail?.24:0;K.g.add(G);K.to=G;const L=mx-.06-bx;K.rod(MM,[-.04,0,0],[-L,.03,0],.055,6);
    if(sail){bsSail(K,[-.07,.1,0],[-.12,mt-by-.3,0],[-L+.12,.12,0],.1,1,{roach:.34,twist:.35,nu:6,nv:9});K.to=old;const a=at(hs),v=t=>[0,1,2].map(i=>lerp(bow[i],a[i],t));bsSail(K,v(.03),v(.97),[mx-(folk?.1:.55),by-.35,folk?.8:.98],.12,1,{nu:5,nv:9,twist:.3});}
    else{const R=t=>{const x=-lerp(.12,L-.1,t),hh=lerp(.34,.13,t),w=lerp(.13,.085,t);return Array.from({length:8},(_,i)=>{const a=i/8*TAU;return[x,.02+hh*.55+Math.cos(a)*hh*.6,Math.sin(a)*w];});};K.add(bsLoft([0,.12,.35,.65,.92,1].map(R),50),bsM('duk',folk?0xb8a47c:C[0]));K.to=old;K.rod(W,[bx+.1,by+.02,0],at(mt-.05),BSR*.8,3);}
    K.rod(M.ROPE,[mx-.06-L*.82*Math.cos(G.rotation.y),by-.03,L*.82*Math.sin(G.rotation.y)],[lerp(xa,xc,.3),fl+.45,0],.016,3);}
  /* pulpits, stanchions and one line */
  if(!folk&&!o.nomast){const ps=(x,e)=>{const u=H.u(x);return[x,H.s(u),e*(H.b(u)-.05)];},tip=[4.62,H.s(.99)+.02,0];bsTube(K,W,[ps(3.55,1),ps(4.2,1),tip,ps(4.2,-1),ps(3.55,-1)],.56,.016,{skip:[2]});bsTube(K,W,[ps(-3.35,1),ps(-4.08,1)],.56,.016);bsTube(K,W,[ps(-3.35,-1),ps(-4.08,-1)],.56,.016);for(const e of[-1,1]){const S=[-3.35,-1.8,-.2,1.6,3.55].map(x=>ps(x,e));for(let i=0;i<4;i++){K.rod(W,S[i].map((v,k)=>v+(k===1?.55:0)),S[i+1].map((v,k)=>v+(k===1?.55:0)),.011,3);if(i)K.rod(W,S[i],[S[i][0],S[i][1]+.56,S[i][2]],.015,4);}}}
  if(!o.land||!o.nomast)bsFlag(K,folk?-3.5:-4.05,H.s(0),folk?-.12:-.55,.95);
  if(o.moor)for(const s of[-1,1])for(const x of folk?[-1.4,.8]:[-2.1,0,1.8])bsFender(K,x,folk?.32:.52,s*(H.b(H.u(x))+.1));
  if(o.land){const A=bsM('farg',folk?0x5e2a20:C[1],{pl:'z',w:.7}),foil=(x0,x1,t,yy)=>[[x0,yy,0],[lerp(x0,x1,.25),yy,-t],[lerp(x0,x1,.6),yy,-t*.8],[x1,yy,0],[lerp(x0,x1,.6),yy,t*.8],[lerp(x0,x1,.25),yy,t]];
    if(folk)K.add(bsLoft([foil(1.6,-2.3,.13,-.3),foil(1.0,-2.0,.12,-.85),foil(.6,-1.8,.13,-1.15)],0),A);else{K.add(bsLoft([foil(1.15,-.75,.13,-.4),foil(.85,-.75,.11,-1.45),foil(.95,-.95,.17,-1.55),foil(.85,-.95,.13,-1.78)],0),A);K.add(bsLoft([foil(-3.15,-3.65,.05,-.05),foil(-3.25,-3.6,.04,-1.25)],0),A);}}
  const nb=H.s(H.u(3.4))+(folk?.1:.62);K.g.userData.navL=[[NAV_R,3.4,nb,-H.b(H.u(3.4)),'p'],[NAV_G,3.4,nb,H.b(H.u(3.4)),'s'],[NAV_W,folk?-3.55:-4.1,H.s(0)+(folk?.12:.58),0,'t']];const g=bsDone(K);g.userData.H=H;g.userData.foot=folk?-1.15:-1.78;return g;}
/* the rowing boats: 'eka' of wood, clinker built, with oars; 'jolle' of plastic with a small engine */
function bsEka(o){o=o||{};const pl=o.st==='jolle',K=hsKit(),M=BSM(),v=(o.v||0)%3,H=bsHull(K,pl?{x0:-1.75,x1:1.95,b:[[0,.62],[.5,.74],[.8,.58],[.94,.3],[1,.05]],s:[[0,.5],[.5,.48],[1,.68]],k:[[0,-.26],[.6,-.28],[.85,-.14],[1,.12]],p:[[0,.3],[.6,.32],[1,.6]],rake:.35,n:10}:{x0:-1.9,x1:2.4,b:[[0,.46],[.25,.68],[.52,.76],[.78,.54],[.92,.23],[1,0]],s:[[0,.58],[.42,.48],[1,.86]],k:[[0,-.18],[.45,-.27],[.85,-.2],[1,.02]],p:[[0,.55],[.5,.42],[1,.75]],rake:.35,tr:.16,n:12}),w=BSW;
  if(pl){const G=bsM('farg',0xeceae2,{pl:'z',w:.4}),I=bsM('farg',[0xd8d6cc,0x9fc0cc,0xe0a050][v]);H.band(G,-9,9,8,{pw:2});H.transom(G,-9,9,2);H.band(I,.05,9,2,{in:.06});H.floor(I,.06,.01,.97,.06);H.rail(bsM('farg',[0x23395b,0x2f6a7a,0xc85a20][v]),.1,.07,.0,-.01);for(const[x,l]of[[-1.3,.42],[.1,.34],[1.15,.36]])H.bulk(G,x,.06,.34,l,.09);bsOutboard(K,-1.92,.4,0,.62,0x24282c);
    for(const s of[-1,1])K.rod(M.PINE,[-1.2,.47,s*.36],[1.25,.6,s*.3],.022,5);}
  else{const c=[0x3b2a1e,0x7c4a26,0xe6e2d4][v],t=[0x7a2a20,0x8c5a30,0x3a5f4a][v],V=bsM('panel',c,{pl:'z',w:.35}),I=bsM('panel',[0x8a6a48,0xa06c3c,0xb0b8a8][v],{pl:'z',w:.4});H.band(V,-9,u=>H.s(u)-.15,8,{pw:2});H.band(bsM('panel',t,{pl:'z',w:.3}),u=>H.s(u)-.15,9,1);H.transom(V,-9,9,2);H.band(I,.04,9,3,{in:.035,u1:.97});H.floor(M.TEAK,.05,.01,.95,.04);H.rail(M.PINE,.07,.05,.0,-.01);H.stem(M.PINE,.06,-.05,.92);
    /* ribs, thwarts, the oars laid in, a bailer and a line at the bow */
    for(const x of[-1.35,-.75,-.2,.45,1.0,1.5]){const u=H.u(x);for(const s of[-1,1]){const P=[.06,.2,.34,H.s(u)-.02].map(y=>{const q=H.at(u,y,s);return[x,y,q[2]-s*.062];});for(let i=0;i<3;i++)K.rod(M.PINE,P[i],P[i+1],.02,3);}}
    for(const x of[-1.45,-.35,.8]){const u=H.u(x);H.bulk(M.PINE,x,.32,.355,.24,.05);}for(const s of[-1,1]){K.rod(M.PINE,[-1.55,.41,s*.2],[.95,.44,s*.26],.021,5);K.box(M.PINE,1.3,.45,s*.27,.72,.02,.13);K.rod(M.SS,[-.05,H.s(H.u(0))+.02,s*.73],[-.05,H.s(H.u(0))+.15,s*.73],.015,4);}
    K.cyl(bsM('farg',0xc23020),-1.0,.14,.2,.09,.16,8);K.add(new THREE.TorusGeometry(.13,.025,4,10),M.ROPE,1.65,.42,0,PI/2,0,0);}
  const g=bsDone(K);g.userData.H=H;return g;}
/* laid up ashore: on blocks and props, some under a tarpaulin; the rowing boat upside down on two trestles. The group stands on the ground */
/* a boat ashore: cov puts the winter tarp on. A rowing boat lies keel up and never has one (Magnus 29 Dec) */
function bsLaid(kind,cov,v){const g=new THREE.Group(),K=hsKit(),M=BSM(),W=bsM('tra',0x6e5a42),S=bsM('stal',0x4a5c6e,{w:.7});let b,y;
  if(kind==='eka'){b=bsEka({v});b.rotation.x=PI;b.position.y=1.16;for(const x of[-1.05,1.25]){K.box(W,x,.56,0,.09,.09,1.5);for(const s of[-1,1])for(const e of[-1,1])K.rod(W,[x+e*.22,0,s*.62],[x,.54,s*.5],.035,4);}
    /* turned in its shapes, not only as a group: the surfaces read up and down there, and the snow lies on the keel */
    b.updateMatrixWorld(true);const Q=[];b.traverse(q=>{if(q.isMesh)Q.push(q);});for(const q of Q)q.geometry.applyMatrix4(q.matrixWorld);b.traverse(q=>{q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.set(1,1,1);});
    g.add(K.done(),b);return sh(g);}
  if(kind==='sail'){b=bsYacht({st:v%2?'folk':'kryss',v,land:1,nomast:cov});y=.32-b.userData.foot;}else{b=v%2?bsSnipa({v,cov}):bsCamp({v,land:1,cov});y=1.12;}b.position.y=y;const H=b.userData.H;
  /* the props stand under the bilge on both sides, blocks under the keel */
  const kl=x=>y+H.k(H.u(x));for(const x of[-1.9,1.7]){const u=H.u(x),q=H.at(u,H.k(u)+(H.s(u)-H.k(u))*.34,1),yy=y+q[1]-.05;for(const s of[-1,1]){K.rod(S,[x,.06,s*(q[2]+.42)],[x,yy,s*(q[2]-.02)],.04,6);K.add(pkBox(.34,.07,.3,.02),W,x,yy,s*(q[2]-.03),s*-.7);K.box(S,x,.05,s*(q[2]+.42),.3,.08,.3);}K.box(S,x,.07,0,.12,.1,q[2]*2+.9);}K.box(S,-.1,.07,0,3.7,.1,.12);
  if(kind==='sail')for(const x of[-.7,.5])K.box(W,x,.2,0,.3,.24,.7);else for(const x of[-2.2,-.4,1.4]){const h=kl(x);for(let k=0;k*.2<h-.02;k++)K.box(W,x,Math.min(h-.09,.1+k*.2),0,k%2?.7:.24,.19,k%2?.24:.7);}
  if(cov){const c=bsM('duk',[0x2f5f8a,0x3c6e4a,0x8a8478][v%3],{w:.8}),top=kind==='sail'?(v%2?1.5:1.85):v%2?1.55:2.5,cb=bsCv(kind==='sail'?[[0,.3],[.2,1],[.55,1],[1,.1]]:v%2?[[0,.35],[.3,1],[.65,1],[1,.1]]:[[0,.4],[.14,1],[.6,1],[.76,.34],[1,.08]]),n=17,R=Array.from({length:n+1},(_,i)=>{const u=lerp(-.014,1.014,i/n),q=clamp(u,0,1),bb=H.b(q)+.1,s=H.s(q),x=lerp(H.at(0,9,1)[0],H.at(1,9,1)[0],u),r=lerp(s+.14,top,cb(q)),sag=i%3===1?.06:0,f=e=>[[x,s-.3-(i%2)*.05,e*(bb+.02)],[x,s+.09,e*bb],[x,lerp(s+.09,r,.86)-sag,e*bb*.8]];return[...f(-1),[x,r-sag*.3,0],...f(1).reverse()];});
    const q=new THREE.Mesh(bsLoft(R,35),c);q.position.y=y;K.g.add(q);}
  g.add(K.done(),b);return sh(g);}
/* the mooring buoy with its eye */
function bsBuoy(col){const K=hsKit(),M=BSM();K.add(pkTurn([[-.42,.1],[-.3,.42],[-.05,.6],[.12,.6],[.38,.42],[.52,.16],[.56,.12]],14,'y'),bsM('farg',col,{w:.6}),0,.1,0);K.add(pkTurn([[-.04,.605],[.09,.605]],14,'y'),bsM('farg',0xf0ede4,{w:.6}),0,.1,0);K.cyl(M.SS,0,.7,0,.04,.12,6);K.add(new THREE.TorusGeometry(.1,.025,5,10),M.SS,0,.84,0);return K.done();}

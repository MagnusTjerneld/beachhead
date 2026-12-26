/* ================= THE GRAPHICS BENCH (built by proto/grafik.js from this file and index.html; the game itself is unchanged) =================
   A panel on top of the game's own new light and air (LK in index.html, issue 338): every effect with its switch and values, scenes, a wipe
   against the old look and the time on the graphics card. The builder renames the game's drawMain and frame to ...0, and the functions of
   the same names here call them. */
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
const GBD={...LK.v};
const GBP={today:{name:'Today',on:[]},light:{name:'Light',on:LK.sets.L,v:{}},rec:{name:'Recommended',on:LK.sets.R,v:{}},full:{name:'Everything',on:GBX.map(x=>x[0]),v:{}}};
const GB=Object.assign(LK,{on:new Set(LK.sets.R),mode:'bench',split:0,wipe:false,run:true,preset:'rec',T:{ext:null,q:[],ms:{},cur:null},orb:null,sceneId:'beach',clock:gbClock});
/* ---------- time on the graphics card, pass by pass ---------- */
function gbClock(n){const T=GB.T,gl=R3.renderer.getContext();if(T.ext===null)T.ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')||false;if(!T.ext||DIAG.on||BENCH.on)return;
  if(T.cur){gl.endQuery(T.ext.TIME_ELAPSED_EXT);T.q.push(T.cur);T.cur=null;}
  if(n&&T.q.length<120){const q=gl.createQuery();gl.beginQuery(T.ext.TIME_ELAPSED_EXT,q);T.cur={q,n};const e=T.cur;T.cur=Object.assign(q,{n});}
  if(!n){const dis=gl.getParameter(T.ext.GPU_DISJOINT_EXT);while(T.q.length){const q=T.q[0];if(!dis&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))break;T.q.shift();if(!dis){const v=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6,o=T.ms[q.n];T.ms[q.n]={v:o?o.v+(v-o.v)*.08:v,t:performance.now()};}gl.deleteQuery(q);}}}
/* ---------- the game's own functions, wrapped ---------- */
function drawMain(scene,cam){const r=R3.renderer;if(FILM.on||!lkCan()){drawMain0(scene,cam);return;}
  if(!lkNow()){gbClock('today');drawMain0(scene,cam);gbClock(null);return;}
  drawMain0(scene,cam);
  if(GB.wipe&&GB.mode==='bench'){const x=Math.round(size.cam.w*GB.split),au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setScissorTest(true);r.setScissor(0,0,x,size.cam.h);gbClock('today');r.render(scene,cam);r.setScissorTest(false);r.shadowMap.autoUpdate=au;}
  gbClock(null);}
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
  if(!GB.staged){GB.staged=true;gbUnits();gbScene(GB.sceneId);}
  if(GB.run)G.tod=(G.tod+dt/240*GB.v0)%24;if(GB.cutN>0){GB.cutN--;GB.cut=true;GB.shT=-1e9;}/* the light settles over the first frames of a scene */const o=GB.orb,K=GB.keys,sp=o.R*dt*.9,f=(K.has('KeyW')?1:0)-(K.has('KeyS')?1:0),s=(K.has('KeyD')?1:0)-(K.has('KeyA')?1:0);if(f||s){o.t.x+=(-Math.cos(o.yaw)*f-Math.sin(o.yaw)*s)*sp;o.t.z+=(-Math.sin(o.yaw)*f+Math.cos(o.yaw)*s)*sp;o.t.y=groundY(o.t.x,o.t.z)+3;}
  G.time+=0;sync3D(dt);gbCam();updateSky();cloudTick();gbCam();treeCull(R3.cam,true);drawMain(R3.scene,R3.cam);gbReadout(now);}
/* a few vehicles to look at, as the game makes them */
function gbUnits(){if(GB.units)return;GB.units=true;const L=WORLD.landing;for(const[k,x,z,a]of[['tank',-14,-6,2.4],['tank',4,-22,2.2],['drone',-40,-40,2.6]])try{const u=makeUnit(k,L.x+x,L.y+z);u.heading=u.camH=a;if(u.turret!=null)u.turret=a;if(k==='drone')u.alt=groundY(u.x,u.y)+26;G.units.push(u);}catch(e){console.warn('bench unit',k,e.message);}}
const gbEl=(t,a,...c)=>{const e=document.createElement(t);for(const k in a||{})k==='on'?Object.entries(a.on).forEach(([n,f])=>e.addEventListener(n,f)):k in e&&k!=='list'?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c.filter(x=>x!=null));return e;};
function gbSave(){try{localStorage.setItem('gb.look',JSON.stringify({on:[...GB.on],v:GB.v}));}catch(_){}}
function gbPreset(k){const p=GBP[k];GB.preset=k;GB.on=new Set(p.on);GB.v={...GBD,...p.v};gbSave();gbSync();}
const gbTxt=()=>JSON.stringify({bench:'graphics',game:typeof VERSION!=='undefined'?VERSION:null,on:[...GB.on],values:Object.fromEntries(GBX.filter(x=>lkOn(x[0])).flatMap(x=>x[3].map(s=>[s[0],GB.v[s[0]]]))),scene:GB.sceneId,island:G.seed,hour:+G.tod.toFixed(2),day:G.doy,clouds:CLOUD.force,wind:SEA.wind});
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
  const sum=['clouds','scene','ao','refl','air','light','bloom','final'].reduce((a,k)=>a+g(k),0);
  GB.read.textContent=T.ext===false?'This browser gives no time from the graphics card. Chrome or Edge on a computer does.':(sum?'Graphics card: '+f(sum)+' a picture'+(M.today?', today\'s look '+f(M.today.v):' (turn on Side by side, or hold, to time today\'s look too)')+'. '+[['scene','scene'],['clouds','clouds'],['ao','occlusion'],['refl','reflections'],['air','mist'],['light','light'],['bloom','glow'],['final','final']].filter(q=>g(q[0])).map(q=>q[1]+' '+g(q[0]).toFixed(2)).join(', ')+'.':M.today?'Today\'s look: '+f(M.today.v)+' a picture.':'');
  for(const[k,q]of[['ao','ao'],['refl','refl'],['mist','air'],['cloud','clouds'],['bloom','bloom']])GB.costs[k].textContent=GB.on.has(k)&&g(q)?f(g(q)):'';GB.costs.shad.textContent=lkOn('shad')&&M.sunmap?f(M.sunmap.v)+' now and then':'';
  const b=(lkOn('air')?GB.b0:0)+(lkOn('mist')?GB.v.mistK*.045*.45*Math.exp(-5/GB.v.mistH):0),k=Math.round(Math.exp(-b*280)*100);GB.con.textContent=GB.on.size?'A target at 280 m, the longest reach on the ground, keeps '+k+' % of its contrast.'+(k<60?' That is low: the enemy sees you as if the air were clear.':''):'';GB.con.style.color=k<60&&GB.on.size?'#ff9a7a':'';
  if(GB.v0&&GB.rB.tod)GB.rB.tod();}
/* a picture for the builder's contact sheet */
globalThis.__GBstill=o=>{GB.still=true;GB.fine=!!o.fine;/* the clouds' picture as large as in the live page */GB.boot=null;if(!GB.stage)gbPanel();if(paneCam.parentElement!==GB.stage){GB.stage.appendChild(paneCam);fitPanes();}GB.p.hidden=true;GB.open.hidden=true;if(!GB.staged){GB.staged=true;gbUnits();}
  GB.on=new Set(o.on||GBP[o.preset||'rec'].on);GB.v={...GBD,...(GBP[o.preset]||{}).v,...o.v};GB.wipe=!!o.split;GB.split=o.split||0;gbScene(o.scene);if(o.tod!=null)G.tod=o.tod;if(o.cov!=null)CLOUD.force=o.cov/100;if(o.wind)SEA.wind=o.wind;
  const go=()=>{sync3D(.016);gbCam();updateSky();cloudTick();gbCam();treeCull(R3.cam,true);if(GB.cut!==1)drawMain(R3.scene,R3.cam);};GB.cut=1;go();GB.cut=true;GB.shT=-1e9;/* the first settles the season, the second is the picture */go();return R3.renderer.domElement.toDataURL('image/jpeg',.9);};globalThis.__GB=GB;

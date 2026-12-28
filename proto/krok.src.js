/* ================= KROK'S PAINT BENCH (built by proto/krok.js from this file and index.html) =================
   Three KROK side by side in the real game's light: the model before 28 Dec 2026, the same model with the game's paint, and the game's KROK now (issue 342). The paint
   (LV and the functions lv...) and the model (mkKrok) are the game's own in index.html; here is the old model and the stage. */
/* ---------- the model before ---------- */
function krokOld(u){const g=new THREE.Group(),SK=unitSkin(),CS=svCall(u);
  /* KROK 02A (Magnus's own design, 21 okt; the skycrane before it is kept in proto/modeller.html): a long faceted body in three
     sections, nose and tail tapering, the belly raised between them where the wire leaves; a short pylon forward and a tall one aft
     so the two four-blade rotors pass over each other; four long crane legs splayed out to twin wheels; a dark sensor window across
     the nose, a dark tail with red lights. Built in its own frame (b) with the swing point under the belly at the origin */
  const yel=SK.a,Y=mat(yel),/* the season's tone, yellow before 1 nov (issue 112) */DK=mat(0x2a2c30),BLK=mat(0x1b1c1e),MET=mat(0x7d7a72),SEN=mat(0x15181c),WH=new THREE.MeshBasicMaterial({color:0xf4f6f8}),
    RED=new THREE.MeshBasicMaterial({color:0xd8261c}),V=(x,y,z)=>new THREE.Vector3(x,y,z),b=new THREE.Group();b.position.set(.6,-.44,0);g.add(b);g.userData.spin=[];
  // a side profile extruded to its width with flat chamfers; taper narrows it towards one end (kept linear so the faces stay flat)
  const facet=(pts,depth,bev,taper)=>{const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);
    const ge=new THREE.ExtrudeGeometry(s,{depth:depth-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:1,curveSegments:1});ge.translate(0,0,-(depth-2*bev)/2);
    if(taper){const p=ge.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*taper(p.getX(i)));ge.computeVertexNormals();}return ge;};
  const frust=(rt,rb,h,sx)=>{const ge=new THREE.CylinderGeometry(rt,rb,h,8).toNonIndexed();ge.rotateY(PI/8);ge.scale(sx,1,1);ge.computeVertexNormals();return ge;};
  const strut=(a,c,t,m)=>{const d=new THREE.Vector3().subVectors(c,a),o=mesh(box(t,d.length(),t),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());b.add(o);};
  const nose=x=>x>4.2?1-.4*(x-4.2)/2.6:1,tail=x=>x<-5.4?1-.22*(-5.4-x)/1.3:1;
  // the sections; the tapering nose and tail are pieces of their own, and the joints read as panel seams
  b.add(mesh(facet([[1.6,.5],[2.2,0],[4.2,0],[4.2,1.95],[1.6,1.95]],2.3,.42),Y));b.add(mesh(facet([[4.2,0],[6.2,0],[6.75,.5],[6.75,1.0],[5.6,1.55],[4.2,1.95]],2.3,.42,nose),Y));
  b.add(mesh(facet([[2.0,.45],[2.0,1.9],[-3.3,1.9],[-3.3,.45]],2.05,.36),Y));
  b.add(mesh(facet([[-2.8,.45],[-2.8,1.95],[-5.4,1.95],[-5.4,0],[-3.3,0]],2.3,.42),Y));b.add(mesh(facet([[-5.4,1.95],[-6.1,1.95],[-6.7,1.35],[-6.7,.55],[-6.2,0],[-5.4,0]],2.3,.42,tail),Y));
  // the sensor window across the front of the nose and round its sides (the bevel puts the nose's face at x 7.17), the dark tail
  b.add(mesh(facet([[5.95,0],[7.24,.38],[7.24,1.12],[6.0,1.45]],1.6,.12),SEN));/* the two lamps stand out of the window in dark housings (Magnus 1 nov: they lay in the same plane as the black visor) */for(const z of[-.66,.66]){b.add(mesh(box(.2,.2,.24),DK,7.32,.5,z));b.add(mesh(box(.08,.12,.16),WH,7.44,.5,z));}
  b.add(mesh(facet([[-6.45,.42],[-6.79,.6],[-6.79,1.32],[-6.45,1.58]],1.86,.1),SEN));for(const z of[-.8,.8])b.add(mesh(box(.1,.1,.12),RED,-6.8,1.25,z));
  // the pylons and the two rotors, turning opposite ways
  b.add(mesh(frust(.42,.72,.7,1.35),Y,4.25,2.3,0));b.add(mesh(cyl(.24,.3,.26,8),DK,4.25,2.78,0));b.add(mesh(box(.3,.05,.08),WH,3.55,2.5,0));
  b.add(mesh(frust(.55,1.05,2.1,1.3),Y,-4.9,3.0,0));b.add(mesh(cyl(.3,.38,.3,8),DK,-4.9,4.2,0));b.add(mesh(box(.4,.05,.08),WH,-4.2,3.95,0));
  for(const[x,y,a,sp]of[[4.25,2.98,0,14],[-4.9,4.42,PI/4,-14]]){const r=rotor(4,4.8,.52,0xe8b224);/* yellow blade tips stay, a safety marking that rings the disc (Magnus 1 nov, issue 112) */r.position.set(x,y,0);r.rotation.y=a;r.add(mesh(cyl(.6,.6,.16,10),DK,0,-.05,0));
    r.add(mesh(new THREE.SphereGeometry(.3,10,6,0,TAU,0,PI/2),DK,0,.1,0));b.add(r);g.userData.spin.push([r,'y',sp]);}
  // a sensor box and the anti-collision light on the back, vent slots along the middle
  /* standing on the back (24 okt: its top was flush with the back's and flickered against it, and the light sat inside the body) */b.add(mesh(facet([[.2,2.1],[.2,2.45],[-.6,2.45],[-.6,2.1]],.6,.06),DK));b.add(mesh(new THREE.SphereGeometry(.16,6,4),new THREE.MeshBasicMaterial({color:0xff3020}),-1.6,2.3,0));
  for(const z of[-1.03,1.03])b.add(mesh(box(.9,.06,.03),BLK,-.4,1.35,z));
  for(const sz of[-1,1])b.add(svOn(svRoundel(.48),V(-4.15,.98,sz*1.15),V(0,0,sz),V(0,1,0)));/* three crowns (issue 111) */
  for(const sz of[-1,1])svPut(b,CS,.09,V(-5.95,.95,sz*1.037),V(-.1946,0,sz),V(0,1,0));/* the call number on the tail's sides (issue 114) */
  /* four crane legs: a heavy strut from the body's corner out and down to a knee, a lighter brace from further in, twin wheels.
     They fold back along the belly in flight and come down before a pickup and at service (Magnus 21 okt): each leg is the
     upper strut turning at the hip (U), the knee with the lower strut and the wheels turning at the knee (K) and the brace (B),
     built in the down pose; krokLegs sets the pose */
  g.userData.legs=[];g.userData.legDef=[];
  for(const[hx,bx,fx]of[[4.0,2.3,5.2],[-4.3,-2.6,-5.5]])for(const s of[-1,1]){const hip=V(hx,.12,s*.95),dU=V(fx-hx,-1.92,s*1.3);
    b.add(mesh(box(.7,.36,.5),DK,hx,.08,s*.95));
    const U=new THREE.Group();U.position.copy(hip);const us=mesh(box(.32,dU.length(),.32),DK);us.position.copy(dU).multiplyScalar(.5);us.quaternion.setFromUnitVectors(V(0,1,0),dU.clone().normalize());U.add(us);b.add(U);
    const K=new THREE.Group();K.position.copy(hip).add(dU);K.add(mesh(box(.4,.4,.4),DK));const ls=mesh(box(.26,.6,.26),DK,0,-.3,s*.05);ls.rotation.x=s*.16;K.add(ls);K.add(mesh(box(.2,.2,.62),DK,0,-.6,s*.1));
    for(const dz of[-.21,.21]){const w=mesh(cyl(.45,.45,.26,16),BLK,0,-.6,s*.1+dz);w.rotation.x=PI/2;K.add(w);const hb=mesh(cyl(.17,.17,.28,10),MET,0,-.6,s*.1+dz);hb.rotation.x=PI/2;K.add(hb);}b.add(K);
    const B=new THREE.Group();B.add(mesh(box(.16,1,.16),DK,0,0,0));b.add(B);
    // folded: the upper strut lies back along the belly just outside the body, the lower strut and the wheels turned back behind it
    const qU=new THREE.Quaternion().setFromUnitVectors(dU.clone().normalize(),V(-1,-.05,s*.2).normalize()),qK=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-PI/2);
    g.userData.legs.push(U,K,B);g.userData.legDef.push({U,K,B,hip,dU,qU,qK,bA:V(bx,.12,s*.8)});}
  krokLegs(g.userData,1);
  // the winch frame under the belly over the swing point, and the lamp under the nose
  b.add(mesh(box(1.4,.12,.4),DK,-.6,.48,0));b.add(mesh(box(.6,.2,.6),DK,-.6,.36,0));b.add(mesh(box(.5,.2,.5),R3.lampMat,6.0,-.45,0));
  /* the wire hangs from a swing point under the winch (decided 19 okt, issue 49): wire, hook and load swing together. The hook is
     a crane hook: a sheave block, a short shank and an open hook, KROK_HOOK_H long from the wire to the bite */
  /* the winch sits right over the swing point, so the wire leaves it with no gap (prov 19 okt) */const sw=new THREE.Group();sw.position.y=-.35;g.add(sw);g.userData.sw=sw;
  const hook=new THREE.Group();hook.add(mesh(box(.55,.75,.36),mat(0xe8b224),0,-.42,0));/* the sheave block stays yellow, for contrast (Magnus 1 nov, issue 112) */for(const z of[-.19,.19])hook.add(mesh(box(.42,.55,.04),DK,0,-.42,z));
  hook.add(mesh(cyl(.06,.06,.4,6),MET,0,-.98,0));const bite=mesh(new THREE.TorusGeometry(.26,.07,5,12,PI*1.4),DK,0,-1.38,0);bite.rotation.z=PI/2;hook.add(bite);
  hook.position.y=-5;hook.visible=false;sw.add(hook);g.userData.hook=hook;
  const cable=mesh(cyl(.06,.06,5,4),mat(0x222222),0,-2.5,0);cable.visible=false;sw.add(cable);g.userData.cable=cable;
  return sh(bake(g,true));}
/* the big call number on the roof, to be read from the drone */
function lvRoof(g,u){const q=new THREE.Group();svPut(q,svCall(u),.12,new THREE.Vector3(1.12+LV.off[0],2.263+LV.off[1],0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,-1));const m=sh(bake(q,true));for(const c of[...m.children])g.add(c);return g;}
/* ================= the stage ================= */
const KB={on:new Set(['a','b','c']),names:{a:'Before',b:'Before, painted',c:'In the game now'},m:{},scene:'ground',legs:1,spin:true,ang:0};
const kbTri=g=>{let t=0,d=0;g.traverse(o=>{if(o.isMesh&&o.visible){d++;t+=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;}});return[Math.round(t),d];};
function kbBuild(){for(const k in KB.m)R3.scene.remove(KB.m[k]);lvPaint(R3.renderer);const mk=n=>({kind:'krok',num:n,color:'#e2b84a'}),A=krokOld(mk(1)),B=krokOld(mk(2)),C=mkUnitMesh(mk(3));lvRoof(B,mk(2));lvDress(B);KB.m={a:A,b:B,c:C};KB.tri={a:kbTri(A),b:kbTri(B),c:kbTri(C)};for(const k in KB.m)R3.scene.add(KB.m[k]);KB.sk=unitSkin().key;if(KB.info)kbInfo();}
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
function kbSync(){if(!KB.p)return;for(const k in KB.nB)KB.nB[k].setAttribute('aria-pressed',String(KB.on.has(k)));for(const k in KB.sB)KB.sB[k].setAttribute('aria-pressed',String(KB.scene===k));for(const k in KB.oB)KB.oB[k].checked=LV.opt[k]??true;if(KB.tI){KB.tI.value=G.tod;KB.tO.textContent=String(Math.floor(G.tod)).padStart(2,'0')+':'+String(Math.floor(G.tod%1*60)).padStart(2,'0');}}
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
  const tog=(k,n)=>kbEl('label',{},KB.oB[k]=kbEl('input',{type:'checkbox',id:'kb-'+k,on:{change:e=>{LV.opt[k]=e.target.checked;if(k==='rel')LV.uLr.value=+(LV.opt.rel??1);else if(k==='sheen')LV.uLs.value=+(LV.opt.sheen??1);else kbBuild();}}}),n);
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
/* a picture for the builder's sheet: o = {scene, on:'abc', cam:{R,yaw,pit}, focus, opt, legs: 1 down to 0 folded} */
globalThis.__KBstill=o=>{KB.still=true;if(!KB.p)kbPanel();if(paneCam.parentElement!==KB.stage)KB.stage.appendChild(paneCam);KB.stage.style.inset='0';KB.p.hidden=true;fitPanes();if(o.opt){Object.assign(LV.opt,o.opt);kbBuild();}LV.uLr.value=+(LV.opt.rel??1);LV.uLs.value=+(LV.opt.sheen??1);KB.on=new Set((o.on||'abc').split(''));kbScene(o.scene);
  if(o.focus)KB.focus=o.focus;if(o.cam){const s=kbSpot().t;if(o.cam.R)KB.orb.R=o.cam.R;if(o.cam.yaw!=null)KB.orb.yaw=o.cam.yaw+s;if(o.cam.pit!=null)KB.orb.pit=o.cam.pit;}if(o.ang!=null)KB.ang=o.ang;if(o.legs!=null)KB.legs=o.legs;for(let i=0;i<2;i++){LK.cut=true;LK.shT=-1e9;kbStep(.016);}return glC.toDataURL('image/jpeg',.92);};
/* what a still cannot show: how much the picture flickers while the camera pans by a quarter of a pixel or so a frame (a pixel that goes up and down again, by
   1000, over the middle of the picture), and how long a picture takes, each model alone in the same place */
globalThis.__KBmeasure=(o,n)=>{const cv=document.createElement('canvas'),W=cv.width=glC.width,H=cv.height=glC.height,g=cv.getContext('2d',{willReadFrequently:true}),out={},B=o.box||[.3,.25,.7,.75],x0=W*B[0]|0,y0=H*B[1]|0,w=W*(B[2]-B[0])|0,h=H*(B[3]-B[1])|0,pn=performance.now;
  for(const k of['a','b','c']){__KBstill({...o,on:k});let t=pn.call(performance);performance.now=()=>t;const F=[];try{for(let i=0;i<n;i++){t+=33;KB.orb.yaw+=.00027;kbStep(.033);g.drawImage(glC,0,0);const d=g.getImageData(x0,y0,w,h).data,f=new Float32Array(w*h);for(let q=0;q<f.length;q++)f[q]=(d[q*4]*.21+d[q*4+1]*.72+d[q*4+2]*.07)/255;F.push(f);}}finally{performance.now=pn;}
    let s=0;for(let q=0;q<w*h;q++)for(let i=1;i<n-1;i++){const a=F[i][q]-F[i-1][q],b=F[i+1][q]-F[i][q];if(a*b<0)s+=Math.min(Math.abs(a),Math.abs(b));}out[k]={flicker:+(s/(w*h)/(n-2)*1000).toFixed(3),ms:[]};}
  const gl=R3.renderer.getContext(),px=new Uint8Array(4);for(let i=0;i<36;i++)for(const k of i%2?['a','b','c']:['c','b','a']){KB.on=new Set([k]);kbPlace();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();for(let q=0;q<4;q++)drawMain(R3.scene,R3.cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>3)out[k].ms.push((performance.now()-t)/4);}
  for(const k in out)out[k].ms=+out[k].ms.sort((a,b)=>a-b)[out[k].ms.length>>1].toFixed(2);return out;};
globalThis.__KB=KB;globalThis.__LV=LV;

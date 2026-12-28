/* ================= VARG'S PAINT BENCH (issue 344, built by proto/vargpaint.js from this file and index.html) =================
   Three VARG side by side in the real game's light: the VARG before 28 Dec (01B, Magnus's design, issue 110), the same one with the game's paint, and the game's VARG
   now. The paint (VG, vg...) and the model (mkVarg) are the game's own in index.html; the old model and the stage are here. */
/* ---------- the VARG before 28 Dec ---------- */
const VARG_OLD={};
/* the skirt's centre line seen from above: a blunt bow with cut corners, straight sides, rounded stern; points about every step m */
function vPlan(step){const half=[[4.4,0],[4.4,1.55],[3.3,3.15]],r=.85,pts=[];
  for(let a=0;a<=4;a++){const t=a/4*PI/2;half.push([-3.6-Math.sin(t)*r,3.15-r+Math.cos(t)*r]);}
  half.push([-4.45,0]);const full=half.concat(half.slice(1,-1).reverse().map(([x,z])=>[x,-z]),[half[0]]);
  for(let i=0;i<full.length-1;i++){const[x0,z0]=full[i],[x1,z1]=full[i+1],L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/step));for(let j=0;j<n;j++)pts.push([x0+(x1-x0)*j/n,z0+(z1-z0)*j/n]);}
  return pts;}
/* the skirt: a tube swept along the plan, pinched at every joint so that it reads as inflated segments (the inside is never seen) */
function vSkirt(){const pl=vPlan(1.3),N=pl.length,pr=[[-.3,.06],[.26,0],[.48,.5],[.2,1.06],[-.4,1.12]],P=[],mid=[];
  const at=(i,half)=>{const a=pl[i%N],b=pl[(i+1)%N],p=half?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a,pa=pl[(i-1+N)%N],t=half?[b[0]-a[0],b[1]-a[1]]:[b[0]-pa[0],b[1]-pa[1]],l=Math.hypot(t[0],t[1]);
    let nx=t[1]/l,nz=-t[0]/l;if(nx*p[0]+nz*p[1]<0){nx=-nx;nz=-nz;}const k=half?1:.76;
    return{c:new THREE.Vector3(p[0],.56,p[1]),q:pr.map(([o,y])=>{const oo=o>0?o*k:o;return new THREE.Vector3(p[0]+nx*oo,y,p[1]+nz*oo);})};};
  const ring=[];for(let i=0;i<N;i++){ring.push(at(i,false),at(i,true));}
  for(let s=0;s<ring.length;s++){const A=ring[s],B=ring[(s+1)%ring.length];for(let k=0;k<pr.length-1;k++){P.push(A.q[k],B.q[k],B.q[k+1],A.q[k],B.q[k+1],A.q[k+1]);mid.push(A.c,A.c);}}
  return{geo:vFaces(P,i=>mid[i]),plan:pl};}
function mkVargOld(g,u,SK,CS){const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
    // VARG 01B (Magnus design 1 nov, issue 110): a faceted hull with a low spine and a wedge bow, a segmented skirt, a bigger faceted
    // turret with a long gun and a slotted muzzle brake, two ducted fans on grey mounts with rudders behind, a stern with a hatch, grilles,
    // tail lamps and towing eyes; the unit's colour on the panels on the bow, the chamfers and the turret roof; the hull in the season's tone
    const HULL=mat(SK.a),HULL2=mat(SK.b),RING=mat(SK.c),DK=mat(0x232629),GR=mat(0x3b4046),SKIRT=mat(0x1b1c1e),T=mat(u.color),GUN=mat(0x4e565d);
  if(!VARG_OLD.skirt){const s=vSkirt();VARG_OLD.skirt=s.geo;const sh=new THREE.Shape(s.plan.map(([x,z])=>new THREE.Vector2(x,z)));VARG_OLD.deck=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false});VARG_OLD.deck.rotateX(PI/2);VARG_OLD.deck.translate(0,1.08,0);
    /* the hull: sides, chamfered top edges and a low spine, running down into a wedge bow whose lower corners are cut back (its top stays flat, so the panels lie on it) */
    const M=[[-2.35,1.05],[-2.35,1.75],[-1.75,2.25],[0,2.4],[1.75,2.25],[2.35,1.75],[2.35,1.05]],Nb=[[-2.05,1.05,-.45],[-2.05,1.3,-.45],[-1.55,1.5],[0,1.72],[1.55,1.5],[2.05,1.3,-.45],[2.05,1.05,-.45]];
    VARG_OLD.hull=vLoft([[-3.95,M],[2.4,M],[4.3,Nb]]);
    /* the turret: wider at the hips than at the roof, a wedge face forward; built around the gun's height (y=0) */
    const Tr=[[-1.15,-.42],[-1.35,.05],[-.95,.5],[.95,.5],[1.35,.05],[1.15,-.42]],Tf=[[-.75,-.38],[-.85,0],[-.5,.28],[.5,.28],[.85,0],[.75,-.38]];
    VARG_OLD.tur=vLoft([[-2.0,Tr],[.75,Tr],[1.75,Tf]]);
    /* the fans' mounts: grey, faceted, from the hull side up along the outside of each ring, the front edge raked */
    const Fr=[[1.9,2.05],[2.4,1.6],[2.78,2.9],[2.52,3.25],[2.2,2.95]],Ff=[[2.0,2.05],[2.4,1.65],[2.7,2.45],[2.5,2.7],[2.3,2.5]];
    VARG_OLD.fair=[1,-1].map(sz=>vLoft([[-3.75,Fr.map(([z,y])=>[sz*z,y])],[-3.15,Fr.map(([z,y])=>[sz*z,y])],[-2.7,Ff.map(([z,y])=>[sz*z,y])]]));
    const L=new THREE.LatheGeometry([[1.0,-.28],[1.2,-.28],[1.2,.28],[1.0,.28],[1.0,-.28]].map(([r,y])=>new THREE.Vector2(r,y)),14);L.rotateZ(PI/2);VARG_OLD.duct=L;}
  slingLugs(g,[[2,2.25,1.7],[2,2.25,-1.7],[-2.65,2.6,1.62],[-2.65,2.6,-1.62]]);/* on the upper chamfers ahead of the turret and on the engine deck */
  g.add(new THREE.Mesh(VARG_OLD.skirt,SKIRT));g.add(new THREE.Mesh(VARG_OLD.deck,mat(0x2a2c2f)));g.add(new THREE.Mesh(VARG_OLD.hull,HULL));
  /* lamps in dark housings low on the bow, turned with its edge */
  for(const sz of[-1,1]){const hs=mesh(box(.3,.3,.8),DK,4.2,1.24,sz*1.3),lp=mesh(box(.06,.13,.6),R3.lampMat,4.36,1.25,sz*1.3);g.add(hs);g.add(lp);}
  /* the unit's colour: two panels on the bow slope and one on each upper chamfer */
  for(const sz of[-1,1]){const p=onFace(mesh(box(1.25,.05,.85),T),[2.4,2.4,0],[2.4,2.25,sz*1.75],[4.3,1.72,0],3.3,sz*.95);g.add(p);
    g.add(onFace(mesh(box(1.7,.05,.5),T),[0,2.25,sz*1.75],[0,1.75,sz*2.35],[2,2.25,sz*1.75],1.1,sz*2.05));
    g.add(mesh(box(1.1,.26,.06),DK,-.2,1.5,sz*2.37));g.add(mesh(box(.5,.18,.06),GR,1.2,1.45,sz*2.37));
    const fl=svFlag(.6,sz);fl.position.set(-1.55,1.46,sz*2.362);g.add(fl);/* the Swedish flag (issue 111) */}
  /* the stern (Magnus 1 nov: not one flat face): an access hatch with a handle, a vent grille with a slat each side, tail lamps
     at the corners, a dark rubbing strip along the foot with two towing eyes */
  {const X=-3.95,RED=mat(0xb8382a);g.add(mesh(box(.08,.62,1.1),HULL2,X-.03,1.62,0));g.add(mesh(box(.06,.06,.5),DK,X-.08,1.72,0));
    for(const sz of[-1,1]){g.add(mesh(box(.06,.36,1.05),DK,X-.02,1.5,sz*1.4));g.add(mesh(box(.04,.07,.95),GR,X-.05,1.5,sz*1.4));
      g.add(mesh(box(.06,.14,.34),RED,X-.02,1.62,sz*2.1));g.add(mesh(box(.14,.12,.16),DK,X-.24,1.12,sz*.75));}
    g.add(mesh(box(.22,.16,4.5),DK,X-.08,1.13,0));}
  /* the engine deck behind the turret, and the fans' base */
  g.add(mesh(box(1.7,.36,3.6),HULL2,-1.95,2.42,0));g.add(mesh(box(1.1,.5,4.4),GR,-3.3,2.45,0));
  for(const sz of[-1,1]){g.add(mesh(cyl(.035,.035,2.1,4),DK,-2.3,3.55,sz*1.25));g.add(mesh(box(.2,.12,.2),DK,-2.3,2.62,sz*1.25));}
  /* two ducted fans on the base: ring, six pitched blades, hub with spinner, a post between them, two rudders behind each (no outboard pylons, Magnus 1 nov).
     The blades turn, about one and a half turns a second, slow enough to be seen turning (Magnus 1 nov: the fans stood still) */
  const FY=3.25;
  for(const sz of[-1,1]){const z=sz*1.4;g.add(mesh(VARG_OLD.duct,RING,-3.3,FY,z));const fan=new THREE.Group();fan.position.set(-3.3,FY,z);fan.rotation.x=sz>0?0:.5;g.add(fan);(g.userData.spin||(g.userData.spin=[])).push([fan,'x',10]);
    for(let i=0;i<6;i++){const a=i/6*2*PI,arm=new THREE.Group();arm.rotation.x=a;const bl=mesh(box(.08,.82,.32),DK,0,.58,0);bl.rotation.y=.45;arm.add(bl);fan.add(arm);}
    const hub=mesh(cyl(.24,.24,.5,8),GR,-3.3,FY,z);hub.rotation.z=PI/2;g.add(hub);const sp=mesh(cyl(.02,.24,.32,8),GR,-2.9,FY,z);sp.rotation.z=-PI/2;g.add(sp);
    for(const dz of[-.45,.45]){g.add(mesh(box(.6,1.7,.07),DK,-3.86,FY-.05,z+dz));}}
  for(const f of VARG_OLD.fair)g.add(new THREE.Mesh(f,HULL2));
  g.add(mesh(box(.6,1.5,.32),GR,-3.3,3.1,0));
  /* the turret on its ring: sensor block, roof panel, commander's sight, mantlet, long gun with a slotted muzzle brake, aerial */
  const tur=new THREE.Group();tur.position.set(.15,2.82,0);
  tur.add(mesh(cyl(1.0,1.05,.2,10),GR,-.2,-.42,0));tur.add(new THREE.Mesh(VARG_OLD.tur,HULL));
  tur.add(mesh(box(.8,.62,.55),DK,-1.45,.12,1.35));tur.add(mesh(box(1.1,.06,.9),T,-.6,.53,.3));
  tur.add(mesh(cyl(.3,.32,.32,10),DK,-.85,.65,-.55));tur.add(mesh(box(.08,.1,.3),R3.lampMat,-.57,.71,-.55));
  tur.add(mesh(box(.7,.58,.95),DK,1.9,.02,0));const bar=mesh(cyl(.16,.19,3.9,8),GUN,4.1,0,0);bar.rotation.z=PI/2;tur.add(bar);
  tur.add(mesh(box(.6,.36,.44),DK,6.1,0,0));for(const dx of[-.14,.14])tur.add(mesh(box(.08,.38,.46),GR,6.1+dx,0,0));
  tur.add(mesh(cyl(.025,.025,1.7,4),DK,-1.6,1.35,-.85));
  /* the call number on the turret's two sloping sides (issue 114), turned with it */
  for(const sz of[-1,1])svPut(tur,CS,.1,v3(.05,.275,sz*1.15),v3(0,.664,sz*.747),v3(0,1,0));
  g.add(tur);g.userData.tur=tur;}
/* ================= the stage ================= */
const KB={on:new Set(['a','b','c']),names:{a:'Before',b:'Before, painted',c:'In the game now'},m:{},scene:'ground',aim:.35,spin:true,ang:0};
const kbTri=g=>{let t=0,d=0;g.traverse(o=>{if(o.isMesh&&o.visible){d++;t+=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;}});return[Math.round(t),d];};
/* the old VARG as the game built it (mkUnitMesh's last step): merged, with its shadow on the ground, at 0.8 */
function vargOld(u,paint){const g=new THREE.Group();mkVargOld(g,u,unitSkin(),svCall(u));const r=sh(bake(g,true));if(paint)vgDress(r,vPlan(1.3));contactShadow(r,.02-HOVER_Y);r.scale.setScalar(.8);return r;}
function kbBuild(){for(const k in KB.m)R3.scene.remove(KB.m[k]);vgPaint(R3.renderer);const mk=n=>({kind:'tank',num:n,color:TYPES.tank.color||'#6f8fb8',heading:0,turret:0}),us=G.units.find(u=>u.kind==='tank'),q=n=>({...mk(n),color:us?us.color:KB.col||(KB.col=__BH.makeUnit('tank',0,0).color)}),C=mkUnitMesh(q(3)),A=vargOld(q(1)),B=vargOld(q(2),true);KB.m={a:A,b:B,c:C};KB.tri={a:kbTri(A),b:kbTri(B),c:kbTri(C)};for(const k in KB.m)R3.scene.add(KB.m[k]);KB.sk=unitSkin().key;if(KB.info)kbInfo();}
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

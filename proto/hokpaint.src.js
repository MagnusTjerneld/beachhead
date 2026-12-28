/* HÖK's paint bench (issue 346): the HÖK before 28 Dec, the same one with the game's paint, and the game's HÖK now, side by side in the real game's light. The paint
   (HG, hk...) and the model (mkHok) are the game's own in index.html; the old model and the stage are here. */
/* ---------- the HÖK before 28 Dec ---------- */
function mkHokOld(g,u,SK,CS){const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
    // HÖK 04B (Magnus's concept, 24 okt; the HÖK before it, a delta body with skids, is kept in proto/modeller.html): a flying wing,
    // a slim faceted body with a dark nose and a low ridge along its back, a thin delta wing out to two six-blade fans in slim ducts at
    // the tips, two fins in a V. Four robots on pylons under the wings that go one by one as they are fired, the gun in the sensor ball
    // under the nose. Four short legs fold into the belly in flight and come out when she stands (userData.legs). White lamps on the
    // nose and the ducts, the strips along the back and on the wings in the side's colour. Each robot is a group of four painted
    // pieces that bake() merges by the corners' colours into one draw call, so the four can still go one by one
    const body=SK.a,M=mat(body),M2=mat(SK.c),/* the season's tone (issue 112) */K=mat(0x1c2026),PL=mat(0x8d969e),
      WH=new THREE.MeshBasicMaterial({color:0xf4f6f8}),TC=new THREE.MeshBasicMaterial({color:u.color}),b=new THREE.Group();b.scale.setScalar(1.3);g.add(b);
    g.userData.spin=[];g.userData.rockets=[];g.userData.legs=[];g.userData.ducts=[];
    // a side profile extruded to its width with flat chamfers; taper narrows it towards one end (as KROK's)
    const facet=(pts,depth,bev,taper)=>{const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);
      const ge=new THREE.ExtrudeGeometry(s,{depth:depth-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:1,curveSegments:1});ge.translate(0,0,-(depth-2*bev)/2);
      if(taper){const p=ge.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*taper(p.getX(i)));ge.computeVertexNormals();}return ge;};
    // a plan view (x forward, z out) extruded downwards to a thickness, for the wing
    const plan=(pts,th,bev)=>{const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);
      const ge=new THREE.ExtrudeGeometry(s,{depth:th-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:1,curveSegments:1});ge.rotateX(PI/2);ge.translate(0,-bev,0);return ge;};
    // the body, narrowing to the nose and a little to the tail; the nose's tip dark; the ridge along the back
    const bt=x=>x>.7?1-.55*(x-.7)/1.3:x<-1?1-.35*(-1-x)/.55:1;
    b.add(mesh(facet([[1.5,.15],[.9,.23],[-.4,.26],[-1.2,.2],[-1.55,.08],[-1.55,-.06],[-.6,-.13],[1,-.13],[1.5,-.08]],.62,.1,bt),M));
    b.add(mesh(facet([[1.5,.16],[1.55,.15],[2,0],[1.62,-.07],[1.5,-.08]],.62,.1,bt),K));
    b.add(mesh(facet([[1.05,.2],[.6,.31],[-.95,.29],[-1.3,.19]],.26,.05),M2));b.add(mesh(box(.75,.03,.07),TC,0,.365,0));b.add(mesh(box(.12,.035,.3),K,-.55,.355,0));
    for(const sz of[-1,1]){
      // the thin wing out to the duct, with dark joints and lighter plates on top and a strip in the side's colour
      b.add(mesh(plan([[1,.3*sz],[-.05,1.25*sz],[-.42,1.86*sz],[-1,1.9*sz],[-1.05,1.3*sz],[-.85,.3*sz]],.1,.025),M,0,.09,0));
      b.add(mesh(box(.46,.1,.28),M,-.72,.05,sz*1.82));
      b.add(mesh(box(1.2,.025,.12),K,-.38,.1,sz*1));b.add(mesh(box(.74,.025,.11),K,-.65,.1,sz*1.58));
      b.add(mesh(box(.28,.02,.2),PL,-.42,.098,sz*.72));b.add(svOn(svRoundel(.2),new THREE.Vector3(-.5,.092,sz*1.3),new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0)));/* three crowns (issue 111) */
      const st=mesh(box(.42,.025,.06),TC,.05,.104,sz*.62);st.rotation.y=sz*.65;b.add(st);
      // the duct: a slim faceted ring band, two struts to the motor, the fan under a light hub cap, and three lamps round its outside
      /* the duct turns about its axis across the wing, forward as she flies forward and back as she backs (decided 24 okt, Magnus: the
         air went straight down whatever she did); built round its own pivot (dk, userData.ducts), baked on its own */
      const cx=-.72,cz=sz*2.55,dk=new THREE.Group();dk.position.set(cx,.05,cz);b.add(dk);g.userData.ducts.push(dk);
      const ds=new THREE.Shape();ds.absarc(0,0,.76,0,TAU,false);const hole=new THREE.Path();hole.absarc(0,0,.65,0,TAU,true);ds.holes.push(hole);
      const dg=new THREE.ExtrudeGeometry(ds,{depth:.17,bevelEnabled:false,curveSegments:18});dg.rotateX(PI/2);dg.translate(0,.085,0);dk.add(mesh(dg,M,0,0,0));
      dk.add(mesh(cyl(.09,.07,.18,8),K,0,-.05,0));for(const dx of[-1,1])dk.add(mesh(box(.56,.035,.05),K,dx*.38,-.06,0));
      const fan=rotor(6,.58,.17,0x22282e);fan.position.set(0,.02,0);dk.add(fan);dk.add(mesh(new THREE.SphereGeometry(.1,8,4,0,TAU,0,PI/2),PL,0,.07,0));/* the hub cap stands still, round as it is, and goes in with the duct */g.userData.spin.push([fan,'y',sz*14]);
      for(const a of[90,30,150]){const t=sz*a*PI/180,l=mesh(box(.03,.05,.32),WH,Math.cos(t)*.765,.02,Math.sin(t)*.765);l.rotation.y=-t;dk.add(l);}
      // the fins in a V, dark at the tips
      const fin=new THREE.Group();fin.position.set(0,.22,sz*.15);fin.rotation.x=sz*.5;b.add(fin);
      /* the call number up the fin's outer face, read from below (issue 114) */svPut(fin,CS,.042,v3(-1.33,.27,sz*.03),v3(0,0,sz),v3(-sz,0,0));
      fin.add(mesh(facet([[-.92,0],[-1.28,.58],[-1.58,.58],[-1.52,0]],.06,.02),M));fin.add(mesh(facet([[-1.25,.5],[-1.3,.64],[-1.6,.64],[-1.58,.5]],.07,.02),K));
      // the lamps on the nose's sides
      const nl=mesh(box(.2,.04,.03),WH,1.72,.02,sz*.2);nl.rotation.y=sz*.45;b.add(nl);
      // the robots, two under each wing on short pylons
      for(const[rx,rz]of[[-.22,.85],[-.5,1.4]]){b.add(mesh(box(.46,.08,.05),K,rx,-.03,sz*rz));const rk=new THREE.Group();rk.position.set(rx+.02,-.12,sz*rz);rk.rotation.z=PI/2;
          /* painted, the shape one cylinder: the nose in the side's colour, a black band, the light grey body, a dark tail (-y forward) */
          for(const[y0,y1,c]of[[-.45,-.265,u.color],[-.265,-.185,0x16191c],[-.185,.305,0xd8dde0],[.305,.45,0x2a2e33]])rk.add(mesh(cyl(.065,.065,y1-y0,6),mat(c),0,(y0+y1)/2,0));
          b.add(rk);g.userData.rockets.push(rk);}
      // the legs, two a side, folded into the belly along the body (the angle given) and straight down when out
      for(const[lx,f]of[[.85,-1],[-.95,1]]){const lp=new THREE.Group();lp.position.set(lx,-.05,sz*.24);lp.add(mesh(box(.07,.48,.07),K,0,-.24,0));lp.add(mesh(box(.22,.04,.13),K,0,-.49,0));
        b.add(lp);g.userData.legs.push([lp,f*PI/2]);lp.rotation.z=f*PI/2;}
    }
    // the sensor ball with the gun's short barrel, the lamp under the nose
    b.add(mesh(new THREE.SphereGeometry(.14,8,6),mat(0x111418),1.2,-.2,0));const mg=mesh(cyl(.03,.03,.3,5),mat(0x111418),1.38,-.22,0);mg.rotation.z=PI/2;b.add(mg);
    b.add(mesh(box(.24,.06,.22),R3.lampMat,.75,-.23,0));
}
/* ================= the stage ================= */
const KB={on:new Set(['a','b','c']),names:{a:'Before',b:'Before, painted',c:'In the game now'},m:{},scene:'ground',lean:0,legs:1,spin:true,ang:0};
const kbTri=g=>{let t=0,d=0;g.traverse(o=>{if(o.isMesh&&o.visible){d++;t+=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;}});return[Math.round(t),d];};
/* the old HÖK as the game built it (mkUnitMesh's last step) */
function hokOld(u,paint){const g=new THREE.Group();mkHokOld(g,u,unitSkin(),svCall(u));const r=sh(bake(g,true));return paint?hkDress(r):r;}
function kbBuild(){for(const k in KB.m)R3.scene.remove(KB.m[k]);hkPaint(R3.renderer);const col=KB.col||(KB.col=__BH.makeUnit('drone',0,0).color),mk=n=>({kind:'drone',num:n,color:col,ammo:4,heading:0}),A=hokOld(mk(1)),B=hokOld(mk(2),true),C=mkUnitMesh(mk(3));KB.m={a:A,b:B,c:C};KB.tri={a:kbTri(A),b:kbTri(B),c:kbTri(C)};for(const k in KB.m)R3.scene.add(KB.m[k]);KB.sk=unitSkin().key;if(KB.info)kbInfo();}
/* a flat open place near the landing beach, 60 m long */
function kbSpot(){if(KB.at)return KB.at;const L=WORLD.landing,sv=new THREE.Vector3();sunVec(doyOf(6,10),10,sv);const az=Math.atan2(sv.z,sv.x),stuff=[];for(const k of['trees','walls','bushes','junipers','ridgeStones','coastStones'])for(const q of WORLD[k]||[])if(Math.abs(q.x-L.x)<520&&Math.abs(q.y-L.y)<520)stuff.push([q.x,q.y,k==='trees'?2:1]);for(const k in WORLD.decor)if(Array.isArray(WORLD.decor[k]))for(const q of WORLD.decor[k])if(q&&q.x!=null)stuff.push([q.x,q.y,12]);
  let best=null;for(let r=0;r<420;r+=18)for(let i=0;i<Math.max(1,Math.round(r/3));i++){const a=i/Math.max(1,Math.round(r/3))*TAU,x=L.x+Math.cos(a)*r,y=L.y+Math.sin(a)*r;if(heightAt(x,y)<1.4)continue;const near=stuff.filter(q=>Math.abs(q[0]-x)<62&&Math.abs(q[1]-y)<62);
    for(let k=0;k<8;k++){const t=k/8*TAU,c=Math.cos(t),n=Math.sin(t);let lo=1e9,hi=-1e9;for(let s=-30;s<=30;s+=10)for(let w=-30;w<=10;w+=10){const h=heightAt(x+c*s-n*w,y+n*s+c*w);lo=Math.min(lo,h);hi=Math.max(hi,h);}if(lo<.6)continue;
      let m=0;for(const q of near){const dx=q[0]-x,dy=q[1]-y,s=dx*c+dy*n,w=-dx*n+dy*c;if(Math.abs(s)<32&&w>-42&&w<13)m+=q[2];}const v=(hi-lo)*2.5+m*1.2+r*.004+(1-Math.cos(t-PI/2-az-.6))*9;if(!best||v<best.v)best={x,y,t,v};}}return KB.at=best;}
const KBS={ground:['On the ground, morning','07-10','10:00',25,{R:19,yaw:-1.5,pit:.24}],close:['Close up','07-10','10:00',25,{R:8,yaw:-1.35,pit:.3,one:1}],below:['In the air, from below','07-10','10:30',40,{R:19,yaw:-1.5,pit:-.42,air:1}],air:['In the air, from beside','07-10','10:30',40,{R:19,yaw:-1.5,pit:.12,air:1}],drone:['From the drone','07-10','13:00',35,{R:55,yaw:-1.5,pit:.85}],top:['Close, from above','07-10','10:00',25,{R:9,yaw:-1.5,pit:1.05,one:1}],low:['Low morning sun','07-10','07:30',30,{R:19,yaw:-1.6,pit:.16}],stern:['From behind','07-10','10:00',25,{R:9,yaw:1.5,pit:.3,one:1}],grey:['Grey October day','10-20','12:00',100,{R:19,yaw:-1.5,pit:.24}],winter:['Winter','01-20','11:30',30,{R:19,yaw:-1.5,pit:.24}],night:['Night','09-15','23:30',30,{R:19,yaw:-1.5,pit:.24}]};
function kbScene(id){const S=KBS[id];KB.scene=id;const[m,d]=S[1].split('-').map(Number),[h,mi]=S[2].split(':').map(Number);G.doy=doyOf(m-1,d);G.tod=h+mi/60;CLOUD.force=S[3]/100;const v=S[4];KB.air=!!v.air;KB.legs=v.air?0:1;KB.orb={R:v.R,yaw:v.yaw+kbSpot().t,pit:v.pit,t:new THREE.Vector3()};KB.focus=v.one?(KB.on.has('c')?'c':[...KB.on][0]):null;LK.cut=true;LK.shT=-1e9;KB.snap=3;kbSync();}
function kbPlace(){const s=kbSpot(),on=[...KB.on],n=on.length,gap=n>1?10.4:0;KB.pos={};for(const k in KB.m){const g=KB.m[k],i=on.indexOf(k);g.visible=i>=0;if(i<0)continue;const o=((n-1)/2-i)*gap,x=s.x+Math.cos(s.t)*o,z=s.y+Math.sin(s.t)*o,q=s.t-PI*.5+.85;/* the nose towards the camera, a quarter turned */let y=0;for(const[a,b]of[[0,0],[1.1,.3],[1.1,-.3],[-1.2,.3],[-1.2,-.3]])y=Math.max(y,groundY(x+Math.cos(q)*a-Math.sin(q)*b,z+Math.sin(q)*a+Math.cos(q)*b));
    g.position.set(x,y+(KB.air?11:.73),z);g.rotation.set(0,-q,KB.air?-.04:0);KB.pos[k]=g.position;for(const d of g.userData.ducts)d.rotation.z=-KB.lean;for(const[l,a]of g.userData.legs)l.rotation.z=a*(1-KB.legs);for(const[r,,w]of g.userData.spin)r.rotation.y=KB.ang*Math.sign(w);}
  if(KB.focus&&!KB.pos[KB.focus])KB.focus=on[0];const t=KB.focus?KB.pos[KB.focus]:null;KB.orb.t.set(t?t.x:s.x,(t?t.y:Object.values(KB.pos)[0].y)+.15,t?t.z:s.y);}
/* a phone held upright has room for one at a time */
const kbSlim=()=>KB.stage.clientWidth<KB.stage.clientHeight*1.15;
function kbCam(){if(!KB.still&&KB.on.size>1&&kbSlim()){KB.on=new Set([KB.on.has('c')?'c':[...KB.on][0]]);kbSync();kbPlace();}const o=KB.orb,c=R3.cam,q=Math.cos(o.pit),wide=!KB.focus?(KB.on.size>1?Math.max(1,1.8/c.aspect):Math.max(.6,Math.min(1,.75/c.aspect))):1,R=o.R*wide;if(c.fov!==CAM_FOV){c.fov=CAM_FOV;c.updateProjectionMatrix();}c.up.set(0,1,0);c.position.set(o.t.x+Math.cos(o.yaw)*q*R,o.t.y+Math.sin(o.pit)*R,o.t.z+Math.sin(o.yaw)*q*R);c.position.y=Math.max(c.position.y,groundY(c.position.x,c.position.z)+.8);R3.lookAt.copy(o.t);c.lookAt(o.t);c.updateMatrixWorld();}
function kbStep(dt){if(KB.spin&&KB.air)KB.ang+=dt*14;sync3D(dt);if(KB.sk!==unitSkin().key)kbBuild();kbPlace();for(const k of[...R3.kroks.values(),...R3.units.values()])k.visible=false;R3.scene.traverse(o=>{if(o.isSprite&&!o.material.depthTest)o.visible=false;});/* the map's signs are not part of the comparison */kbCam();updateSky();cloudTick();kbCam();treeCull(R3.cam,true);drawMain(R3.scene,R3.cam);}
function kbFrame(now){const dt=Math.min(.05,(now-(KB.last||now))/1000);KB.last=now;if(!R3)return;if(!KB.p)kbPanel();if(paneCam.parentElement!==KB.stage){KB.stage.appendChild(paneCam);fitPanes();}if(KB.snap>0){KB.snap--;LK.cut=true;LK.shT=-1e9;}kbStep(dt);kbLabels();}
function frame(now){if(!KB.still)requestAnimationFrame(frame);try{kbFrame(now);}catch(err){diagErr('HÖK bench',err);if(KB.msg)KB.msg.textContent='The bench stopped: '+err.message;}}
/* ---------- panel ---------- */
const kbEl=(t,a,...c)=>{const e=document.createElement(t);for(const k in a||{})k==='on'?Object.entries(a.on).forEach(([n,f])=>e.addEventListener(n,f)):k in e?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c.filter(x=>x!=null));return e;};
const _kbv=new THREE.Vector3();
function kbLabels(){const w=KB.stage.clientWidth,h=KB.stage.clientHeight;for(const k in KB.lab){const l=KB.lab[k],p=KB.pos&&KB.on.has(k)&&KB.pos[k];if(!p){l.hidden=true;continue;}_kbv.copy(p);_kbv.y+=2.2;_kbv.project(R3.cam);l.hidden=_kbv.z>1||Math.abs(_kbv.x)>1;l.style.left=(_kbv.x*.5+.5)*w+'px';l.style.top=clamp((.5-_kbv.y*.5)*h,18,h-18)+'px';}}
function kbInfo(){for(const k in KB.nB){const[t,d]=KB.tri[k];KB.nB[k].lastChild.textContent=t.toLocaleString('en')+' triangles, '+d+' draw calls';}KB.info.textContent='The sheet is '+HG.N+' × '+HG.N+' pixels, 5 mm a pixel, drawn in '+Math.round(HG.ms)+' ms. One sheet serves every HÖK.';}
function kbSync(){if(!KB.p)return;for(const k in KB.nB)KB.nB[k].setAttribute('aria-pressed',String(KB.on.has(k)));for(const k in KB.sB)KB.sB[k].setAttribute('aria-pressed',String(KB.scene===k));for(const k in KB.oB)KB.oB[k].checked=HG.opt[k]??true;if(KB.tI){KB.tI.value=G.tod;KB.tO.textContent=String(Math.floor(G.tod)).padStart(2,'0')+':'+String(Math.floor(G.tod%1*60)).padStart(2,'0');}}
function kbPanel(){document.body.classList.add('kb');const st=KB.stage=kbEl('div',{id:'kbStage'});if(TITLE.on)startGame();OP.on=false;$('opStage').hidden=true;setPaused(true);G.activeView='cam';for(const u of G.units)u.offNet=false;
  document.head.appendChild(kbEl('style',{textContent:`body.kb>*:not(#kbStage):not(#kbP){display:none!important}#kbStage{position:fixed;inset:0 340px 0 0;background:#000;overflow:hidden}#kbP,#kbP *{box-sizing:border-box}#kbStage #paneCam{position:absolute;inset:0;width:100%;height:100%;border:0}#kbStage #paneCam>*:not(#cGl){display:none!important}#kbStage #cGl{width:100%;height:100%;touch-action:none;cursor:grab}
  #kbStage .l{position:absolute;z-index:5;transform:translate(-50%,-50%);font:600 15px/1.2 system-ui,sans-serif;color:#fff;background:#10181dcc;padding:5px 10px;border-radius:4px;white-space:nowrap;pointer-events:none;letter-spacing:0;text-transform:none}#kbStage .l[hidden]{display:none}
  #kbP{position:fixed;right:0;top:0;bottom:0;width:340px;background:#10181d;color:#e6ecea;font:15px/1.45 system-ui,sans-serif;overflow-y:auto;padding:16px 16px 28px;letter-spacing:0;text-transform:none}#kbP h2{font:600 20px/1.2 system-ui,sans-serif;margin:0 0 6px;color:#fff}#kbP h3{font:600 15px/1.2 system-ui,sans-serif;margin:20px 0 8px;color:#fff}#kbP p{margin:0 0 8px;color:#b4c0c0;font-size:14px}
  #kbP button{display:block;width:100%;text-align:left;font:15px/1.3 system-ui,sans-serif;background:#26353d;color:#eef3f1;border:0;border-radius:4px;padding:9px 12px;min-height:44px;margin:0 0 6px;cursor:pointer;letter-spacing:0;text-transform:none}#kbP button small{display:block;font-size:13px;opacity:.8}#kbP button:hover{background:#35474f}#kbP button[aria-pressed=true]{background:#d9a522;color:#14191c}#kbP :focus-visible{outline:2px solid #fff;outline-offset:2px}
  #kbP .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}#kbP .g button{margin:0}#kbP label{display:flex;gap:10px;align-items:center;min-height:40px;cursor:pointer}#kbP input[type=checkbox]{width:20px;height:20px;accent-color:#d9a522;margin:0}#kbP input[type=range]{flex:1;min-width:0;accent-color:#d9a522}
  @media(max-width:800px){#kbStage{inset:0 0 48vh 0}#kbP{top:auto;left:0;width:auto;height:48vh}}`}));
  KB.lab={};for(const k in KB.names)st.append(KB.lab[k]=kbEl('div',{className:'l',hidden:true},KB.names[k]));document.body.append(st);new ResizeObserver(()=>{if(!KB.still)fitPanes();}).observe(st);
  const btn=(t,f,s)=>kbEl('button',{type:'button',on:{click:f}},t,s!=null?kbEl('small',{},s):null),P=KB.p=kbEl('div',{id:'kbP',role:'region','aria-label':'HÖK paint bench'});for(const ev of['keydown','keyup','pointerdown','click','wheel','contextmenu'])P.addEventListener(ev,e=>e.stopPropagation());
  KB.nB={};KB.sB={};KB.oB={};KB.info=kbEl('p',{});KB.msg=kbEl('p',{role:'status'});
  const tog=(k,n)=>kbEl('label',{},KB.oB[k]=kbEl('input',{type:'checkbox',id:'kb-'+k,on:{change:e=>{HG.opt[k]=e.target.checked;if(k==='rel')HG.uLr.value=+(HG.opt.rel??1);else if(k==='sheen')HG.uLs.value=+(HG.opt.sheen??1);else kbBuild();}}}),n);
  KB.tO=kbEl('output',{});KB.tI=kbEl('input',{type:'range',id:'kb-tod',min:0,max:23.9,step:.1,'aria-label':'Time of day',on:{input:()=>{G.tod=+KB.tI.value;LK.shT=-1e9;kbSync();}}});
  P.append(kbEl('h2',{},'HÖK: paint and detail'),kbEl('p',{},'Three HÖK in the game\'s own light. Drag to turn, scroll or pinch to zoom. Press 1, 2 or 3 to see one alone in the same place, 4 for all.'),
    ...Object.keys(KB.names).map((k,i)=>KB.nB[k]=btn((i+1)+'. '+KB.names[k],()=>{if(kbSlim())KB.on=new Set([k]);else if(KB.on.has(k)&&KB.on.size>1)KB.on.delete(k);else KB.on=new Set(['a','b','c'].filter(q=>q===k||KB.on.has(q)));kbSync();},'')),
    kbEl('h3',{},'Scenes'),kbEl('div',{className:'g'},...Object.keys(KBS).map(k=>KB.sB[k]=btn(KBS[k][0],()=>kbScene(k)))),kbEl('label',{},'Time',KB.tI,KB.tO),
    kbEl('label',{},'Ducts',kbEl('input',{type:'range',id:'kb-lean',min:-.44,max:.44,step:.02,value:KB.lean,'aria-label':'Lean the ducts',on:{input:e=>{KB.lean=+e.target.value;}}})),
    kbEl('h3',{},'The paint'),tog('camo','Splinter camouflage'),tog('pale','Pale underside'),tog('text','Markings and warning stripes'),tog('wear','Wear and dirt'),tog('rel','Relief in the light'),tog('sheen','Satin sheen'),KB.info,KB.msg);document.body.append(P);
  const cv=glC,pts=new Map(),stop=e=>e.stopImmediatePropagation();cv.addEventListener('pointerdown',e=>{stop(e);cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);},true);
  cv.addEventListener('pointermove',e=>{stop(e);const q=pts.get(e.pointerId);if(!q)return;const o=KB.orb;if(pts.size===2){const[a,b]=[...pts.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]);pts.set(e.pointerId,[e.clientX,e.clientY]);const[c,d]=[...pts.values()];o.R=clamp(o.R*d0/Math.max(1,Math.hypot(c[0]-d[0],c[1]-d[1])),4,300);return;}o.yaw+=(e.clientX-q[0])*.005;o.pit=clamp(o.pit+(e.clientY-q[1])*.004,-.4,1.5);pts.set(e.pointerId,[e.clientX,e.clientY]);},true);
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{stop(e);pts.delete(e.pointerId);},true);cv.addEventListener('wheel',e=>{e.preventDefault();stop(e);KB.orb.R=clamp(KB.orb.R*Math.exp(e.deltaY*.001),4,300);},{capture:true,passive:false});
  addEventListener('keydown',e=>{stop(e);const i='1234'.indexOf(e.key);if(i<0||!e.key)return;KB.on=new Set(i===3?['a','b','c']:['abc'[i]]);kbSync();},true);
  R3.lookAt=R3.lookAt||new THREE.Vector3();kbBuild();kbScene(KB.scene);}
/* a picture for the builder's sheet: o = {scene, on:'abc', cam:{R,yaw,pit}, focus, opt, lean: the ducts' angle} */
globalThis.__KBstill=o=>{KB.still=true;if(!KB.p)kbPanel();if(paneCam.parentElement!==KB.stage)KB.stage.appendChild(paneCam);KB.stage.style.inset='0';KB.p.hidden=true;fitPanes();if(o.opt){Object.assign(HG.opt,o.opt);kbBuild();}HG.uLr.value=+(HG.opt.rel??1);HG.uLs.value=+(HG.opt.sheen??1);KB.on=new Set((o.on||'abc').split(''));kbScene(o.scene);
  if(o.focus)KB.focus=o.focus;if(o.cam){const s=kbSpot().t;if(o.cam.R)KB.orb.R=o.cam.R;if(o.cam.yaw!=null)KB.orb.yaw=o.cam.yaw+s;if(o.cam.pit!=null)KB.orb.pit=o.cam.pit;}if(o.ang!=null)KB.ang=o.ang;KB.lean=o.lean||0;if(o.legs!=null)KB.legs=o.legs;for(let i=0;i<2;i++){LK.cut=true;LK.shT=-1e9;kbStep(.016);}return glC.toDataURL('image/jpeg',.92);};
/* what a still cannot show: how much the picture flickers while the camera pans by a quarter of a pixel or so a frame (a pixel that goes up and down again, by
   1000, over the middle of the picture), and how long a picture takes, each model alone in the same place */
globalThis.__KBmeasure=(o,n)=>{const cv=document.createElement('canvas'),W=cv.width=glC.width,H=cv.height=glC.height,g=cv.getContext('2d',{willReadFrequently:true}),out={},B=o.box||[.3,.25,.7,.75],x0=W*B[0]|0,y0=H*B[1]|0,w=W*(B[2]-B[0])|0,h=H*(B[3]-B[1])|0,pn=performance.now;
  for(const k of['a','b','c']){__KBstill({...o,on:k});let t=pn.call(performance);performance.now=()=>t;const F=[];try{for(let i=0;i<n;i++){t+=33;KB.orb.yaw+=.00027;kbStep(.033);g.drawImage(glC,0,0);const d=g.getImageData(x0,y0,w,h).data,f=new Float32Array(w*h);for(let q=0;q<f.length;q++)f[q]=(d[q*4]*.21+d[q*4+1]*.72+d[q*4+2]*.07)/255;F.push(f);}}finally{performance.now=pn;}
    let s=0;for(let q=0;q<w*h;q++)for(let i=1;i<n-1;i++){const a=F[i][q]-F[i-1][q],b=F[i+1][q]-F[i][q];if(a*b<0)s+=Math.min(Math.abs(a),Math.abs(b));}out[k]={flicker:+(s/(w*h)/(n-2)*1000).toFixed(3),ms:[]};}
  /* o.n: that many of the kind at once, in rows behind the first */const more={};for(const k of o.n?['a','b','c']:[]){more[k]=[];for(let i=1;i<o.n;i++){const q=KB.m[k].clone();q.userData={};more[k].push(q);R3.scene.add(q);}}
  const gl=R3.renderer.getContext(),px=new Uint8Array(4);for(let i=0;i<36;i++)for(const k of i%2?['a','b','c']:['c','b','a']){KB.on=new Set([k]);kbPlace();for(const j in more)more[j].forEach((q,n)=>{const m=n+1,c=Math.ceil(m/2)%3*(m%2?1:-1),d=Math.floor(m/5);q.visible=j===k;q.position.copy(KB.m[k].position);q.position.x+=c*9.5;q.position.z-=d*11;});gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();for(let q=0;q<4;q++)drawMain(R3.scene,R3.cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>3)out[k].ms.push((performance.now()-t)/4);}
  for(const j in more)for(const q of more[j])R3.scene.remove(q);
  for(const k in out)out[k].ms=+out[k].ms.sort((a,b)=>a-b)[out[k].ms.length>>1].toFixed(2);return out;};
globalThis.__KB=KB;globalThis.__LV=HG;

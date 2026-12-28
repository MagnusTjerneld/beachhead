/* ================= the models before 28 Dec (issue 347) =================
   As they were in index.html, for the comparison on the bench only; the game's own are mkUnitMesh and mkEnemyMesh there */
function mkGaddaOld(THREE,o){o=o||{};const col=o.color!=null?o.color:0x2fb3a8,TAU=Math.PI*2,PI=Math.PI;
  /* the whole boat is drawn at 9.53 m and scaled up at the end to 10 % longer than the GÄDDA before it (9.39 m, Magnus 1 nov) */
  const SC=1.084;
  const M=c=>new THREE.MeshLambertMaterial({color:c}),B=c=>new THREE.MeshBasicMaterial({color:c});
  const mesh=(ge,m,x,y,z)=>{const q=new THREE.Mesh(ge,m);q.position.set(x||0,y||0,z||0);return q;};
  const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||8),V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const sk=o.skin,HULL=M(sk?sk.a:0x6f7c88),HULL2=M(sk?sk.b:0x5e6a75),BOT=M(0x1b1c1e),DK=M(0x232629),BLK=M(0x111316),MET=M(0x7d7a72),
    CAP=M(0xd8dde0),T=M(col),WH=B(0xf4f6f8),RED=B(0xd8261c),GRN=B(0x1fbf4a);
  /* a faceted body: closed profiles [[z,y],...] at stations along x, joined face to face and capped with a fan from each end's middle,
     flat shaded, every face turned away from the body's middle (the bodies are convex); userData.convex lets a bench test contact */
  const loft=secs=>{const P=[],c=V(0,0,0);let n=0;for(const[x,A]of secs)for(const q of A){c.add(V(x,q[1],q[0]));n++;}c.divideScalar(n);
    const add=(a,b,d)=>{const e=new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(d,a)),m=a.clone().add(b).add(d).divideScalar(3).sub(c);P.push(...(e.dot(m)<0?[a,d,b]:[a,b,d]));};
    for(let s=0;s<secs.length-1;s++){const[xa,A]=secs[s],[xb,Bq]=secs[s+1];for(let k=0;k<A.length;k++){const k1=(k+1)%A.length;add(V(xa,A[k][1],A[k][0]),V(xb,Bq[k][1],Bq[k][0]),V(xb,Bq[k1][1],Bq[k1][0]));add(V(xa,A[k][1],A[k][0]),V(xb,Bq[k1][1],Bq[k1][0]),V(xa,A[k1][1],A[k1][0]));}}
    for(const[x,A]of[secs[0],secs[secs.length-1]]){const m=V(x,A.reduce((a,q)=>a+q[1],0)/A.length,A.reduce((a,q)=>a+q[0],0)/A.length);for(let k=0;k<A.length;k++){const k1=(k+1)%A.length;add(m,V(x,A[k][1],A[k][0]),V(x,A[k1][1],A[k1][0]));}}
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P.flatMap(p=>[p.x,p.y,p.z]),3));ge.computeVertexNormals();ge.userData.convex=true;ge.userData.secs=secs;return ge;};
  /* a thin part laid flat on the plane through three points, at x,z on it, its underside just touching */
  const onFace=(q,A,Bp,C,x,z)=>{const a=V(...A),nn=V(...Bp).sub(a).cross(V(...C).sub(a)).normalize();if(nn.y<0)nn.negate();const y=a.y-(nn.x*(x-a.x)+nn.z*(z-a.z))/nn.y;
    q.quaternion.setFromUnitVectors(V(0,1,0),nn);q.position.set(x,y,z).addScaledVector(nn,q.geometry.parameters.height/2-.005);return q;};
  const g=new THREE.Group();
  /* a patch in the side's colour (or any material) that lies on one strip of a loft: strip k runs from profile point k to k+1; u goes
     along x from x0 to x1 (sk shifts x with v, for a slanted edge), v across the strip from v0 to v1; lifted 1.2 cm along out, so it
     follows the body's own faces and never hangs in the air */
  const patch=(secs,k,x0,x1,v0,v1,m,out,sk,n)=>{n=n||Math.max(1,Math.ceil(Math.abs(x1-x0)/.5));sk=sk||0;const at=(x,v)=>{let i=0;while(i<secs.length-2&&secs[i+1][0]<x)i++;
      const[xa,A]=secs[i],[xb,Bq]=secs[i+1],t=Math.min(1,Math.max(0,(x-xa)/(xb-xa))),k1=(k+1)%A.length,l=(p,q,s)=>p+(q-p)*s,
        za=l(A[k][0],A[k1][0],v),ya=l(A[k][1],A[k1][1],v),zb=l(Bq[k][0],Bq[k1][0],v),yb=l(Bq[k][1],Bq[k1][1],v);return V(x,l(ya,yb,t),l(za,zb,t)).addScaledVector(out,.012);};
    const P=[];for(let j=0;j<n;j++){const u0=j/n,u1=(j+1)/n,X=(u,v)=>x0+(x1-x0)*u+sk*(v-v0)/(v1-v0||1),a=at(X(u0,v0),v0),b=at(X(u1,v0),v0),c=at(X(u1,v1),v1),d=at(X(u0,v1),v1);
      for(const[p,q,r]of[[a,b,c],[a,c,d]]){const e=new THREE.Vector3().subVectors(q,p).cross(new THREE.Vector3().subVectors(r,p));P.push(...(e.dot(out)<0?[p,r,q]:[p,q,r]));}}
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P.flatMap(p=>[p.x,p.y,p.z]),3));ge.computeVertexNormals();return new THREE.Mesh(ge,m);};
  /* the hull (GÄDDA 01, Magnus design 1 nov): narrow, with a long sharp bow; each station gives the keel, the chine, the line where the
     black bottom meets the grey side (higher aft), and the deck edge. The bottom and the side are two bodies sharing that line */
  const ST=[[-4.35,-.36,[1.08,-.12],[1.3,.48],[1.26,.9]],[0,-.5,[1.02,-.2],[1.3,.36],[1.26,.92]],[2.2,-.46,[.88,-.14],[1.14,.28],[1.1,.95]],
    [3.7,-.12,[.36,.04],[.48,.21],[.48,1.0]],[4.8,.3,[.03,.32],[.04,.36],[.04,1.03]]];
  const UP=ST.map(([x,k,c,s,d])=>[x,[[-s[0],s[1]],[s[0],s[1]],[d[0],d[1]],[0,d[1]+.03],[-d[0],d[1]]]]);
  g.add(mesh(loft(ST.map(([x,k,c,s])=>[x,[[-c[0],c[1]],[0,k],[c[0],c[1]],[s[0],s[1]],[-s[0],s[1]]]])),BOT));g.add(mesh(loft(UP),HULL));
  /* the side's colour on the hull's own faces: a long stripe along each side, a short slash near the bow, a panel each side of the bow
     deck that the game's camera sees; strips 1 and 4 of the upper hull are the sides (+z and -z), 2 and 3 the deck */
  for(const sz of[-1,1]){const out=V(0,.25,sz).normalize(),side=sz>0?1:4,sv=v=>sz>0?v:1-v;
    g.add(patch(UP,side,-4.15,1.75,sv(.3),sv(.5),T,out,0,6));
    /* the call number on the bow's side wall (issue 114), where the short slash was, reading along the boat with the bow to the right on the starboard side; the wall slants in
       towards the bow, so the number is turned the same way */
    if(o.call)g.add(svOn(svNum(o.call,.09,true),V(2.85,.62,sz*.853),V(.4267,0,sz).normalize(),V(0,1,0)));else g.add(patch(UP,side,2.45,2.85,sv(.25),sv(.6),T,out,.22,1));
    const dk=sz>0?2:3,dv=v=>sz>0?v:1-v;g.add(patch(UP,dk,3.75,4.25,dv(.12),dv(.62),T,V(0,1,0),0,2));
    g.add(mesh(box(.5,.08,.08),DK,1.9,.98,sz*1.02));/* a cleat */}
  /* the sensor ridge: low and faceted, sloping sides, a raked back and a long slope down to the bow, where the sensor module sits;
     no windows. Its profile is [-b,-s,-r,r,s,b]: strips 0 and 4 are the lower sides, 1 and 3 the shoulders, 2 the roof */
  {const p=(bz,yb,sz,ys,rz,yr)=>[[-bz,yb],[-sz,ys],[-rz,yr],[rz,yr],[sz,ys],[bz,yb]],R=[[-1.05,p(.86,.9,.62,1.18,.32,1.28)],[-.7,p(.86,.9,.62,1.5,.32,1.68)],[1.5,p(.86,.9,.62,1.5,.32,1.68)],
      [2.7,p(.68,.93,.48,1.36,.26,1.48)],[3.55,p(.4,.97,.3,1.02,.16,1.05)]];
    g.add(mesh(loft(R),HULL2));
    for(const sz of[-1,1]){const out=V(0,.6,sz).normalize(),lo=sz>0?4:0,sh=sz>0?3:1,v=q=>sz>0?q:1-q;
      g.add(patch(R,sh,1.75,2.6,v(.12),v(.88),T,V(.3,.8,sz*.6).normalize(),.25,2));/* the shoulders of the slope in the side's colour */
      g.add(patch(R,lo,.55,1.25,v(.25),v(.7),DK,V(0,.3,sz).normalize(),0,1));g.add(patch(R,lo,-.55,-.1,v(.3),v(.65),DK,V(0,.3,sz).normalize(),0,1));/* dark sensor panels, not one band */
      g.add(patch(R,lo,1.3,1.42,v(.45),v(.6),sz<0?RED:GRN,V(0,.3,sz).normalize(),0,1));
      /* the Swedish flag (issue 111), the hoist on the viewer's left on both sides, never mirrored: aft on +z, forward on -z; blue, then the yellow cross a little proud of it */
      {const o=V(0,.3,sz).normalize(),x0=1.62,x1=2.02,w=x1-x0,BL=M(0x1f5c9e),YE=M(0xf0c020),up=q=>{q.position.addScaledVector(o,.008);return q;},cx=sz>0?x0+w*6/16:x1-w*6/16;g.add(patch(R,lo,x0,x1,v(.3),v(.72),BL,o,0,1));
        g.add(up(patch(R,lo,cx-w/16,cx+w/16,v(.3),v(.72),YE,o,0,1)));g.add(up(patch(R,lo,x0,x1,v(.468),v(.552),YE,o,0,1)));}}
    g.add(patch(R,2,1.0,1.4,.2,.8,DK,V(0,1,0),0,1));g.add(mesh(box(.3,.1,.22),DK,-.35,1.72,-.15));}
  /* the sensor module at the top of the slope: a dark angular block with four lenses, two by two, and a white light beside them */
  {g.add(mesh(box(.5,.44,.6),DK,3.15,1.3,0));g.add(mesh(box(.32,.12,.48),DK,3.08,1.57,0));
    for(const[y,z]of[[1.22,-.12],[1.22,.12],[1.39,-.12],[1.39,.12]])g.add(mesh(cyl(.075,.075,.06,6),BLK,3.41,y,z).rotateZ(PI/2));g.add(mesh(box(.04,.08,.12),WH,3.41,1.3,.24));}
  /* the mast: a faceted base from the roof, a band in the side's colour, the radar dome, the white mast light, and two whips from the roof behind it */
  {const mx=.6;g.add(mesh(cyl(.16,.3,.7,6),DK,mx,2.02,0));g.add(mesh(cyl(.3,.3,.08,8),T,mx,2.4,0));
    g.add(mesh(new THREE.SphereGeometry(.36,10,6,0,TAU,0,PI*.6),M(0xdfe3e6),mx,2.44,0));g.add(mesh(cyl(.06,.06,.1,6),WH,mx,2.83,0));
    for(const z of[-.16,.16]){g.add(mesh(box(.12,.1,.12),DK,mx-.55,1.72,z));g.add(mesh(cyl(.012,.02,1.6,4),BLK,mx-.55,2.56,z));}}
  /* the launcher, a separate module that is changed at Birka: a faceted box of four tubes, two by two, on a hinge at its after end; it
     lies along the deck and lifts its front to fire. The caps on the tubes' front ends go one by one as they fire (robots: how many are left) */
  {const TT=new THREE.Group();TT.position.set(-2.5,1.02,0);g.add(TT);g.userData.trav=TT;/* the turntable (Magnus 11 nov): the box, its hinge and ram train on the plinth's middle */
    const L=new THREE.Group();L.position.set(-1.25,0,0);TT.add(L);g.userData.launcher=L;const lg=new THREE.Group();L.add(lg);
    const q=(w,h,c)=>[[-w,0],[-w-.03,h-.16],[-c,h],[c,h],[w+.03,h-.16],[w,0]];
    lg.add(mesh(loft([[.05,q(.72,.7,.55)],[2.3,q(.72,.7,.55)],[2.6,q(.62,.6,.45)]]),HULL));
    lg.add(mesh(box(1.1,.04,.62),T,1.15,.71,0));lg.add(mesh(box(.5,.04,.3),DK,1.95,.67,0));
    for(const z of[-.62,.62])lg.add(mesh(box(.32,.6,.26),DK,.12,.3,z));/* dark corner blocks at the hinge end */
    const caps=[];for(const[y,z]of[[.42,-.27],[.42,.27],[.16,-.27],[.16,.27]]){const c=mesh(cyl(.12,.12,.05,8),CAP,2.62,y,z);c.rotation.z=PI/2;lg.add(c);
      const h=mesh(cyl(.11,.11,.04,8),BLK,2.6,y,z);h.rotation.z=PI/2;lg.add(h);caps.push(c);}
    g.userData.caps=caps;
    // the mount: the hinge block, a grey plinth with a dark edge each side and the lifting ram, which stretches as the box lifts
    TT.add(mesh(box(.4,.22,1.3),DK,-1.25,-.04,0));g.add(mesh(box(2.75,.14,1.78),HULL2,-2.5,.97,0));for(const z of[-.885,.885])g.add(mesh(box(2.6,.06,.04),DK,-2.5,1.0,z));
    const ram=mesh(cyl(.07,.07,1,6),MET,0,0,0);TT.add(ram);g.userData.ram=ram;
    const rob=o.robots==null?4:o.robots;caps.forEach((c,i)=>{c.visible=i<rob;});
    g.userData.setLift=t=>{L.rotation.z=t*.62;L.updateMatrix();const a=V(.6,-.04,0).multiplyScalar(SC),b=V(1.6,.08,0).multiplyScalar(SC).applyAxisAngle(V(0,0,1),t*.62).add(L.position);
      const d=b.clone().sub(a);ram.position.copy(a).addScaledVector(d,.5);ram.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());ram.scale.set(1,Math.max(.2,d.length()/SC),1);};
    g.userData.setTrain=t=>{TT.rotation.y=-t;};/* t: the box's bearing from the bow, as u.train */}
  // the transom: two water jets with steering buckets, dark corner bumpers, a step and the stern light
  {const jets=[];for(const z of[-.62,.62]){const j=new THREE.Group();j.position.set(-4.38,.12,z);j.add(mesh(cyl(.2,.24,.36,10),DK,0,0,0).rotateZ(PI/2));j.add(mesh(cyl(.17,.2,.2,10),BLK,-.24,0,0).rotateZ(PI/2));g.add(j);jets.push(j);}
    g.userData.jets=jets;for(const z of[-1.05,1.05])g.add(mesh(box(.26,.5,.32),DK,-4.4,.66,z));g.add(mesh(box(.12,.1,1.7),DK,-4.4,.5,0));g.add(mesh(box(.06,.08,.14),WH,-4.37,.82,0));}
  g.add(mesh(cyl(.05,.05,.3,6),MET,4.66,.95,0).rotateZ(PI/2));/* the towing eye */
  const done=new Set();g.traverse(q=>{if(q===g)return;q.position.multiplyScalar(SC);if(q.isMesh&&!done.has(q.geometry)){done.add(q.geometry);q.geometry.scale(SC,SC,SC);const sc=q.geometry.userData.secs;
    if(sc)q.geometry.userData.secs=sc.map(([x,A])=>[x*SC,A.map(([z,y])=>[z*SC,y*SC])]);}if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});
  g.userData.setLift(o.lift||0);
  return g;}
function mkUnitOld(u){
  if(u.kind==='bjorn')u=Object.assign({},u,{kind:'tank',ty:'bjorn'});/* a model asked for by the build kind: the wrecks and the gallery */
  const g=new THREE.Group(),SK=unitSkin(),CS=svCall(u),v3=(x,y,z)=>new THREE.Vector3(x,y,z);/* CS: the call number, on the model (issue 114) */
  if(u.kind==='gadda'){const m=mkGaddaOld(THREE,{color:u.color,skin:SK,call:CS}),U=m.userData,L=U.launcher;m.remove(U.trav);const root=new THREE.Group();
    slingLugs(m,[[2.5,1.04,1],[2.5,1.04,-1],[-4.4,.99,1],[-4.4,.99,-1]]);/* on the deck, ahead of the ridge's slope and abaft the launcher */root.add(sh(bake(m,true)));root.add(U.trav);
    U.trav.traverse(q=>{if(q.isMesh)q.castShadow=true;});Object.assign(root.userData,{launcher:L,caps:U.caps,setLift:U.setLift,setTrain:U.setTrain,lift:0,slingPts:m.userData.slingPts,lugs:m.userData.lugs});return root;}
  if(u.kind==='crew'){/* the downed crew (issue 124): three men in orange suits and helmets, close together, and a signal panel on the ground */
    const OR=mat(0xe8641e),LEG=mat(0x4e5a3c),SKN=mat(0xc9a27e),HEL=mat(0xd9d9cf);
    for(let i=0;i<3;i++){const f=new THREE.Group();f.add(mesh(box(.22,.8,.3),LEG,-.13,.4,0));f.add(mesh(box(.22,.8,.3),LEG,.13,.4,0));f.add(mesh(box(.5,.7,.32),OR,0,1.15,0));
      f.add(mesh(box(.28,.26,.28),SKN,0,1.62,0));f.add(mesh(box(.32,.12,.32),HEL,0,1.78,0));f.position.set(-.9+i*.9,0,(i%2)*.5-.2);f.rotation.y=i*.7;g.add(f);}
    g.add(mesh(box(1.4,.04,1),OR,.2,.03,.9));
    return sh(bake(g,true));}
  if(u.kind==='mus'){
    // MUS: a small remote-controlled rover. A body with sloped nose and tail, fenders over four fat wheels with hubs, a bumper and
    // lamp, a camera head on a short mast, a whip antenna, and the charge on the back with warning stripes
    const B=mat(SK.a),B2=mat(SK.b),/* the season's tone (issue 112) */DK=mat(0x1b1c1e),HUB=mat(0x8a8f86),T=mat(u.color);
    g.add(mesh(box(1.2,.42,.92),B,0,.62,0));const fn=mesh(box(.4,.36,.9),B,.68,.58,0);fn.rotation.z=-.5;g.add(fn);const tl=mesh(box(.32,.34,.9),B,-.68,.6,0);tl.rotation.z=.45;g.add(tl);
    g.add(mesh(box(1.22,.08,.94),T,0,.86,0));g.add(mesh(box(.5,.06,.6),B2,.1,.92,0));
    for(const[x,z]of[[.52,.6],[-.52,.6],[.52,-.6],[-.52,-.6]]){const w=mesh(cyl(.3,.3,.24,12),DK,x,.3,z);w.rotation.x=PI/2;g.add(w);const h=mesh(cyl(.13,.13,.26,6),HUB,x,.3,z);h.rotation.x=PI/2;g.add(h);
      const fd=mesh(box(.62,.06,.3),B2,x,.66,z*1.02);g.add(fd);}
    for(const z of[-.463,.463]){const fl=svFlag(.3,z);fl.position.set(0,.6,z);g.add(fl);}/* the Swedish flag (issue 111) */
    svPut(g,CS,.05,v3(-.754,.753,0),v3(-.435,.9,0),v3(.9,.435,0));/* the call number on the tail's slope, to be read from behind (issue 114) */
    g.add(mesh(box(.08,.14,.9),DK,.92,.4,0));g.add(mesh(box(.06,.1,.36),R3.lampMat,.88,.62,0));
    g.add(mesh(cyl(.05,.05,.3,6),DK,.3,1.05,0));g.add(mesh(box(.26,.2,.32),mat(0x22282e),.32,1.25,0));g.add(mesh(new THREE.SphereGeometry(.09,8,6),mat(0x101418),.46,1.25,0));
    g.add(mesh(cyl(.02,.02,1.4,4),mat(0x2a2a2a),-.5,1.55,.32));g.add(mesh(new THREE.SphereGeometry(.04,6,4),mat(0xd03a2a),-.5,2.26,.32));
    g.add(mesh(box(.36,.22,.5),mat(0x3a3a30),-.35,1.0,-.05));for(const dz of[-.15,0,.15])g.add(mesh(box(.37,.06,.06),mat(0xe0b02e),-.35,1.06,-.05+dz));
    {const r=sh(bake(g,true));contactShadow(r,.02);return r;}/* the shadow was asked for further down, after this return (issue 171) */}
  if(u.ty==='bjorn'){
    // BJÖRN 01 (Magnus 4 nov, issue 154, after his picture "BJÖRN / 01"; second pass 5 nov: real tracks, a closed front, the turret raised clear of the
    // engine deck). VARG's language on a heavy tank: a faceted hull whose skirts hang over the upper tracks; the front in three convex pieces, two
    // shoulders over the tracks with white lamp lines in their fronts and a lower ridged glacis between them that runs down to a nose; a wedge turret on
    // a dark ring, a sensor box each side and an optic on the roof with lamp lines, a heavy gun with a slotted muzzle brake, two aerials; an engine
    // grille behind the turret. The tracks are a band round sprocket, idler and seven road wheels, with pads all round. VARG's scheme: the hull in the
    // season's tone, dark running gear, the unit's colour on the shoulders and the turret roof. At 0.8 like the other ground vehicles; no hover, no fans
    const HULL=mat(SK.a),HULL2=mat(SK.b),DK=mat(0x232629),GR=mat(0x3b4046),TRK=mat(0x1b1c1e),BAND=mat(0x2a2c2f),T=mat(u.color),GUN=mat(0x4e565d),RED=mat(0xb8382a);
    const TW=1.1,TZ=2.15,XF=4.5,XR=-4.7,RF=.6,RR=.62,YW=1.02;/* track width and centre, idler and sprocket x, their radii and the height of their axles */
    if(!VARG_GEO.bjHull){
      /* the band seen from the side: a centre line on the ground under the road wheels, round the idler and the sprocket (its top run hidden by the
         skirt), and the band's two edges offset from it by the same step, so that outside and inside stay in phase round the curves */
      const h=.12,r1=RF-h,r2=RR-h,CL=[[XR+.5,.06+h],[XF-.5,.06+h]];
      for(let i=0;i<=6;i++){const a=-PI/2-.55+(PI+.55)*i/6;CL.push([XF+Math.cos(a)*r1,YW+Math.sin(a)*r1]);}
      for(let i=0;i<=6;i++){const a=PI/2+(PI-.55)*i/6;CL.push([XR+Math.cos(a)*r2,YW+Math.sin(a)*r2]);}
      const N=CL.length,nrm=i=>{const p=CL[(i+N-1)%N],c=CL[i],q=CL[(i+1)%N],l1=Math.hypot(c[0]-p[0],c[1]-p[1]),l2=Math.hypot(q[0]-c[0],q[1]-c[1]),
          d1=[(c[0]-p[0])/l1,(c[1]-p[1])/l1],d2=[(q[0]-c[0])/l2,(q[1]-c[1])/l2],n=[d1[1]+d2[1],-(d1[0]+d2[0])],ln=Math.hypot(...n),k=1/Math.max(.5,(n[0]*d2[1]-n[1]*d2[0])/ln);
          return[n[0]/ln*k,n[1]/ln*k];},
        Po=CL.map((c,i)=>{const n=nrm(i);return new THREE.Vector2(c[0]+n[0]*h,c[1]+n[1]*h);}),Pi=CL.map((c,i)=>{const n=nrm(i);return new THREE.Vector2(c[0]-n[0]*h,c[1]-n[1]*h);});
      /* the band as walls outside and in and its two faces (the inner one shows from behind and ahead), one geometry per side */
      VARG_GEO.bjTrack=[1,-1].map(s=>{const P=[],C=[],zo=s*TW/2,zi=-zo,V=(q,z)=>new THREE.Vector3(q.x,q.y,z),Q=(a,b,c,d,m)=>{P.push(a,b,c,a,c,d);C.push(m,m);};
        for(let i=0;i<N;i++){const j=(i+1)%N,a=Po[i],b=Po[j],c=Pi[i],d=Pi[j];Q(V(a,zi),V(b,zi),V(b,zo),V(a,zo),V(c,0));Q(V(c,zi),V(d,zi),V(d,zo),V(c,zo),V(a,0));
          for(const z of[zo,zi])Q(V(a,z),V(b,z),V(d,z),V(c,z),V(a.clone().add(d).multiplyScalar(.5),0));}
        return vFaces(P,i=>C[i]);});
      /* the pads and road wheels move (Magnus 5 nov: the tracks must run), so they are not baked: VARG_GEO.bjG holds the loop for bjGear below.
         The road wheels' radius is set so that one pad spacing turns a six-fold hub by a sixth, and the gear repeats itself every pad */
      const seg=CL.map((c,i)=>{const q=CL[(i+1)%N];return[c,q,Math.hypot(q[0]-c[0],q[1]-c[1])];}),len=seg.reduce((a,s)=>a+s[2],0),n=Math.round(len/.47),T0=seg.slice(0,8).reduce((a,s)=>a+s[2],0);
      VARG_GEO.bjG={seg,len,n,d:len/n,T0,T1:T0+seg[8][2],rw:len/n*6/(2*PI),h,slots:Math.ceil((len-seg[8][2])/(len/n))+1};
      VARG_GEO.bjBack=new THREE.PlaneGeometry(9.2,1.5);VARG_GEO.bjDisc=[[.42,12],[.4,12]].map(([r,k])=>new THREE.CircleGeometry(r,k));
      /* the hull behind the front: sides with skirts to 1.0 m, creased at 1.45 m with the lower part drawn in as in the picture, chamfered top edges; the stern a little smaller */
      const M=[[-2.7,1.0],[-2.82,1.45],[-2.82,1.95],[-2.45,2.4],[2.45,2.4],[2.82,1.95],[2.82,1.45],[2.7,1.0]],R=[[-2.6,1.1],[-2.7,1.45],[-2.7,1.85],[-2.35,2.28],[2.35,2.28],[2.7,1.85],[2.7,1.45],[2.6,1.1]];
      VARG_GEO.bjHull=vLoft([[-4.95,R],[-4.6,M],[2.5,M]]);
      /* the shoulders over the tracks: a flat top sloping down to a lamp face, each convex so that nothing shows through */
      VARG_GEO.bjSh=[1,-1].map(s=>vLoft([[2.4,[[1.45,1.0],[1.45,2.4],[2.45,2.4],[2.82,1.95],[2.82,1.45],[2.7,1.0]]],[4.3,[[1.45,1.05],[1.45,2.08],[2.42,2.08],[2.8,1.8],[2.8,1.42],[2.68,1.05]]],
        [4.85,[[1.5,1.2],[1.5,1.82],[2.36,1.82],[2.68,1.62],[2.68,1.4],[2.58,1.2]]]].map(([x,A])=>[x,A.map(([z,y])=>[s*z,y])])));
      /* the glacis between them, with a ridge down the middle, running down into a blunt nose */
      VARG_GEO.bjGl=vLoft([[2.4,[[-1.55,.95],[-1.55,2.3],[0,2.44],[1.55,2.3],[1.55,.95]]],[4.6,[[-1.55,.85],[-1.55,1.42],[0,1.58],[1.55,1.42],[1.55,.85]]],
        [5.1,[[-1.25,.75],[-1.25,1.05],[0,1.16],[1.25,1.05],[1.25,.75]]]]);
      /* the turret round its foot (y 0): wide at the hips, a long wedge face forward */
      const Tr=[[-1.95,0],[-2.05,.55],[-1.5,1.05],[1.5,1.05],[2.05,.55],[1.95,0]],Tf=[[-.8,.12],[-.95,.52],[-.55,.8],[.55,.8],[.95,.52],[.8,.12]];
      VARG_GEO.bjTur=vLoft([[-2.35,Tr.map(([z,y])=>[z*.86,y*.9])],[-1.95,Tr],[.9,Tr],[2.75,Tf]]);}
    /* the running gear: band, sprocket and idler, the moving pads and road wheels (bjGear), the tub between the tracks */
    for(const sz of[-1,1]){const z=sz*TZ;g.add(mesh(VARG_GEO.bjTrack[sz>0?0:1],BAND,0,0,z));
      const D=VARG_GEO.bjDisc,dk=(k,m,x,y,dz)=>{const d=mesh(D[k],m,x,y,z+sz*dz);d.rotation.y=sz>0?0:PI;g.add(d);};
      dk(0,GR,XR,YW,TW*.42);dk(1,GR,XF,YW,TW*.42);}
    {const gm=mkBjGear();g.add(gm);g.userData.gearM=gm;g.userData.gs=[0,0];}/* the pads and road wheels, which move (bjGear) */
    g.add(mesh(box(9.0,1.0,3.0),DK,0,1.1,0));
    for(const sz of[-1,1]){const w=mesh(VARG_GEO.bjBack,DK,-.1,.85,sz*(TZ-TW*.3));w.rotation.y=sz>0?0:PI;g.add(w);}/* a dark backing inside each loop, so the ground does not show between the wheels */
    g.add(new THREE.Mesh(VARG_GEO.bjHull,HULL));for(const s of VARG_GEO.bjSh)g.add(new THREE.Mesh(s,HULL));g.add(new THREE.Mesh(VARG_GEO.bjGl,HULL2));
    /* the shoulders' fronts: a dark housing with a white lamp line each; */
    for(const sz of[-1,1]){g.add(mesh(box(.1,.32,1.0),DK,4.86,1.5,sz*1.98));g.add(mesh(box(.06,.1,.82),R3.lampMat,4.9,1.52,sz*1.98));}
    /* the unit's colour: a panel on each shoulder's slope, turned a little so it reads as a slanted stripe as in the picture, and a vision slot behind it */
    for(const sz of[-1,1]){const p=onFace(mesh(box(1.35,.05,.72),T),[2.4,2.4,sz*1.5],[2.4,2.4,sz*2.4],[4.3,2.08,sz*2.0],3.45,sz*1.95);p.rotateY(sz*.28);g.add(p);
      g.add(onFace(mesh(box(.7,.04,.24),DK),[2.4,2.4,sz*1.5],[2.4,2.4,sz*2.4],[4.3,2.08,sz*2.0],2.5,sz*2.05));}
    /* the skirts: dark joints down the sides, a dark line along the crease, and the Swedish flag (issue 111) */
    for(const sz of[-1,1]){for(const x of[-2.6,-.1,2.4])g.add(mesh(box(.05,.48,.04),DK,x,1.7,sz*2.83));g.add(mesh(box(7.5,.05,.04),DK,-1.0,1.45,sz*2.83));
      const fl=svFlag(.8,sz);fl.position.set(-1.35,1.71,sz*2.84);g.add(fl);
      g.add(svOn(svRoundel(.24,1),v3(1.15,1.7,sz*2.835),v3(0,0,sz),v3(0,1,0)));}/* three crowns on the skirt's front panel (Magnus 5 nov, issue 154) */
    /* the engine deck: a dark panel with a grille of slats behind the turret, exhausts at the corners, tail lamps, a stern plate and a towing bar */
    g.add(mesh(box(1.75,.06,3.3),DK,-3.75,2.42,0));for(let i=0;i<5;i++)g.add(mesh(box(.12,.06,3.1),GR,-4.4+i*.32,2.47,0));
    for(const sz of[-1,1]){g.add(mesh(box(.55,.18,.5),DK,-4.45,2.45,sz*2.0));g.add(mesh(box(.06,.14,.42),RED,-4.97,1.75,sz*2.25));}
    g.add(mesh(box(.06,.5,2.4),HULL2,-4.97,1.65,0));g.add(mesh(box(.2,.2,3.4),DK,-5.0,1.18,0));
    slingLugs(g,[[3.3,2.24,2.1],[3.3,2.24,-2.1],[-4.2,2.4,2.25],[-4.2,2.4,-2.25]]);
    /* the turret on its ring, well clear of the deck and the hull roof */
    const t=new THREE.Group();t.position.set(.1,2.58,0);
    t.add(mesh(cyl(1.7,1.75,.24,8),DK,-.3,-.06,0));t.add(new THREE.Mesh(VARG_GEO.bjTur,HULL));
    t.add(mesh(box(.12,.5,3.2),DK,-2.37,.42,0));/* the dark bustle plate at the back */
    t.add(mesh(box(1.25,.05,1.15),T,-1.05,1.075,.35));/* the unit's colour on the roof */
    for(const sz of[-1,1]){t.add(mesh(box(.95,.36,.3),DK,.75,.58,sz*2.02));t.add(mesh(box(.04,.08,.24),R3.lampMat,1.24,.6,sz*2.02));}/* the sensor boxes, lamp lines forward */
    t.add(mesh(box(.5,.26,.42),DK,.35,1.18,-.85));t.add(mesh(box(.04,.08,.3),R3.lampMat,.61,1.19,-.85));/* the roof optic */
    for(const z of[-1.15,1.15]){t.add(mesh(box(.16,.08,.16),DK,-1.85,1.09,z));t.add(mesh(cyl(.03,.03,2.0,4),DK,-1.85,2.05,z));}
    for(const sz of[-1,1])svPut(t,CS,.13,v3(-.75,.8,sz*1.775),v3(0,.743,sz*.669),v3(0,1,0));/* the call number on the turret's upper sides (issue 114), turned with it */
    const barrel=new THREE.Group();barrel.position.set(2.5,.5,0);
    barrel.add(mesh(box(.7,.6,.85),DK,.1,0,0));const b=mesh(cyl(.2,.25,4.4,8),GUN,2.4,0,0);b.rotation.z=PI/2;barrel.add(b);
    const fx=mesh(cyl(.29,.29,.5,8),GUN,1.0,0,0);fx.rotation.z=PI/2;barrel.add(fx);/* the fume extractor */
    barrel.add(mesh(box(.7,.46,.5),DK,4.9,0,0));for(const dx of[-.14,.18])barrel.add(mesh(box(.08,.48,.52),GR,4.8+dx,0,0));
    t.add(barrel);g.add(t);g.userData.tur=t;}
  else if(u.kind==='tank')mkVarg(g,u,SK,CS);/* VARG 01B (Magnus's design 1 nov, issue 110), painted and with finer shapes since 28 Dec (issue 344) */
  else if(u.kind==='eng'){
    /* BÄVER: an engineer vehicle in the season's tone, field olive before 1 nov (decided 21 okt, Magnus, issue 68: more of an engineer unit, and not bright yellow,
       which shows too much in the field). An armoured six-wheeler with a sloped glacis, a dozer blade with a yellow and black warning
       edge, an excavator arm lying along the roof with its yellow bucket down at the front, a low armoured cab on the left with narrow
       vision blocks, stowage boxes, a rear winch, an amber beacon, an antenna and a band in its own colour; yellow only as a warning */
    const OL=mat(SK.a),OL2=mat(SK.b),OL3=mat(SK.c),DK=mat(0x2e2e2c),BLK=mat(0x1b1c1e),MET=mat(0x7d7a72),GL=mat(0x5d7a86),YE=mat(0xe0b02e),T=mat(u.color),CAB=u.v2?mat(0x4f6d7e):OL;/* BÄVER v2 (issue 92): a slate-blue cab and a crane on the roof's aft end, below */
    for(const x of[-2.1,0,2.1])for(const z of[-1.75,1.75]){const w=mesh(cyl(.78,.78,.55,12),BLK,x,.78,z);w.rotation.x=PI/2;g.add(w);const hb=mesh(cyl(.3,.3,.58,8),MET,x,.78,z);hb.rotation.x=PI/2;g.add(hb);}
    g.add(mesh(box(6,1.0,3.0),OL2,0,1.15,0));
    g.add(mesh(box(4.8,1.3,3.6),CAB,-.5,2.25,0));const gl=mesh(box(1.8,1.25,3.6),CAB,2.35,2.0,0);gl.rotation.z=-.62;g.add(gl);
    for(const z of[-1.82,1.82])g.add(mesh(box(6.1,.5,.12),OL3,0,1.75,z));
    for(const z of[-1.802,1.802]){const fl=svFlag(.8,z);fl.position.set(-1.7,2.42,z);g.add(fl);}/* the Swedish flag (issue 111) */
    for(const z of[-1.8,1.8])svPut(g,CS,.15,v3(.4,2.45,z),v3(0,0,z),v3(0,1,0));/* the call number on the cab's sides (issue 114) */
    g.add(mesh(box(4.86,.1,3.66),T,-.5,2.92,0));
    for(const z of[-1.35,1.35])g.add(mesh(box(.2,.3,.5),R3.lampMat,3.02,1.55,z));
    g.add(mesh(box(1.9,1.0,1.9),OL3,.8,3.4,-.75));g.add(mesh(box(.08,.22,1.4),GL,1.76,3.55,-.75));g.add(mesh(box(.9,.2,.06),GL,.9,3.55,-1.71));
    g.add(mesh(cyl(.17,.19,.24,8),mat(0xf0a020),.4,4.02,-1.2));g.add(mesh(cyl(.025,.025,2.2,4),DK,-.3,5.0,-1.4));
    const bl=mesh(box(.32,1.2,4.0),OL2,3.85,.95,0);bl.rotation.z=.15;g.add(bl);
    for(let i=0;i<8;i++)g.add(mesh(box(.34,.22,.5),i%2?BLK:YE,3.95,1.62,-1.75+i*.5));
    g.add(mesh(box(.14,.18,4.0),MET,4.0,.32,0));for(const z of[-1.2,1.2]){const a=mesh(box(1.3,.22,.25),DK,3.2,1.05,z);a.rotation.z=-.25;g.add(a);}
    g.add(mesh(cyl(.6,.65,.45,12),OL3,-2.0,3.12,.85));const boom=mesh(box(4.0,.44,.5),OL,0,3.62,.85);boom.rotation.z=.03;g.add(boom);
    g.add(mesh(cyl(.08,.08,2.6,6),MET,-.3,3.95,.85).rotateZ(PI/2));
    const st=mesh(box(1.5,.38,.42),OL,2.15,3.15,.85);st.rotation.z=-1.05;g.add(st);
    const bk=mesh(box(.75,.6,.95),YE,2.75,2.55,.85);bk.rotation.z=-.4;g.add(bk);for(let i=0;i<4;i++)g.add(mesh(box(.12,.18,.12),MET,3.05,2.25,.52+i*.22));
    g.add(mesh(box(1.2,.55,.6),OL3,-.9,3.15,-1.35));g.add(mesh(box(1.0,.5,1.0),OL3,-2.4,3.12,-.8));
    for(const z of[-.5,0,.5])g.add(mesh(box(.12,.5,.36),OL2,-3.0,2.4,z));
    g.add(mesh(cyl(.3,.3,1.4,10),DK,-3.05,1.35,0).rotateX(PI/2));
    for(let i=0;i<6;i++)g.add(mesh(box(.06,.18,.45),i%2?BLK:YE,-3.04,1.8,-1.25+i*.5));
    for(const z of[-1.3,1.3])g.add(mesh(box(.06,.2,.3),mat(0xb02a20),-3.04,1.25,z));
    if(u.v2){/* BÄVER v2 (issue 92, Magnus 4 nov: its own look): a recovery crane on the aft roof between the arm's base and the stowage, an orange mast and a boom that rises backwards with a wire and a hook, and an orange band round the cab's top */
      const OR=mat(0xd9781e);
      g.add(mesh(cyl(.26,.3,.9,8),OR,-2.45,3.4,0));g.add(mesh(box(.5,.3,.5),DK,-2.45,3.0,0));
      const bm=mesh(box(2.6,.26,.3),OR,-2.45-1.3*Math.cos(.6),3.85+1.3*Math.sin(.6),0);bm.rotation.z=PI-.6;g.add(bm);
      g.add(mesh(cyl(.07,.07,1.3,6),MET,-2.45-.5*Math.cos(1.1),3.6+.4,0).rotateZ(.5));
      g.add(mesh(box(.05,1.7,.05),DK,-4.6,4.75,0));g.add(mesh(box(.28,.3,.2),YE,-4.6,3.78,0));
      for(const z of[-1.85,1.85])g.add(mesh(box(4.7,.16,.06),OR,-.5,2.78,z));}
    slingLugs(g,[[1.55,3.9,-1.45],[1.75,2.97,1.55],[-2.65,2.97,-1.55],[-2.65,2.97,1.6]]);/* on the cab's roof, beside the arm and at the roof's aft corners */}
  else if(u.kind==='scout'){
    // SPARV: a small quadcopter with arms, rotor guards, a camera gimbal, a battery pack and four thin legs
    const D=mat(SK.b),M=mat(SK.c);g.userData.spin=[];/* the season's tone (issue 112) */
    g.add(mesh(box(.9,.32,.6),D,0,0,0));g.add(mesh(box(.5,.08,.5),mat(u.color),0,.2,0));g.add(mesh(box(.5,.18,.4),mat(SK.a),-.25,.26,0));g.add(svOn(svRoundel(.17),new THREE.Vector3(-.25,.35,0),new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0)));/* three crowns (issue 111) */
    for(const z of[-.3,.3])svPut(g,CS,.04,v3(0,0,z),v3(0,0,z),v3(0,1,0));/* the call number on the body's sides (issue 114) */
    for(const[ax,az]of[[.75,.75],[.75,-.75],[-.75,.75],[-.75,-.75]]){const arm=mesh(box(1.1,.08,.08),D,ax/2,0,az/2);arm.rotation.y=Math.atan2(-az,ax);g.add(arm);
      g.add(mesh(cyl(.08,.08,.16,6),D,ax,.04,az));const gd=mesh(new THREE.TorusGeometry(.46,.03,4,14),D,ax,.12,az);gd.rotation.x=PI/2;g.add(gd);
      const r=rotor(2,.4,.09);r.position.set(ax,.12,az);r.rotation.y=Math.random()*PI;g.add(r);g.userData.spin.push([r,'y',(ax*az>0?1:-1)*16]);
      g.add(mesh(box(.04,.36,.04),D,ax*.45,-.32,az*.45));}
    g.add(mesh(new THREE.SphereGeometry(.14,6,4),mat(0x111418),.45,-.12,0));g.add(mesh(box(.16,.08,.16),R3.lampMat,0,-.2,0));}
  else if(u.kind==='drone')mkHok(g,u,SK,CS);
  else mkKrok(g,SK,CS);
  {const r=sh(bake(g,true));if(u.kind==='krok')lvDress(r);else if(hov(u))vgDress(r);else if(u.kind==='drone')hkDress(r,true);if(u.kind==='tank'||u.kind==='eng')contactShadow(r,hov(u)?.02-HOVER_Y:.02);
    /* ground vehicles at 0.8 (decided 16 okt): next to houses in natural scale VARG and BÄVER looked like houses on tracks */
    if(u.kind==='tank'||u.kind==='eng')r.scale.setScalar(.8);return r;}
}
function mkEnemyOld(e){
  const g=new THREE.Group();
  const RUST=mat(0x6a2a22),RUST2=mat(0x7a3328),RUST3=mat(0x5a241e),DK=mat(0x2a1a18),BLK=mat(0x1b1c1e),MET=mat(0x4a4440),OLV=mat(0x4b4632),SKIN=mat(0xb08a6a);
  const GUN=mat(0x18191b),GUN2=mat(0x26282b),LOW=mat(0x423834),FIT=mat(0x2c2b29);/* the vehicles' guns, lower hulls and fittings, so that they are not red on red (Magnus 30 okt) */
  /* a cylinder lying along x (barrels) or z (wheels, drums) */
  const cx=(r1,r2,l,n,m,x,y,z)=>{const o=mesh(cyl(r1,r2,l,n),m,x,y,z);o.rotation.z=-PI/2;return o;},cz=(r,l,n,m,x,y,z)=>{const o=mesh(cyl(r,r,l,n),m,x,y,z);o.rotation.x=PI/2;return o;};
  // a team member: legs, body, arms, head with helmet; kneel lowers the figure
  const man=(x,z,a,kneel,cloth)=>{const m=new THREE.Group();m.position.set(x,0,z);m.rotation.y=a||0;const C=cloth||OLV,h=kneel?.55:0;
    if(kneel){m.add(mesh(box(.5,.25,.22),C,.1,.15,-.14));m.add(mesh(box(.22,.55,.22),C,-.05,.28,.14));}else for(const dz of[-.14,.14])m.add(mesh(box(.22,.85,.22),C,0,.43,dz));
    m.add(mesh(box(.42,.7,.5),C,0,1.2-h,0));m.add(mesh(box(.2,.2,.2),SKIN,0,1.67-h,0));m.add(mesh(cyl(.17,.2,.14,8),mat(0x3a3a2a),0,1.8-h,0));
    for(const dz of[-.32,.32])m.add(mesh(box(.16,.55,.16),C,.08,1.15-h,dz));g.add(m);return m;};
  if(e.kind==='turret'){
    // bunker: an eight-sided concrete pit ringed by sandbags, a camouflage net on top, and an armoured head with a long gun
    const CON=mat(0x8a8274),CON2=mat(0x6e675c),BAG=mat(0x8a7a58),NET=mat(0x3e4a30);
    g.add(mesh(cyl(3,3.4,2.4,8),CON2,0,1.2,0));g.add(mesh(cyl(3.05,3.05,.25,8),CON,0,2.45,0));
    for(let i=0;i<14;i++){const a=i/14*TAU,bg=mesh(box(1.1,.45,.6),BAG,Math.cos(a)*3.75,.22+(i%2)*.0,Math.sin(a)*3.75);bg.rotation.y=-a+PI/2;g.add(bg);if(i%2===0){const b2=mesh(box(1.0,.42,.55),BAG,Math.cos(a+.2)*3.7,.62,Math.sin(a+.2)*3.7);b2.rotation.y=-a+PI/2;g.add(b2);}}
    for(const[x,z,r]of[[1.6,1.2,.4],[-1.2,1.7,-.3],[-1.7,-1.1,.7],[1.0,-1.8,-.6]]){const n=mesh(box(1.8,.06,1.3),NET,x,2.6,z);n.rotation.y=r;g.add(n);}
    const head=new THREE.Group();head.position.y=3;
    head.add(mesh(box(3.0,1.5,3),RUST2,-.3,0,0));for(const sz of[-1,1]){const ch=mesh(box(1.3,1.4,1.3),RUST2,1.1,0,sz*.85);ch.rotation.y=sz*.45;head.add(ch);}
    head.add(mesh(box(1.8,.4,2.4),RUST3,-.6,.9,0));head.add(mesh(box(.5,.5,.35),DK,.2,1.15,-.6));head.add(mesh(cyl(.02,.02,1.6,4),DK,-1.4,1.6,.8));
    head.add(mesh(box(.7,.8,1.0),MET,1.75,0,0));const b=mesh(cyl(.26,.3,5,8),DK,4.1,0,0);b.rotation.z=PI/2;head.add(b);head.add(mesh(box(.5,.42,.42),DK,6.55,0,0));
    g.add(head);g.userData.head=head;}
  else if(e.kind==='kust'){
    /* the coast battery (issue 73, Magnus 29 okt: a proper fixed coast artillery built into the rock), after ERSTA, 12 cm tornautomatpjäs
       m/70: a granite knoll about 24 m across with the turret sunk in its top in a concrete collar, so that only the low faceted turret and
       the long barrel stand above the rock. The turret is painted in the coast artillery's green, grey and brown; on the roof the
       commander's sight, a periscope and a hatch. Behind it, on the landward side, a concrete portal cut into the rock with the steel door
       to the works under it (where BÄVER puts its charge), two ventilation hoods and an armoured observation cupola on the rock, and a
       camouflage net over the portal. +x is out to sea; the knoll turns with the coast (e.face) and the turret on its own */
    const K=mkEnemyOld.kust||(mkEnemyOld.kust=(()=>{let s=7301;const rr=()=>(s=(s*16807)%2147483647)/2147483647;
      const rock=sd=>{const ge=new THREE.IcosahedronGeometry(1,1),p=ge.attributes.position,key={};s=sd;
        for(let i=0;i<p.count;i++){const kk=Math.round(p.getX(i)*9)+','+Math.round(p.getY(i)*9)+','+Math.round(p.getZ(i)*9);if(key[kk]===undefined)key[kk]=.84+rr()*.28;const f=key[kk];p.setXYZ(i,p.getX(i)*f,Math.max(p.getY(i)*f,-.35),p.getZ(i)*f);}
        ge.computeVertexNormals();return ge;};
      /* plain granite in two tones, so the bake merges the rock with the rest of the paint (vertex colours of its own were dropped
         by the bake and the rock drew black) */
      return{rocks:[rock(11),rock(23),rock(37),rock(41)]};})());
    const CON=mat(0x8f897e),CON2=mat(0x77716a),STL=mat(0x3c3f3a),GRN=mat(0x5f6652),GRN2=mat(0x4a5143),BRN=mat(0x6d6450),NET=mat(0x3e4a30);
    // the knoll: one big rock with the turret in its top, lower slabs out to sea and to the sides, the rear rock the portal is cut into
    for(const[k,x,y,z,sx,sy,sz,ry]of[[0,1,-.9,0,9.5,4.4,9.5,0],[1,7.5,-.8,1.5,7,2.3,8,1.1],[2,0,-.7,8,6.5,2.9,4.5,.6],[3,0,-.7,-8,7,3.1,4.5,2.2],
      [1,-5.5,-.6,0,5.5,5,5,0],[2,-8,-.6,6.8,4.6,3.2,4,.9],[3,-8,-.6,-6.8,4.6,3.4,4,2.6],[0,10,-.9,-4,4.5,1.4,4,.2],[1,4,-.9,-9.5,4,1.6,3.5,1.7]]){
      const r=new THREE.Mesh(K.rocks[k],mat(k%2?0x8a857e:0x7f7b74));r.position.set(x,y-5,z);r.scale.set(sx,sy+5,sz);r.rotation.y=ry;g.add(r);}/* the foot 5 m deeper, so the rock does not float where the ground falls away to the sea */
    // the concrete collar the turret turns in, its outer lip and a few drain slots
    g.add(mesh(cyl(4.3,4.7,1.4,16),CON2,0,3.0,0));g.add(mesh(cyl(4.35,4.35,.18,16),CON,0,3.78,0));
    for(let i=0;i<6;i++){const a=i/6*TAU+.26;g.add(mesh(box(.5,.12,.25),STL,Math.cos(a)*4.4,3.3,Math.sin(a)*4.4));}
    // the portal on the landward side, in the face of the rear rock between two side rocks: a concrete face with a lintel, wing walls
    // angled out, the steel door with its handle, a lamp over it, and a camouflage net hung over the rock above
    g.add(mesh(box(2.4,2.8,5.2),CON2,-9.6,1.0,0));g.add(mesh(box(2.6,.4,5.8),CON,-9.7,2.5,0));
    for(const sz of[-1,1]){const w=mesh(box(2.8,1.8,.45),CON2,-11.6,.5,sz*2.9);w.rotation.y=sz*.35;g.add(w);}
    g.add(mesh(box(.14,2.1,1.8),STL,-10.85,.75,0));g.add(mesh(box(.06,.12,.3),CON,-10.95,.9,.6));g.add(mesh(box(.2,.2,.3),mat(0x2a2a26),-10.9,2.05,0));
    for(const[x,z,r]of[[-8.2,1.4,.3],[-8.4,-1.6,-.4]]){const n=mesh(box(2.6,.06,2.4),NET,x,3.0,z);n.rotation.y=r;n.rotation.z=.35;g.add(n);}
    // ventilation hoods and the observation cupola with its slit, on the rock behind the turret
    /* the pipes and the cupola's concrete foot reach down into the rock, which falls away under them (Magnus 29 okt: the cupola hung in the air) */
    for(const[x,z]of[[-5.6,-3.2],[-5.2,3.4]]){g.add(mesh(cyl(.16,.16,4,6),STL,x,2.1,z));g.add(mesh(cyl(.45,.3,.25,8),STL,x,4.15,z));}
    g.add(mesh(cyl(1.35,1.9,4.2,10),CON2,-3.6,.9,6.2));g.add(mesh(cyl(.95,1.15,1.1,10),STL,-3.6,3.5,6.2));g.add(mesh(cyl(1.0,1.0,.14,10),GRN2,-3.6,4.1,6.2));g.add(mesh(box(.3,.14,1.2),mat(0x15181c),-2.75,3.8,6.2));
    g.add(mesh(cyl(.03,.03,3.2,4),STL,-4.4,5.4,6.8));
    // the turret: a faceted octagonal base, an angular body with a sloped front, the roof with its sights and camouflage, the mantlet and
    // the long barrel with its thermal sleeves, fume extractor and muzzle (+x is the muzzle)
    const head=new THREE.Group();head.position.y=3.85;
    head.add(mesh(cyl(3.2,3.45,.8,8),GRN2,0,.4,0));head.add(mesh(box(4.6,1.05,4.3),GRN,-.5,1.3,0));
    const gl=mesh(box(1.7,1.05,4.1),GRN,2.15,1.1,0);gl.rotation.z=-.55;head.add(gl);for(const sz of[-1,1]){const ch=mesh(box(1.4,1.0,1.2),GRN,1.4,1.25,sz*1.95);ch.rotation.y=sz*.5;head.add(ch);}
    head.add(mesh(box(4.4,.14,4.1),GRN2,-.6,1.88,0));head.add(mesh(box(1.2,.7,3.4),GRN2,-3.1,1.25,0));
    for(const[x,z,w,d,r,m]of[[.4,1.1,1.6,1.1,.4,BRN],[-1.9,-.9,1.4,1.5,-.3,BRN],[-.6,-1.6,1.1,.8,.9,STL],[-2.3,1.3,.9,1,.2,STL]]){const q=mesh(box(w,.04,d),m,x,1.97,z);q.rotation.y=r;head.add(q);}
    head.add(mesh(cyl(.36,.42,.5,8),STL,-1.1,2.2,1.15));head.add(mesh(box(.2,.14,.5),mat(0x15181c),-.8,2.32,1.15));head.add(mesh(box(.42,.36,.6),STL,.5,2.13,-1.25));
    head.add(mesh(cyl(.5,.5,.08,10),GRN2,-1.9,1.99,-.5));head.add(mesh(box(.5,.25,.5),STL,-3.2,1.75,1.3));
    head.add(mesh(box(.9,1.1,1.5),GRN2,3.0,1.15,0));
    const bar=(r1,r2,l,x)=>{const b=mesh(cyl(r1,r2,l,12),STL,x,1.15,0);b.rotation.z=PI/2;head.add(b);};
    bar(.17,.21,7.6,7.2);bar(.25,.25,.45,4.4);bar(.25,.25,.45,6.1);bar(.28,.28,1.2,8.2);bar(.23,.23,.55,10.85);
    g.add(head);g.userData.head=head;g.userData.face=true;}
  else if(e.kind==='aa'){
    // a light truck (made over 24 okt, Magnus: too lo-fi; the one before is kept in proto/modeller.html): a bonnet with grille, bumper
    // and lamps, a cab with a sloping windscreen, side windows, roof and mirrors, mudguards over three axles with hubs, a flatbed with
    // drop sides and stakes, ammunition boxes and jerrycans, outriggers down at the sides. The cannon mount on the flatbed turns on a
    // ring: a cradle with side plates, an angled shield, ammunition boxes either side, a sight and the layer's seat; twin barrels with
    // recoil sleeves and muzzle brakes. The barrels lie flat facing aft when it moves
    /* the windows black (Magnus 24 okt), so the cab reads as a cab from above too */
    const body=mat(0x5e4a3e),body2=mat(0x6a5444),body3=mat(0x524036),GL=mat(0x15181c),RED=mat(0x7a3a2e),RED2=mat(0x6a3226),SHD=mat(0x8a8a80);
    // chassis, bed and drop sides with stakes, the tailgate
    g.add(mesh(box(6.9,.35,1.5),BLK,0,.78,0));g.add(mesh(box(4.7,.22,2.5),body,-1.1,1.06,0));
    for(const z of[-1.22,1.22]){g.add(mesh(box(4.7,.45,.08),body2,-1.1,1.4,z));for(const x of[-3.3,-2.2,-1.1,0,1.1])g.add(mesh(box(.1,.5,.12),body3,x,1.42,z*1.01));}
    g.add(mesh(box(.08,.45,2.5),body2,-3.42,1.4,0));
    // the bonnet, grille, bumper and lamps
    g.add(mesh(box(1.05,.85,2.3),body2,3.15,1.55,0));g.add(mesh(box(1.07,.08,2.32),body3,3.15,1.99,0));g.add(mesh(box(.06,.5,1.5),BLK,3.69,1.5,0));
    for(const y of[1.36,1.5,1.64])g.add(mesh(box(.07,.04,1.4),body3,3.71,y,0));
    g.add(mesh(box(.26,.26,2.55),BLK,3.82,1.05,0));for(const z of[-.92,.92]){g.add(mesh(box(.12,.24,.36),R3.lampMat||DK,3.7,1.66,z));g.add(mesh(box(.04,.3,.42),BLK,3.68,1.66,z));}
    // the cab: body, roof, sloping windscreen, side windows, mirrors, and the step under the door
    g.add(mesh(box(1.5,1.55,2.4),body,1.95,1.95,0));g.add(mesh(box(1.6,.1,2.46),body3,1.92,2.77,0));
    const ws=mesh(box(.08,.62,2.0),GL,2.79,2.33,0);ws.rotation.z=.18;g.add(ws);const wf=mesh(box(.1,.8,2.3),body2,2.73,2.3,0);wf.rotation.z=.18;g.add(wf);
    for(const z of[-1,1]){g.add(mesh(box(.75,.5,.04),GL,2.0,2.32,z*1.21));g.add(mesh(box(.05,.5,.06),BLK,2.8,2.35,z*1.32));g.add(mesh(box(.08,.3,.16),BLK,2.85,2.4,z*1.42));
      g.add(mesh(box(.6,.06,.3),BLK,1.95,1.05,z*1.25));}
    g.add(mesh(cyl(.08,.08,1.7,6),BLK,1.12,2.25,-1.05));g.add(mesh(cyl(.11,.11,.2,6),BLK,1.12,3.1,-1.05));g.add(mesh(cyl(.02,.02,1.2,4),BLK,1.4,3.35,.95));
    // wheels with hubs on three axles, the front one under the bonnet, and mudguards over them
    for(const x of[-2.6,-1.4,2.95])for(const z of[-1.2,1.2]){const w=mesh(cyl(.55,.55,.42,10),DK,x,.55,z);w.rotation.x=PI/2;g.add(w);const hb=mesh(cyl(.24,.24,.44,6),MET,x,.55,z*1.005);hb.rotation.x=PI/2;g.add(hb);}
    for(const z of[-1.2,1.2]){g.add(mesh(box(2.5,.08,.55),body3,-2.0,1.17,z));g.add(mesh(box(1.35,.08,.58),body2,2.95,1.17,z));g.add(mesh(box(.08,.3,.58),body2,2.3,1.02,z));}
    // ammunition boxes and jerrycans on the bed
    for(const z of[-.7,.7]){g.add(mesh(box(.8,.5,.6),OLV,-3.0,1.42,z));g.add(mesh(box(.07,.05,.25),BLK,-3.0,1.69,z));}g.add(mesh(box(.5,.4,.35),OLV,-3.0,1.87,.5));
    for(const z of[-.12,.12])g.add(mesh(box(.3,.45,.18),mat(0x3d4a2c),.8,1.4,z+.85));
    /* each outrigger: a beam straight out from the chassis, a leg straight down, a plate on the ground (behind the rear wheels and between the axles).
       They fold (issue 183, Magnus 16 nov: the legs stood down while the truck drove): the beam slides in under the bed and the leg swings up along the
       chassis, driven by aaStay() from the scoot's timers; userData.outB and outL hold the beams and legs (kept apart by the bake) */
    g.userData.outB=[];g.userData.outL=[];
    for(const x of[-3.3,.4])for(const sz of[-1,1]){const bg=new THREE.Group();bg.position.set(x,.8,sz*1.3);bg.userData.z0=sz*1.3;bg.add(mesh(box(.2,.18,1.1),MET,0,0,0));
      const lg=new THREE.Group();lg.position.set(0,0,sz*.48);lg.add(mesh(box(.16,.8,.16),MET,0,-.35,0));lg.add(mesh(box(.5,.06,.5),MET,0,-.76,0));bg.add(lg);g.add(bg);g.userData.outB.push(bg);g.userData.outL.push(lg);}
    // the mount: ring, cradle, shield, ammunition boxes, sight and seat, turning together
    const h=new THREE.Group();h.position.set(-1.1,1.2,0);h.add(mesh(cyl(1.0,1.1,.3,10),RED2,0,.15,0));h.add(mesh(box(1.6,.55,1.4),RED,0,.58,0));
    for(const z of[-.72,.72])h.add(mesh(box(1.1,.95,.12),RED2,.35,1.15,z));
    const sh2=mesh(box(.1,1.0,1.9),SHD,-.62,1.35,0);sh2.rotation.z=-.22;h.add(sh2);h.add(mesh(box(.1,.25,1.9),SHD,-.75,1.88,0));
    for(const z of[-1,1]){h.add(mesh(box(.65,.5,.36),OLV,.25,1.0,z*1.0));h.add(mesh(box(.67,.06,.38),BLK,.25,1.26,z*1.0));}
    h.add(mesh(box(.3,.26,.24),DK,-.1,1.75,.32));h.add(mesh(cyl(.06,.06,.08,8),GL,-.27,1.75,.32).rotateZ(PI/2));
    h.add(mesh(box(.42,.08,.42),DK,.8,.92,0));h.add(mesh(box(.08,.45,.42),DK,1.0,1.15,0));
    // twin barrels, each a group so it lifts as one: barrel, recoil sleeve at the breech, muzzle brake (+y is the muzzle)
    const barrels=[];for(const z of[-.45,.45]){const b=new THREE.Group();b.position.set(.9,1.3,z);b.rotation.z=PI/2-.9;
      b.add(mesh(cyl(.1,.1,3.6,6),DK));b.add(mesh(cyl(.17,.17,1.1,6),BLK,0,-.9,0));b.add(mesh(cyl(.16,.16,.36,6),BLK,0,1.72,0));b.add(mesh(cyl(.13,.13,.08,6),MET,0,1.42,0));h.add(b);barrels.push(b);}
    g.add(h);g.userData.head=h;g.userData.barrels=barrels;g.userData.truck=true;}
  else if(e.kind==='rb'){
    // MANPADS team: a gunner kneeling with the launcher on his shoulder and a loader with a spare tube
    man(-.7,0,0,true);man(.7,.2,.3,false);const t=mesh(cyl(.13,.13,1.6,8),mat(0x2f3a2a),-.6,1.45,.25);t.rotation.z=PI/2-.5;g.add(t);g.add(mesh(box(.25,.25,.25),DK,-.2,1.2,.25));
    const sp=mesh(cyl(.12,.12,1.4,8),mat(0x2f3a2a),1.0,.3,.6);sp.rotation.z=PI/2;g.add(sp);}
  else if(e.kind==='inf'){
    // a squad of four with rifles and a grenade launcher, spread in a loose line
    for(const[x,z,k]of[[-.9,-.9,0],[.8,-.8,1],[-.8,.9,1],[.9,.8,0]]){man(x,z,0,!!k);const r=mesh(box(.9,.08,.08),BLK,x+.5,k?.95:1.25,z+.32);g.add(r);}
    const gl=mesh(cyl(.09,.09,.7,6),BLK,1.2,.95,-.45);gl.rotation.z=PI/2;g.add(gl);}
  else if(e.kind==='at'){
    // anti-tank team: a launcher on a tripod with sight and missile tube, a gunner kneeling behind it and a loader
    const T=mat(0x2a2a20);for(const a of[0,2.1,4.2]){const l=mesh(box(.06,.9,.06),T,Math.cos(a)*.3,.4,Math.sin(a)*.3-.8);l.rotation.z=Math.cos(a)*.35;l.rotation.x=-Math.sin(a)*.35;g.add(l);}
    const tube=mesh(cyl(.18,.18,1.8,8),T,.1,.95,-.8);tube.rotation.z=PI/2;g.add(tube);g.add(mesh(box(.35,.3,.3),DK,-.2,1.2,-.8));
    man(-.9,-.8,0,true);man(-.4,.9,.5,false);const sp=mesh(box(1.2,.3,.4),T,.6,.15,.8);g.add(sp);}
  else if(e.kind==='tank'){
    // enemy tank after a T-72 (issue 107, Magnus 30 okt): six road wheels a side and a rubber skirt, a long sloped glacis with a splash board, an engine deck with
    // grilles and two drums on the rear, a low cast dome turret narrowing to the back with the commander's cupola and its heavy machine
    // gun on the right, the searchlight beside the gun, smoke dischargers on the front, a stowage bin and snorkel at the back, and a long
    // 125 mm gun with a thermal sleeve and fume extractor
    const L=8.0,TZ=1.75,TW=.9;
    for(const sz of[-1,1]){const z=sz*TZ;
      g.add(mesh(box(6.0,.2,TW),BLK,0,.1,z));g.add(mesh(box(7.0,.16,TW),BLK,0,1.33,z));
      for(const sx of[-1,1]){const s=mesh(box(1.25,.2,TW),BLK,sx*3.47,.5,z);s.rotation.z=sx*.72;g.add(s);}
      for(let i=0;i<6;i++)g.add(cz(.44,TW*.78,7,FIT,-2.6+i*1.04,.52,z));
      g.add(cz(.46,TW*.85,8,MET,-L/2+.45,.95,z));g.add(cz(.4,TW*.85,8,MET,L/2-.45,.95,z));
      g.add(mesh(box(6.6,.5,.06),LOW,-.1,1.42,sz*(TZ+TW/2+.03)));}
    /* the hull: narrow between the tracks, and its top plate wide over them, the glacis running through both */
    const H=[[-3.72,.55],[2.9,.55],[3.95,1.15],[4.05,1.35],[2.35,2.06],[-2.9,2.06],[-3.72,1.92]];/* inside the top plate (Magnus 2 nov: the two shared the glacis, the top and the rear and flickered grey and red) */
    g.add(mesh(prof(H,2.7),LOW));
    g.add(mesh(prof([[-3.75,1.5],[3.72,1.5],[2.35,2.12],[-2.9,2.12],[-3.75,1.95]],4.46),RUST));
    {const sb=mesh(box(.1,.24,2.7),RUST2,3.15,1.86,0);sb.rotation.z=-.42;g.add(sb);}
    for(const z of[-1.45,1.45])g.add(mesh(box(.22,.18,.22),FIT,3.05,1.86,z));
    g.add(mesh(box(2.0,.05,2.7),mat(0x4a201a),-2.55,2.14,0));for(let i=0;i<4;i++)g.add(mesh(box(.1,.06,2.4),FIT,-3.3+i*.5,2.18,0));
    for(const z of[-.62,.62])g.add(cz(.3,.95,7,MET,-4.02,1.72,z));
    g.add(cz(.16,3.0,7,mat(0x4a3a2a),-3.55,2.12,0));
    for(const x of[1.0,-.1,-1.2])g.add(mesh(box(.95,.36,.55),LOW,x,2.3,1.9));
    /* the turret */
    const T=new THREE.Group(),t=o=>{T.add(o);return o;};
    /* the dome's height at (x,z), a little under its true curve since its facets lie inside it; the parts on it stand there */
    const dy=(x,z)=>{const ux=(x+.35)/1.85,uz=z/(1.6*(ux<0?1+.2*ux:1));return 2.3+.8*Math.sqrt(Math.max(0,1-ux*ux-uz*uz))-.04;};
    t(mesh(cyl(1.5,1.6,.22,12),RUST2,-.35,2.22,0));
    {const d=new THREE.SphereGeometry(1,16,6,0,2*PI,0,PI/2),P=d.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i);if(x<0)P.setZ(i,P.getZ(i)*(1+.2*x));}d.computeVertexNormals();
      const dm=mesh(d,RUST2,-.35,2.3,0);dm.scale.set(1.85,.8,1.6);t(dm);}
    t(mesh(box(.55,.6,1.0),RUST2,1.5,2.66,0));t(cx(.3,.34,.5,8,GUN2,1.85,2.66,0));
    t(cx(.18,.2,2.5,8,GUN2,3.3,2.66,0));for(const x of[2.45,5.3])t(cx(.21,.21,.2,8,GUN,x,2.66,0));
    t(cx(.26,.26,.75,8,GUN,4.6,2.66,0));t(cx(.15,.17,2.3,8,GUN2,6.1,2.66,0));t(cx(.17,.17,.22,8,GUN,7.35,2.66,0));
    {const y=dy(.9,.9)+.16;t(mesh(box(.32,.36,.32),FIT,.9,y,.9));t(cx(.17,.17,.1,8,mat(0x8a8a70),1.1,y,.9));}
    for(const sz of[-1,1])for(let i=0;i<3;i++){const x=.55-i*.22,z=sz*(1.05+i*.06),s=mesh(cyl(.07,.07,.34,5),FIT,x,dy(x,z)+.08,z);s.rotation.z=-1.1;s.rotation.x=sz*.35;t(s);}
    {const y=dy(-.65,.62);t(mesh(cyl(.42,.46,.28,8),RUST3,-.65,y+.14,.62));t(mesh(cyl(.4,.4,.06,8),FIT,-.65,y+.31,.62));
    t(mesh(box(.3,.14,.14),FIT,-.45,y+.4,.62));t(cx(.035,.035,1.1,5,FIT,.2,y+.43,.62));}
    t(mesh(cyl(.34,.34,.06,8),FIT,-.7,dy(-.7,-.62)+.03,-.62));t(mesh(box(.3,.3,.32),FIT,.35,dy(.35,-.7)+.13,-.7));
    t(mesh(box(.62,.52,2.1),LOW,-2.3,2.6,0));t(cz(.09,1.7,6,FIT,-2.3,2.95,0));
    t(mesh(cyl(.02,.02,2.2,4),FIT,-1.4,dy(-1.4,-.85)+1.08,-.85));
    pivotOn(T,-.35,2.6,0);g.add(T);g.userData.head=T;}
  else{
    // light armour after a BTR-82A (issue 107, Magnus 30 okt): eight wheels in two pairs with the gap of the side door between them, a long boat hull with a wedge
    // nose, a splash board and sides sloping in above the wheels, roof hatches and the engine grille at the back, and a small turret
    // with a 30 mm cannon, a coaxial machine gun, the gunner's sight and smoke dischargers
    const HC=mat(0x7a2e26),HD=mat(0x5a2420);
    for(const x of[-2.45,-1.1,.9,2.25])for(const sz of[-1,1]){g.add(cz(.56,.42,12,BLK,x,.56,sz*1.38));g.add(cz(.24,.46,8,MET,x,.56,sz*1.38));}
    g.add(mesh(prof([[-3.5,.78],[2.6,.78],[3.7,1.25],[3.78,1.42],[-3.5,1.42]],2.9),LOW));g.add(mesh(prof([[-3.5,1.42],[3.78,1.42],[2.45,2.05],[-3.1,2.05],[-3.5,1.6]],2.9,[1.42,2.05,.74]),HC));
    {const sb=mesh(box(.08,.42,2.1),HD,3.18,1.75,0);sb.rotation.z=-.62;g.add(sb);}
    for(const z of[-.95,.95])g.add(cx(.1,.1,.12,8,mat(0x8a8a70),3.7,1.45,z));
    for(const sz of[-1,1]){g.add(mesh(box(.75,.62,.06),LOW,-.1,1.15,sz*1.46));g.add(mesh(box(5.2,.08,.08),FIT,-.35,1.42,sz*1.47));}
    for(const x of[-1.6,-.7])for(const z of[-.45,.45])g.add(mesh(box(.6,.05,.55),FIT,x,2.08,z));
    g.add(mesh(box(1.3,.05,1.5),FIT,-2.5,2.08,0));for(let i=0;i<4;i++)g.add(mesh(box(.08,.06,1.4),HD,-3.05+i*.36,2.12,0));
    for(const z of[-.8,.8])g.add(mesh(cyl(.02,.02,2.2,4),FIT,-2.9,3.15,z));
    const T=new THREE.Group(),t=o=>{T.add(o);return o;};
    t(mesh(cyl(.78,.82,.18,12),HD,.4,2.13,0));
    t(mesh(prof([[-.55,2.15],[.95,2.15],[1.15,2.4],[.85,2.72],[-.45,2.72],[-.65,2.4]],1.5,[2.4,2.72,.78]),HD));
    t(cx(.07,.08,2.5,6,GUN,2.35,2.48,-.1));t(cx(.1,.1,.24,6,GUN,3.65,2.48,-.1));t(cx(.11,.11,.4,6,GUN2,1.25,2.48,-.1));
    t(cx(.035,.035,.8,5,GUN,1.5,2.36,.32));
    t(mesh(box(.32,.26,.3),FIT,.15,2.86,.42));t(mesh(cyl(.28,.28,.05,8),FIT,.0,2.75,-.32));
    for(const sz of[-1,1])for(let i=0;i<3;i++){const y=2.45+i*.11,w=.75*(1-.22*Math.min(1,(y-2.4)/.32));const s=mesh(cyl(.06,.06,.3,6),FIT,-.4,y,sz*(w+.07));s.rotation.x=sz*1.0;t(s);}/* on the turret's sloping side */
    pivotOn(T,.4,2.45,0);g.add(T);g.userData.head=T;}
  {const r=sh(bake(g,!String(e.id).startsWith('hulk')));/* the rusting hulks keep a geometry per colour, so each part gets its own rust */if(e.kind==='tank'||e.kind==='light'||e.kind==='aa'){contactShadow(r,.02);r.scale.setScalar(.8);}/* ground vehicles at 0.8, like ours */return r;}
}

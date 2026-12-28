/* ================= the buildings before 29 Dec (issue 349) =================
   As they were in index.html, for the comparison on the bench only; the game's own are in its building kit. Inside a function of their own, since some names are still in use there */
const KBO=(()=>{
/* a gable roof prism along x: halfW across, rise high, len long */
function gableLen(len,halfW,rise){/* named apart from gableGeo(right) below, which the later declaration would win */const s=new THREE.Shape();s.moveTo(-halfW,0);s.lineTo(halfW,0);s.lineTo(0,rise);s.closePath();
  const ge=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});ge.translate(0,0,-len/2);ge.rotateY(PI/2);return ge;}
/* a service plate: a level concrete slab with a yellow edge, a white H and a lamp at its outer corner */
function mkPlateMesh(q){const g=new THREE.Group(),h=Math.max(.5,q.y3-q.lo+.6),S=PLATE;g.position.set(q.x,0,q.y);g.rotation.y=-q.a;
  g.add(mesh(box(S,h,S),mat(0x5f6c4a),0,q.y3-h/2,0));/* painted in terrain green (issue 106) */
  for(const[x,z,w,d]of[[0,S/2-.25,S,.4],[0,-S/2+.25,S,.4],[S/2-.25,0,.4,S],[-S/2+.25,0,.4,S]])g.add(mesh(box(w,.05,d),mat(0x56633f),x,q.y3+.06,z));
  const hm=new THREE.Group();for(const z of[-1.1,1.1])hm.add(mesh(box(2.6,.05,.42),mat(0xdedacb),0,q.y3+.06,z));hm.add(mesh(box(.42,.05,2.2),mat(0xdedacb),0,q.y3+.06,0));hm.visible=false;g.add(hm);g.userData.hmark=hm;/* the sprayed white H, shown once the point is taken (issue 106); 6 cm up, not 2: at a distance the marks fought the slab's top for the depth (issue 53) */
  g.add(mesh(cyl(.08,.1,3.2,5),mat(0x737d84),S/2+.3,q.y3+1.6-.2,S/2+.3));g.add(mesh(box(.5,.3,.5),R3.lampMat,S/2+.3,q.y3+3.2,S/2+.3));
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;}
function mkRadar(g,r){
  const b=pointBld(r),y0=groundY(r.x,r.y),Rc=1.5,[mx,mz]=radarMastAt(b),wx=b.x+mx,wy=b.y+mz,gm=groundY(wx,wy),Y0=.5,T3=TAU/3;
  const U=new THREE.Vector3(0,1,0),M=new THREE.Group();
  if(!GEOS.has('prism3')){const pg=new THREE.CylinderGeometry(.5,.5,1,3,1,true);GEOS.set('prism3',pg);}
  const PR=GEOS.get('prism3'),RED=mat(0xc9291f),WHT=mat(0xe9e9e4),GRY=mat(0x80878c),DRK=mat(0x3f454a),CON=mat(0x9a9b94),STAY=mat(0x5b6268),
    WALL=mat(0x8a8f8c),ROOF=mat(0x4a5058),LT=mat(0xb5b9b6),DOOR=mat(0x30363a),FENCE=mat(0x9aa0a4);
  const lampM=new THREE.MeshBasicMaterial({color:0xff2a2a});
  const bm=(P,m,a,c,t)=>{const d=new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),L=d.length(),o=mesh(PR,m,(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2);o.scale.set(t,L,t);o.quaternion.setFromUnitVectors(U,d.normalize());P.add(o);return o;};
  const add=(ge,m,x,y,z,P)=>{const o=mesh(ge,m,x,y,z);(P||g).add(o);return o;};
  /* the three directions: turned to where the 12 anchors stand best */
  /* stays from two levels, six in all (Magnus 30 okt: too many at four); each anchor's best spot near its line, and the turn where those are
     best (15 nov: the turn was chosen by the lines alone, and on ö 4787 two anchors stood in the sea), in radarStays (issue 210) */
  const RS=radarStays(wx,wy,(x,y)=>heightAt(x,y)<.5,(x,y)=>canopyTop(x,y)-groundY(x,y)>2),ph=RS.ph;
  g.userData.stays=RS.A.map(s=>({x:wx+s.ax,y:wy+s.az}));/* where the anchors stand, in the world (t150) */
  const C=i=>[Rc*Math.cos(ph+i*T3),Rc*Math.sin(ph+i*T3)];/* a leg points along each stay direction */
  M.position.set(mx,gm-y0,mz);
  for(let s=0;s<9;s++){const m=s%2?WHT:RED,ya=s*16,yb=ya+16;
    for(let i=0;i<3;i++){const A=C(i),B=C((i+1)%3);
      bm(M,m,[A[0],s?ya:-1.4,A[1]],[A[0],yb,A[1]],.24);
      bm(M,m,[A[0],yb,A[1]],[B[0],yb,B[1]],.15);bm(M,m,[A[0],ya+8,A[1]],[B[0],ya+8,B[1]],.12);
      for(let p=0;p<2;p++){const y1=ya+p*8,y2=y1+8,f=(s+p)%2,P=f?B:A,Q=f?A:B;bm(M,m,[P[0],y1,P[1]],[Q[0],y2,Q[1]],.13);}}}
  /* foot: a concrete plinth and a block under each leg */
  add(cyl(2.7,3,.8,6),CON,0,0,0,M);for(let i=0;i<3;i++){const A=C(i);add(box(1.3,1.6,1.3),CON,A[0],-.2,A[1],M);}
  /* no platforms (Magnus 30 okt): the obstruction lamps sit on the legs, at the stay levels and halfway between */
  for(const h of[32,64,96,128])for(let i=0;i<3;i++){const A=C(i);add(box(.8,.8,.8),lampM,A[0]*1.2,h,A[1]*1.2,M);}
  /* the top: a pole and two panel antennas; the leg lamps blink by userData.lamp, whose material they share */
  bm(M,RED,[0,144,0],[0,154,0],.24);for(let i=0;i<3;i++){const A=C(i);bm(M,RED,[A[0],144,A[1]],[0,146,0],.15);}/* the pole stands on struts from the three legs */add(box(.5,2.2,.18),LT,.36,149,0,M);add(box(.18,2.2,.5),LT,0,149,-.36,M);bm(M,DRK,[0,154,0],[0,156,0],.05);
  g.userData.lamp=M.children.find(o=>o.material===lampM);g.add(M);
  /* the point's marker is the mast's top lamp, red and green once taken, blinking; none on the house (Magnus 30 okt) */
  g.userData.top=add(box(1,1,1),new THREE.MeshBasicMaterial({color:0xe0283a}),mx,gm-y0+155,mz);g.userData.blink=true;
  /* stays: from each leg at each level out to a block on the ground, where the ground and the canopy allow */
  for(const{i,h,ax,az}of RS.A){
    const ay=groundY(wx+ax,wy+az)-gm,A=C(i);add(box(2.2,1.2,2.2),CON,ax,ay+.1,az,M);bm(M,STAY,[A[0],h,A[1]],[ax,ay+.75,az],.16);}
  /* the building: plinth, walls, roof with a rooftop unit, door with a canopy, windows, a generator shed and a floodlight */
  const BX=-3.6,BZ=3.3;
  add(box(7.3,.35,5.3),mat(0x6f736f),BX,Y0+.17,BZ);add(box(7,3.4,5),WALL,BX,Y0+1.7,BZ);add(box(7.5,.3,5.5),ROOF,BX,Y0+3.55,BZ);
  add(box(7.5,.35,.2),ROOF,BX,Y0+3.82,BZ+2.65);add(box(7.5,.35,.2),ROOF,BX,Y0+3.82,BZ-2.65);add(box(.2,.35,5.5),ROOF,BX+3.65,Y0+3.82,BZ);add(box(.2,.35,5.5),ROOF,BX-3.65,Y0+3.82,BZ);
  add(box(1.8,.9,1.3),LT,BX-1.6,Y0+4.15,BZ-.9);add(cyl(.5,.5,.1,8),DRK,BX-1.6,Y0+4.64,BZ-.9);add(box(.9,.35,.9),LT,BX+1.4,Y0+3.87,BZ+.4);
  add(cyl(.12,.12,1.4,5),GRY,BX+2.4,Y0+4.4,BZ-1.2);add(cyl(.12,.12,1.1,5),GRY,BX+2.9,Y0+4.25,BZ-.5);add(cyl(.03,.03,3.2,3),DRK,BX+.6,Y0+5.2,BZ-1.6);
  add(box(1.1,2.2,.14),DOOR,BX+2,Y0+1.2,BZ+2.57);add(box(1.9,.14,1.1),ROOF,BX+2,Y0+2.5,BZ+3.05);add(box(1.6,.2,.8),CON,BX+2,Y0+.1,BZ+3.2);
  for(const x of[-2.3,-.4,-4.8])add(box(1.1,.9,.12),R3.winMat,BX+x-.2,Y0+1.9,BZ+2.52);
  for(const z of[-1.2,1.2])add(box(.12,.9,1.1),R3.winMat,BX-3.52,Y0+1.9,BZ+z);
  add(box(3,2.3,2.4),mat(0x7a7f7b),2.9,Y0+1.15,4.4);add(box(3.4,.25,2.8),ROOF,2.9,Y0+2.4,4.4);add(box(.1,1.8,1.6),DOOR,1.35,Y0+1,4.4);add(cyl(.18,.18,.9,5),GRY,3.6,Y0+2.95,4.6);
  const tk=add(cyl(.9,.9,3.2,10),mat(0x6d7a63),5.2,Y0+1.35,-1.2);tk.rotation.x=PI/2;add(box(1.5,.9,.3),CON,5.2,Y0+.45,-2.2);add(box(1.5,.9,.3),CON,5.2,Y0+.45,-.2);
  add(box(1,1.6,.8),mat(0x7d8a93),-6.4,Y0+.8,-3.2);add(box(1,1.6,.8),mat(0x7d8a93),-5.1,Y0+.8,-3.2);
  add(cyl(.07,.1,5.2,5),GRY,-.2,Y0+2.6,6.5);add(box(.9,.3,.5),R3.lampMat,-.2,Y0+5.2,6.5);
  /* the antenna tower: a concrete foot, a steel shaft, a platform and the turntable; the air-search antenna is a curved reflector with a
     feed horn on two arms, a frame behind and an IFF bar on top (userData.dish turns it) */
  const TX=1.5,TZ=-1.5;
  add(cyl(1.7,2,3.4,12),CON,TX,Y0+1.7,TZ);add(box(.9,2,.12),DOOR,TX,Y0+1.2,TZ+1.85);add(cyl(1.05,1.25,5.4,10),mat(0xb9bdb9),TX,Y0+6.1,TZ);
  add(cyl(1.9,1.9,.25,12),GRY,TX,Y0+8.9,TZ);add(cyl(1.25,1.25,.5,12),DRK,TX,Y0+9.27,TZ);/* no rail posts: the reflector sweeps over the platform's edge */
  const Dg=new THREE.Group(),RM=new THREE.MeshLambertMaterial({color:0xd8dcd6,side:THREE.DoubleSide});
  const rf=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,3.4,14,1,true,-PI/2-1,2),RM);rf.position.set(2.2,1.9,0);Dg.add(rf);
  Dg.add(mesh(box(1.4,.7,1.4),DRK,-.3,.2,0));bm(Dg,DRK,[0,.4,0],[-1.2,1.1,0],.3);
  for(const z of[-2.2,0,2.2]){const xa=2.2-Math.sqrt(3.4*3.4-z*z);Dg.add(mesh(box(.16,3.4,.16),GRY,xa-.07,1.9,z));}
  {const xr=z=>2.2-Math.sqrt(3.4*3.4-z*z)-.15;bm(Dg,GRY,[xr(-2.2),1.9,-2.2],[xr(0),1.9,0],.1);bm(Dg,GRY,[xr(0),1.9,0],[xr(2.2),1.9,2.2],.1);}/* the cross bar runs along the ribs */{const xi=z=>2.2-Math.sqrt(3.4*3.4-z*z)-.05,Z=[-2.3,-1.15,0,1.15,2.3];for(let i=0;i<4;i++)bm(Dg,DRK,[xi(Z[i]),3.72,Z[i]],[xi(Z[i+1]),3.72,Z[i+1]],.26);}/* the IFF bar follows the reflector's top edge */
  bm(Dg,GRY,[-1.2,3.4,0],[1.2,2.0,0],.1);bm(Dg,GRY,[-1.2,.4,0],[1.2,1.7,0],.1);Dg.add(mesh(box(.5,.45,.8),DRK,1.4,1.9,0));
  Dg.position.set(TX,Y0+9.52,TZ);g.add(Dg);g.userData.dish=Dg;
  /* the fence round the yard, open on the side the capture point is on */
  const ga=b.a+PI,S=7.6,pts=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++){const t=-S+j*S*2/4;pts.push(i===0?[t,-S]:i===1?[S,t]:i===2?[-t,S]:[-S,-t]);}
  pts.forEach((p,i)=>{add(cyl(.06,.06,1.8,4),FENCE,p[0],Y0+.9,p[1]);const q=pts[(i+1)%pts.length],mxx=(p[0]+q[0])/2,mzz=(p[1]+q[1])/2;
    if(Math.cos(Math.atan2(mzz,mxx)-ga)>.87)return;for(const h of[.6,1.6])bm(g,FENCE,[p[0],Y0+h,p[1]],[q[0],Y0+h,q[1]],.05);});
}
/* the camouflaged command post and forward yard (issue 106, Magnus 30 okt): real field positions, dug in under turf and hung with
   netting, in terrain colours and low against the sky. Shared by mkPointMesh's 'central' and 'varv'. Nothing red shows while the enemy
   holds the point (the lamp gave its position away): a green lamp and a Swedish flag on a pole are hidden until it is taken
   (userData.top, userData.flag, shown by the render loop), and the service plates get a sprayed white H then too (userData.pads) */
let KAM=null;
function kamMats(){if(KAM)return KAM;return KAM={EARTH:mat(0x5a4d38),EARTH2:mat(0x4c4130),GRASS:mat(0x5b6a3f),GRASS2:mat(0x4e5c36),TUFT:mat(0x66763f),NG:mat(0x3e4a2c),NB:mat(0x5a4a30),ND:mat(0x2f3a24),NT:mat(0x6a6a42),
  OLV:mat(0x434b35),OLV2:mat(0x3a4230),BRN:mat(0x59492f),GRY:mat(0x575a52),DRK:mat(0x1f221d),CON:mat(0x666a60)};}
/* a thin bar between two points */
function kamBar(P,m,a,c,t){const d=new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),L=d.length(),o=mesh(cyl(.5,.5,1,4),m,(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2);o.scale.set(t,L,t);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());P.add(o);return o;}
/* a sheet of netting w by d at (x,y,z), pitched by rx (about x) and rz (about z) */
function kamNet(g,m,x,y,z,w,d,rx,rz){const o=mesh(box(w,.06,d),m,x,y,z);o.rotation.set(rx||0,0,rz||0);g.add(o);return o;}
/* a net over an area, higher at z0 than at z1: a main sheet and five loose patches of the other colours a few cm above it, so that it reads as blotches */
function kamRoof(g,x0,z0,x1,z1,yHi,yLo,seed){const M=kamMats(),w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,ym=(yHi+yLo)/2,rx=Math.atan2(yHi-yLo,d),L=Math.hypot(d,yHi-yLo);
  kamNet(g,M.NG,cx,ym,cz,w,L,rx,0);let s=seed;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  [M.NB,M.ND,M.NT,M.NB,M.ND].forEach((m,i)=>{const pw=w*(.25+R()*.25),pd=L*(.25+R()*.3),u=(R()-.5)*(w-pw),v=(R()-.5)*(L-pd);kamNet(g,m,cx+u,ym-v*Math.sin(rx)+.045*(i+1),cz+v*Math.cos(rx),pw,pd,rx,0);});}
const kamPole=(g,x,z,h,m)=>g.add(mesh(cyl(.09,.11,h,5),m||kamMats().DRK,x,h/2,z));
/* a tent along x: a ridge profile with sloping sides */
function kamTent(g,x,z,len,w,h,m){g.add(mesh(prof([[-len/2,0],[len/2,0],[len/2-.15,h*.8],[len/2-.55,h],[-len/2+.55,h],[-len/2+.15,h*.8]],w,[0,h,.3]),m,x,0,z));}
/* a lorry, nose towards +x: a cab, a canvas-covered body, six wheels */
function kamTruck(g,x,z,ry){const M=kamMats(),T=new THREE.Group();
  T.add(mesh(box(5.6,.5,2.2),M.DRK,0,.65,0));T.add(mesh(box(1.7,1.5,2.1),M.OLV2,2.1,1.55,0));T.add(mesh(box(.1,.6,1.7),R3.winMat,3.0,1.9,0));
  T.add(mesh(prof([[-2.9,0],[1.2,0],[1.2,.7],[.9,1.55],[-2.6,1.55],[-2.9,.9]],2.2,[0,1.55,.7]),M.OLV,0,1.1,0));
  for(const x2 of[-2,-.9,2.1])for(const s of[-1,1]){const w=mesh(cyl(.5,.5,.4,8),M.DRK,x2,.5,s*1.0);w.rotation.x=PI/2;T.add(w);}
  T.position.set(x,0,z);T.rotation.y=ry||0;g.add(T);return T;}
/* the Swedish flag on a pole, hidden until the point is taken: a blue cloth with a yellow cross offset to the hoist side, on a grey pole
   of height h standing at (x,y0,z); the render loop turns the group a little about the pole so that it flutters (userData.flag) */
function kamFlag(g,x,y0,z,h){const F=new THREE.Group(),B=mat(0x006aa7),Y=mat(0xfecc00);
  F.add(mesh(cyl(.07,.1,h,5),mat(0x8a8f8c),0,h/2,0));F.add(mesh(box(3.6,2.25,.05),B,1.85,h-1.2,0));
  F.add(mesh(box(.5,2.25,.07),Y,1.15,h-1.2,0));F.add(mesh(box(3.6,.5,.07),Y,1.85,h-1.2,0));
  F.position.set(x,y0,z);F.visible=false;g.add(F);g.userData.flag=F;return F;}
/* the command post: dug in under a turf-roofed bank, the cutting with the door on the +x side, vents and a low guyed mast, a lorry and
   a tent under nets, and the green lamp on the mast (hidden until taken) with the flag on its own pole on the bank */
function kamCentral(g){const M=kamMats();
  g.add(mesh(box(16,.4,16),M.EARTH2,0,.2,0));
  g.add(mesh(prof([[-7.2,0],[5.2,0],[4.2,1.4],[2.6,3.0],[-4.8,3.2],[-6.4,1.6]],8.4,[0,3.2,.5]),M.GRASS,-.6,0,-.4));
  g.add(mesh(prof([[-7.8,0],[-5,0],[-5.6,1.0],[-7.4,1.5]],10.6,[0,1.5,.6]),M.GRASS2,-.2,0,-.4));
  {const d=new THREE.SphereGeometry(1,8,4,0,2*PI,0,PI/2),m=mesh(d,M.GRASS2,-3.4,2.9,-.6);m.scale.set(2.8,.6,2.3);g.add(m);
   const m2=mesh(d,M.EARTH,-.2,3.0,1.2);m2.scale.set(1.8,.45,1.5);g.add(m2);}
  for(const[x,z,h]of[[-5.3,1.4,.5],[-4.2,-2.8,.4],[-1.3,-2.4,.55],[.9,.9,.45],[1.6,-1.8,.5],[-2.6,1.7,.35],[-6,-1.5,.4]])g.add(mesh(cyl(0,.22,h,4),M.TUFT,x,3.0+h/2-Math.max(0,x+2)*.3,z));
  g.add(mesh(box(.5,2.6,2.6),M.CON,3.7,1.3,0));g.add(mesh(box(.12,2.0,1.4),M.DRK,3.98,1.1,0));g.add(mesh(box(.9,.3,2.8),M.CON,3.8,2.7,0));
  for(const s of[-1,1]){const w=mesh(box(3.0,2.2,.4),M.CON,5.0,1.1,s*1.7);w.rotation.y=s*-.28;g.add(w);
    g.add(mesh(prof([[0,0],[4.6,0],[2.2,1.8],[0,2.4]],3.0,[0,2.4,.4]),M.EARTH,2.9,0,s*3.7));}
  g.add(mesh(box(.14,.5,.9),R3.winMat,3.64,2.1,-1.5));
  for(const[x,z]of[[-2.6,.2],[-1.0,1.4]]){g.add(mesh(cyl(.28,.34,.7,6),M.GRY,x,3.35,z));g.add(mesh(cyl(.32,.32,.1,6),M.DRK,x,3.74,z));}
  g.add(mesh(cyl(.07,.1,5.0,5),M.OLV2,-4.6,5.4,1.8));kamBar(g,M.DRK,[-4.6,7.9,1.8],[-4.6,9.4,1.8],.04);
  for(const a of[0,PI*.66,-PI*.66])kamBar(g,M.DRK,[-4.6,7.2,1.8],[-4.6+Math.cos(a)*3.4,.3,1.8+Math.sin(a)*3.4],.03);
  kamBar(g,M.OLV2,[-6.4,3.1,-2.4],[-1.6,3.3,-2.4],.09);
  for(const[x,z,h]of[[-7,4.8,2.5],[-.8,4.8,2.5],[-7,8,1.3],[-.8,8,1.3]])kamPole(g,x,z,h);
  kamRoof(g,-7.4,4.5,-.4,8.2,2.55,1.2,17);kamTruck(g,-4,6.3,0);
  for(const[x,z,h]of[[-7.6,-5.4,2.2],[-2.6,-5.4,2.2],[-7.6,-7.8,1.2],[-2.6,-7.8,1.2]])kamPole(g,x,z,h);
  kamRoof(g,-8,-8.2,-2.2,-5.0,1.25,2.2,29);kamTent(g,-5,-6.6,4.2,2.6,1.7,M.OLV);
  g.add(mesh(box(1.4,.9,.8),M.OLV2,2.8,.65,4.4));for(const[x,z]of[[3.8,5.2],[4.5,5.4],[4.2,4.6]])g.add(mesh(cyl(.3,.3,.9,7),M.BRN,x,.85,z));
  for(const[x,z]of[[1.8,3.4],[5.4,3.4]])kamPole(g,x,z,1.7);kamRoof(g,1.6,3.4,5.6,6.4,1.7,1.5,41);
  kamFlag(g,.6,3.0,-.8,6);
  const top=new THREE.Mesh(new THREE.SphereGeometry(.9,10,8),new THREE.MeshBasicMaterial({color:0x3fd06a}));top.position.set(-4.6,9.9,1.8);top.visible=false;g.add(top);g.userData.top=top;g.userData.hid=true;}
/* the forward yard: one large net on poles over the work area, skirts on three sides and the lane side (-x) half open, containers, a tent,
   a generator, crates and drums under it, a lorry under a small net, a low earth bank behind; the green lamp on a mast at the front pole
   (hidden until taken) and the flag on a pole behind the bank */
function kamVarv(g){const M=kamMats();
  g.add(mesh(box(16,.4,16),M.EARTH2,0,.2,0));
  g.add(mesh(prof([[-7,0],[7,0],[6,.6],[4,1.2],[-5,1.2],[-6.5,.6]],1.6,[0,1.2,.5]),M.EARTH,0,0,-7.2));
  for(const[x,z,h]of[[-6.2,-4.8,4],[6.2,-4.8,4],[-6.2,4.8,2.3],[6.2,4.8,2.3],[0,-4.8,4.3]])kamPole(g,x,z,h,M.OLV2);
  kamRoof(g,-7,-5.6,7,5.8,4.1,2.1,53);
  kamNet(g,M.NG,0,2.4,-6.1,14,2.8,-.5,0);kamNet(g,M.NB,7.1,2.3,-.4,2.6,10.5,0,.6);kamNet(g,M.ND,-7.0,2.9,-3.0,2.2,5.2,0,-.6);kamNet(g,M.NG,0,1.0,6.3,14,1.6,.9,0);
  g.add(mesh(box(5.8,2.4,2.4),M.OLV,-3.6,1.6,-2.6));g.add(mesh(box(.1,1.6,2.0),M.DRK,-.7,1.5,-2.6));
  g.add(mesh(box(5.8,2.3,2.4),M.BRN,3.3,1.55,-2.9));g.add(mesh(box(5.0,1.6,.1),M.DRK,3.3,1.5,-1.7));
  kamTent(g,-2,2.3,4.2,2.8,2.0,M.OLV2);
  g.add(mesh(box(1.8,1.0,1.0),M.OLV2,4,.9,2.4));g.add(mesh(box(2.4,.18,1.1),M.DRK,4,1.45,2.4));
  for(const[x,z]of[[1.6,.8],[2.3,1.1],[1.9,1.8]])g.add(mesh(box(.8,.6,.8),M.BRN,x,.7,z));
  for(const[x,z]of[[-5.6,1.4],[-5.1,2.1],[-5.9,2.3]])g.add(mesh(cyl(.3,.3,.9,7),M.GRY,x,.85,z));
  kamTruck(g,2.6,7.0,-.1);for(const x of[-.6,6.2])kamPole(g,x,8,2.0,M.OLV2);kamRoof(g,-.6,6.4,6.2,8.2,2.1,2.6,71);
  g.add(mesh(cyl(.06,.08,3.4,5),M.DRK,-6.2,5.7,-4.8));
  kamFlag(g,5.5,.6,-7.7,7);
  const top=new THREE.Mesh(new THREE.SphereGeometry(.8,10,8),new THREE.MeshBasicMaterial({color:0x3fd06a}));top.position.set(-6.2,7.7,-4.8);top.visible=false;g.add(top);g.userData.top=top;g.userData.hid=true;}
function mkPointMesh(r){
  const g=new THREE.Group(),C=0x8a8f8c,D=0x5d625f,ROOF=0x4a5058;let topY=12;
  if(r.type!=='hamn'&&r.type!=='farja'&&r.type!=='central'&&r.type!=='varv')g.add(mesh(box(16,.5,16),mat(0x6e706a),0,.25,0));
  if(r.type==='central')kamCentral(g);/* issue 106 */
  else if(r.type==='verkstad'){const hall=new THREE.Group();hall.add(mesh(box(12,6,9),mat(0x7c8173),0,3.5,0));hall.add(mesh(box(12.6,.6,9.6),mat(ROOF),0,6.8,0));hall.add(mesh(box(.2,4.6,6),mat(0x3b3f3c),6.05,2.8,0));hall.position.set(-1.5,0,0);g.add(hall);
    g.add(mesh(cyl(.22,.3,9,6),mat(0x9aa0a4),5.5,4.5,-5.5));g.add(mesh(box(2.4,.8,.4),mat(0x2f3a44),5.5,8.4,-5.5));g.add(mesh(box(2,.5,.1),R3.lampMat,5.5,8.4,-5.25));
    const top=new THREE.Mesh(new THREE.SphereGeometry(.8,10,8),new THREE.MeshBasicMaterial({color:0xe0283a}));top.position.set(5.5,9.6,-5.5);g.add(top);g.userData.top=top;}
  else if(r.type==='radar'){mkRadar(g,r);}
  else if(r.type==='hamn'||r.type==='farja'){/* the ferry's point too, at the edge of the quay (Magnus 7 nov: a house stood in the way of what is landed). The harbour point is a lamp post, not a building (decided 25 okt, Magnus, issue 70: the harbour office
       stood 11 m from the point on the quay or the slope and floated over the ground there): a grey post with a lamp on an arm and
       the point's light on top */
    g.add(mesh(cyl(.12,.16,6.5,6),mat(0x9aa0a4),0,3.25,0));g.add(mesh(box(1,.12,.12),mat(0x9aa0a4),.45,5.9,0));g.add(mesh(box(.42,.3,.42),R3.lampMat,.85,5.7,0));
    const top=new THREE.Mesh(new THREE.SphereGeometry(.7,10,8),new THREE.MeshBasicMaterial({color:0xe0283a}));top.position.set(0,7.1,0);g.add(top);g.userData.top=top;}
  else if(r.type==='kraft'||r.type==='olja')scenPointMesh(g,r);/* issue 129 */
  else kamVarv(g);/* the forward yard (issue 106) */
  // the building sits beside the capture point, so vehicles taking it do not drive into the walls
  if(g.userData.top)g.userData.top.scale.setScalar(r.type==='hamn'?1.1:g.userData.hid?.6:1.7);/* the camouflaged points' green lamp is small: the flag is the sign (issue 106) */
  /* the harbour's post stands 3.5 m from the point towards where the office stood, on the ground under itself */
  if(r.type==='hamn'){const b=pointBld(r),d=Math.hypot(b.x-r.x,b.y-r.y)||1,px=r.x+(b.x-r.x)/d*3.5,py=r.y+(b.y-r.y)/d*3.5,dy=groundY(px,py)-groundY(r.x,r.y)-.2;
    for(const c of g.children){c.position.x+=px-r.x;c.position.z+=py-r.y;c.position.y+=dy;}return g;}
  const b=pointBld(r),dY=r.type==='farja'?Math.max(groundY(b.x,b.y)+.14,1.1)-groundY(r.x,r.y):0;for(const c of g.children){c.position.x+=b.x-r.x;c.position.z+=b.y-r.y;c.position.y+=dY;}
  return g;
}
/* the power station and the oil depot as points: the models if they exist (mkKraftverk), else a hall and a chimney; a post with the point's light */
function scenPointMesh(g,r){
  if(r.type==='kraft')g.add(mkKraftverk());
  else{g.add(mesh(box(6,3.5,5),mat(0x7c8173),0,1.75,0));g.add(mesh(box(6.6,.5,5.6),mat(0x4a5058),0,3.7,0));g.add(mesh(box(.8,.5,.5),R3.lampMat,3.1,3,0));}
  g.add(mesh(cyl(.12,.16,r.type==='kraft'?22:9,6),mat(0x9aa0a4),r.type==='kraft'?24:5,r.type==='kraft'?11:4.5,r.type==='kraft'?10:4));
  const top=new THREE.Mesh(new THREE.SphereGeometry(.9,10,8),new THREE.MeshBasicMaterial({color:0xe0283a}));top.position.set(r.type==='kraft'?24:5,r.type==='kraft'?22.5:9.2,r.type==='kraft'?10:4);g.add(top);g.userData.top=top;}
/* reserve power station (issue 129): a 36 x 18 x 9 m hall with a gable roof, two stacks (18 and 14 m, white stripes), windows along the +z side,
   a lit gate at the +x end, and a fenced transformer yard behind the hall (x from -33 to -19) with three transformers and two rows of insulators */
function mkKraftverk(){const g=new THREE.Group(),hall=new THREE.Group(),yard=new THREE.Group(),
    WALL=mat(0x9a9b94),PLINTH=mat(0x6c6d68),ROOF=mat(0x56606a),DARK=mat(0x2a2e31),STEEL=mat(0x8a9097),STEEL2=mat(0x5f686e),WHITE=mat(0xe8e6de),RED=mat(0xa23a2a),YEL=mat(0xd9b13b),GRAV=mat(0x77746b),TRAFO=mat(0x58656b),INS=mat(0xb8a98a);
  const add=(p,geo,m,x,y,z)=>{const o=mesh(geo,m,x,y,z);p.add(o);return o;};
  /* the hall: plinth, walls, pilasters on both long sides, the roof, the portal */
  add(hall,box(36.1,.8,18.1),PLINTH,0,.4,0);add(hall,box(36,6.5,18),WALL,0,3.25,0);
  for(const x of[-17.7,-12,-4,4,12,17.7])for(const s of[-1,1])add(hall,box(.6,6.2,.35),WALL,x,3.3,s*9.1);
  add(hall,gableLen(36.6,9.35,2.55),ROOF,0,6.45,0);
  for(let i=0;i<8;i++)add(hall,box(2.2,1.5,.12),R3.winMat,-14+i*4,4.4,9.03);
  add(hall,box(.2,4.9,5.4),YEL,18.05,2.45,0);add(hall,box(.12,4.6,5),DARK,18.12,2.3,0);add(hall,box(.5,.3,.5),R3.lampMat,18.2,5.5,0);
  /* two big vent tubes on the roof, the diesel generators' exhaust */
  for(const x of[9,14])for(const z of[-3.6,3.6]){add(hall,cyl(.8,.8,1.4,8),STEEL2,x,8.1,z);add(hall,cyl(.95,.95,.18,8),DARK,x,8.9,z);}
  g.add(hall);g.userData.hall=hall;
  /* the stacks: tapered steel with white stripes at the top, rising through the roof */
  const stacks=new THREE.Group();g.userData.stacks=stacks;g.userData.stackH=[18,14];
  [[-13,18,1.3,.95],[-6,14,1.1,.8]].forEach(([x,h,r0,r1])=>{const rr=y=>r0+(r1-r0)*y/h;add(stacks,cyl(r1,r0,h,12),STEEL,x,h/2,0);
    for(const[y,t]of[[h-1.6,1.1],[h-4,1.1]])add(stacks,cyl(rr(y+t/2)+.05,rr(y-t/2)+.05,t,12),WHITE,x,y,0);
    add(stacks,cyl(r1+.12,r1+.12,.3,12),DARK,x,h-.15,0);add(stacks,cyl(r0+.3,r0+.3,.8,12),PLINTH,x,8.9,0);});
  g.add(stacks);
  /* the yard: gravel, a fence of posts and three rails, three transformers (3 m cubes with fins, bushings and a conservator), two insulator rows */
  add(yard,box(13.6,.1,11.6),GRAV,-25.8,.05,0);
  const X0=-32.8,X1=-18.8,Z=6;
  for(const h of[.7,1.4,2.1])for(const s of[-1,1]){add(yard,box(X1-X0,.06,.06),STEEL2,(X0+X1)/2,h,s*Z);add(yard,box(.06,.06,2*Z),STEEL2,s>0?X1:X0,h,0);}
  for(let x=X0;x<=X1+.01;x+=2.8)for(const s of[-1,1])add(yard,box(.1,2.2,.1),STEEL2,x,1.1,s*Z);
  for(let z=-Z+3;z<Z-.01;z+=3)for(const x of[X0,X1])add(yard,box(.1,2.2,.1),STEEL2,x,1.1,z);
  for(const z of[-3.8,0,3.8]){add(yard,box(3,3,3),TRAFO,-26,1.5,z);add(yard,box(3.2,.2,3.2),DARK,-26,3.05,z);add(yard,box(.4,2.2,2.4),STEEL,-24.4,1.6,z);add(yard,box(.4,2.2,2.4),STEEL,-27.6,1.6,z);
    for(const dx of[-.8,0,.8])add(yard,cyl(.15,.18,1.1,6),INS,-26+dx,3.7,z+.6);add(yard,cyl(.45,.45,2.4,10),STEEL,-26.4,3.55,z-.5).rotation.x=PI/2;}
  for(const x of[-21,-31])for(const z of[-4,0,4]){add(yard,cyl(.09,.11,3.4,6),STEEL2,x,1.7,z);add(yard,cyl(.26,.26,.07,8),INS,x,2.9,z);add(yard,box(.14,.14,2.6),STEEL2,x,3.45,z);}
  for(const[x,z]of[[X1,-Z],[X0,Z]]){add(yard,cyl(.07,.07,4,6),STEEL2,x,2,z);add(yard,box(.35,.2,.2),R3.lampMat,x,4.05,z);}
  g.add(yard);g.userData.yard=yard;
  return sh(bake(g,true));}
/* oil cistern (issue 129): a standing steel tank 22 m across, 14 m high with a flat cone roof and a rail, a spiral stair, a pipe at the foot and a concrete bund 36 x 36 m,
   3 m high, with a gate in its +x wall. broken: the roof has sunk into a dish, the shell is sooted and the bund floor is black (the game lays the fire on it) */
function mkCistern(broken){const g=new THREE.Group(),body=new THREE.Group(),
    SHELL=mat(broken?0x4a4745:0xdadad2),BAND=mat(broken?0x3a2622:0xb3352a),CONC=mat(0x8a8a84),CONC2=mat(broken?0x7a766f:0xa09d95),OIL=mat(broken?0x0e0d0c:0x2c2b28),STEEL=mat(0x6f777c),STEEL2=mat(0x4b5258),SOOT=MAT_D(0x151413);
  const add=(p,geo,m,x,y,z)=>{const o=mesh(geo,m,x,y,z);p.add(o);return o;};
  add(body,new THREE.CylinderGeometry(11,11,12.6,40,1,true),SHELL,0,6.3,0);add(body,new THREE.CylinderGeometry(11.05,11.05,1.4,40,1,true),BAND,0,9,0);
  add(body,cyl(11.2,11.2,.5,40),CONC,0,.25,0);
  if(!broken){add(body,cyl(.9,11.15,1.2,40),SHELL,0,13.2,0);add(body,cyl(1.2,1.2,.2,12),STEEL,0,13.9,0);
    const rail=new THREE.Mesh(new THREE.TorusGeometry(10.9,.05,3,36),STEEL);rail.rotation.x=PI/2;rail.position.y=13.65;body.add(rail);
    const rail2=new THREE.Mesh(new THREE.TorusGeometry(10.9,.04,3,36),STEEL);rail2.rotation.x=PI/2;rail2.position.y=13.15;body.add(rail2);
    for(let i=0;i<16;i++){const a=i/16*TAU;add(body,box(.08,1.1,.08),STEEL,Math.cos(a)*10.9,13.15,Math.sin(a)*10.9);}}
  else{add(body,new THREE.CylinderGeometry(11,2,2.4,40,1,true),MAT_D(0x2a2625),0,11.4,0);add(body,new THREE.CylinderGeometry(11.1,11.1,5,40,1,true),SOOT,0,10.1,0);
    const rail=new THREE.Mesh(new THREE.TorusGeometry(10.9,.05,4,24,2.2),STEEL2);rail.rotation.x=PI/2;rail.position.y=13.2;rail.rotation.z=.5;body.add(rail);
    for(const[a,rx,rz,w]of[[.4,.35,.2,5],[2.3,-.3,.25,4.5],[4.1,.4,-.2,5]]){const p=mesh(box(w,.18,2.6),STEEL2,Math.cos(a)*7.4,12.2,Math.sin(a)*7.4);p.rotation.set(rx,-a,rz);body.add(p);}}
  g.add(body);g.userData.body=body;
  /* the spiral stair on the shell: 34 steps, a bit more than one turn, a post and rail on the outside */
  const st=new THREE.Group(),N=34,dA=1.15*TAU/N,a0=.15,dy=12.3/N,pts=[];
  for(let i=0;i<N;i++){const a=a0+i*dA,y=.5+i*dy,s=mesh(box(1.1,.1,1.0),STEEL,Math.cos(a)*11.6,y,Math.sin(a)*11.6);s.rotation.y=-a;st.add(s);pts.push([Math.cos(a)*12.2,y+1.05,Math.sin(a)*12.2]);
    if(i%3===0)add(st,box(.06,1.05,.06),STEEL2,pts[i][0],y+.52,pts[i][2]);}
  for(let i=0;i<N-1;i++)rodAB(st,pts[i],pts[i+1],.06,STEEL2);
  add(st,box(1.6,.12,1.6),STEEL,Math.cos(a0+(N-1)*dA)*11.8,.5+(N-1)*dy+.1,Math.sin(a0+(N-1)*dA)*11.8).rotation.y=-(a0+(N-1)*dA);
  g.add(st);g.userData.stair=st;
  /* the foot: an outlet pipe through the bund wall on the +z side, a valve and a flange */
  const ft=new THREE.Group();pipeH(ft,'z',.32,9,STEEL,0,.9,15.1,10);add(ft,cyl(.5,.5,.14,10),STEEL2,0,.9,13.2).rotation.x=PI/2;add(ft,cyl(.14,.14,1.2,6),STEEL2,0,1.55,14.2);add(ft,cyl(.4,.4,.1,12),STEEL2,0,2.2,14.2);
  add(ft,box(.6,.58,.6),STEEL2,0,.29,16);g.add(ft);
  /* the bund: floor, four walls, a gate in the +x wall (3.2 m gap with a lintel and two leaves) */
  const bd=new THREE.Group();add(bd,box(34.6,.1,34.6),OIL,0,.05,0);
  for(const s of[-1,1])add(bd,box(36,3,.6),CONC2,0,1.5,s*17.7);
  add(bd,box(.6,3,34.8),CONC2,-17.7,1.5,0);
  for(const s of[-1,1])add(bd,box(.6,3,15.8),CONC2,17.7,1.5,s*9.5);
  add(bd,box(.6,.5,3.4),CONC2,17.7,2.75,0);for(const s of[-1,1]){add(bd,box(.12,2.5,1.5),STEEL,17.7,1.25,s*.8);add(bd,box(.16,2.5,.12),STEEL2,17.7,1.25,s*1.62);}
  g.add(bd);g.userData.bund=bd;
  return sh(bake(g,true));}
/* pumphouse (issue 129): 12 x 8 x 5 m with a sheet roof and a door at the +x end, and a short stretch of the pipeline (two 0.8 m pipes on 1 m supports) leaving through the +x wall */
function mkPumphus(){const g=new THREE.Group(),house=new THREE.Group(),pipes=new THREE.Group(),
    WALL=mat(0x8f9189),ROOF=mat(0x4c565e),DARK=mat(0x2a2e31),STEEL=mat(0x6f777c),STEEL2=mat(0x4b5258),PIPE=mat(0x7d8a78),YEL=mat(0xd9b13b),CONC=mat(0x77746b);
  const add=(p,geo,m,x,y,z)=>{const o=mesh(geo,m,x,y,z);p.add(o);return o;};
  add(house,box(12,.4,8),CONC,0,.2,0);add(house,box(11.8,3.4,7.8),WALL,0,2.1,0);add(house,gableLen(12.1,4.15,1.25),ROOF,0,3.75,0);
  add(house,box(.2,3.2,2.6),YEL,5.93,1.8,-2.2);add(house,box(.15,3,2.4),DARK,5.98,1.7,-2.2);add(house,box(.5,.3,.4),R3.lampMat,6.1,3.5,-2.2);
  for(const x of[-3.5,0,3.5])add(house,box(1.6,1.1,.1),R3.winMat,x,2.4,3.92);
  add(house,cyl(.35,.35,1,10),STEEL2,-3.5,4.5,-1.6);add(house,cyl(.5,.5,.12,10),DARK,-3.5,4.94,-1.6);
  g.add(house);g.userData.house=house;
  /* the pipe stretch: two pipes at z = +-0.75 from the wall to x = 18, flanges and saddles on 1 m supports every 4 m */
  for(const z of[-.75,.75]){pipeH(pipes,'x',.4,12.4,PIPE,12,1.4,z,12);for(const x of[7,11,15,18])add(pipes,cyl(.5,.5,.14,12),STEEL,x,1.4,z).rotation.z=PI/2;
    for(const x of[8,12,16]){add(pipes,box(.5,1,.7),STEEL2,x,.5,z);add(pipes,box(.6,.16,.9),STEEL,x,1.0,z);}}
  g.add(pipes);g.userData.pipes=pipes;
  return sh(bake(g,true));}
/* small oil cistern (issue 129, Magnus 4 nov, the small tanks at Bergs and Stora Höggarn): 11 m across and 10 m high, a flat cone roof with
   a rail, a straight ladder with a cage, a concrete ring at the foot; pale grey, or grey-green for the second small group (issues 264 and 332). No bund of its
   own: its group has one. broken: no roof, the shell sooted from the top */
function mkCisternS(broken,green){const g=new THREE.Group(),body=new THREE.Group(),R=OIL.smallTank,
    SHELL=mat(broken?0x4a4745:green?0x93a08a:0xd6d7d0),BAND=mat(broken?0x3a2622:0x9a3a2c),CONC=mat(0x8a8a84),STEEL=mat(0x6f777c),STEEL2=mat(0x4b5258),SOOT=MAT_D(0x151413);
  const add=(p,geo,m,x,y,z)=>{const o=mesh(geo,m,x,y,z);p.add(o);return o;};
  add(body,cyl(R+.3,R+.3,.5,24),CONC,0,.25,0);add(body,new THREE.CylinderGeometry(R,R,9.4,28,1,true),SHELL,0,5.1,0);add(body,new THREE.CylinderGeometry(R+.03,R+.03,.8,28,1,true),BAND,0,7.6,0);
  if(!broken){add(body,cyl(.6,R+.1,.9,28),SHELL,0,10.25,0);const rail=new THREE.Mesh(new THREE.TorusGeometry(R-.15,.04,3,24),STEEL);rail.rotation.x=PI/2;rail.position.y=10.75;body.add(rail);
    for(let i=0;i<10;i++){const a=i/10*TAU;add(body,box(.07,.95,.07),STEEL,Math.cos(a)*(R-.15),10.3,Math.sin(a)*(R-.15));}}
  else add(body,new THREE.CylinderGeometry(R+.05,R+.05,4,28,1,true),SOOT,0,7.8,0);
  g.add(body);g.userData.body=body;
  /* the ladder on the +x side: two stiles, rungs every 0.4 m, a cage of hoops from 2.5 m up */
  const ld=new THREE.Group();for(const z of[-.25,.25])add(ld,box(.06,9.6,.06),STEEL2,R+.35,5.3,z);for(let y=.6;y<10;y+=.4)add(ld,box(.05,.05,.5),STEEL,R+.35,y,0);
  if(!broken)for(let y=2.6;y<10.5;y+=1.2){const h=new THREE.Mesh(new THREE.TorusGeometry(.45,.025,3,10,PI),STEEL2);h.rotation.set(PI/2,0,-PI/2);h.position.set(R+.45,y,0);ld.add(h);}
  g.add(ld);g.userData.ladder=ld;
  return sh(bake(g,true));}
/* a bar of radius r between two points (a round pipe, eight sides) */
function oilBar(P,m,a,c,r){const d=new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),L=d.length();if(L<.01)return null;const o=mesh(cyl(.5,.5,1,8),m,(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2);
  o.scale.set(r*2,L,r*2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());P.add(o);return o;}
/* the oil depot's fixed scenery (issue 129, Magnus 4 nov): the pipes, the small groups' bunds, the oil jetty, the light masts, the fence,
   the office and the loading canopy for the lorries. All in world coordinates; one baked group, the lamp heads kept apart so that the
   scenario's dark can switch them (scenLights) */
function mkOilWorks(sit){const g=new THREE.Group(),lamps=[],PIPE=mat(0xb4bab2),PIPE2=mat(0xd0d4cc),STEEL=mat(0x6f777c),STEEL2=mat(0x4b5258),CONC=mat(0xa09d95),CONC2=mat(0x8a8a84),
    DECK=mat(0x8c8a84),DARK=mat(0x2a2e31),YEL=mat(0xd9b13b),WALLM=mat(0x8f9189),ROOF=mat(0x4c565e),J=sit.jetty,B2=OIL.hull[1]/2;
  const add=(geo,m,x,y,z,ry)=>{const o=mesh(geo,m,x,y,z);if(ry)o.rotation.y=ry;g.add(o);return o;};
  /* on the jetty (within its deck's outline) the pipes run at deck height, elsewhere 1.1 m over the ground or the water */
  const onJ=(x,y)=>{if(!J)return false;const dx=x-J.x,dy=y-J.y,s=dx*J.ux+dy*J.uy,t=dx*J.vx+dy*J.vy;return Math.abs(s)<=OIL.plat[0]/2+.5&&t>=B2+.5&&t<=B2+1+OIL.plat[1]+.5||Math.abs(s)<=2.5&&t>=B2+OIL.plat[1]&&t<=B2+J.gap+4;};
  const yAt=(x,y)=>onJ(x,y)?OIL.deck+.85:Math.max(groundY(x,y),0)+1.3;
  /* a pipe run: two pipes side by side on supports every 6 m, in pieces of at most 4 m that follow the ground */
  for(const line of sit.pipes)for(let k=0;k<line.length-1;k++){const a=line[k],b=line[k+1],L=Math.hypot(b.x-a.x,b.y-a.y);if(L<.5)continue;const n=Math.max(1,Math.ceil(L/4)),nx=-(b.y-a.y)/L,ny=(b.x-a.x)/L,ry=-Math.atan2(b.y-a.y,b.x-a.x);
    let q0=null;for(let i=0;i<=n;i++){const f=i/n,x=lerp(a.x,b.x,f),y=lerp(a.y,b.y,f),h=yAt(x,y),q=[x,h,y];
      if(q0)for(const[o,r,m]of[[-.55,.42,PIPE],[.5,.3,PIPE2]])oilBar(g,m,[q0[0]+nx*o,q0[1]+(r-.42),q0[2]+ny*o],[x+nx*o,h+(r-.42),y+ny*o],r);q0=q;}
    for(let s=3;s<L;s+=6){const x=a.x+(b.x-a.x)*s/L,y=a.y+(b.y-a.y)*s/L;if(onJ(x,y))continue;const gy=Math.max(groundY(x,y),0)-.3,h=yAt(x,y)-.3-gy;if(h<.2)continue;
      for(const o of[-.75,.75])add(box(.2,h,.2),STEEL2,x+nx*o,gy+h/2,y+ny*o);add(box(.22,.18,1.9),STEEL,x,gy+h-.5,y,ry);}}
  /* the small groups' bunds: a 1.4 m concrete wall round each, in pieces of at most 6 m on the ground */
  const wall=(a,b,h)=>{const L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(L/6)),ry=-Math.atan2(b.y-a.y,b.x-a.x);for(let i=0;i<n;i++){const x=lerp(a.x,b.x,(i+.5)/n),y=lerp(a.y,b.y,(i+.5)/n);add(box(L/n+.1,h+.8,.5),CONC,x,groundY(x,y)+h/2-.4,y,ry);}};
  for(const s of sit.smalls){const hx=s.hx+OIL.smallTank+4,hy=8+OIL.smallTank+4,P4=[[-hx,-hy],[hx,-hy],[hx,hy],[-hx,hy]].map(([dx,dy])=>({x:s.x+dx,y:s.y+dy}));for(let i=0;i<4;i++)wall(P4[i],P4[(i+1)%4],1.4);
    add(box(hx*2-1,.08,hy*2-1),mat(0x2c2b28),s.x,groundY(s.x,s.y)+.06,s.y);}
  /* a light mast: 16 m, a cross-arm and two lamp heads */
  const mast=(x,y,h)=>{const y0=groundY(x,y);add(cyl(.16,.24,h,6),STEEL,x,y0+h/2,y);add(box(2.4,.15,.15),STEEL,x,y0+h,y);for(const o of[-1,1]){const l=mesh(box(.7,.3,.5),R3.lampMat,x+o*1.1,y0+h-.25,y);g.add(l);lamps.push(l);}};
  const C=sit.cist;for(const[dx,dy]of[[-52,-52],[52,-52],[-52,52],[52,52]])mast(C.x+dx,C.y+dy,16);for(const s of sit.smalls)mast(s.x+s.hx+OIL.smallTank+8,s.y,12);
  /* the oil jetty: a concrete deck on piles along the berth with fenders on the ship's side, three loading arms, a hut, bollards and two
     lamp posts, and a trestle to the shore with a ramp up onto it */
  if(J){const P=(s,t)=>({x:J.x+J.ux*s+J.vx*t,y:J.y+J.uy*s+J.vy*t}),ry=-Math.atan2(J.uy,J.ux),W2=OIL.plat[0],D2=OIL.plat[1],tc=B2+1+D2/2,dk=OIL.deck,pc=P(0,tc);
    const at=(s,t,geo,m,y,ry2)=>{const p=P(s,t);return add(geo,m,p.x,y,p.y,ry+(ry2||0));};
    at(0,tc,box(W2,.6,D2),DECK,dk-.3);at(0,B2+1.1,box(W2,.9,.4),DARK,dk-.6);
    for(let s=-W2/2+2;s<=W2/2-2;s+=6)for(const t of[B2+1.6,B2+D2+.4])at(s,t,cyl(.4,.45,dk+6,8),CONC2,dk-3.3);
    for(let s=-W2/2+4;s<=W2/2-4;s+=8){at(s,B2+.8,box(2.2,1.6,.5),DARK,dk-.8);at(s,B2+2,cyl(.22,.3,.6,8),DARK,dk+.3);}
    for(const s of[-8,0,8]){at(s,B2+5,box(.6,6,.6),YEL,dk+3);at(s,B2+5,box(.5,.5,.5),STEEL2,dk+6.2);const a=P(s,B2+5),c=P(s,B2+1.6);oilBar(g,STEEL,[a.x,dk+6,a.y],[c.x,dk+3.5,c.y],.18);oilBar(g,STEEL2,[c.x,dk+3.5,c.y],[c.x,dk+1,c.y],.16);}
    at(W2/2-5,tc+1,box(4,3,3),mat(0xe8e6de),dk+1.5);at(W2/2-5,tc+1,box(4.3,.25,3.3),ROOF,dk+3.1);const hw=P(W2/2-5,tc+1-1.55);add(box(1.2,.8,.08),R3.winMat,hw.x,dk+1.8,hw.y,ry);
    for(const s of[-W2/2+1.5,W2/2-1.5]){const p=P(s,B2+D2);add(cyl(.12,.15,7,6),STEEL,p.x,dk+3.5,p.y);const l=mesh(box(.6,.3,.6),R3.lampMat,p.x,dk+7,p.y);g.add(l);lamps.push(l);}
    /* the trestle: 4 m wide at deck height from the deck's land edge to the shore, then a ramp onto the ground */
    const t0=B2+1+D2,t1=B2+J.gap+2;if(t1>t0+.5){const L=t1-t0;at(0,(t0+t1)/2,box(4,.4,L),DECK,dk-.2);for(let t=t0+3;t<t1;t+=6)for(const o of[-1.6,1.6])at(o,t,cyl(.3,.35,dk+6,8),CONC2,dk-3.3);
      for(const o of[-2,2])at(o,(t0+t1)/2,box(.06,1,L),STEEL2,dk+.6);}
    {const p0=P(0,Math.max(t0,t1)),p1=P(0,Math.max(t0,t1)+8),y1=Math.max(groundY(p1.x,p1.y),dk),L3=Math.hypot(8,y1-dk),o=mesh(box(4,.4,L3),DECK,(p0.x+p1.x)/2,(dk+y1)/2-.2,(p0.y+p1.y)/2);o.lookAt(p1.x,y1-.2,p1.y);g.add(o);}}
  /* the fence: round each pad with a margin, 2.2 m posts every 5 m on land, two rails; gaps where the pipes pass */
  {const near=(x,y)=>sit.pipes.some(l=>{for(let k=0;k<l.length-1;k++)if(oilSegD(x,y,l[k],l[k+1])<4)return true;return false;});
    for(const r of[{x:C.x,y:C.y,hx:62,hy:62},...sit.smalls.map(s=>({x:s.x,y:s.y,hx:s.hx+OIL.smallTank+10,hy:24}))]){const C4=[{x:r.x-r.hx,y:r.y-r.hy},{x:r.x+r.hx,y:r.y-r.hy},{x:r.x+r.hx,y:r.y+r.hy},{x:r.x-r.hx,y:r.y+r.hy}];for(let i=0;i<4;i++){const a=C4[i],b=C4[(i+1)%4],L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(L/5),ry=-Math.atan2(b.y-a.y,b.x-a.x);let prev=null;
      for(let k=0;k<=n;k++){const x=lerp(a.x,b.x,k/n),y=lerp(a.y,b.y,k/n),ok=WORLD.grid[cellIdx(x,y)]===LAND&&!near(x,y),h=groundY(x,y);if(!ok){prev=null;continue;}
        add(box(.1,2.4,.1),STEEL2,x,h+1.1,y);if(prev)for(const yy of[.9,2])oilBar(g,STEEL,[prev.x,prev.h+yy,prev.y],[x,h+yy,y],.03);prev={x,y,h};}}}}
  /* the office and the loading canopy, where scenSetup put them (sit.office, oilOffice; issue 262) */
  {const spot=sit.office;
    if(spot){const{x,y}=spot,h=groundY(x,y),ux=-Math.sin(spot.a),uy=Math.cos(spot.a),ry=-Math.atan2(uy,ux);
      add(box(16,.4,8),CONC2,x,h+.1,y,ry);add(box(15.8,5.6,7.8),WALLM,x,h+3,y,ry);add(box(16.4,.4,8.4),ROOF,x,h+5.9,y,ry);
      for(const o of[-5,0,5]){const p={x:x+ux*o-uy*3.95,y:y+uy*o+ux*3.95};add(box(2.8,1.2,.1),R3.winMat,p.x,h+3.6,p.y,ry);}
      const c={x:x+ux*OIL_OFFICE.off,y:y+uy*OIL_OFFICE.off},hc=groundY(c.x,c.y);add(box(20,.4,9),ROOF,c.x,hc+5.6,c.y,ry);add(box(20.4,.6,9.4),YEL,c.x,hc+5.2,c.y,ry);
      for(const o of[-8,8])for(const q of[-3.5,3.5])add(box(.35,5.2,.35),STEEL,c.x+ux*o-uy*q,hc+2.6,c.y+uy*o+ux*q);
      for(const q of[-2,2])add(box(14,.3,1.2),CONC2,c.x-uy*q,hc+.15,c.y+ux*q,ry);for(const o of[-4,4]){const p={x:c.x+ux*o,y:c.y+uy*o};add(box(.9,1.6,.6),mat(0xb83a2a),p.x,hc+.8,p.y,ry);}
      const l=mesh(box(1.2,.2,1.2),R3.lampMat,c.x,hc+5.3,c.y);g.add(l);lamps.push(l);}}
  g.userData.lamps=lamps;const out=sh(bake(g,true,{strict:true,keep:lamps}));
  /* the pump house, part of the scenery since 4 nov; added after the bake so that its lamp stays its own */
  if(sit.pump){const ph=mkPumphus();ph.position.set(sit.pump.x,groundY(sit.pump.x,sit.pump.y),sit.pump.y);out.add(ph);}
  return out;}
/* the quay at the ferry berth (Magnus 7 nov: a quay edge with a road all the way out, not a beach): a concrete apron from the water's edge in over the shore, laid on
   the ground and never under 1.1 m, with a vertical front down into the water, a dark fender along the edge, bollards and two lamp posts. All in world coordinates */
function mkFerryWorks(sit){const g=new THREE.Group(),b=sit.berth,lp=sit.lp,ux=b.ux,uy=b.uy,vx=-uy,vy=ux,WD=FERRY.apron[1],LN=FERRY.apron[0]+(b.quay||0),s0=-(FERRY.ramp+1.5+(b.quay||0)),CONC=mat(0x9c9a92),DARK=mat(0x25282b),STEEL=mat(0x6f777c);
  const X=(s,t)=>lp.x+ux*s+vx*t,Y=(s,t)=>lp.y+uy*s+vy*t,top=(s,t)=>Math.max(groundY(X(s,t),Y(s,t))+.14,1.1),ns=Math.ceil(LN/3),nt=Math.ceil(WD/3),P=[],I=[];
  for(let i=0;i<=ns;i++)for(let j=0;j<=nt;j++){const s=s0+LN*i/ns,t=-WD/2+WD*j/nt;P.push(X(s,t),top(s,t),Y(s,t));}
  const id=(i,j)=>i*(nt+1)+j;for(let i=0;i<ns;i++)for(let j=0;j<nt;j++)I.push(id(i,j),id(i,j+1),id(i+1,j),id(i+1,j),id(i,j+1),id(i+1,j+1));
  /* the skirt round three sides, down into the water or the ground */
  const skirt=pts=>{for(let k=0;k<pts.length-1;k++){const a=pts[k],c=pts[k+1],n=P.length/3;P.push(X(a[0],a[1]),top(a[0],a[1]),Y(a[0],a[1]),X(c[0],c[1]),top(c[0],c[1]),Y(c[0],c[1]),X(c[0],c[1]),-8,Y(c[0],c[1]),X(a[0],a[1]),-8,Y(a[0],a[1]));I.push(n,n+2,n+1,n,n+3,n+2);}};
  const row=(fn,m)=>{const o=[];for(let k=0;k<=m;k++)o.push(fn(k/m));return o;};
  skirt(row(f=>[s0,WD/2-WD*f],nt));skirt(row(f=>[s0+LN*f,-WD/2],ns));skirt(row(f=>[s0+LN*(1-f),WD/2],ns));
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();const CM=CONC.clone();CM.side=THREE.DoubleSide;g.add(new THREE.Mesh(geo,CM));
  const ry=-Math.atan2(vy,vx),f=mesh(new THREE.BoxGeometry(WD,.5,.4),DARK,X(s0-.2,0),.85,Y(s0-.2,0));f.rotation.y=ry;g.add(f);
  for(const t of[-WD/2+2,-WD/4,WD/4,WD/2-2])g.add(mesh(cyl(.18,.24,.7,8),DARK,X(s0+1,t),top(s0+1,t)+.35,Y(s0+1,t)));
  for(const t of[-WD/2+1.2,WD/2-1.2]){const y=top(s0+6,t);g.add(mesh(cyl(.09,.13,8,6),STEEL,X(s0+6,t),y+4,Y(s0+6,t)));g.add(mesh(new THREE.BoxGeometry(.9,.18,.3),STEEL,X(s0+6,t),y+8,Y(s0+6,t)));}
  return g;}
function mkDaymark(b){const g=new THREE.Group(),W1=mat(0xf2f0ea),B1=mat(0x1e1c1c),R1=mat(0xb8322a);
  if(b.style==='ruta'){const tiers=2,H=9;for(let t=0;t<tiers;t++)for(let sd=0;sd<4;sd++){const y0=t*H/tiers,y1=(t+1)*H/tiers,w0=2.6-y0*.13,w1=2.6-y1*.13;
      const geo=new THREE.BufferGeometry(),a=sd*PI/2,b2=a+PI/2,P=(w,ang,y)=>[Math.cos(ang)*w,y,Math.sin(ang)*w];const v=[...P(w0,a,y0),...P(w0,b2,y0),...P(w1,b2,y1),...P(w0,a,y0),...P(w1,b2,y1),...P(w1,a,y1)];
      geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();const m=new THREE.Mesh(geo,((t+sd)%2?B1:W1).clone());m.material.side=THREE.DoubleSide;m.rotation.y=PI/4;g.add(m);}
    g.add(mesh(box(2.4,.25,2.4),R1,0,9.1,0));g.add(mesh(new THREE.SphereGeometry(.35,8,6),mat(0x4a4a4a),0,9.5,0));}
  else{for(let t=0;t<5;t++){const r0=2.4-t*.42,r1=2.4-(t+1)*.42;g.add(mesh(new THREE.CylinderGeometry(Math.max(.1,r1),r0,1.8,4),t%2?R1:W1,0,.9+t*1.8,0));}g.children.forEach(c=>c.rotation.y=PI/4);}
  /* every daymark carries a small white flashing light on its top (decided 16 okt, Magnus): a dark housing, a lens and a glow, lit
     and flashing like the sector lights but white and seen from all round */
  {const y0=b.style==='ruta'?9.85:9,D2=mat(0x2e2e2e);g.add(mesh(cyl(.42,.5,.35,10),D2,0,y0+.18,0));const lm=new THREE.MeshBasicMaterial({color:0xd8d6cc});
    g.add(mesh(cyl(.3,.3,.55,10),lm,0,y0+.62,0));g.add(mesh(new THREE.ConeGeometry(.42,.4,10),D2,0,y0+1.1,0));
    const glow=haloSprite(0xfff4dc);glow.position.set(0,y0+.62,0);glow.scale.setScalar(.1);glow.visible=false;g.add(glow);g.userData.lamp={lm,glow,y:y0+.62};}
  g.position.set(b.x,b.h,b.y);return g;}
function mkCabins(D,st){const C=D.cabins||[];R3.cabins=null;if(!C.length)return;
  const U=new THREE.BoxGeometry(1,1,1),im=(m,n)=>{const o=new THREE.InstancedMesh(U,m,n);o.frustumCulled=false;st.add(o);return o;};
  const parts=C.map(cabinParts);let nP=0,nD=0,nG=0;const nW=WIN_OFF.map(()=>0);
  parts.forEach((L,i)=>{for(const q of L)if(q[0]==='p')nP++;else if(q[0]==='g')nG++;else if(q[0]==='d')nD++;else nW[winBucket(C[i].x,C[i].y)]++;});
  const K={C,f:new Array(C.length).fill(-1),slots:[],paint:im(new THREE.MeshLambertMaterial({color:0xffffff}),nP),dark:im(mat(0x3a3430),Math.max(1,nD))};K.gab=new THREE.InstancedMesh(gableGeo(),new THREE.MeshLambertMaterial({color:0xffffff}),Math.max(1,nG));K.gab.frustumCulled=false;K.gab.count=nG;st.add(K.gab);let kg=0;
  const win=WIN_OFF.map((_,b)=>{if(!nW[b])return null;const i0=C.findIndex(c=>winBucket(c.x,c.y)===b);return im(winMatFor(C[i0].x,C[i0].y),nW[b]);}),wk=WIN_OFF.map(()=>0);let kp=0,kd=0;
  const col=new THREE.Color(),d=new THREE.Object3D();
  parts.forEach((L,i)=>{const c=C[i],T=CABIN[c.type]||CABIN.torp,pal=T.pal[c.pal%T.pal.length];K.slots[i]=L.map(q=>{
    d.position.set(q[2],q[3],q[4]);d.rotation.set(q[8],q[10],q[9]);d.scale.set(q[5],q[6],q[7]);d.updateMatrix();const m=d.matrix.clone();
    if(q[0]==='g'){const k=kg++;K.gab.setColorAt(k,col.set(pal[0]));return[K.gab,k,m];}if(q[0]==='p'){const k=kp++;K.paint.setColorAt(k,col.set(q[1]===3?0x8a7356:pal[q[1]]));return[K.paint,k,m];}
    if(q[0]==='d')return[K.dark,kd++,m];const b=winBucket(c.x,c.y);return[win[b],wk[b]++,m];});});
  K.paint.instanceColor.needsUpdate=true;if(K.gab.instanceColor)K.gab.instanceColor.needsUpdate=true;R3.cabins=K;for(let i=0;i<C.length;i++)cabinShow(i,true);}
function cabinShow(i,on){const K=R3.cabins,c=K.C[i];if(K.f[i]===on)return;K.f[i]=on;/* one that has burnt is drawn by its ruin (issue 325) */
  const d=new THREE.Object3D(),m=new THREE.Matrix4();d.position.set(c.x,Math.max(0,c.h),c.y);d.rotation.set(0,-c.a,0);d.scale.setScalar(on?1:0);d.updateMatrix();
  for(const[o,k,lm]of K.slots[i]){m.multiplyMatrices(d.matrix,lm);o.setMatrixAt(k,m);o.instanceMatrix.needsUpdate=true;}}
function mkStructMesh(st){
  const g=new THREE.Group(),WM=winMatFor(st.x,st.y);
  if(st.kind==='shed'||st.kind==='house')g.add(mkFarm(st.kind,st.x,st.y));
  else if(st.kind==='depot'){g.add(mesh(box(15,5,9),mat(0x7a837e),0,2.5,0));g.add(mesh(box(15.4,.4,9.4),mat(0x4f5753),0,5.2,0));g.add(mesh(box(.2,3.6,4.5),mat(0x3c4440),7.6,1.8,0));for(const x of[-4,0,4])g.add(mesh(box(2,.7,.12),WM,x,3.9,4.52));for(const z of[-3,3])g.add(mesh(box(2,1.4,1.4),mat(0x6b6a3a),9.2,.7,z));}
  else if(st.kind==='fuel'){for(const x of[-4,4]){g.add(mesh(cyl(3.3,3.3,4.6,14),mat(0xcfc6b2),x,2.3,0));g.add(mesh(cyl(3.35,3.35,.6,14),mat(0xc27a2c),x,3.4,0));}const pp=mesh(cyl(.25,.25,8,6),mat(0x555555),0,.6,2.6);pp.rotation.z=PI/2;g.add(pp);}
  else if(st.kind==='cistern'&&st.big===false)g.add(mkCisternS(false,st.grp===2));
  else if(st.kind==='cistern')g.add(mkCistern(false));
  else{g.add(mesh(box(3,.6,3),mat(0x6b6f72),0,.3,0));g.add(mesh(cyl(.25,.7,22,4),mat(0xa8adb0),0,11,0));for(const y of[6,12,18]){const c=mesh(box(2.4-y*.06,.15,.15),mat(0xa8adb0),0,y,0);g.add(c);}/* the dish sits on the pole (issue 205, Magnus 14 nov, island 6795, checkpoint 8: "det hänger något i luften"; it was a hemisphere 0.6 m off the pole with nothing between, its round side out): a shallow dish with the open side out, on an arm from a clamp round the pole, and a feed on a strut in front of it */
    const d=mesh(new THREE.SphereGeometry(1.7,12,3,0,TAU,0,.7),MAT_D(0xe0e2e0),0,19,2.3);d.rotation.x=-PI/2;g.add(d);g.add(mesh(cyl(.4,.4,.34,8),mat(0x6b6f72),0,19,0));g.add(mesh(box(.16,.16,.5),mat(0x6b6f72),0,19,.38));
    const fs=mesh(cyl(.03,.03,.9,5),mat(0x6b6f72),0,19,1.05);fs.rotation.x=PI/2;g.add(fs);g.add(mesh(box(.18,.18,.22),mat(0x8f9498),0,19,1.5));g.add(mesh(new THREE.SphereGeometry(.3,6,4),mat(0xd8d8d0),0,22.2,0));}
  g.rotation.y=-st.a;g.position.set(st.x,groundY(st.x,st.y),st.y);return sh(bake(g,true,{strict:true}));
}
function mkVilla(v){const g=new THREE.Group(),TR=mat(TRIM),GL=winMatFor(v.x,v.y),WD=mat(0x9a7a56),DK=mat(0x2f2f34);
  const win=(x,y,z,w,h,face)=>{if(face==='x'){g.add(mesh(box(.14,h+.3,w+.3),TR,x,y,z));g.add(mesh(box(.18,h,w),GL,x+.03*Math.sign(x||1),y,z));}else{g.add(mesh(box(w+.3,h+.3,.14),TR,x,y,z));g.add(mesh(box(w,h,.18),GL,x,y,z+.03*Math.sign(z||1)));}};
  if(v.style==='klassisk'||v.style==='rod'){const cols=v.style==='rod'?[FALU,FALU,FALU,FALU]:[0xe9dca4,0xf1eee6,0xc9d6dc,0xe6cfa8],body=mat(cols[v.col]);const H=v.style==='rod'?5.6:7,L=v.style==='rod'?11:12,Wd=v.style==='rod'?8:9;
    g.add(mesh(box(L,H,Wd),body,0,H/2+.4,0));g.add(mesh(box(L+.3,.6,Wd+.3),mat(0x8f8680),0,.3,0));
    for(const[x,z]of[[-L/2,-Wd/2],[L/2,-Wd/2],[-L/2,Wd/2],[L/2,Wd/2]])g.add(mesh(box(.32,H,.32),TR,x,H/2+.4,z));
    for(const fl of(v.style==='rod'?[2.2]:[2.3,5.2]))for(const z of[-2.6,0,2.6])win(L/2+.02,fl,z,1.2,1.5,'x');
    for(const fl of(v.style==='rod'?[2.2]:[2.3,5.2]))for(const x of[-3.5,0,3.5]){win(x,fl,Wd/2+.02,1.2,1.5,'z');win(x,fl,-Wd/2-.02,1.2,1.5,'z');}
    const rc=v.style==='rod'?0x34343a:[0x8a3a2a,0x3a3a3e,0x8a3a2a,0x5a4a44][v.col];for(const sz of[-1,1]){const r=mesh(box(L+.8,.35,Wd*.66),mat(rc),0,H+.4+Wd*.2,sz*Wd*.25);r.rotation.x=sz*.72;g.add(r);}
    gableUnder(g,L,Wd,H+.4,body,H+.4+Wd*.2,Wd*.25,.35,.72);
    // glazed veranda towards the water
    g.add(mesh(box(3.2,.4,Wd*.7),WD,L/2+1.6,.6,0));g.add(mesh(box(3,2.6,Wd*.66),new THREE.MeshLambertMaterial({color:0xdfe8ea,transparent:true,opacity:.45}),L/2+1.6,2.1,0));g.add(mesh(box(3.2,.25,Wd*.72),TR,L/2+1.6,3.5,0));
    for(const z of[-Wd*.33,0,Wd*.33])g.add(mesh(box(.18,2.8,.18),TR,L/2+3.1,2,z));
    if(v.style==='klassisk'&&v.col%2===0){g.add(mesh(box(3,H+3,3),body,-L/2+1.5,(H+3)/2+.4,Wd/2-1.5));const tw=new THREE.Mesh(new THREE.ConeGeometry(2.4,3.2,4),mat(rc));tw.position.set(-L/2+1.5,H+3.4+1.6,Wd/2-1.5);tw.rotation.y=PI/4;g.add(tw);win(-L/2+3.02,H+1.6,Wd/2-1.5,1,1.2,'x');}
    g.add(mesh(box(1,2.2,1),mat(0x8a8478),-2,H+Wd*.4,1.5));}
  else if(v.style==='modern'){const WH=mat(0xf2f1ee),WO=mat(0x8a7a66);
    g.add(mesh(box(14,3.6,9),WH,0,2.2,0));g.add(mesh(box(10,3.2,8.4),WO,-1.5,5.6,-.3));g.add(mesh(box(14.2,.3,9.2),DK,0,4.1,0));g.add(mesh(box(10.2,.3,8.6),DK,-1.5,7.35,-.3));
    g.add(mesh(box(.2,2.6,7.6),GL,7.02,2.2,0));g.add(mesh(box(.2,2.4,6.8),GL,3.52,5.6,-.3));for(const x of[-4,0,4])g.add(mesh(box(2.6,2.2,.2),GL,x,2.2,4.52));
    g.add(mesh(box(6,.3,10),WD,10,.55,0));g.add(mesh(box(6,1,.08),new THREE.MeshLambertMaterial({color:0xcfe0e4,transparent:true,opacity:.4}),10,1.2,5));g.add(mesh(box(6,1,.08),new THREE.MeshLambertMaterial({color:0xcfe0e4,transparent:true,opacity:.4}),10,1.2,-5));}
  else{const BK=mat(0x26272a);   // black-stained timber, mono-pitch roof, glass gable to the sea
    g.add(mesh(box(13,5,8),BK,0,2.9,0));const roof=mesh(box(14.2,.4,9),mat(0x3a3a3c),0,6.4,0);roof.rotation.z=-.18;g.add(roof);g.add(mesh(box(.3,2,8),BK,-6.4,6.4,0));
    {const x1=(6.4-.2/Math.cos(.18)-5.4)/Math.tan(.18),h=6.4+6.5*Math.tan(.18)-.2/Math.cos(.18)-5.42,o=mesh(gableGeo(true),BK,(x1-6.5)/2,5.4,0);o.rotation.y=PI/2;o.scale.set(8,h,x1+6.5);g.add(o);}/* the walls up under the sloping roof along both sides */
    g.add(mesh(box(.2,4.6,6.6),GL,6.52,3,0));for(const z of[-2.2,0,2.2])g.add(mesh(box(.24,4.7,.14),mat(0x1a1a1a),6.54,3,z));g.add(mesh(box(4,1.4,.2),GL,-2,3.2,4.02));
    g.add(mesh(box(5,.3,8),mat(0x7a6650),9,.55,0));g.add(mesh(cyl(.25,.25,2.6,8),mat(0x5a5a5a),-3,7.2,2));}
  g.rotation.y=-v.a;g.position.set(v.x,Math.max(0,v.h)-.1,v.y);return sh(g);}
function mkShed(){const g=new THREE.Group();g.add(mesh(box(5,3.2,4),mat(FALU),0,1.6,0));roofOn(g,5.6,4,3.8,0x34343a,5,3.2,FALU);g.add(mesh(box(.12,2.2,1.8),mat(0x6a2018),2.52,1.1,0));for(const[x,z]of[[-2.5,-2],[2.5,-2],[-2.5,2],[2.5,2]])g.add(mesh(box(.22,3.2,.22),mat(TRIM),x,1.6,z));return g;}
function mkFarm(kind,x0,y0){const g=new THREE.Group(),WM=winMatFor(x0,y0);
  if(kind==='shed'){g.add(mesh(box(8,3.2,5.5),mat(FALU),0,1.6,0));roofOn(g,8.6,5.5,3.9,0x34343a,8,3.2,FALU);g.add(mesh(box(.15,2.4,2.4),mat(0x6a2018),4.05,1.2,0));g.add(mesh(box(.16,2.6,.2),mat(TRIM),4.06,1.3,1.3));g.add(mesh(box(.16,2.6,.2),mat(TRIM),4.06,1.3,-1.3));for(const[x,z]of[[-4,-2.75],[4,-2.75],[-4,2.75],[4,2.75]])g.add(mesh(box(.3,3.2,.3),mat(TRIM),x,1.6,z));}
  else{g.add(mesh(box(10,4,8),mat(FALU),0,2,0));roofOn(g,10.6,8,4.9,0x2f2f34,10,4,FALU);g.add(mesh(box(1,2.4,1),mat(0x8a8478),3,6,2));for(const[x,z]of[[-5,-4],[5,-4],[-5,4],[5,4]])g.add(mesh(box(.32,4,.32),mat(TRIM),x,2,z));for(const x of[-3,0,3]){g.add(mesh(box(1.5,1.5,.12),mat(TRIM),x,2.4,4.02));g.add(mesh(box(1.1,1.1,.15),WM,x,2.4,4.06));}
    if(hash2(Math.round(x0),Math.round(y0),9)<.5){g.add(mesh(cyl(.08,.1,9,5),mat(0xf0f0ea),-6.5,4.5,-3));g.add(mesh(box(.05,.5,1.8),mat(0x2a5aa8),-6.5,8.6,-2.05));g.add(mesh(box(.06,.14,1.8),mat(0xf2c230),-6.5,8.6,-2.05));}}
  return g;}
return{mkPointMesh,mkStructMesh,mkPlateMesh,mkKraftverk,mkCistern,mkPumphus,mkCisternS,mkDaymark,scenPointMesh,mkVilla,mkShed,mkFarm};})();

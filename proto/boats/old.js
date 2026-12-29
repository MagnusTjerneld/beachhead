/* ================= the boats and ships before 29 Dec (issue 350) =================
   As they were in index.html, for the comparison on the bench only; the game's own are in THE BOATS AND SHIPS there. Inside a function of their own, since their names are still in use there */
const KBO=(()=>{
let SM=null;
/* a thin square rod between two points */
function rodAB(p,a,b,t,m){const d=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*100)/100,o=mesh(box(t,t,d),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.lookAt(b[0],b[1],b[2]);p.add(o);return o;}
/* a horizontal cylinder along x ('x') or z ('z') */
function pipeH(p,ax,r,len,m,x,y,z,n){const o=mesh(cyl(r,r,len,n||10),m,x,y,z);if(ax==='x')o.rotation.z=PI/2;else o.rotation.x=PI/2;p.add(o);return o;}
/* oil tanker (issue 129): 150 m long, 24 m wide, 8 m of freeboard, black below the waterline and red above, a white four-deck superstructure aft with
   windows in R3.winMat, a funnel, the cargo deck with pipes and manifold, two cranes, a foremast, and position and deck lights in R3.lampMat.
   Origin at the waterline amidships, +x toward the bow (the starboard side is +z) */
/* the hull and the funnel are blue, a ship on our side; red is the enemy's colour (Magnus 4 nov, provspel ö 3100 kp08). RED keeps its old name */
function mkTanker(){const g=new THREE.Group(),hull=new THREE.Group(),fit=new THREE.Group(),sup=new THREE.Group(),
    BLK=mat(0x1b1d20),RED=mat(0x2c5a86),DECK=mat(0x676a60),WHITE=mat(0xe9e7df),STEEL=mat(0x7d858a),STEEL2=mat(0x4b5258),DARK=mat(0x22262a),FUN=mat(0x234a70),REDL=mat(0xb02020),GRNL=mat(0x1f9a3a),PIPE=mat(0x8f4a2c),PIPE2=mat(0x5f6b70);
  const add=(p,geo,m,x,y,z)=>{const o=mesh(geo,m,x,y,z);p.add(o);return o;};
  const plan=k=>{const s=new THREE.Shape();s.moveTo(-75*k,-8*k);s.lineTo(-75*k,8*k);s.bezierCurveTo(-72*k,12*k,-68*k,12*k,-62*k,12*k);s.lineTo(45*k,12*k);s.bezierCurveTo(62*k,12*k,72*k,6*k,75*k,0);
    s.bezierCurveTo(72*k,-6*k,62*k,-12*k,45*k,-12*k);s.lineTo(-62*k,-12*k);s.bezierCurveTo(-68*k,-12*k,-72*k,-12*k,-75*k,-8*k);return s;};
  const ext=(k,depth,y,m)=>{const ge=new THREE.ExtrudeGeometry(plan(k),{depth,bevelEnabled:false,curveSegments:10});ge.rotateX(-PI/2);return add(hull,ge,m,0,y,0);};
  ext(1,10,-10,BLK);ext(1,8,0,RED);ext(.985,.12,8,DECK);
  g.add(hull);g.userData.hull=hull;
  /* rails along the parallel body, the stanchions, and a bow rail */
  for(const s of[-1,1]){add(fit,box(100,.08,.08),STEEL,-5,9.1,s*11.8);add(fit,box(100,.08,.08),STEEL,-5,8.6,s*11.8);for(let x=-55;x<=44;x+=5)add(fit,box(.08,1.1,.08),STEEL,x,8.62,s*11.8);}
  /* the cargo deck: two long pipe lines on saddles, ten manifold cross pipes, a catwalk on posts, six bollards */
  for(const z of[-2.4,2.4]){pipeH(fit,'x',.35,92,PIPE,-3,8.8,z,10);for(let x=-45;x<=40;x+=6)add(fit,box(.5,.6,.6),STEEL2,x,8.4,z);}
  for(let i=0;i<10;i++){const x=-14+i*3.6;pipeH(fit,'z',.22,8.4,PIPE,x,9.3,0,8);for(const s of[-1,1])add(fit,cyl(.38,.38,.14,8),STEEL2,x,9.3,s*4.15).rotation.x=PI/2;add(fit,box(.4,.9,.4),STEEL2,x,8.65,0);}
  add(fit,box(96,.1,1.2),STEEL,-3,10.5,0);for(let x=-45;x<=40;x+=9){add(fit,box(.12,2.3,.12),STEEL2,x,9.3,.45);add(fit,box(.12,2.3,.12),STEEL2,x,9.3,-.45);}
  for(const x of[-60,-30,0,30])for(const s of[-1,1])add(fit,cyl(.35,.45,.9,8),STEEL2,x,8.55,s*10.9);
  /* two cranes by the manifold, boom outboard */
  for(const s of[-1,1]){const c=new THREE.Group();c.position.set(5,8.1,s*7.5);c.rotation.y=s>0?-PI/2:PI/2;add(c,cyl(.45,.55,4.2,10),STEEL,0,2.1,0);add(c,box(1.4,.5,1.4),STEEL2,0,4.4,0);
    const b=new THREE.Group();b.position.set(0,4.5,0);b.rotation.z=.55;add(b,box(9,.35,.35),STEEL,4.5,0,0);add(b,box(.5,.5,.5),DARK,9,0,0);c.add(b);fit.add(c);}
  /* the bow: windlass, a foremast with a yardarm and a masthead light, a bow rail */
  add(fit,box(3,1.1,2.4),STEEL2,60,8.6,0);pipeH(fit,'z',.45,2.6,DARK,60,9.3,0,10);add(fit,cyl(.28,.36,14,8),STEEL,52,15.1,0);add(fit,box(.2,.2,6),STEEL2,52,19.5,0);add(fit,box(.5,.35,.5),R3.lampMat,52,22.3,0);
  for(const s of[-1,1])rodAB(fit,[66,8.6,s*6],[72,8.6,s*1.6],.08,STEEL);
  g.add(fit);g.userData.fittings=fit;
  /* the superstructure: four decks, 22 m wide, white, with a window band on every deck and a funnel behind the bridge */
  const decks=[[-68,-48,3.2,22,8],[-67,-49,3,21,11.2],[-66,-50,3,20,14.2],[-57,-49,3.2,22,17.2]];
  decks.forEach(([xa,xb,h,w,y0],i)=>{const l=xb-xa,xc=(xa+xb)/2;add(sup,box(l,h,w),WHITE,xc,y0+h/2,0);add(sup,box(l+.8,.2,w+.4),STEEL,xc,y0+.05,0);
    const ny=Math.round(w/2)-1,wy=y0+h*.58;
    for(let k=0;k<ny;k++){const z=-w/2+1.7+k*((w-3.4)/(ny-1));add(sup,box(.1,1,1.3),R3.winMat,xb+.03,wy,z);}
    const nx=Math.round(l/2.4);for(let k=0;k<nx;k++){const x=xa+1.6+k*((l-3.2)/Math.max(1,nx-1));for(const s of[-1,1])add(sup,box(1.3,1,.1),R3.winMat,x,wy,s*(w/2+.03));}});
  add(sup,box(10,.25,22.6),STEEL,-53,20.5,0);
  add(sup,cyl(2.7,2.3,5.5,18),FUN,-63,19.8,0);add(sup,cyl(2.75,2.75,1.5,18),DARK,-63,22.1,0);add(sup,box(5.8,.4,5.8),STEEL2,-63,17.2,0);
  add(sup,cyl(.2,.28,6,8),STEEL,-52,23.5,0);add(sup,box(.2,.2,5),STEEL2,-52,25,0);add(sup,box(.5,.35,.5),R3.lampMat,-52,26.7,0);add(sup,box(.7,.18,3.5),DARK,-52,22.2,0);
  /* position lights: red to port (-z), green to starboard (+z) on the bridge wings, a stern light, and floodlights on the deck */
  add(sup,box(.8,.8,.8),REDL,-53,19.3,-11);add(sup,box(.4,.4,.4),R3.lampMat,-52.7,19.3,-11.3);add(sup,box(.8,.8,.8),GRNL,-53,19.3,11);add(sup,box(.4,.4,.4),R3.lampMat,-52.7,19.3,11.3);
  add(sup,box(.45,.45,.45),R3.lampMat,-68,10,0);
  for(const x of[-35,-12,12,36])for(const s of[-1,1]){add(fit,cyl(.1,.1,3.2,6),STEEL2,x,9.7,s*10.5);add(fit,box(.5,.3,.4),R3.lampMat,x,11.3,s*10.5);}
  g.add(sup);g.userData.house=sup;g.userData.length=150;g.userData.beam=24;g.userData.freeboard=8;
  return sh(bake(g,true));}
/* the ferry (issue 129, Färjeläget, Magnus 4 nov): a car ferry of the archipelago type, 54 x 15 m, an open car deck with the bow ramp down and
   the stern ramp up, a two-deck house with the wheelhouse on the starboard side, yellow above the waterline. Origin at the waterline, +x the bow
   (the ramp end), +z starboard; the measured parts hang in userData for t127 */
function mkFerry(){const g=new THREE.Group(),hull=new THREE.Group(),fit=new THREE.Group(),sup=new THREE.Group(),
    BLK=mat(0x1c1f22),YEL=mat(0xd9a521),DECK=mat(0x55595a),WHITE=mat(0xe9e7df),STEEL=mat(0x7d858a),STEEL2=mat(0x4b5258),DARK=mat(0x22262a),FUN=mat(0xa83a24),FUN2=mat(0x1c1f22),REDL=mat(0xb02020),GRNL=mat(0x1f9a3a),LINE=mat(0xe0dccc);
  const add=(p,geo,m,x,y,z)=>{const o=mesh(geo,m,x,y,z);p.add(o);return o;};
  const plan=k=>{const s=new THREE.Shape(),L=27*k,B=7.5*k;s.moveTo(-L,-B+3);s.lineTo(-L+3,-B);s.lineTo(L-2,-B);s.lineTo(L,-B+2);s.lineTo(L,B-2);s.lineTo(L-2,B);s.lineTo(-L+3,B);s.lineTo(-L,B-3);s.closePath();return s;};
  const ext=(k,depth,y,m)=>{const ge=new THREE.ExtrudeGeometry(plan(k),{depth,bevelEnabled:false});ge.rotateX(-PI/2);return add(hull,ge,m,0,y,0);};
  ext(1,2.6,-2.2,BLK);ext(1,2.8,.4,YEL);
  g.add(hull);g.userData.hull=hull;
  /* the car deck: a plate a little above the hull's top, three lane lines, a bulwark along the port side and low rails at both ends */
  add(fit,box(52,.16,14.4),DECK,0,3.28,0);for(const z of[-4.8,-1.2,2.4])add(fit,box(44,.02,.14),LINE,-1,3.38,z);
  add(fit,box(52,1.1,.25),YEL,0,3.75,-7.3);for(let x=-24;x<=24;x+=6)add(fit,box(.14,1.5,.14),STEEL2,x,3.95,-7.3);add(fit,box(52,.07,.07),STEEL,0,4.55,-7.3);
  for(const z of[-6.2,6.2])add(fit,box(.14,1.1,.14),STEEL2,-26.6,3.85,z);add(fit,box(.1,.07,13.4),STEEL,-26.6,4.4,0);
  /* the bow ramp, down: hinged at the bow, 9.4 m long, tilted 0.2 rad towards the shore, with a kerb at each edge */
  {const r=new THREE.Group();r.position.set(27.2,3.3,0);r.rotation.z=-.2;add(r,box(9.4,.3,8.6),STEEL2,4.7,0,0);for(const z of[-4.1,4.1])add(r,box(9.4,.5,.3),STEEL,4.7,.3,z);for(let x=1;x<=9;x+=2)add(r,box(.12,.02,7.8),LINE,x,.2,0);fit.add(r);g.userData.ramp=r;}
  /* the stern ramp, up: a plate across the stern and its two hoists */
  add(fit,box(.45,3.4,13.4),STEEL2,-27.2,4.9,0);for(const z of[-6.4,6.4])add(fit,box(.5,4.8,.4),STEEL,-27,5.6,z);
  /* two cars on the deck, at the stern end */
  for(const [x,z,c] of [[-19,-3.6,0x6a2a22],[-14,-3.6,0x2a4a6a],[-19,.3,0x8a8d8f]]){add(fit,box(4.2,1.1,1.9),mat(c),x,3.95,z);add(fit,box(2.2,.7,1.7),mat(c),x-.2,4.85,z);add(fit,box(.1,.5,1.5),R3.winMat,x+.95,4.85,z);}
  /* bollards at the corners and fenders on the starboard side */
  for(const x of[-25,25])for(const z of[-6.6,6.6])add(fit,cyl(.3,.38,.7,8),STEEL2,x,3.6,z);for(let x=-20;x<=20;x+=10)add(fit,box(1.4,.6,.5),BLK,x,1.2,7.7);
  g.add(fit);g.userData.fittings=fit;
  /* the house on the starboard side: two decks of white with a window band, the wheelhouse above, a funnel behind, a mast */
  const decks=[[-13,13,2.8,3.2],[-11,11,2.6,6.0]];
  decks.forEach(([xa,xb,h,y0])=>{const l=xb-xa,xc=(xa+xb)/2,z0=5.3;add(sup,box(l,h,3.8),WHITE,xc,y0+h/2,z0);add(sup,box(l+.8,.2,4.2),STEEL,xc,y0+h+.05,z0);
    const nx=Math.round(l/2.5),wy=y0+h*.58;for(let k=0;k<nx;k++){const x=xa+1.2+k*((l-2.4)/Math.max(1,nx-1));add(sup,box(1.3,1,.1),R3.winMat,x,wy,z0+1.93);add(sup,box(1.3,1,.1),R3.winMat,x,wy,z0-1.93);}});
  add(sup,box(7,2.4,4.4),WHITE,2,9.9,5.3);add(sup,box(7.8,.2,5),STEEL,2,11.2,5.3);add(sup,box(.1,1.1,4),R3.winMat,5.55,10,5.3);for(const s of[-1,1])add(sup,box(5,1,.1),R3.winMat,2,10,5.3+s*2.23);
  add(sup,cyl(1,.85,3.4,14),FUN,-8,9.9,5.3);add(sup,cyl(1.02,1.02,.6,14),FUN2,-8,11.7,5.3);
  add(sup,cyl(.12,.16,5,8),STEEL,4,13.7,5.3);add(sup,box(.1,.1,2.6),STEEL2,4,14.8,5.3);add(sup,box(.4,.3,.4),R3.lampMat,4,16.3,5.3);
  /* position lights on the wheelhouse wings, a stern light, and the deck floodlights on posts */
  add(sup,box(.5,.5,.5),REDL,2,10.2,2.9);add(sup,box(.5,.5,.5),GRNL,2,10.2,7.7);add(sup,box(.3,.3,.3),R3.lampMat,-27,3.9,0);
  for(const x of[-18,0,18])for(const s of[-1,1])if(s<0||x>0){add(fit,cyl(.08,.08,2.6,6),STEEL2,x,4.5,s*6.9);add(fit,box(.4,.25,.35),R3.lampMat,x,5.9,s*6.9);}
  g.add(sup);g.userData.house=sup;g.userData.length=54;g.userData.beam=15;g.userData.freeboard=3.2;g.userData.draft=2.2;
  return sh(bake(g,true));}
function mkBoat(b,sailing){const g=new THREE.Group();
  if(b.kind==='eka'){g.add(mesh(box(3.8,.7,1.5),mat(0xf2f2ee),0,.25,0));g.add(mesh(box(1,.7,1.1),mat(0xf2f2ee),2,.25,0));g.add(mesh(box(3.9,.16,1.52),mat(0xb8322a),0,-.05,0));g.add(mesh(box(.3,.08,1.3),mat(0x8a7356),.4,.55,0));}
  else if(b.kind==='sail'){g.add(mesh(box(8,1,2.4),mat(0xf2f2ee),0,.4,0));g.add(mesh(box(2.2,.9,2),mat(0xf2f2ee),3.6,.35,0));g.add(mesh(box(2.4,.7,1.6),mat(0xd8d4c8),-.6,1.2,0));
    g.add(mesh(cyl(.08,.1,10,5),mat(0xc8ccd0),.6,6,0));
    if(sailing){const sm=new THREE.MeshLambertMaterial({color:0xfbfaf4,side:THREE.DoubleSide});const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(0,8.4);sh.lineTo(-3.6,0);const sail=new THREE.Mesh(new THREE.ShapeGeometry(sh),sm);sail.position.set(.5,1.4,0);sail.rotation.y=.22;g.add(sail);
      const jb=new THREE.Shape();jb.moveTo(0,0);jb.lineTo(0,7.2);jb.lineTo(3.3,0);const jib=new THREE.Mesh(new THREE.ShapeGeometry(jb),sm);jib.position.set(.7,1.3,0);jib.rotation.y=.3;g.add(jib);}
    else{g.add(mesh(box(3.6,.26,.26),mat(0x24406a),-1.2,2.1,0));}}
  else{g.add(mesh(box(6.4,1.1,2.4),mat(0xf2f2ee),0,.45,0));g.add(mesh(box(1.8,.9,1.9),mat(0xf2f2ee),3.4,.4,0));g.add(mesh(box(.08,.3,2.42),mat(0x23395b),0,.7,0));
    g.add(mesh(box(1.8,1,1.9),mat(0x3a4a5a),-.4,1.4,0));g.add(mesh(box(.6,.5,.6),mat(0x2a2a2a),-3.4,.7,0));}
  g.rotation.y=-b.a;g.position.set(b.x,.15,b.y);g.userData.bob=Math.random()*TAU;return g;}
function mkSteamer(){const g=new THREE.Group(),W1=mat(0xf4f2ec),K=mat(0x1b1b1d);
  g.add(mesh(box(26,2.6,5.6),W1,0,1,0));const bow=mesh(box(4.2,2.6,4.2),W1,13,1,0);bow.rotation.y=PI/4;bow.scale.set(1,1,.7);g.add(bow);g.add(mesh(box(26.2,.5,5.7),K,0,-.05,0));
  g.add(mesh(box(17,2.4,5),W1,-1.5,3.5,0));g.add(mesh(box(17.1,.7,5.1),R3.winMat,-1.5,3.7,0));g.add(mesh(box(10,1.8,4.4),W1,-1,5.6,0));g.add(mesh(box(10.1,.5,4.5),R3.winMat,-1,5.7,0));g.add(mesh(box(4,1.6,3.4),W1,5.5,5.5,0));
  g.add(mesh(cyl(.95,.95,4.6,12),K,0,8.6,0));g.add(mesh(cyl(.97,.97,.7,12),mat(0xf2c200),0,9.6,0));
  g.add(mesh(cyl(.09,.09,9,5),W1,9.5,6.5,0));g.add(mesh(cyl(.07,.07,4,5),W1,-12.4,4.4,0));g.add(mesh(box(.05,1,1.6),mat(0x2a5aa8),-12.4,5.9,.8));g.add(mesh(box(.06,.22,1.6),mat(0xf2c230),-12.4,5.9,.8));
  return g;}
/* big ships for the fairway: each hull is one merged mesh with vertex colours (one draw call), lit windows a second one;
   the same thin haze as the scenery islands, so they read at a kilometre; no shadows */
function mergeParts(parts){const P=[],N=[],C=[],col=new THREE.Color(),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
  for(const p of parts){let g;if(p.g){g=p.g.index?p.g.toNonIndexed():p.g;}else{g=new THREE.BoxGeometry(p[0],p[1],p[2]).toNonIndexed();e.set(0,p[7]||0,0);q.setFromEuler(e);m4.compose(new THREE.Vector3(p[3],p[4],p[5]),q,new THREE.Vector3(p[8]||1,1,p[9]||1));g.applyMatrix4(m4);}
    const pa=g.attributes.position.array,na=g.attributes.normal.array;col.set(p.g?p.c:p[6]);for(let i=0;i<pa.length;i++){P.push(pa[i]);N.push(na[i]);}for(let i=0;i<pa.length/3;i++)C.push(col.r,col.g,col.b);g.dispose();}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;}
// a hull with a pointed bow: box amidships and a wedge forward; L long, B beam, H freeboard above the water, colour c, a boot-top band below
// the bow is a wedge: a triangle (base across the beam, point forward) extruded upward
function bowGeo(len,B,y0,h,x0){const sp=new THREE.Shape();sp.moveTo(0,-B/2);sp.lineTo(len,0);sp.lineTo(0,B/2);sp.lineTo(0,-B/2);const g=new THREE.ExtrudeGeometry(sp,{depth:h,bevelEnabled:false});g.rotateX(-PI/2);g.translate(x0,y0,0);return g;}
function hullParts(L,B,H,c,band,bf){const bl=B*(bf||1.3),body=L-bl,xb=-L/2+body;return[[body,H+2,B,-L/2+body/2,H/2-1,0,c],{g:bowGeo(bl,B,-2,H+2,xb),c},[body+.2,1.2,B+.2,-L/2+body/2,-.3,0,band],{g:bowGeo(bl+.3,B+.2,-.9,1.2,xb-.1),c:band}];}
function mkBigShip(kind){
  if(!SM)SM=thinFog(new THREE.MeshLambertMaterial({vertexColors:true}));
  const g=new THREE.Group(),P=[],Wn=[];let L,B,lights;
  const W1=0xf2f0ea,RED=0xb8262b,DK=0x1d1f22,GR=0x6e747a,NAVY=0x1f2e4a,RUST=0x6a2a22;
  if(kind==='ferry'){L=140;B=24;const bl=B*.9,bd=L-bl;P.push(...hullParts(L,B,9,RED,W1,.9),[bd,1.4,B+.3,-L/2+bd/2,5.2,0,W1],{g:bowGeo(bl+.4,B+.3,4.5,1.4,-L/2+bd-.05),c:W1},{g:bowGeo(bl-.6,B-.6,9,.25,-L/2+bd),c:0x8d918c});
    // a short stem; each deck above the hull is set back further from the bow than the one below, a staircase down to the
    // foredeck, with the bridge (a wide slab with wings out over the sides) in the step of the second-highest deck; the funnel
    // forward of amidships
    const st=(x0,x1,y0,y1,w)=>P.push([x1-x0,y1-y0,w,(x0+x1)/2,(y0+y1)/2,0,W1]);
    st(-60,46,9,16,22);P.push([bd-116,.25,B-.6,(46+bd-70)/2,9.12,0,0x8d918c]);st(-56,34,16,21,20);st(-47,28,21,25,17);st(-30,14,25,28,15);
    P.push([5,3,B+3,33,19.6,0,W1],[10,6,7,-4,28,0,RED],[10,1,7.2,-4,31.4,0,W1]);
    for(const[y,x0,x1,w]of[[11,-59,45.9,22.3],[14,-59,45.9,22.3],[17.6,-55,33.9,20.3],[23,-46,27.9,17.3],[26.4,-29,13.9,15.3]])Wn.push([x1-x0,1.1,w,(x0+x1)/2,y,0,0]);Wn.push([5.1,1.1,B+3.1,33,20.2,0,0]);
    lights=[[NAV_R,33,21.4,-(B+3)/2,'p'],[NAV_G,33,21.4,(B+3)/2,'s'],[NAV_W,36,30,0,'m'],[NAV_W,-4,33,0,'m'],[NAV_W,-66,8,0,'t']];}
  else if(kind==='tanker'){L=150;B=24;const bd=L-B*1.3;P.push(...hullParts(L,B,6,RUST,DK),[bd,.4,B-.4,-L/2+bd/2,6.2,0,0x8a8f6a]);
    for(let k=0;k<6;k++)P.push([2,1.4,B-6,-40+k*18,7,0,0xb0b4a8]);P.push([100,1,1.2,-10,7.4,-3,0x9aa09a],[100,1,1.2,-10,7.4,3,0x9aa09a]);
    P.push([16,12,20,-60,12,0,W1],[12,4,22,-58,20,0,W1],[5,9,5,-68,22,0,DK],[5.2,2,5.2,-68,24,0,RED],[1,10,1,55,11,0,W1]);
    for(const y of[9,12,15,19.5])Wn.push([16.2,.9,20.2,-60,y,0,0]);
    lights=[[NAV_R,-56,21,-11,'p'],[NAV_G,-56,21,11,'s'],[NAV_W,55,16,0,'m'],[NAV_W,-60,26,0,'m'],[NAV_W,-73,7,0,'t']];}
  else if(kind==='box'){L=130;B=21;P.push(...hullParts(L,B,7,NAVY,RED));const CC=[0xc23a2a,0x2a6ac2,0xd9a32a,0x3a8a4a,0xe8e8e8,0x8a3a8a,0xc96a2a];
    let h=0;for(let k=0;k<7;k++)for(let t=0;t<3;t++){const hi=1+((k*3+t)*7%3);P.push([12,2.6*hi,6.4,-28+k*14,8.3+1.3*hi,-6.6+t*6.6,CC[(k*5+t*3+h++)%CC.length]]);}
    P.push([12,13,19,-52,13,0,W1],[10,3,21,-51,21,0,W1],[4,6,4,-58,18,0,DK]);
    for(const y of[11,14,17,21])Wn.push([12.2,.9,19.2,-52,y,0,0]);
    lights=[[NAV_R,-48,22,-10,'p'],[NAV_G,-48,22,10,'s'],[NAV_W,55,13,0,'m'],[NAV_W,-52,26,0,'m'],[NAV_W,-62,8,0,'t']];}
  else{L=100;B=17;P.push(...hullParts(L,B,7,0x5d6b5f,DK),[50,6,15,0,10,0,GR],[1,8,1,25,13,0,GR],[1,8,1,-10,13,0,GR],[22,1,1,25,16,0,GR,.6],[22,1,1,-10,16,0,GR,-.6]);
    P.push([12,8,15,-36,11,0,W1],[8,3,16,-35,16.5,0,W1],[3,5,3,-42,16,0,DK]);for(const y of[10,13,16.5])Wn.push([12.2,.9,15.2,-36,y,0,0]);
    lights=[[NAV_R,-33,17,-8,'p'],[NAV_G,-33,17,8,'s'],[NAV_W,40,12,0,'m'],[NAV_W,-36,20,0,'m'],[NAV_W,-47,8,0,'t']];}
  const hm=new THREE.Mesh(mergeParts(P),SM);hm.userData.surround=true;g.add(hm);
  if(Wn.length){const wm=new THREE.Mesh(mergeParts(Wn),R3.shipWin);wm.userData.surround=true;g.add(wm);}
  navLights(g,lights);for(const n of g.userData.nav)n.m.scale.setScalar(4);g.userData.big=true;g.userData.len=L;g.userData.beam=B;return g;}
return{mkBoat,mkSteamer,mkBigShip,mkTanker,mkFerry};})();

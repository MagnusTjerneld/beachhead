/* ================= BIRKA'S BENCH (built by proto/birka.js from this file and index.html, issue 343) =================
   HMS Birka twice in the real game, in the same place: the one before 28 Dec 2026 and the game's own. The paint (BK and the functions bk...) and the model (mkCarrier)
   are the game's in index.html; here is the old model and the stage */
/* the printing hall's plate (24 okt): a tile 7 m wide and 10 m high, corrugated, with seams between three panels, a dark plinth, soot
   under the eaves and rust run down from the seams; and BIRKA, worn, for the middle bay of the outer wall */
function hallTex(){if(hallTex.t)return hallTex.t;const W=512,H=732,S=H/10,c=mkCanvas(W,H),x=c.getContext('2d'),R=rng(4711);
  x.fillStyle='#737d84';x.fillRect(0,0,W,H);
  for(let i=0;i<35;i++){const px=i*W/35;x.fillStyle='#86909a';x.fillRect(px+1,0,4,H);x.fillStyle='#5e676d';x.fillRect(px+9,0,3,H);}
  for(const px of[0,W/3,2*W/3]){x.fillStyle='rgba(38,44,48,.6)';x.fillRect(px,0,3,H);}
  x.fillStyle='rgba(38,44,48,.5)';x.fillRect(0,Math.round(H-5.3*S),W,2);
  {const gr=x.createLinearGradient(0,0,0,S*.9);gr.addColorStop(0,'rgba(30,32,34,.45)');gr.addColorStop(1,'rgba(30,32,34,0)');x.fillStyle=gr;x.fillRect(0,0,W,S*.9);}
  for(let i=0;i<26;i++){const px=i<9?[0,W/3,2*W/3][i%3]+2+R()*6:R()*W,y0=i<9?H-5.3*S+R()*30:R()*H*.6,l=40+R()*220,w=2+R()*6,gr=x.createLinearGradient(0,y0,0,y0+l);
    gr.addColorStop(0,'rgba(112,70,44,'+(.25+R()*.3)+')');gr.addColorStop(1,'rgba(112,70,44,0)');x.fillStyle=gr;x.fillRect(px,y0,w,l);}
  {const gr=x.createLinearGradient(0,H-1.2*S,0,H);gr.addColorStop(0,'rgba(40,44,46,.55)');gr.addColorStop(1,'rgba(52,46,40,.75)');x.fillStyle=gr;x.fillRect(0,H-1.2*S,W,1.2*S);x.fillStyle='rgba(225,184,74,.85)';x.fillRect(0,H-1.2*S-5,W,5);}
  const wall=new THREE.CanvasTexture(c);wall.wrapS=THREE.RepeatWrapping;wall.anisotropy=8;
  const n=mkCanvas(768,256),y=n.getContext('2d');y.font='900 230px "Arial Black",Arial,sans-serif';y.textAlign='center';y.textBaseline='middle';
  const k=Math.min(1,740/y.measureText('BIRKA').width);y.setTransform(k,0,0,1,384*(1-k),0);y.fillStyle='#e6e1d2';y.fillText('BIRKA',384,136);y.setTransform(1,0,0,1,0,0);
  y.globalCompositeOperation='destination-out';for(let i=0;i<420;i++){y.globalAlpha=.5+R()*.5;y.beginPath();y.ellipse(R()*768,R()*256,1+R()*5,1+R()*2.5,R()*3,0,TAU);y.fill();}
  const name=new THREE.CanvasTexture(n);name.anisotropy=8;
  /* the floodlights' light on the wall: two warm ovals from the top edge under the lamps and a weaker one between them, each fading out inside the picture so the
     field has no edges (the plane is 11 x 4.8 m, the lamps 2.6 m either side of its middle) */
  const gl=mkCanvas(512,224),q=gl.getContext('2d');q.globalCompositeOperation='lighter';
  for(const[u,k]of[[.264,1],[.736,1],[.5,.5]]){q.setTransform(1,0,0,1.6,0,0);const gr=q.createRadialGradient(u*512,4,0,u*512,4,128);gr.addColorStop(0,'rgba(255,226,170,'+.85*k+')');gr.addColorStop(.35,'rgba(255,218,160,'+.45*k+')');gr.addColorStop(.7,'rgba(255,214,150,'+.12*k+')');gr.addColorStop(1,'rgba(255,214,150,0)');q.fillStyle=gr;q.fillRect(0,0,512,140);}
  const glow=new THREE.CanvasTexture(gl);
  return hallTex.t={wall,name,glow};}
function birkaOld(lampMat,winMat){const g=new THREE.Group(),HULL=mat(0x5a6168),DECK=mat(0x3a4146),STEEL=mat(0x737d84),STEEL2=mat(0x8b949a),DARK=mat(0x22282c),WHITE=mat(0xe6e1d2),YEL=mat(0xe0b84a),YEL2=mat(0xc79a2e),RUST=mat(0x7a3a26),GLOW=new THREE.MeshBasicMaterial({color:0xffb347});
  const W=34,L=92,DY=4;
  // hull: a pontoon with raked ends, a red band at the waterline
  const hull=(sc,h,y,m2)=>{const sh=new THREE.Shape();sh.moveTo(-L/2*sc,h);sh.lineTo(L/2*sc,h);sh.lineTo((L/2-4)*sc,0);sh.lineTo(-(L/2-4)*sc,0);sh.closePath();
    const ge=new THREE.ExtrudeGeometry(sh,{depth:W*sc,bevelEnabled:false});ge.translate(0,0,-W*sc/2);ge.rotateY(PI/2);const me=new THREE.Mesh(ge,m2);me.position.y=y;return me;};
  g.add(hull(1,DY+2.2,-2.2,HULL));g.add(hull(1.008,1.2,-.6,mat(0x6b2a22)));
  g.add(mesh(box(W-.6,.3,L-1),DECK,0,DY+.15,0));
  g.add(mesh(box(.5,1,L-2),STEEL,-W/2+.3,DY+.6,0));{const z0=-RAMP.fwd1-.5,z1=-RAMP.fwd0+.5;g.add(mesh(box(.5,1,z0+L/2-1),STEEL,W/2-.3,DY+.6,(z0-L/2+1)/2));g.add(mesh(box(.5,1,L/2-1-z1),STEEL,W/2-.3,DY+.6,(z1+L/2-1)/2));}
  g.add(mesh(box(W-1,1,.5),STEEL,0,DY+.6,-L/2+1));for(const x of[-W/2+.6,W/2-.6])g.add(mesh(box(1.2,1,.5),STEEL,x,DY+.6,L/2-1));
  // the side ramp from the build bay, hinged at the starboard rail (z is aft in the model, so fwd 2 is z -2)
  /* both ramps fold in two, like a ferry's, so that folded up they stand some 5 m over the deck and not 10 */
  {const sr=new THREE.Group(),h=4.8,w=RAMP.fwd1-RAMP.fwd0,sec=gp=>{gp.add(mesh(box(h,.35,w),STEEL,h/2,-.18,0));for(let k=1;k<5;k++)gp.add(mesh(box(.18,.12,w-.4),STEEL2,k*h/5,.02,0));for(const z of[-w/2,w/2])gp.add(mesh(box(h,.5,.3),YEL,h/2,.1,z));};
    sr.position.set(RAMP.side,DY+.3,-(RAMP.fwd0+RAMP.fwd1)/2);sec(sr);const s2=new THREE.Group();s2.position.set(h,0,0);sec(s2);sr.add(s2);
    g.add(sr);g.userData.sideRamp=sr;g.userData.sideRamp2=s2;}
  /* the bow ramp (decided 18 okt, issue 34: the pad end is the bow): vehicles drive up it from the water to the service pads */
  {const h=4.8,rp=new THREE.Group(),sec=gp=>{gp.add(mesh(box(W-3,.35,h),STEEL,0,-.18,h/2));for(let k=1;k<5;k++)gp.add(mesh(box(W-3.4,.12,.18),STEEL2,0,.02,k*h/5));for(const x of[-(W-3)/2,(W-3)/2])gp.add(mesh(box(.3,.5,h),YEL,x,.1,h/2));};
    rp.position.set(0,DY+.3,L/2-.4);sec(rp);const r2=new THREE.Group();r2.position.set(0,0,h);sec(r2);rp.add(r2);g.userData.ramp=rp;g.userData.ramp2=r2;g.add(rp);
    for(const x of[-(W-3)/2+1,(W-3)/2-1])g.add(mesh(cyl(.35,.35,1.2,8),STEEL2,x,DY+.3,L/2-.4));}
  // KROK's spot at the stern, where it comes down low to be mended (decided 18 okt): it takes none of the service pads
  {const kx=KROK_SPOT.lat,kz=-KROK_SPOT.fwd,ks=new THREE.Mesh(new THREE.RingGeometry(4.2,4.8,4,1),YEL);ks.rotation.x=-PI/2;ks.rotation.z=PI/4;ks.position.set(kx,DY+.32,kz);g.add(ks);
    g.add(mesh(box(.45,.06,3),WHITE,kx-.9,DY+.33,kz));g.add(mesh(box(1.9,.06,.45),WHITE,kx+.2,DY+.33,kz));}
  // BÄVER's box beside it, aft of the build bay, where a new BÄVER waits to be lifted (decided 18 okt, issue 55), marked B
  {const bx=BEV_SPOT.lat,bz=-BEV_SPOT.fwd,bs=new THREE.Mesh(new THREE.RingGeometry(4.2,4.8,4,1),YEL);bs.rotation.x=-PI/2;bs.rotation.z=PI/4;bs.position.set(bx,DY+.32,bz);g.add(bs);
    g.add(mesh(box(.4,.06,2.9),WHITE,bx+.75,DY+.33,bz));for(const z of[-1.25,0,1.25])g.add(mesh(box(1.3,.06,.4),WHITE,bx+.2,DY+.33,bz+z));
    for(const z of[-.62,.62])g.add(mesh(box(.4,.06,1.2),WHITE,bx-.55,DY+.33,bz+z));}
  // bow: the four service pads
  for(const x of[-13,-4.5,4.5,13]){const ring=new THREE.Mesh(new THREE.RingGeometry(3.4,3.9,28),YEL);ring.rotation.x=-PI/2;ring.position.set(x,DY+.32,38);g.add(ring);
    g.add(mesh(box(.4,.06,2.4),WHITE,x-.9,DY+.33,38));g.add(mesh(box(.4,.06,2.4),WHITE,x+.9,DY+.33,38));g.add(mesh(box(1.4,.06,.4),WHITE,x,DY+.33,38));}
  g.add(mesh(box(W-2,.06,.4),YEL,0,DY+.32,32.5));
  // control tower forward to port: block, decks, bridge with a band of windows, mast with radar
  g.add(mesh(box(9,11,9),STEEL,11,DY+5.5,22));g.add(mesh(box(8.4,.3,9.4),STEEL2,11,DY+7,22));for(const y of[3.2,5.4,8.6])g.add(mesh(box(9.1,.7,.2),winMat,11,DY+y,17.45));g.add(mesh(box(8,4,7.5),STEEL2,11,DY+13,22.5));
  g.add(mesh(box(11.5,3,7),STEEL,11,DY+16.5,22));g.add(mesh(box(11.6,1,7.1),winMat,11,DY+16.9,22));g.add(mesh(box(12.2,.3,7.8),STEEL2,11,DY+18.15,22));
  g.add(mesh(box(13.5,.25,2),STEEL2,11,DY+15.1,18.6));
  g.add(mesh(cyl(.25,.35,12,6),STEEL2,11,DY+24,23));for(const[y,w]of[[DY+21,4.5],[DY+25,3.2],[DY+28,2]])g.add(mesh(box(w,.18,.18),STEEL2,11,y,23));
  const rad=new THREE.Group();rad.add(mesh(box(4.6,.9,.5),mat(0xd8dcde),0,0,0));rad.position.set(11,DY+30.4,23);g.add(rad);g.userData.radar=rad;
  g.add(mesh(new THREE.SphereGeometry(1,10,8),mat(0xe8eaea),13.6,DY+19.4,24.5));g.add(mesh(cyl(.06,.06,6,4),STEEL2,8.4,DY+21,24.5));
  for(const z of[17.4,26.6])g.add(mesh(box(1.4,1,4),mat(0xe0662a),16.2,DY+5.2,z));
  // reactor forward to starboard: containment, dome, vents, a hazard band, and the pipes to the hall
  g.add(mesh(cyl(4.4,4.6,6.5,20),mat(0xc9cdc8),-11,DY+3.25,22));g.add(mesh(cyl(4.5,4.5,.7,20),YEL,-11,DY+5.2,22));
  {const d=new THREE.Mesh(new THREE.SphereGeometry(4.4,20,10,0,PI*2,0,PI/2),mat(0xdadcd6));d.position.set(-11,DY+6.5,22);g.add(d);}
  for(const a of[0,2.1,4.2]){g.add(mesh(cyl(.6,.6,3,8),STEEL,-11+Math.cos(a)*5.6,DY+1.5,22+Math.sin(a)*5.6));g.add(mesh(cyl(.75,.6,.5,8),DARK,-11+Math.cos(a)*5.6,DY+3.2,22+Math.sin(a)*5.6));}
  for(const x of[-13,-9]){const pp=mesh(cyl(.35,.35,11,8),STEEL2,x,DY+1.2,12.5);pp.rotation.x=PI/2;g.add(pp);}
  // printing hall amidships to starboard: a long shed with a skylight, the big door facing the build bay glows at the slit
  g.add(mesh(box(14,10,28),STEEL,-9,DY+5,-2));g.add(mesh(box(14.6,.6,28.6),STEEL2,-9,DY+10.3,-2));{const rf=mesh(box(10,1.6,28),STEEL2,-9,DY+11.2,-2);g.add(rf);}
  g.add(mesh(box(1.2,.4,26),winMat,-9,DY+12.05,-2));
  g.add(mesh(box(.3,8,18),DARK,-1.9,DY+4.2,-2));for(let k=0;k<8;k++)g.add(mesh(box(.32,.12,17.9),STEEL,-1.85,DY+.8+k*1,-2));
  g.add(mesh(box(.34,.35,17.9),GLOW,-1.8,DY+.35,-2));g.add(mesh(box(.36,.5,18.4),YEL,-1.82,DY+8.3,-2));
  /* the hall's outside (24 okt, Magnus: plain as a container, from starboard above all): corrugated plate (a texture, so it costs
     nothing in parts) on the outer wall and both ends, pillars at the corners and thirds, a band of high windows under the eaves
     that light up at night, BIRKA in the middle bay, a gallery along the wall with a stair down the forward end, downpipes and fire
     hose boxes, a roller door for material at the aft end facing the containers, fans and plant on the roof. The plates and the name
     keep their own objects (solo), since bake() keeps no texture coordinates; the name casts no shadow on the wall behind it */
  {const T=hallTex(),PM=new THREE.MeshLambertMaterial({map:T.wall}),NM=new THREE.MeshLambertMaterial({map:T.name,alphaTest:.5}),GY=DY+5.6,RED=mat(0xa8382a),
      plate=(w,rep,x,z,ry)=>{const ge=new THREE.PlaneGeometry(w,10),uv=ge.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*rep);const m=mesh(ge,PM,x,DY+5,z);m.rotation.y=ry;m.userData.solo=true;g.add(m);},
      bar=(a,b,t,m2)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=d.length(),m=mesh(box(t,1,t),m2||STEEL2,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.scale.y=n;g.add(m);};
    plate(28,4,-16.03,-2,-PI/2);plate(14,2,-9,-16.03,PI);plate(14,2,-9,12.03,0);
    {const nm=mesh(new THREE.PlaneGeometry(8.4,2.8),NM,-16.06,DY+3.3,-2);nm.rotation.y=-PI/2;nm.userData.solo=nm.userData.noShadow=true;nm.receiveShadow=true;g.add(nm);
      /* two floodlights under the gallery light the name at night (Magnus, 24 okt): the lamps on short brackets, and a warm field
         of light on the wall over the letters, brightest under the lamps and fading downwards, its strength following the dark */
      for(const z of[-4.6,.6]){bar([-16.4,GY-.08,z],[-16.95,GY-.4,z],.1,DARK);const hd=mesh(box(.32,.28,.5),DARK,-17.05,GY-.5,z);hd.rotation.z=.55;g.add(hd);
        const fc=mesh(box(.05,.22,.42),lampMat,-16.9,GY-.6,z);fc.rotation.z=.55;g.add(fc);}
      const nlM=new THREE.MeshBasicMaterial({map:T.glow,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),nl=mesh(new THREE.PlaneGeometry(11,4.8),nlM,-16.09,DY+2.6,-2);
      nl.rotation.y=-PI/2;nl.userData.solo=nl.userData.noShadow=true;nl.renderOrder=5;g.add(nl);g.userData.nameLight=nlM;}
    // pillars at the corners and thirds of the outer wall, and at the inner corners
    for(const z of[-16,-6.67,2.67,12])g.add(mesh(box(.6,10.2,.6),STEEL2,-16.05,DY+5.1,z));for(const z of[-16,12])g.add(mesh(box(.6,10.2,.6),STEEL2,-2,DY+5.1,z));
    // the high windows, two to a bay, with sills; two on the forward end
    for(const zc of[-11.33,-2,7.33])for(const dz of[-2.2,2.2]){g.add(mesh(box(.12,.9,3.6),winMat,-16.07,DY+8.6,zc+dz));g.add(mesh(box(.24,.12,3.8),STEEL2,-16.1,DY+8.1,zc+dz));}
    for(const x of[-12.5,-5.5]){g.add(mesh(box(3,.9,.12),winMat,x,DY+8.6,12.07));g.add(mesh(box(3.2,.12,.24),STEEL2,x,DY+8.1,12.1));}
    // the gallery: a grating along the wall outside the pillars and round the forward corner, struts under it, a rail at the edge
    g.add(mesh(box(1,.12,28.6),DARK,-16.85,GY,-1.7));g.add(mesh(box(3.35,.12,1),DARK,-15.68,GY,12.8));
    for(const z of[-16,-6.67,2.67,12])bar([-16.35,GY-1.4,z],[-17.25,GY-.08,z],.14);
    for(let z=-15.95;z<=13.3;z+=2.4)g.add(mesh(box(.07,1.05,.07),STEEL2,-17.3,GY+.55,z));for(const y of[GY+1.05,GY+.55])g.add(mesh(box(.07,.07,29.3),STEEL2,-17.3,y,-1.35));
    g.add(mesh(box(1,.07,.07),STEEL2,-16.85,GY+1.05,-16));for(const y of[GY+1.05,GY+.55])g.add(mesh(box(3.3,.07,.07),STEEL2,-15.7,y,13.27));
    for(const x of[-16.2,-14.1])g.add(mesh(box(.07,1.05,.07),STEEL2,x,GY+.55,13.27));
    // the stair down the forward end to the deck, over the reactor's pipes: stringers, treads and a handrail
    {const x0=-14,x1=-5,y1=DY+.3;for(const z of[12.35,13.25])bar([x0,GY-.1,z],[x1,y1-.1,z],.16,DARK);
      for(let k=0;k<15;k++){const t=(k+.5)/15;g.add(mesh(box(.34,.06,.86),STEEL2,x0+(x1-x0)*t,GY+(y1-GY)*t-.02,12.8));}
      bar([x0,GY+1.05,13.27],[x1,y1+1,13.27],.07);bar([x1,y1,13.27],[x1,y1+1,13.27],.07);}
    // the gallery's door with a lamp over it, downpipes beside the middle pillars, fire hose boxes by the plinth
    g.add(mesh(box(.1,2.1,1.1),DARK,-16.07,GY+1.1,9.6));g.add(mesh(box(.3,.2,.3),lampMat,-16.25,GY+2.45,9.6));
    for(const z of[-7.3,3.3])g.add(mesh(cyl(.16,.16,10.4,6),STEEL,-16.22,DY+5.2,z));
    for(const z of[-12.6,6.2])g.add(mesh(box(.25,1.1,.8),RED,-16.15,DY+1.55,z));
    // the roller door aft, framed in yellow banded with black, the drum box over it and a lamp
    g.add(mesh(box(7,6.5,.14),mat(0x98a1a6),-9,DY+3.25,-16.1));for(let k=0;k<12;k++)g.add(mesh(box(7,.07,.06),DARK,-9,DY+.4+k*.53,-16.19));
    for(const x of[-12.7,-5.3]){g.add(mesh(box(.36,6.9,.3),YEL,x,DY+3.45,-16.16));for(let k=0;k<7;k++)g.add(mesh(box(.38,.45,.32),DARK,x,DY+.45+k*.95,-16.16));}
    g.add(mesh(box(7.7,.5,.32),YEL,-9,DY+6.75,-16.16));g.add(mesh(box(7.4,.7,.6),STEEL2,-9,DY+7.35,-16.33));g.add(mesh(box(.4,.25,.35),lampMat,-9,DY+8,-16.4));
    // on the roof: three fans along the starboard side, two plant boxes with fans on top to port
    for(const z of[-11,-2,7]){g.add(mesh(cyl(.8,.9,.9,10),STEEL2,-12.2,DY+12.45,z));g.add(mesh(cyl(.84,.84,.1,10),DARK,-12.2,DY+12.95,z));}
    for(const z of[-9,4]){g.add(mesh(box(2.4,1.3,3.2),mat(0x9aa0a4),-6,DY+12.65,z));g.add(mesh(cyl(.5,.5,.12,10),DARK,-6,DY+13.35,z-.6));g.add(mesh(box(.06,.8,2.6),DARK,-4.79,DY+12.6,z));}}
  // build bay to port: hazard frame on the deck, gantry crane on rails, a chassis half built
  for(const x of[2.6,15.4])g.add(mesh(box(.5,.25,30),STEEL2,x,DY+.4,-2));
  for(const[x,z,w,d]of[[9,-16.5,13,.4],[9,12.5,13,.4],[3.2,-2,.4,29],[14.8,-2,.4,29]])g.add(mesh(box(w,.06,d),YEL,x,DY+.33,z));
  const gan=new THREE.Group();for(const x of[2.6,15.4]){gan.add(mesh(box(.8,13,.8),YEL,x,DY+6.9,-1.4));gan.add(mesh(box(.8,13,.8),YEL,x,DY+6.9,1.4));gan.add(mesh(box(1.2,.6,4),YEL2,x,DY+.7,0));}
  gan.add(mesh(box(14.2,1.4,1.2),YEL,9,DY+13.6,-1));gan.add(mesh(box(14.2,1.4,1.2),YEL,9,DY+13.6,1));gan.add(mesh(box(2.4,1.3,3),DARK,7,DY+12.4,0));
  {const cab=mesh(cyl(.06,.06,1,4),DARK,7,DY+9.2,0);cab.scale.y=5;gan.add(cab);const hd=mesh(box(1.4,.8,1),YEL2,7,DY+6.6,0);gan.add(hd);const nz=mesh(box(.35,.35,.35),GLOW,7,DY+6,0);nz.visible=false;gan.add(nz);gan.userData={head:hd,cable:cab,noz:nz,top:DY+12.4};}
  g.add(gan);g.userData.gantry=gan;g.userData.DY=DY;
  // containers aft
  for(const[x,y,z,c]of[[-13,0,-20,0x9a4a32],[-13,2.6,-20,0x2f5d7c],[-8,0,-20,0x52704a],[12.5,0,-28.6,0xb7832e],[12.5,2.6,-28.6,0x2f5d7c]]){const cn=mesh(box(4.6,2.5,6),mat(c),x,DY+1.25+y,z);g.add(cn);}
  // the big crane at the stern: pedestal, slewing house with counterweight and A-frame, a lattice boom over the stern, hook
  const cr=new THREE.Group();cr.position.set(-4,DY,-30);g.add(cr);g.add(mesh(cyl(3.2,3.6,3,16),YEL2,-4,DY+1.5,-30));
  cr.add(mesh(box(7.5,5,10),YEL,0,5.6,1));cr.add(mesh(box(7.6,1.2,10.1),DARK,0,4.2,1));cr.add(mesh(box(8,4,3),mat(0x4a4f52),0,5.2,6.6));cr.add(mesh(box(2.66,.7,2.66),winMat,-2.6,8.55,-3.4));cr.add(mesh(box(2.6,2.2,2.6),YEL,-2.6,8.1,-3.4));/* the windows a band round the cab (24 okt: a box inside it with the same roof, never seen, and the roof flickered between the two) */
  const up=new THREE.Vector3(0,1,0),seg=(m,a,b2)=>{const d=new THREE.Vector3(b2[0]-a[0],b2[1]-a[1],b2[2]-a[2]),Ln=d.length()||1e-3;m.position.set((a[0]+b2[0])/2,(a[1]+b2[1])/2,(a[2]+b2[2])/2);m.quaternion.setFromUnitVectors(up,d.normalize());m.scale.y=Ln;},
    st=(a,b2,t,m2,grp)=>{const m=mesh(box(t,1,t),m2||YEL,0,0,0);seg(m,a,b2);(grp||cr).add(m);return m;};
  /* the boom luffs about its foot and the hook hangs plumb from its tip (26 okt, Magnus: the crane launches GÄDDA, so it has to move):
     the boom is built at 58 degrees in a group of its own, the pendants from the A-frame and the hook's wire are drawn anew for each pose */
  const BL=44,EL=58*PI/180,base=[0,8.4,-3.6],tip=[0,8.4+BL*Math.sin(EL),-3.6-BL*Math.cos(EL)];
  const bm=new THREE.Group();bm.position.set(...base);cr.add(bm);const rel=q=>[q[0]-base[0],q[1]-base[1],q[2]-base[2]];
  const at=(t,u,v)=>{const w=1.7*(1-t)+.5*t;const p=[base[0]+(tip[0]-base[0])*t,base[1]+(tip[1]-base[1])*t,base[2]+(tip[2]-base[2])*t];const ny=Math.cos(EL),nz=Math.sin(EL);return[p[0]+u*w,p[1]+v*w*ny,p[2]+v*w*nz];};
  const N=12;const C=[[-1,-1],[1,-1],[1,1],[-1,1]],sb=(a,b2,t)=>st(rel(a),rel(b2),t,null,bm);
  for(const[u,v]of C)sb(at(0,u,v),at(1,u,v),.32);
  for(let k=0;k<N;k++){const t0=k/N,t1=(k+1)/N;for(let c=0;c<4;c++){const[u0,v0]=C[c],[u1,v1]=C[(c+1)%4];sb(at(t0,u0,v0),at(t1,u1,v1),.14);}}
  for(let k=1;k<N;k+=3){const t=k/N;sb(at(t,-1,-1),at(t,1,-1),.12);sb(at(t,-1,1),at(t,1,1),.12);}
  st([-2.6,7.9,4.4],[0,15.5,3],.4);st([2.6,7.9,4.4],[0,15.5,3],.4);st([-2.6,7.9,-2],[0,15.5,3],.35);st([2.6,7.9,-2],[0,15.5,3],.35);
  const pend=[st([0,15.5,3],[tip[0],tip[1]+.3,tip[2]+.4],.1,DARK),st([0,15.3,3.4],[tip[0],tip[1],tip[2]+.6],.1,DARK)];
  bm.add(mesh(box(1.6,1.2,1.6),YEL2,...rel(tip)));const wire=st([tip[0],tip[1]-.6,tip[2]],[tip[0],tip[1]-16,tip[2]],.08,DARK);
  const blk=mesh(box(1.6,1.4,1),YEL2,tip[0],tip[1]-16.7,tip[2]),hk=mesh(box(.4,1,.4),DARK,tip[0],tip[1]-17.8,tip[2]);cr.add(blk);cr.add(hk);cr.userData.parts=[bm,blk,hk,wire,...pend];/* kept out of the baking: they move */
  /* a pose: the slew (rotation about the pedestal), the boom's angle, and the hook block's height over the crane's foot */
  cr.userData.pose=(yaw,el,hy)=>{cr.rotation.y=yaw;bm.rotation.x=el-EL;const T=[0,base[1]+BL*Math.sin(el),base[2]-BL*Math.cos(el)];
    seg(pend[0],[0,15.5,3],[T[0],T[1]+.3,T[2]+.4]);seg(pend[1],[0,15.3,3.4],[T[0],T[1],T[2]+.6]);seg(wire,[T[0],T[1]-.6,T[2]],[T[0],hy+.7,T[2]]);blk.position.set(T[0],hy,T[2]);hk.position.set(T[0],hy-1.1,T[2]);};
  cr.rotation.y=-.18;g.userData.crane=cr;
  // floodlights: a lamp on the deck edge, a faint cone down to the water and a pool of light on it
  const coneG=new THREE.ConeGeometry(4.2,9,16,1,true);coneG.translate(0,-4.5,0);{const P=coneG.attributes.position,cl=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const f=.35+.65*clamp(-P.getY(i)/9,0,1);cl[i*3]=f;cl[i*3+1]=f*.96;cl[i*3+2]=f*.85;}coneG.setAttribute('color',new THREE.BufferAttribute(cl,3));}
  const coneM=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const poolT=(()=>{const c=mkCanvas(64,64),x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,240,205,1)');gr.addColorStop(.5,'rgba(255,230,190,.45)');gr.addColorStop(1,'rgba(255,230,190,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
  const poolM=new THREE.MeshBasicMaterial({map:poolT,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
  const spots=[[-17,-40],[-17,-12],[-17,10],[-17,40],[17,-40],[17,-12],[17,10],[17,40],[0,-46.5]];
  for(const[x,z]of spots){const out=x?Math.sign(x):0,oz=x?0:-1;const lamp=mesh(box(.9,.6,.9),lampMat,x*1.0,DY+1.2,z);g.add(lamp);
    const cn=new THREE.Mesh(coneG,coneM);cn.position.set(x*1.0,DY+1,z);cn.rotation.set(oz*-.55,0,out*.55);cn.userData.noShadow=true;g.add(cn);
    const pl=new THREE.Mesh(new THREE.PlaneGeometry(12,12),poolM);pl.rotation.x=-PI/2;pl.position.set(x+out*5.5,.12,z+oz*5.5);pl.userData.noShadow=true;pl.renderOrder=4;g.add(pl);if(!x)g.userData.bowPool=pl;}
  // navigation lights: red to port, green to starboard on the bridge wings, white masthead, stern and crane tip (forward is +z
  // since 18 okt, so port is +x and the stern light is at the crane end)
  const nav=[];for(const[c,x,y,z]of[[0x3aff6a,4.4,DY+15.4,18.6],[0xff3a2a,17.6,DY+15.4,18.6],[0xffffff,11,DY+30,23],[0xffffff,0,DY+1.4,-46.3]]){const m2=mesh(new THREE.SphereGeometry(.32,8,6),new THREE.MeshBasicMaterial({color:c}),x,y,z);m2.userData.noShadow=true;g.add(m2);nav.push({m:m2,c});}
  {const tl=mesh(new THREE.SphereGeometry(.32,8,6),new THREE.MeshBasicMaterial({color:0xff3a2a}),...rel([tip[0],tip[1]+.9,tip[2]]));tl.userData.noShadow=true;bm.add(tl);/* on the boom, so it follows the tip */nav.push({m:tl,c:0xff3a2a});}
  g.userData.flood={coneM,poolM};g.userData.nav=nav;
  /* the fixed parts are merged as a unit's are (24 okt): the moving ones are named in userData; the navigation lights carry halos
     and the floodlights' cones and pools are transparent and cast no shadow, so they stay as they are */
  for(const n of nav)n.m.userData.solo=true;g.traverse(o=>{if(o.isMesh&&o.userData.noShadow)o.userData.solo=true;});
  return bake(g,true);}
/* ================= the stage: one Birka at a time in the same place, so that a switch shows only what differs ================= */
const KB={v:'b',deck:false,names:{a:'Before',b:'In the game now'},m:{},scene:'bow',ramps:1,print:false};
const kbTri=g=>{let t=0,d=0;g.traverse(o=>{if(o.isMesh&&o.visible){d++;t+=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;}});return[Math.round(t),d];};
function kbBuild(){const t0=performance.now();if(!KB.m.a){KB.m.a=birkaOld(R3.lampMat,R3.winMat);KB.m.a.traverse(o=>{if(o.isMesh&&!o.userData.noShadow){o.castShadow=true;o.receiveShadow=true;}});R3.scene.add(KB.m.a);KB.m.b=R3.ship;}else{const o=KB.m.b;KB.m.b=mkCarrier(R3.lampMat,R3.winMat);R3.scene.remove(o);R3.scene.add(KB.m.b);bkPaint(R3.renderer);}KB.ms=performance.now()-t0;
  KB.tri={};for(const k in KB.m)KB.tri[k]=kbTri(KB.m[k]);KB.sk=unitSkin().key;kbShow();if(KB.info)kbInfo();}
function kbShow(){if(R3.printM){R3.ship.remove(R3.printM);R3.ship.remove(R3.printEdge);R3.printM=R3.printEdge=R3.printKind=null;}for(const k in KB.m)KB.m[k].visible=k===KB.v;R3.ship=KB.m[KB.v];LK.cut=true;LK.shT=-1e9;KB.snap=3;}
/* [name, day, time, cloud, camera: R from her middle, yaw from her bow, pitch, the height looked at and where along her] */
const KBS={bow:['From the bow','07-10','10:00',25,{R:92,yaw:.62,pit:.2,y:9,z:4}],stern:['From the stern','07-10','10:00',25,{R:96,yaw:-2.35,pit:.22,y:9,z:-4}],water:['From the water','07-10','18:30',30,{R:84,yaw:-.95,pit:.035,y:10,z:0}],drone:['From the drone','07-10','13:00',35,{R:130,yaw:.8,pit:.8,y:4,z:0}],top:['Straight down','07-10','12:00',30,{R:115,yaw:0,pit:1.5,y:4,z:0}],tower:['The tower close up','07-10','10:00',25,{R:42,yaw:.7,pit:.18,y:16,z:20}],bay:['The build bay','07-10','15:00',30,{R:44,yaw:1.75,pit:.3,y:8,z:-4}],beach:['Hall and name','07-10','17:00',25,{R:46,yaw:-1.5,pit:.13,y:9,z:-2}],grey:['Grey October day','10-20','12:00',100,{R:92,yaw:.62,pit:.2,y:9,z:4}],winter:['Winter','01-20','11:30',30,{R:92,yaw:.62,pit:.2,y:9,z:4}],dusk:['Dusk','08-20','20:50',35,{R:84,yaw:-.95,pit:.06,y:10,z:0}],night:['Night','09-15','23:30',30,{R:88,yaw:.72,pit:.16,y:9,z:4}]};
function kbScene(id){const S=KBS[id];KB.scene=id;const[m,d]=S[1].split('-').map(Number),[h,mi]=S[2].split(':').map(Number);G.doy=doyOf(m-1,d);G.tod=h+mi/60;CLOUD.force=S[3]/100;KB.orb={...S[4]};LK.cut=true;LK.shT=-1e9;KB.snap=3;kbSync();}
/* units on their places: a VARG, a GETING and two HÖK on the service pads */
function kbDeck(){if(!KB.crew){if(!KB.deck)return;KB.crew=['tank','scout','drone','drone'].map((k,i)=>{const q=shipPos(PAD_LAT[i],PAD_FWD),u=makeUnit(k,q[0],q[1]);u.heading=CARRIER.a;if(u.air){u.onPad=true;u.pad={key:'ship',i};u.alt=DECK_Y+.75;}u.offNet=false;return u;});}
  G.units=G.units.filter(u=>!KB.crew.includes(u));if(KB.deck)G.units.push(...KB.crew);}
function kbCam(){const o=KB.orb,c=R3.cam,q=Math.cos(o.pit),R=o.R*Math.max(1,1.5/c.aspect),f=shipPos(0,-o.z),a=CARRIER.a+PI-o.yaw;if(c.fov!==CAM_FOV){c.fov=CAM_FOV;c.updateProjectionMatrix();}c.up.set(0,1,0);c.position.set(f[0]+Math.cos(a)*q*R,o.y+Math.sin(o.pit)*R,f[1]+Math.sin(a)*q*R);c.position.y=Math.max(c.position.y,groundY(c.position.x,c.position.z)+1.2,1.2);R3.lookAt.set(f[0],o.y,f[1]);c.lookAt(R3.lookAt);c.updateMatrixWorld();}
function kbStep(dt){const R=G.ramp||(G.ramp={bow:1,side:1}),k=dt/RAMP.fold;for(const s of['bow','side'])R[s]=KB.still?KB.ramps:clamp(R[s]+Math.sign(KB.ramps-R[s])*k,0,1);const run=G.running,bl=G.build;if(KB.print){KB.pt=((KB.pt||0)+dt/18)%1;G.running=true;G.build=[{kind:'tank',t:18*(1-KB.pt),total:18}];}else if(bl.length&&bl[0].total===18)G.build=[];
  /* the season builds the game's Birka anew, so the game may not be left with the old one in her place */if(KB.v==='b'&&KB.m.b!==R3.ship)KB.m.b=R3.ship;kbDeck();sync3D(dt);G.running=run;if(KB.print)G.build=[];if(KB.sk!==unitSkin().key){kbBuild();sync3D(0);}R3.scene.traverse(o=>{if(o.isSprite&&!o.material.depthTest)o.visible=false;});kbCam();updateSky();cloudTick();kbCam();treeCull(R3.cam,true);drawMain(R3.scene,R3.cam);}
function kbFrame(now){const dt=Math.min(.05,(now-(KB.last||now))/1000);KB.last=now;if(!R3)return;if(!KB.p)kbPanel();if(paneCam.parentElement!==KB.stage){KB.stage.appendChild(paneCam);fitPanes();}if(KB.snap>0){KB.snap--;LK.cut=true;LK.shT=-1e9;}kbStep(dt);}
function frame(now){if(!KB.still)requestAnimationFrame(frame);try{kbFrame(now);}catch(err){diagErr('Birka bench',err);if(KB.msg)KB.msg.textContent='The bench stopped: '+err.message;}}
/* ---------- panel ---------- */
const kbEl=(t,a,...c)=>{const e=document.createElement(t);for(const k in a||{})k==='on'?Object.entries(a.on).forEach(([n,f])=>e.addEventListener(n,f)):k in e?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c.filter(x=>x!=null));return e;};
function kbInfo(){for(const k in KB.nB){const[t,d]=KB.tri[k];KB.nB[k].lastChild.textContent=t.toLocaleString('en')+' triangles, '+d+' draw calls';}}
function kbSync(){if(!KB.p)return;KB.lab.textContent=KB.names[KB.v];for(const k in KB.nB)KB.nB[k].setAttribute('aria-pressed',String(KB.v===k));for(const k in KB.sB)KB.sB[k].setAttribute('aria-pressed',String(KB.scene===k));if(KB.tI){KB.tI.value=G.tod;KB.tO.textContent=String(Math.floor(G.tod)).padStart(2,'0')+':'+String(Math.floor(G.tod%1*60)).padStart(2,'0');}}
function kbSet(k){KB.v=k;kbShow();kbSync();}
const kbUK=(i,on)=>{BK.uK.value.setComponent(i,on?1:0);};
function kbPanel(){document.body.classList.add('kb');const st=KB.stage=kbEl('div',{id:'kbStage'});if(TITLE.on)startGame();OP.on=false;$('opStage').hidden=true;setPaused(true);G.activeView='cam';for(const u of G.units)u.offNet=false;
  document.head.appendChild(kbEl('style',{textContent:`body.kb>*:not(#kbStage):not(#kbP){display:none!important}#kbStage{position:fixed;inset:0 340px 0 0;background:#000;overflow:hidden}#kbP,#kbP *{box-sizing:border-box}#kbStage #paneCam{position:absolute;inset:0;width:100%;height:100%;border:0}#kbStage #paneCam>*:not(#cGl){display:none!important}#kbStage #cGl{width:100%;height:100%;touch-action:none;cursor:grab}
  #kbStage .l{position:absolute;z-index:5;left:16px;top:16px;font:600 17px/1.2 system-ui,sans-serif;color:#fff;background:#10181dcc;padding:8px 12px;border-radius:4px;pointer-events:none;letter-spacing:0;text-transform:none}
  #kbP{position:fixed;right:0;top:0;bottom:0;width:340px;background:#10181d;color:#e6ecea;font:15px/1.45 system-ui,sans-serif;overflow-y:auto;padding:16px 16px 28px;letter-spacing:0;text-transform:none}#kbP h2{font:600 20px/1.2 system-ui,sans-serif;margin:0 0 6px;color:#fff}#kbP h3{font:600 15px/1.2 system-ui,sans-serif;margin:20px 0 8px;color:#fff}#kbP p{margin:0 0 8px;color:#b4c0c0;font-size:14px}
  #kbP button{display:block;width:100%;text-align:left;font:15px/1.3 system-ui,sans-serif;background:#26353d;color:#eef3f1;border:0;border-radius:4px;padding:9px 12px;min-height:44px;margin:0 0 6px;cursor:pointer;letter-spacing:0;text-transform:none}#kbP button small{display:block;font-size:13px;opacity:.8}#kbP button:hover{background:#35474f}#kbP button[aria-pressed=true]{background:#d9a522;color:#14191c}#kbP :focus-visible{outline:2px solid #fff;outline-offset:2px}
  #kbP .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}#kbP .g button{margin:0}#kbP label{display:flex;gap:10px;align-items:center;min-height:40px;cursor:pointer}#kbP input[type=checkbox]{width:20px;height:20px;accent-color:#d9a522;margin:0}#kbP input[type=range]{flex:1;min-width:0;accent-color:#d9a522}
  @media(max-width:800px){#kbStage{inset:0 0 48vh 0}#kbP{top:auto;left:0;width:auto;height:48vh}}`}));
  st.append(KB.lab=kbEl('div',{className:'l'}));document.body.append(st);new ResizeObserver(()=>{if(!KB.still)fitPanes();}).observe(st);
  const btn=(t,f,s)=>kbEl('button',{type:'button',on:{click:f}},t,s!=null?kbEl('small',{},s):null),P=KB.p=kbEl('div',{id:'kbP',role:'region','aria-label':'Birka bench'});for(const ev of['keydown','keyup','pointerdown','click','wheel','contextmenu'])P.addEventListener(ev,e=>e.stopPropagation());
  KB.nB={};KB.sB={};KB.info=kbEl('p',{});KB.msg=kbEl('p',{role:'status'});const tog=(id,n,on,f)=>kbEl('label',{},kbEl('input',{type:'checkbox',id:'kb-'+id,checked:on,on:{change:e=>f(e.target.checked)}}),n);
  KB.tO=kbEl('output',{});KB.tI=kbEl('input',{type:'range',id:'kb-tod',min:0,max:23.9,step:.1,'aria-label':'Time of day',on:{input:()=>{G.tod=+KB.tI.value;LK.shT=-1e9;kbSync();}}});
  P.append(kbEl('h2',{},'HMS Birka: before and now'),kbEl('p',{},'In the game\'s own light, one at a time in the same place. Drag to turn, scroll or pinch to zoom, or press 1 or 2 to switch.'),
    ...Object.keys(KB.names).map((k,i)=>KB.nB[k]=btn((i+1)+'. '+KB.names[k],()=>kbSet(k),'')),
    kbEl('h3',{},'Views'),kbEl('div',{className:'g'},...Object.keys(KBS).map(k=>KB.sB[k]=btn(KBS[k][0],()=>kbScene(k)))),kbEl('label',{},'Time',KB.tI,KB.tO),
    kbEl('h3',{},'What she does'),tog('ramps','Ramps down',true,v=>{KB.ramps=+v;}),tog('deck','Units on deck',false,v=>{KB.deck=v;}),tog('print','Printing a VARG',false,v=>{KB.print=v;KB.pt=0;}),
    kbEl('h3',{},'The paint'),tog('camo','Splinter camouflage',true,v=>kbUK(0,v)),tog('rel','Relief in the light',true,v=>kbUK(1,v)),tog('sheen','Satin sheen',true,v=>kbUK(2,v)),kbEl('p',{},'The round plates with a yellow ring are mount points for weapons. They are empty: no guns for now.'),KB.info,KB.msg);document.body.append(P);
  const cv=glC,pts=new Map(),stop=e=>e.stopImmediatePropagation();cv.addEventListener('pointerdown',e=>{stop(e);cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);},true);
  cv.addEventListener('pointermove',e=>{stop(e);const q=pts.get(e.pointerId);if(!q)return;const o=KB.orb;if(pts.size===2){const[a,b]=[...pts.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]);pts.set(e.pointerId,[e.clientX,e.clientY]);const[c,d]=[...pts.values()];o.R=clamp(o.R*d0/Math.max(1,Math.hypot(c[0]-d[0],c[1]-d[1])),15,500);return;}o.yaw-=(e.clientX-q[0])*.005;o.pit=clamp(o.pit+(e.clientY-q[1])*.004,-.1,1.5);pts.set(e.pointerId,[e.clientX,e.clientY]);},true);
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{stop(e);pts.delete(e.pointerId);},true);cv.addEventListener('wheel',e=>{e.preventDefault();stop(e);KB.orb.R=clamp(KB.orb.R*Math.exp(e.deltaY*.001),15,500);},{capture:true,passive:false});
  addEventListener('keydown',e=>{stop(e);const i='12'.indexOf(e.key);if(i<0||!e.key)return;kbSet('ab'[i]);},true);
  R3.lookAt=R3.lookAt||new THREE.Vector3();kbBuild();kbScene(KB.scene);kbInfo();}
/* a picture for the builder's sheet: o = {scene, v:'a' (before) or 'b' (now), cam:{R,yaw,pit,y,z}, ramps: 1 down, 0 up, deck: units on deck, print: 0 to 1, k:[camouflage,relief,sheen]} */
globalThis.__KBstill=o=>{KB.still=true;if(!KB.p)kbPanel();if(paneCam.parentElement!==KB.stage)KB.stage.appendChild(paneCam);KB.stage.style.inset='0';KB.p.hidden=true;KB.lab.hidden=true;fitPanes();BK.uK.value.set(...(o.k||[1,1,1]));KB.ramps=o.ramps??1;KB.print=o.print!=null;KB.pt=o.print||0;KB.deck=!!o.deck;kbScene(o.scene);kbSet(o.v||'b');Object.assign(KB.orb,o.cam);for(let i=0;i<2;i++){LK.cut=true;LK.shT=-1e9;kbStep(.016);}return glC.toDataURL('image/jpeg',.92);};
/* how much the picture flickers while the camera pans by a quarter of a pixel or so a frame, and the time a picture takes, each Birka alone in the same place */
globalThis.__KBmeasure=(o,n)=>{const cv=document.createElement('canvas'),W=cv.width=glC.width,H=cv.height=glC.height,g=cv.getContext('2d',{willReadFrequently:true}),out={},B=o.box||[.2,.25,.8,.75],x0=W*B[0]|0,y0=H*B[1]|0,w=W*(B[2]-B[0])|0,h=H*(B[3]-B[1])|0,pn=performance.now;
  for(const k of['a','b']){__KBstill({...o,v:k});let t=pn.call(performance);performance.now=()=>t;const F=[];try{for(let i=0;i<n;i++){t+=33;KB.orb.yaw+=.00027;kbStep(.033);g.drawImage(glC,0,0);const d=g.getImageData(x0,y0,w,h).data,f=new Float32Array(w*h);for(let q=0;q<f.length;q++)f[q]=(d[q*4]*.21+d[q*4+1]*.72+d[q*4+2]*.07)/255;F.push(f);}}finally{performance.now=pn;}
    let s=0;for(let q=0;q<w*h;q++)for(let i=1;i<n-1;i++){const a=F[i][q]-F[i-1][q],b=F[i+1][q]-F[i][q];if(a*b<0)s+=Math.min(Math.abs(a),Math.abs(b));}out[k]={flicker:+(s/(w*h)/(n-2)*1000).toFixed(3),ms:[]};}
  const gl=R3.renderer.getContext(),px=new Uint8Array(4);for(let i=0;i<36;i++)for(const k of i%2?['a','b']:['b','a']){kbShow(KB.v=k);LK.cut=false;drawMain(R3.scene,R3.cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();for(let q=0;q<4;q++)drawMain(R3.scene,R3.cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>3)out[k].ms.push((performance.now()-t)/4);}
  for(const k in out)out[k].ms=+out[k].ms.sort((a,b)=>a-b)[out[k].ms.length>>1].toFixed(2);return out;};
globalThis.__KB=KB;globalThis.__BK=BK;

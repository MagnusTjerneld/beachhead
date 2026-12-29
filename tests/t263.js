// HMS Birka's model against the rules that use her (issue 343, Magnus 28 Dec): room for HÖK's rotors over the service pads ("HÖK clips the sidepods"), free ways on deck for the
// vehicles, clear boxes for KROK and BÄVER, an open side by the side ramp, what the game moves on her, the mount points without guns, and what she costs to draw.
const THREE=require('three'),L=require('./lib.js'),{ok,done}=L.head(),src=L.source();
const M=L.models(THREE,'mkUnitMesh,mkCarrier,bkMat,RAMP,DECK_Y,BAY,PAD_LAT,PAD_FWD,KROK_SPOT,BEV_SPOT,TOWER,CRANE',{extra:['krokLegs'],consts:['HOVER_Y','_lgI'],blocks:[["/* ---------- HMS Birka's paint",'function init3D(){']]});
const lamp=new THREE.MeshLambertMaterial({color:0xe8e4d0}),win=new THREE.MeshLambertMaterial({color:0x2f4a5a});lamp.userData.lit=win.userData.lit=true;M.setR3({lampMat:lamp,season:{brown:0,snow:0}});
const g=M.mkCarrier(lamp,win),U=g.userData,D=M.DECK_Y;
/* the ramps down and the crane at rest, as she lies at anchor; every triangle in her own measures, sampled no more than .4 m apart */
const el=Math.asin((D-.3)/M.RAMP.len);U.ramp.rotation.x=el;U.ramp2.rotation.x=0;U.sideRamp.rotation.z=-el;U.sideRamp2.rotation.z=0;U.gantry.position.z=11;
U.crane.userData.pose(M.CRANE.yaw0,M.CRANE.el0,30);g.updateMatrixWorld(true);
const pts=[];let tri=0,calls=0;g.traverse(o=>{if(!o.isMesh)return;calls++;const P=o.geometry.index?o.geometry.toNonIndexed().attributes.position:o.geometry.attributes.position;tri+=P.count/3;if(o.userData.noShadow)return;/* lamps' light, letters */
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(P,i+1).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(P,i+2).applyMatrix4(o.matrixWorld);
    const n=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/.4));for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){const s=u/n,t=v/n,r=1-s-t;pts.push([a.x*r+b.x*s+c.x*t,a.y*r+b.y*s+c.y*t,a.z*r+b.z*s+c.z*t]);}}});
const top=(f,lo,hi)=>{let m=-9;for(const p of pts)if(p[1]>lo&&p[1]<hi&&p[1]>m&&f(p[0],p[2]))m=p[1];return m;};
/* HÖK on the outer pads: its rotors, whichever way it stands */
{const h=M.mkUnitMesh({kind:'drone',num:1,color:'#9aa6ae'});h.updateMatrixWorld(true);let R=0,lo=9;const v=new THREE.Vector3();h.traverse(o=>{if(!o.isMesh)return;const P=o.geometry.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);const r=Math.hypot(v.x,v.z);R=Math.max(R,r);if(r>1.6)lo=Math.min(lo,v.y);}});
  const y=D+.32+.43+lo;/* unitY: .43 over the pad on Birka */for(const l of M.PAD_LAT){const t=top((x,z)=>Math.hypot(x-l,z+M.PAD_FWD)<R+.15,-9,60);ok(t<y-.1,'pad at '+l+': nothing of Birka within '+(R+.15).toFixed(1)+' m reaches HÖK\'s rotors ('+t.toFixed(2)+' m, the rotors from '+y.toFixed(2)+' m)');}}
/* the vehicles' ways on deck: the lane at 2 m to port through the gate (deckRoute), and out to each pad; VARG is 3.4 m to each side and 7.5 m high over the water */
{const t=top((x,z)=>Math.abs(x-2)<3.6&&z>13.2&&z<34,D+.45,8.4);ok(t<0,'the lane under the bridge is free, 3.6 m to each side'+(t<0?'':' (something at '+t.toFixed(2)+' m)'));
  const T=M.TOWER;ok(T.lat0>=2+3.6,'the way past the tower keeps to the lane (TOWER from '+T.lat0+' m)');
  const q=top((x,z)=>Math.abs(x)<16.4&&z>33.5&&z<45,D+.45,60);ok(q<0,'the bow deck is free over the whole width'+(q<0?'':' ('+q.toFixed(2)+' m)'));}
/* the railing along the open edge beside the pads, on both sides */
for(const s of[1,-1]){let n=0;for(let z=35.5;z<43;z+=.5)if(top((x,q)=>x*s>17.6&&x*s<18.1&&Math.abs(q-z)<.4,5.2,5.8)>0)n++;ok(n===15,'a railing runs along the '+(s>0?'port':'starboard')+' edge beside the pads');}
/* the build bay without the gantry's head over it, KROK's and BÄVER's boxes, and the opening at the side ramp */
ok(top((x,z)=>Math.abs(x-M.BAY.lat)<5&&Math.abs(z+M.BAY.fwd)<6.5,D+.45,16)<0,'the build bay is free');
ok(top((x,z)=>Math.abs(x-M.KROK_SPOT.lat)<4.2&&Math.abs(z+M.KROK_SPOT.fwd)<4.2,D+.45,60)<0,'KROK\'s box at the stern is free all the way up');
ok(top((x,z)=>Math.abs(x-M.BEV_SPOT.lat)<4.2&&Math.abs(z+M.BEV_SPOT.fwd)<4.2,D+.45,60)<0,'BÄVER\'s box is free all the way up, for KROK\'s lift');
ok(top((x,z)=>x>14&&x<17.6&&z>-M.RAMP.fwd1+.4&&z<-M.RAMP.fwd0-.4,D+.6,9)<0,'the side is open at the side ramp');
/* her size: the hull's rules (gaddaHull, hullX) count on 19 m to each side and 48 fore and aft, the bow ramp apart */
{let x=0,z0=0,z1=0;U.ramp.visible=U.sideRamp.visible=U.crane.visible=false;const b=new THREE.Box3();for(const c of g.children)if(c.visible&&c.isMesh&&!c.userData.noShadow){b.setFromObject(c);x=Math.max(x,-b.min.x,b.max.x);z0=Math.min(z0,b.min.z);z1=Math.max(z1,b.max.z);}
  ok(x<=19&&z0>=-48&&z1<=48,'the hull keeps her size: '+x.toFixed(1)+' m to each side, '+z0.toFixed(1)+' to '+z1.toFixed(1)+' m along');}
/* what the game moves and lights, and the mount points */
ok(['ramp','ramp2','sideRamp','sideRamp2','radar','gantry','crane','nameLight','bowPool'].every(k=>U[k])&&U.DY===4&&U.nav.length===5&&U.flood.coneM&&U.flood.poolM&&['head','cable','noz','top'].every(k=>U.gantry.userData[k]),'everything the game moves and lights is there');
ok(U.mounts.length>=3&&U.mounts.every(m=>m.r>=1&&top((x,z)=>Math.hypot(x-m.x,z-m.z)<m.r*.8,m.y+.1,m.y+3)<0),U.mounts.length+' mount points, all empty and free to build on');
{let n=0,bad=0;g.traverse(o=>{if(!o.isMesh||o.material!==M.bkMat())return;const P=o.geometry.attributes;n+=P.position.count;for(const k of['bP','bX','bY','bK'])if(P[k].count!==P.position.count||P[k].array.some(v=>!isFinite(v)))bad++;});ok(n>20000&&!bad,'the paint lies on every part ('+n+' corners)');}
ok(tri<13000&&calls<70,'she costs '+tri+' triangles and '+calls+' draw calls (at most 13000 and 70)');
done();

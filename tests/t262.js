// KROK's paint and retracting legs (issue 342, Magnus 28 Dec): the sheet's areas fit on it and do not overlap, every painted corner reads inside the area it belongs to,
// and on the way up the pistons slide in before the leg folds, so that the wheels lie beside the hull and not behind the tail.
const THREE=require('three'),L=require('./lib.js'),{ok,done}=L.head(),src=L.source();
const M=L.models(THREE,'mkUnitMesh,LV,LVR,lvMat',{extra:['krokLegs'],consts:['HOVER_Y','_lgI']});M.setR3({lampMat:new THREE.MeshLambertMaterial({color:0xe8e4d0}),season:{brown:0,snow:0}});
const V=M.LV,g=M.mkUnitMesh({kind:'krok',num:1}),ud=g.userData;
/* the sheet */
const h=(V.yt-V.yb)*V.S,z=2*V.hz*V.S,rows=[[V.row.l,h],[V.row.r,h],[V.row.t,z],[V.row.b,z],[V.py,V.ps]];
ok(rows.every(([a,d],i)=>a+d<=(i<4?rows[i+1][0]:V.N)),'the sides, the roof, the belly and the patches lie under each other on the sheet: '+rows.map(([a,d])=>Math.round(a)+' to '+Math.round(a+d)).join(', '));
ok(4+4*(V.ps+4)<=V.N,'the four patches fit beside each other ('+(4+4*(V.ps+4))+' of '+V.N+' pixels)');
let n=0,out=0,hc=0,bad=0;g.traverse(o=>{if(!o.isMesh||o.material!==M.lvMat())return;const u=o.geometry.attributes.lUv,x=o.geometry.attributes.lTx,q=o.geometry.attributes.normal,c=o.geometry.attributes.color;for(let i=0;i<u.count;i++){n++;if(!(u.getX(i)>=0&&u.getX(i)<=1&&u.getY(i)>=0&&u.getY(i)<=1))out++;
  if(c.getX(i)+c.getY(i)+c.getZ(i)<2.999)continue;hc++;/* the hull; a thin rod's shaded normals lean from its faces */
  if(!(Math.abs(x.getX(i)*q.getX(i)+x.getY(i)*q.getY(i)+x.getZ(i)*q.getZ(i))<.35))bad++;}});
ok(n>20000&&out===0,'every painted corner reads inside the sheet ('+n+' corners, '+out+' outside)');ok(hc>1000&&bad/hc<.02,'the sheet lies along the hull ('+bad+' of '+hc+' corners do not)');
/* the legs */
const K=new Function('THREE','clamp',L.stSrc(src,'_lgI')+L.fnSrc(src,'krokLegs')+'return krokLegs;')(THREE,(v,a,b)=>Math.min(b,Math.max(a,v)));
const pose=t=>{K(ud,t);g.updateMatrixWorld(true);return ud.legDef.map(l=>{const b=new THREE.Box3().setFromObject(l.K);return{lo:b.min.y,x0:b.min.x,x1:b.max.x,z:l.hip.z>0?b.min.z:-b.max.z,ang:2*Math.acos(Math.min(1,Math.abs(l.U.quaternion.w))),in:l.S.position.length()/l.dU.length(),aft:l.hip.x<0};});};
const hull=new THREE.Box3();for(const c of g.children)if(c.isMesh&&c.material===M.lvMat())hull.union(new THREE.Box3().setFromObject(c));
const dn=pose(1),up=pose(0);
ok(dn.every(l=>l.in===0&&l.ang<1e-6),'down: the pistons are out and the legs not folded');ok(Math.max(...dn.map(l=>l.lo))-Math.min(...dn.map(l=>l.lo))<.02&&dn[0].lo<-3,'down: all wheels at the same height, '+dn[0].lo.toFixed(2)+' m');
ok(up.every(l=>Math.abs(l.in-.38)<1e-6&&l.ang>.6),'up: the pistons are in and the legs folded');
const tail=Math.min(...up.filter(l=>l.aft).map(l=>l.x0));ok(tail>=hull.min.x-.05,'up: the aft wheels end no further back than the tail (wheels '+tail.toFixed(2)+', tail '+hull.min.x.toFixed(2)+')');
ok(up.every(l=>l.z>=1.12),'up: the wheels lie outside the hull\'s sides ('+up.map(l=>l.z.toFixed(2)).join(', ')+' m from the middle)');
{let first=null,done2=null,last=-1,mono=true;for(let t=1;t>=0;t-=.02){const p=pose(t)[0];if(first==null&&p.ang>.02)first=p.in;if(p.in<last-1e-9)mono=false;last=p.in;}ok(mono&&first>.25,'on the way up the piston slides in first: '+Math.round(first/.38*100)+' % in when the leg starts to fold');}
ok(ud.legDef.every(l=>l.slide<.5&&l.brace<=.54),'the brace holds on to the sleeve and not to the piston');
/* on the ground (KROK lands for a downed crew): its wheels stand on it, and the pistons give a little under the weight */
{const S=+/KROK_STAND=([\d.]+)/.exec(src)[1],w=+/KROK_STAND-(\.\d+)/.exec(src)[1];ok(Math.abs(dn[0].lo+S)<.03,'the wheels reach '+(-dn[0].lo).toFixed(2)+' m down, and KROK_STAND is '+S);
  K(ud,1,w/1.92);g.updateMatrixWorld(true);const lo=Math.min(...ud.legDef.map(l=>new THREE.Box3().setFromObject(l.K).min.y))+S-w;ok(Math.abs(lo)<.04,'landed: the wheels stand on the ground ('+lo.toFixed(2)+' m) with the pistons '+Math.round(w*100)+' cm in');}
done();

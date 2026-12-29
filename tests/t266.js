// HÖK's paint and finer shapes (issue 346, Magnus 28 Dec): the sheet's areas fit on it without overlapping, every painted corner reads inside it, nothing stands in the fans' stream
// at any lean of the ducts (the old model's fans cut the wing's ends), the folded legs lie inside the belly, and the call number is whole on the fixed part of the fin.
const THREE=require('three'),L=require('./lib.js'),{ok,done}=L.head();
const M=L.models(THREE,'mkUnitMesh,HG,HKR,HKP,hkMat,svNum',{consts:['HOVER_Y']});M.setR3({lampMat:new THREE.MeshLambertMaterial({color:0xe8e4d0}),season:{brown:0,snow:0}});
const mk=n=>M.mkUnitMesh({kind:'drone',color:'#6f8fb8',num:n,ammo:4}),m=mk(3),U=m.userData,N=M.HG.N;
/* the sheet */
{const R=[];for(const k in M.HKR){const a=M.HKR[k],p=a.pad||0;R.push([k,a.px-p,a.py,a.w+2*p,a.h]);}for(let i=0;i<4;i++)R.push(['patch '+i,M.HKP.x(i),M.HKP.y,M.HKP.w,M.HKP.w]);
  const out=R.filter(([,x,y,w,h])=>x<0||y<0||x+w>N||y+h>N).map(q=>q[0]),lap=[];for(let i=0;i<R.length;i++)for(let j=0;j<i;j++){const[a,x,y,w,h]=R[i],[b,X,Y,W,H]=R[j];if(x<X+W&&X<x+w&&y<Y+H&&Y<y+h)lap.push(a+' and '+b);}
  ok(!out.length&&!lap.length,'the '+R.length+' areas fit on the sheet beside each other'+(out.length?', outside: '+out:'')+(lap.length?', overlapping: '+lap:''));
  let n=0,bad=0;m.traverse(o=>{if(!o.isMesh||o.material!==M.hkMat())return;const u=o.geometry.attributes.lUv;for(let i=0;i<u.count;i++){n++;if(!(u.getX(i)>=0&&u.getX(i)<=1&&u.getY(i)>=0&&u.getY(i)<=1))bad++;}});ok(n>20000&&!bad,'every painted corner reads inside the sheet ('+n+' corners, '+bad+' outside)');}
/* the second one is painted from the first one's layout: the same as worked out anew */
{const H=q=>{let h=0;q.traverse(o=>{if(o.isMesh)for(const k of['lUv','lTx','lTy','color','position']){const a=o.geometry.attributes[k];if(a)for(let i=0;i<a.array.length;i++)h=(h*31+Math.round(a.array[i]*1e4))|0;}});return h;};mk(1);const a=H(mk(4));M.HG.lay=null;ok(a===H(mk(4)),'a HÖK painted from the kept layout is the same as one worked out anew');}
/* points over the surfaces of a part, in the frame of rel */
function points(root,skip,rel){const S=[],inv=new THREE.Matrix4(),W=new THREE.Matrix4(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();m.updateMatrixWorld(true);inv.copy(rel.matrixWorld).invert();(function go(o){if(skip.includes(o))return;
  if(o.isMesh){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=g.attributes.position;W.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i).applyMatrix4(W);b.fromBufferAttribute(P,i+1).applyMatrix4(W);c.fromBufferAttribute(P,i+2).applyMatrix4(W);
    const n=Math.min(30,Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/.03)));for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){const p=u/n,q=v/n,r=1-p-q;S.push([a.x*p+b.x*q+c.x*r,a.y*p+b.y*q+c.y*r,a.z*p+b.z*q+c.z*r]);}}}
  for(const k of o.children)go(k);})(root);return S;}
U.ducts.forEach((d,i)=>{const fan=U.spin[i][0],B=points(fan,[],d).map(([x,y,z])=>[Math.hypot(x,z),y]).filter(q=>q[0]>.12),R=Math.max(...B.map(q=>q[0])),y0=Math.min(...B.map(q=>q[1])),y1=Math.max(...B.map(q=>q[1]));
  let ring=9,below=9;for(const[x,y,z]of points(d,[fan],d)){const r=Math.hypot(x,z);if(r<=.12)continue;if(y>=y0&&y<=y1)ring=Math.min(ring,r);else if(r<R&&y<y0)below=Math.min(below,y0-y);}
  ok(R>.55&&ring>R+.02&&below>.01,'fan '+(i+1)+': the blades reach '+R.toFixed(3)+', the ring starts at '+ring.toFixed(3)+', the vanes are '+below.toFixed(3)+' below');
  let n=0,near=9;for(const t of[-.44,-.22,0,.22,.44]){d.rotation.z=t;for(const[x,y,z]of points(m,[...U.ducts,...U.legs.map(l=>l[0])],d)){const r=Math.hypot(x,z);if(Math.abs(y)<.4){near=Math.min(near,r);if(r<.65)n++;}}}d.rotation.z=0;ok(n===0,'nothing stands in its stream at any lean of the duct (nearest '+near.toFixed(2)+' from the hub, the opening is .65)');});
/* the legs: folded inside the belly, out to the same foot as before */
{const low={},key=(x,z)=>Math.round(x/.06)+','+Math.round(z/.06);for(const[x,y,z]of points(m,[...U.ducts,...U.rockets,...U.legs.map(l=>l[0])],m)){const k=key(x,z);if(!(low[k]<y))low[k]=y;}
  let out=0;for(const[l,a]of U.legs){l.rotation.z=a;for(const[x,y,z]of points(l,[],m)){const q=low[key(x,z)];out=Math.max(out,q===undefined?9:q-y);}}ok(out<.02,'the folded legs lie inside the belly ('+out.toFixed(3)+' m out at most)');
  for(const[l]of U.legs)l.rotation.z=0;m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m);ok(Math.abs(b.min.y+.725)<.02,'and stand '+(-b.min.y).toFixed(2)+' m under her middle when out');}
/* the call number: level, inside the fin's fixed part (its flat face, from the swept edge back to the rudder) */
{const src=L.source(),q=/svPut\(fin,CS,([\d.]+),V\((-?[\d.]+),([\d.]+),sz\*\.03\),V\(0,0,sz\),V\(0,1,0\)\)/.exec(src);ok(!!q,'the number stands level on the fin');
  if(q){let w=0,h=0;for(const t of['H03','H08','H10','H20']){const b=new THREE.Box3().setFromObject(M.svNum(t,+q[1]));w=Math.max(w,b.max.x-b.min.x);h=Math.max(h,b.max.y-b.min.y);}const x=+q[2],y=+q[3],lead=v=>-.94-.673*v,aft=v=>-1.41-.106*v;
    ok(x+w/2<lead(y+h/2)+.001&&x-w/2>aft(y-h/2)-.001&&y-h/2>.055&&y+h/2<.262,'and whole between its edges ('+(w*1.3).toFixed(2)+' m wide and '+(h*1.3).toFixed(2)+' m high)');}}
done();

// VARG's paint and finer shapes (issue 344, Magnus 28 Dec): the sheet's areas fit on it without overlapping, every painted corner reads inside it, nothing fixed stands in the
// fans' sweep ("fix the fan collision"), the turret turns clear of the deck, and its stop (TURMAX, issue 345) keeps the gun off the fans and is not tighter than it must be.
const THREE=require('three'),L=require('./lib.js'),{ok,done}=L.head(),src=L.source();
const M=L.models(THREE,'mkUnitMesh,VG,VGR,VGP,VARG2,vgMat',{consts:['HOVER_Y']});M.setR3({lampMat:new THREE.MeshLambertMaterial({color:0xe8e4d0}),season:{brown:0,snow:0}});
const m=M.mkUnitMesh({kind:'tank',color:'#6f8fb8',num:3}),N=M.VG.N,TURMAX=+/const TURMAX=(\d+)\*Math\.PI/.exec(src)[1];
/* the sheet */
{const R=[];for(const k of['hull','tur'])for(const s in M.VGR[k]){const a=M.VGR[k][s];R.push([k+' '+s,a.px,a.py,a.w,a.h]);}const Q=M.VGR.skirt;R.push(['skirt',Q.px,Q.py,Q.w,Q.h]);for(let i=0;i<4;i++)R.push(['patch '+i,M.VGP.x(i),M.VGP.y,M.VGP.w,M.VGP.w]);
  const out=R.filter(([,x,y,w,h])=>x<0||y<0||x+w>N||y+h>N).map(q=>q[0]),lap=[];for(let i=0;i<R.length;i++)for(let j=0;j<i;j++){const[a,x,y,w,h]=R[i],[b,X,Y,W,H]=R[j];if(x<X+W&&X<x+w&&y<Y+H&&Y<y+h)lap.push(a+' and '+b);}
  ok(!out.length&&!lap.length,'the '+R.length+' areas fit on the sheet beside each other'+(out.length?', outside: '+out:'')+(lap.length?', overlapping: '+lap:''));
  let n=0,bad=0;m.traverse(o=>{if(!o.isMesh||o.material!==M.vgMat())return;const u=o.geometry.attributes.lUv;for(let i=0;i<u.count;i++){n++;if(!(u.getX(i)>=0&&u.getX(i)<=1&&u.getY(i)>=0&&u.getY(i)<=1))bad++;}});ok(n>20000&&!bad,'every painted corner reads inside the sheet ('+n+' corners, '+bad+' outside)');}
/* points over the surfaces of the parts, in the model's own measures (before the scale of 0.8) */
const sp=m.userData.spin.map(s=>s[0]),tur=m.userData.tur;m.updateMatrixWorld(true);
function points(root,skip){const S=[],inv=new THREE.Matrix4().copy(m.matrixWorld).invert(),W=new THREE.Matrix4(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();(function go(o){if(skip.includes(o))return;
  if(o.isMesh&&o.geometry.attributes.position&&!o.material.transparent){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=g.attributes.position;W.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i).applyMatrix4(W);b.fromBufferAttribute(P,i+1).applyMatrix4(W);c.fromBufferAttribute(P,i+2).applyMatrix4(W);
    const n=Math.min(60,Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/.05)));for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){const p=u/n,q=v/n,r=1-p-q;S.push([a.x*p+b.x*q+c.x*r,a.y*p+b.y*q+c.y*r,a.z*p+b.z*q+c.z*r]);}}}
  for(const k of o.children)go(k);})(root);return S;}
const T=points(m,[...sp,tur]);
sp.forEach((s,i)=>{const c=s.position,B=points(s,[]).map(([x,y,z])=>[x,Math.hypot(y-c.y,z-c.z)]).filter(q=>q[1]>.3),R=Math.max(...B.map(q=>q[1])),x0=Math.min(...B.map(q=>q[0])),x1=Math.max(...B.map(q=>q[0]));
  let near=9;for(const[x,y,z]of T)if(x>=x0&&x<=x1){const r=Math.hypot(y-c.y,z-c.z);if(r>.3&&r<near)near=r;}ok(R>.9&&near>R,'fan '+(i+1)+': the blades reach '+R.toFixed(3)+' m from the hub, the nearest fixed part is '+near.toFixed(3)+' m off');});
/* the turret */
{const U=points(tur,[]),ax=tur.position,lo=[];for(const[x,y,z]of U){const r=Math.hypot(x-ax.x,z-ax.z)/.05|0;lo[r]=Math.min(lo[r]??9,y);}
  let worst=-9,wh=null;for(const[x,y,z]of T){const d=Math.hypot(x-ax.x,z-ax.z);if(d<1.3||x<-2.55)continue;const o=y-(lo[d/.05|0]??9);if(o>worst){worst=o;wh=[x,y,z];}}ok(worst<=.01,'the turret turns clear of everything ahead of the fans (closest '+(-worst).toFixed(2)+' m, at '+wh.map(v=>v.toFixed(1))+')');
  const C=.06,key=(x,y,z)=>Math.round(x/C)+','+Math.round(y/C)+','+Math.round(z/C),H=new Set();for(const[x,y,z]of T)if(x<-1.9&&y>2.42)H.add(key(x,y,z));const A=U.filter(([x,y,z])=>Math.hypot(x-ax.x,z-ax.z)>1.3);
  const hit=d=>{const c=Math.cos(d*Math.PI/180),n=Math.sin(d*Math.PI/180);let q=0;for(const[x,y,z]of A){const X=x-ax.x,Z=z-ax.z,x2=ax.x+X*c-Z*n;if(x2<-1.9&&H.has(key(x2,y,ax.z+X*n+Z*c)))q++;}return q;};
  let n=0;for(let d=0;d<=TURMAX;d+=2)n+=hit(d)+hit(-d);ok(n===0,'the gun touches nothing up to the stop at '+TURMAX+' degrees to each side');ok(hit(TURMAX+8)>50&&hit(180)>50,'and beyond it stand the fans: at '+(TURMAX+8)+' degrees it would go through them');}
/* narrower than before (Magnus 28 Dec), and the deck's joints on the skirt's */
{const b=new THREE.Box3();for(const[x,y,z]of T)if(y<1.1)b.expandByPoint(new THREE.Vector3(x,y,z));const w=b.max.z-b.min.z;ok(w<6.8&&w>6.4,'the skirt is '+w.toFixed(2)+' m wide in the model\'s measures (7.3 before 28 Dec)');}
done();

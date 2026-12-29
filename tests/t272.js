// Issue 355 (Magnus 29 Dec: vehicles seemed to hover). A sheet laid on the ground, a road or the field station's yard, is cut along the terrain's own triangles (drapeTri): every piece lies in the ground's
// plane, the pieces are the whole sheet, they face up, and what the corners carry follows; and the road and the yard are laid so, a few centimetres up.
const fs=require('fs'),path=require('path'),L=require('./lib.js'),{ok,done}=L.head();L.seed();const B=L.game();let n=0,off=0,area=0,want=0,turned=0,carried=0;
const X=(a,b,c)=>((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2;
for(const s of[1234,5132,9052]){B.newGame(s);const W=B.W,T=[];
  /* along the island's own roads, and a sheet the size of a yard at each road's end */
  for(const r of[...W.roads,...W.lanes])for(let i=1;i<r.length;i+=3){const a=r[i-1],b=r[i],l=Math.hypot(b.x-a.x,b.y-a.y);if(l<.5)continue;const nx=-(b.y-a.y)/l*4.3,ny=(b.x-a.x)/l*4.3;T.push([[a.x+nx,a.y+ny,-1],[b.x+nx,b.y+ny,-1],[a.x,a.y,0]]);}
  for(const r of W.roads){const e=r[r.length-1];T.push([[e.x-20,e.y-20,0],[e.x-20,e.y+20,0],[e.x+20,e.y-20,1]]);}
  for(const t of T){const O=[];B.drapeTri(t[0],t[1],t[2],p=>O.push(p));const A=X(...t);want+=Math.abs(A);n++;
    for(let i=0;i<O.length;i+=3){const[p,q,r]=[O[i],O[i+1],O[i+2]],h=[p,q,r].map(v=>B.heightAt(v[0],v[1])),a=X(p,q,r);area+=Math.abs(a);if(a*A<0)turned++;
      for(const[u,v]of[[1/3,1/3],[.5,.5],[.5,0],[.1,.8]]){const w=1-u-v;off=Math.max(off,Math.abs(h[0]*w+h[1]*u+h[2]*v-B.heightAt(p[0]*w+q[0]*u+r[0]*v,p[1]*w+q[1]*u+r[1]*v)));}
      const m=[0,1].map(k=>(p[k]+q[k]+r[k])/3),b1=X(m,t[1],t[2])/A,b2=X(t[0],m,t[2])/A,b3=1-b1-b2;carried=Math.max(carried,Math.abs((p[2]+q[2]+r[2])/3-(t[0][2]*b1+t[1][2]*b2+t[2][2]*b3)));}}}
ok(n>200&&off<.005,'every piece of a sheet lies in the ground\'s own plane ('+n+' triangles, at most '+(off*1000).toFixed(2)+' mm off)');
ok(Math.abs(area/want-1)<.002,'the pieces are the whole sheet ('+(area/want*100).toFixed(2)+' %)');ok(!turned,'and all of them face the way it did');ok(carried<1e-3,'what the corners carry follows ('+carried.toExponential(1)+')');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),ry=+(/const RY=([.0-9]+),densify/.exec(h)||[])[1],yd=+(/heightAt\(p\[0\],p\[1\]\)\+([.0-9]+),p\[1\]\);NO/.exec(h.slice(h.indexOf('const Y=W.yard,h=Y.half')))||[])[1];
ok(ry>0&&ry<=.05&&(h.match(/drapeTri\(/g)||[]).length>=7,'the road is laid so, '+ry+' m over the ground');ok(yd>0&&yd<=.05,'and the yard, '+yd+' m');
ok(/bool sea=wt>\.02&&seaAt/.test(h)&&!/<hTol\(zh\)/.test(h)&&/wm\.blending=THREE\.NormalBlending/.test(h),'the mirror image tells sea by the mark the water leaves, not by height, and the water\'s own drawing is put back');done();

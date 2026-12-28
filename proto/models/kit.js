/* ================= the paint kit (issue 347) =================
   One sheet per model as KROK, VARG and HÖK have (issue 342, 344, 346), but laid out by itself: a part is built with a tag, pkTag(L,'hull'), instead of a colour, and
   the finished model tells how large each tagged part is from its sides, top, belly and ends. The kit packs those areas as large as the sheet allows, the model's own
   painter draws on them in the part's metres, and every sharp edge gets its wear or its shade from the model's real corners. Parts without a tag get a patch
   (metal, rubber, glass, plain) that their own colour shines through, as before. The shader is the game's liveryMat */
const PMK={L:{},opt:{camo:true,wear:true,text:true},T0:0x01f000};
function pkDef(id,o){return PMK.L[id]=Object.assign({id,W:2048,max:2048,opt:PMK.opt,uLr:LV.uLr,uLs:LV.uLs,tags:[],g:{},pad:5},o);}
const pkTag=(L,n)=>{let i=L.tags.indexOf(n);if(i<0)i=L.tags.push(n)-1;return mat(PMK.T0+i);};
const PKKIND={'#22282e':'metal','#7d7a72':'metal','#2a2c30':'metal','#3b4046':'metal','#4e565d':'metal','#26282b':'metal','#4a4440':'metal','#1b1c1e':'rubber','#15181c':'glass','#101418':'glass','#5d7a86':'glass'};
/* the directions of the sheet's right and up in the model, by side */
const PKS={l:[[1,0,0],[0,1,0]],r:[[-1,0,0],[0,1,0]],t:[[1,0,0],[0,0,-1]],b:[[1,0,0],[0,0,1]],f:[[0,0,-1],[0,1,0]],a:[[0,0,1],[0,1,0]]};
/* the flat pieces of a baked model: which part and side, and each corner's place on it in metres. at: a part that stands in several places ([x,y,z,turned]) is painted
   once; wrap 'z', 'x' or 'y' unrolls a round part about that axis (R its radius) */
function pkPieces(L,g){const out=[],c=new THREE.Color(),a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3(),nn=new THREE.Vector3(),wp=v=>Math.atan2(Math.sin(v),Math.cos(v));
  g.traverse(o=>{if(!o.isMesh||o.material!==vcMat()||o.userData.pk)return;const P=o.geometry.attributes.position,C=o.geometry.attributes.color,col=i=>'#'+c.setRGB(C.getX(i),C.getY(i),C.getZ(i)).getHexString(),
      face=i=>{a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);d.fromBufferAttribute(P,i+2);return nn.copy(e1.subVectors(b,a)).cross(e2.subVectors(d,a)).normalize();};
    for(let i=0;i<P.count;){const n=face(i).clone(),k=col(i),t=parseInt(k.slice(1),16)-PMK.T0,name=t>=0&&t<L.tags.length?L.tags[t]:null,q=name&&L.g[name]||{};let j=i+3;if(!q.wrap)while(j<P.count&&j<i+72&&col(j)===k&&face(j).dot(n)>.999)j+=3;
      const m=new THREE.Vector3();for(let v=i;v<j;v++)m.add(a.fromBufferAttribute(P,v));m.divideScalar(j-i);let ctr=[0,0,0];if(q.at){let bd=1e9;for(const p of q.at){const D=(p[0]-m.x)**2+(p[1]-m.y)**2+(p[2]-m.z)**2;if(D<bd){bd=D;ctr=p;}}}
      const f=ctr[3]?-1:1,N=[n.x*f,n.y,n.z*f],loc=v=>[(P.getX(v)-ctr[0])*f,P.getY(v)-ctr[1],(P.getZ(v)-ctr[2])*f],ax=Math.abs(N[0]),ay=Math.abs(N[1]),az=Math.abs(N[2]),W=q.wrap,uv=[];let s,tx,ty;
      const M=[(m.x-ctr[0])*f,m.y-ctr[1],(m.z-ctr[2])*f];
      if(W&&{x:ax,y:ay,z:az}[W]<.72){s='w';const R=q.R||1,an=W==='z'?p=>Math.atan2(p[1],p[0]):W==='x'?p=>Math.atan2(p[1],p[2]):p=>Math.atan2(p[2],p[0]),a0=an(M),sn=Math.sin(a0),cs=Math.cos(a0);
        for(let v=i;v<j;v++){const p=loc(v),w=(a0+wp(an(p)-a0))*R;uv.push(W==='x'?[p[0],w]:[w,W==='z'?p[2]:p[1]]);}
        if(W==='z'){tx=[-sn,cs,0];ty=[0,0,1];}else if(W==='x'){tx=[1,0,0];ty=[0,cs,-sn];}else{tx=[-sn,0,cs];ty=[0,1,0];}}
      else{s=W==='z'||!W&&az>=ay-.02&&az>=ax*.85?(N[2]>0?'l':'r'):W==='x'||!W&&ax>ay*1.25?(N[0]>0?'f':'a'):N[1]>0?'t':'b';[tx,ty]=PKS[s];for(let v=i;v<j;v++){const p=loc(v);uv.push(s==='l'||s==='r'?[p[0],p[1]]:s==='t'||s==='b'?[p[0],p[2]]:[p[2],p[1]]);}}
      if(q.patch){let u0=1e9,v0=1e9,u1=-1e9,v1=-1e9;for(const[u,v]of uv){u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);}const p=q.patch,z=Math.min(1,p/Math.max(u1-u0,v1-v0)),hu=(p-(u1-u0)*z)*hash2(i,j,5),hv=(p-(v1-v0)*z)*hash2(j,i,9);for(const w of uv){w[0]=(w[0]-u0)*z+hu;w[1]=(w[1]-v0)*z+hv;}s='p';}
      out.push({o,i,j,n,name,k,s,uv,tx:[tx[0]*f,tx[1],tx[2]*f],ty:[ty[0]*f,ty[1],ty[2]*f]});i=j;}});return out;}
/* the sharp edges of a tagged part: [name, side, u0,v0,u1,v1, 1 outward or -1 inward] */
function pkEdges(L,pcs){const E=new Map(),out=[],v=new THREE.Vector3(),w=new THREE.Vector3(),q=x=>Math.round(x*500),key=(P,i)=>q(P.getX(i))+','+q(P.getY(i))+','+q(P.getZ(i));
  for(const p of pcs){if(!p.name)continue;const P=p.o.geometry.attributes.position;for(let i=p.i;i<p.j;i+=3)for(let k=0;k<3;k++){const a=i+k,b=i+(k+1)%3,c=i+(k+2)%3,A=key(P,a),B=key(P,b),id=p.o.id+p.name+(A<B?A+'|'+B:B+'|'+A);if(A===B)continue;if(!E.has(id))E.set(id,[]);E.get(id).push({p,a,b,c});}}
  for(const F of E.values()){const f=F[0];let sg=1;if(F.length>1){const n1=f.p.n,n2=F[1].p.n;if(n1.dot(n2)>.955||f.p.s==='w'&&F[1].p.s==='w')continue;const P=f.p.o.geometry.attributes.position;sg=v.fromBufferAttribute(P,F[1].c).sub(w.fromBufferAttribute(P,f.a)).dot(n1)<0?1:-1;}
    for(const e of F.slice(0,2)){const U=e.p.uv,A=U[e.a-e.p.i],B=U[e.b-e.p.i];out.push([e.p.name,e.p.s,A[0],A[1],B[0],B[1],sg]);}}return out;}
/* the areas on the sheet: packed in rows, at as many pixels a metre as fit */
function pkLayout(L){const X=new Map();L.edges=[];for(const g of L.refs()){const p=pkPieces(L,g);L.edges.push(...pkEdges(L,p));for(const q of p)if(q.name){const id=q.name+'.'+q.s;let e=X.get(id);if(!e)X.set(id,e={id,name:q.name,s:q.s,u0:1e9,v0:1e9,u1:-1e9,v1:-1e9});const pt=(L.g[q.name]||{}).patch;if(pt){e.u0=e.v0=0;e.u1=e.v1=pt;}else for(const[u,v]of q.uv){e.u0=Math.min(e.u0,u);e.u1=Math.max(e.u1,u);e.v0=Math.min(e.v0,v);e.v1=Math.max(e.v1,v);}}}
  const PT=L.W>1200?232:120,fit=S=>{const R=[...X.values()].map(e=>{const k=S*((L.g[e.name]||{}).s||1)*(e.s==='b'?.6:1);return{e,k,w:Math.ceil((e.u1-e.u0)*k)+2*L.pad,h:Math.ceil((e.v1-e.v0)*k)+2*L.pad};});for(let i=0;i<4;i++)R.push({pt:i,w:PT+8,h:PT+8});
    if(R.some(r=>r.w>L.W))return null;R.sort((a,b)=>b.h-a.h);/* rows, and what is lower goes in on top of a row's lower pieces */const sh=[];let y=0;for(const r of R){let ok=false;for(const s of sh){for(const c of s.c)if(c.w>=r.w&&c.y+r.h<=s.h){r.x=c.x;r.y=s.y+c.y;c.y+=r.h;ok=true;break;}if(ok)break;if(s.x+r.w<=L.W&&r.h<=s.h){r.x=s.x;r.y=s.y;s.c.push({x:s.x,w:r.w,y:r.h});s.x+=r.w;ok=true;break;}}
      if(!ok){r.x=0;r.y=y;sh.push({y,h:r.h,x:r.w,c:[{x:0,w:r.w,y:r.h}]});y+=r.h;}}return y<=L.max?{R,y}:null;};
  let S=L.S||420,F;while(!(F=fit(S))){S*=.97;if(S<8)throw new Error('sheet too small: '+L.id);}L.px=S;L.H=Math.ceil(F.y/64)*64;L.A={};L.P=[];
  for(const r of F.R){if(r.pt!=null){L.P[r.pt]=[r.x+4,r.y+4,PT];continue;}const e=r.e,k=r.k,p=L.pad,rev=e.s==='r'||e.s==='f',dn=e.s==='t';const A={...e,S:k,px:r.x+p,py:r.y+p,w:r.w-2*p,h:r.h-2*p,X:u=>r.x+p+(rev?e.u1-u:u-e.u0)*k,Y:v=>r.y+p+(dn?v-e.v0:e.v1-v)*k};(L.A[e.name]=L.A[e.name]||{})[e.s]=A;}}
/* a finished model gets the sheet */
function pkDress(L,g){if(!L.A)pkLayout(L);const T=new Map(),c=new THREE.Color(),W=L.W,H=L.H;
  for(const p of pkPieces(L,g)){const o=p.o,ge=o.geometry,C=ge.attributes.color;if(!T.has(o))T.set(o,{U:new Float32Array(C.count*2),X:new Float32Array(C.count*3),Y:new Float32Array(C.count*3)});const t=T.get(o);let px;
    if(p.name){const A=L.A[p.name]&&L.A[p.name][p.s];if(!A)throw new Error('no area for '+p.name+'.'+p.s+' of '+L.id);px=p.uv.map(([u,v])=>{const x=A.X(u),y=A.Y(v);if(x<A.px-3||x>A.px+A.w+3||y<A.py-3||y>A.py+A.h+3)L.out=(L.out||0)+1;return[x,y];});for(let q=p.i;q<p.j;q++)C.setXYZ(q,1,1,1);}
    else{let u0=1e9,v0=1e9,u1=-1e9,v1=-1e9;for(const[u,v]of p.uv){u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);}const K=PKKIND[p.k]||'plain',[x0,y0,P]=L.P[LVP[K]],w=P-10,sc=Math.min(180,w/Math.max(u1-u0,v1-v0,.01)),h0=(w-(u1-u0)*sc)*hash2(p.i,p.j,5),h1=(w-(v1-v0)*sc)*hash2(p.j,p.i,9),fu=p.s==='r'||p.s==='f',fv=p.s==='t';px=p.uv.map(([u,v])=>[x0+5+h0+(fu?u1-u:u-u0)*sc,y0+5+h1+(fv?v-v0:v1-v)*sc]);}
    const tx=new THREE.Vector3(...p.tx),ty=new THREE.Vector3(...p.ty);tx.addScaledVector(p.n,-tx.dot(p.n)).normalize();ty.addScaledVector(p.n,-ty.dot(p.n)).normalize();
    px.forEach(([x,y],i)=>{const q=p.i+i;t.U[q*2]=x/W;t.U[q*2+1]=1-y/H;t.X.set([tx.x,tx.y,tx.z],q*3);t.Y.set([ty.x,ty.y,ty.z],q*3);});}
  for(const[o,t]of T){const ge=o.geometry;ge.attributes.color.needsUpdate=true;ge.setAttribute('lUv',new THREE.BufferAttribute(t.U,2));ge.setAttribute('lTx',new THREE.BufferAttribute(t.X,3));ge.setAttribute('lTy',new THREE.BufferAttribute(t.Y,3));o.material=liveryMat(L,rd=>pkPaint(L,rd));o.userData.pk=true;}return g;}
/* ---------- the painting ---------- */
/* the tones: ours follow the season (unitSkin), the enemy's rust red is the same all year */
function pkTone(L){const K=unitSkin(),sn=+K.key.split(':')[1];if(L.foe){const a=L.foe;return{a,b:lvHex(a,.8),c:lvHex(a,1.2),mark:'#c9b9a0',camo:[lvHex(a,.6),lvHex(a,.5,0x54452e),lvHex(a,.6,0x1c1513)],mud:sn>.5?[214,220,224]:[104,90,68],sn};}
  return{a:K.a,b:'#'+new THREE.Color(K.b).getHexString(),c:'#'+new THREE.Color(K.c).getHexString(),mark:'#'+new THREE.Color(svTone()).getHexString(),camo:sn>.5?[lvHex(K.a,.80),lvHex(K.a,.55,0xffffff),lvHex(K.a,.62)]:[lvHex(K.a,.70),lvHex(K.a,.36,0xb7ab7c),lvHex(K.a,.50)],mud:sn>.5?[222,228,232]:[116,103,78],sn};}
function pkPaint(L,rd){if(!L.A)pkLayout(L);const t0=performance.now(),W=L.W,Ht=L.H,O=L.opt,T=pkTone(L),C=mkCanvas(W,Ht),H=mkCanvas(W,Ht),c=C.getContext('2d',{willReadFrequently:true}),h=H.getContext('2d',{willReadFrequently:true}),r=rng(L.seed||4711),nz=lvNoise(),z=L.z||1/* the size of the drawn details: 1 for a vehicle */;
  c.fillStyle=lvHex(T.a,1);c.fillRect(0,0,W,Ht);h.fillStyle='rgb(128,128,128)';h.fillRect(0,0,W,Ht);
  const px=(R,m)=>Math.max(1.2,m*z*R.S),hx=v=>typeof v==='number'?lvHex(v,1):v,FT='"Arial Narrow","Helvetica Neue",Arial,sans-serif';
  const box2=(R,x,y,w,d)=>[Math.min(R.X(x),R.X(x+w)),Math.min(R.Y(y),R.Y(y+d)),Math.abs(R.X(x+w)-R.X(x)),Math.abs(R.Y(y+d)-R.Y(y))];
  const k={T,O,c,h,r,L,hx,
    /* every named part's sides in turn, each kept inside its own area */
    on(names,sides,f){for(const n of[].concat(names)){const A=L.A[n];if(!A)continue;for(const s of sides?sides.split(''):Object.keys(A)){const R=A[s];if(!R)continue;for(const q of[c,h]){q.save();q.beginPath();q.rect(R.px-L.pad,R.py-L.pad,R.w+2*L.pad,R.h+2*L.pad);q.clip();}f(R,s,n);c.restore();h.restore();}}},
    fill(names,col,sides){k.on(names,sides,R=>{c.fillStyle=hx(col);c.fillRect(R.px-9,R.py-9,R.w+18,R.h+18);});},
    line(R,x0,y0,x1,y1,w,d){for(const[q,s]of[[c,`rgba(10,11,12,${.6*(d||1)})`],[h,`rgba(40,40,40,${d||1})`]]){q.strokeStyle=s;q.lineWidth=px(R,w||.016);q.beginPath();q.moveTo(R.X(x0),R.Y(y0));q.lineTo(R.X(x1),R.Y(y1));q.stroke();}},
    path(R,P,w,d,close){for(const[q,s]of[[c,`rgba(10,11,12,${.6*(d||1)})`],[h,`rgba(40,40,40,${d||1})`]]){q.strokeStyle=s;q.lineWidth=px(R,w||.016);q.beginPath();P.forEach(([x,y],i)=>i?q.lineTo(R.X(x),R.Y(y)):q.moveTo(R.X(x),R.Y(y)));if(close)q.closePath();q.stroke();}},
    rivets(R,x0,y0,x1,y1,st,rd0){const l=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(l/((st||.13)*z))),q=Math.max(1.1,(rd0||.012)*z*R.S);for(let i=0;i<=n;i++){const X=R.X(x0+(x1-x0)*i/n),Y=R.Y(y0+(y1-y0)*i/n);c.fillStyle='rgba(12,14,16,.34)';c.beginPath();c.arc(X,Y+q*.4,q*1.15,0,7);c.fill();h.fillStyle='rgb(182,182,182)';h.beginPath();h.arc(X,Y,q,0,7);h.fill();}},
    bolts(R,x,y,rad,n,q){for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;k.rivets(R,x+Math.cos(a)*rad,y+Math.sin(a)*rad,x+Math.cos(a)*rad,y+Math.sin(a)*rad,1,q||.018);}},
    hatch(R,x,y,w,d,o){o=o||{};const[X,Y,w1,D]=box2(R,x,y,w,d),q=Math.min(w1,D)*.12+1,cut=g=>{g.beginPath();g.moveTo(X+q,Y);g.lineTo(X+w1-q,Y);g.lineTo(X+w1,Y+q);g.lineTo(X+w1,Y+D-q);g.lineTo(X+w1-q,Y+D);g.lineTo(X+q,Y+D);g.lineTo(X,Y+D-q);g.lineTo(X,Y+q);g.closePath();};
      cut(h);h.fillStyle=o.low?'rgb(96,96,96)':'rgb(152,152,152)';h.fill();h.strokeStyle='rgb(36,36,36)';h.lineWidth=px(R,.018);h.stroke();cut(c);c.fillStyle=o.fill||'rgba(255,255,255,.05)';c.fill();c.strokeStyle='rgba(9,10,12,.65)';c.lineWidth=px(R,.016);c.stroke();
      const m=.05*z*R.S;if(w1>m*4&&D>m*4)for(const[a,b]of[[m,m],[w1-m,m],[m,D-m],[w1-m,D-m]]){c.fillStyle='rgba(9,10,12,.55)';c.beginPath();c.arc(X+a,Y+b,Math.max(1.1,m*.3),0,7);c.fill();h.fillStyle='rgb(80,80,80)';h.beginPath();h.arc(X+a,Y+b,Math.max(1.1,m*.3),0,7);h.fill();}
      if(o.hinge){for(const f of[.22,.78]){const hw=w1*.14,yy=Y-m*.35;c.fillStyle='rgba(9,10,12,.5)';c.fillRect(X+w1*f-hw/2,yy,hw,m*.8);h.fillStyle='rgb(200,200,200)';h.fillRect(X+w1*f-hw/2,yy,hw,m*.7);}const X1=X+w1*.5-m*1.3;c.fillStyle='rgba(9,10,12,.6)';c.fillRect(X1,Y+D-m*1.7,m*2.6,m*.75);h.fillStyle='rgb(210,210,210)';h.fillRect(X1,Y+D-m*1.7,m*2.6,m*.6);}},
    grille(R,x,y,w,d,n,up,col){const[X,Y,w1,D]=box2(R,x,y,w,d);c.fillStyle='#121416';c.fillRect(X,Y,w1,D);h.fillStyle='rgb(50,50,50)';h.fillRect(X,Y,w1,D);for(let i=0;i<n;i++){const a=(i+.5)/n;c.fillStyle=col||lvHex(T.a,.6);h.fillStyle='rgb(176,176,176)';for(const g of[c,h])if(up)g.fillRect(X+w1*a-w1/n*.27,Y,w1/n*.54,D);else g.fillRect(X,Y+D*a-D/n*.27,w1,D/n*.54);}
      c.strokeStyle='rgba(8,9,10,.85)';c.lineWidth=px(R,.022);c.strokeRect(X,Y,w1,D);h.strokeStyle='rgb(190,190,190)';h.lineWidth=px(R,.03);h.strokeRect(X-1.5,Y-1.5,w1+3,D+3);},
    mesh(R,x,y,w,d,st){const[X,Y,w1,D]=box2(R,x,y,w,d),s=Math.max(3.4,(st||.04)*z*R.S);c.save();c.beginPath();c.rect(X,Y,w1,D);c.clip();c.fillStyle='#0f1113';c.fillRect(X,Y,w1,D);c.strokeStyle=lvHex(T.a,.5);c.lineWidth=s*.24;c.beginPath();for(let i=-D;i<w1+D;i+=s){c.moveTo(X+i,Y);c.lineTo(X+i+D,Y+D);c.moveTo(X+i+D,Y);c.lineTo(X+i,Y+D);}c.stroke();c.restore();c.strokeStyle='rgba(8,9,10,.85)';c.lineWidth=px(R,.02);c.strokeRect(X,Y,w1,D);h.fillStyle='rgb(70,70,70)';h.fillRect(X,Y,w1,D);h.strokeStyle='rgb(190,190,190)';h.lineWidth=px(R,.03);h.strokeRect(X-1.5,Y-1.5,w1+3,D+3);},
    /* a rough non-slip surface to stand on */
    grip(R,x,y,w,d,a){const[X,Y,w1,D]=box2(R,x,y,w,d),n=Math.min(9000,w1*D/9|0);c.fillStyle=`rgba(16,18,20,${a||.3})`;c.fillRect(X,Y,w1,D);h.save();h.globalAlpha=.55;for(let i=0;i<n;i++){h.fillStyle=r()<.5?'rgb(160,160,160)':'rgb(98,98,98)';h.fillRect(X+r()*w1,Y+r()*D,1.6,1.6);}h.restore();c.strokeStyle='rgba(8,9,10,.35)';c.lineWidth=1.4;c.strokeRect(X,Y,w1,D);},
    rect(R,x,y,w,d,col,rel){const[X,Y,w1,D]=box2(R,x,y,w,d);c.fillStyle=hx(col);c.fillRect(X,Y,w1,D);if(rel!=null){h.fillStyle=`rgb(${rel},${rel},${rel})`;h.fillRect(X,Y,w1,D);}},
    disc(R,x,y,q,col,rel){c.beginPath();c.arc(R.X(x),R.Y(y),q*R.S,0,7);c.fillStyle=hx(col);c.fill();if(rel!=null){h.beginPath();h.arc(R.X(x),R.Y(y),q*R.S,0,7);h.fillStyle=`rgb(${rel},${rel},${rel})`;h.fill();}},
    ring(R,x,y,q,w,d,col){for(const[g,s]of[[c,col||`rgba(10,11,12,${.6*(d||1)})`],[h,`rgba(40,40,40,${d||1})`]]){if(col&&g===h)continue;g.strokeStyle=s;g.lineWidth=px(R,w||.016);g.beginPath();g.arc(R.X(x),R.Y(y),q*R.S,0,7);g.stroke();}},
    poly(R,P,col){c.fillStyle=hx(col);c.beginPath();P.forEach(([u,v],j)=>j?c.lineTo(R.X(u),R.Y(v)):c.moveTo(R.X(u),R.Y(v)));c.closePath();c.fill();},
    txt(R,t,x,y,m,o){if(!O.text)return;o=o||{};c.save();c.translate(R.X(x),R.Y(y));if(o.rot)c.rotate(o.rot);c.font=`${o.w||600} ${m*R.S}px ${o.f||FT}`;c.textAlign=o.al||'center';c.textBaseline='middle';c.globalAlpha=o.a||.88;c.fillStyle=o.c||T.mark;c.fillText(t,0,0);c.restore();},
    stripes(R,x,y,w,d,c1,c2,st){if(!O.text)return;const[X,Y,w1,D]=box2(R,x,y,w,d),q=st?st*R.S:Math.min(w1,D);/* st: the stripes' width when it is not the strip's own */c.save();c.beginPath();c.rect(X,Y,w1,D);c.clip();c.fillStyle=c1||'#d9a522';c.fillRect(X,Y,w1,D);c.fillStyle=c2||'#1b1c1e';for(let i=-D-q;i<w1+D;i+=q*1.6){c.beginPath();c.moveTo(X+i,Y+D);c.lineTo(X+i+q*.8,Y+D);c.lineTo(X+i+q*.8+D,Y);c.lineTo(X+i+D,Y);c.fill();}c.restore();},
    soft(R,x,y,rx,ry,a,col){c.save();c.translate(R.X(x),R.Y(y));c.scale(rx*R.S,ry*R.S);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${col||'8,10,12'},${a})`);g.addColorStop(.55,`rgba(${col||'8,10,12'},${a*.45})`);g.addColorStop(1,`rgba(${col||'8,10,12'},0)`);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();},
    /* shade that closes in towards one side of an area: under a deck, at a foot */
    shade(R,x0,y0,x1,y1,a,col){const g=c.createLinearGradient(R.X(x0),R.Y(y0),R.X(x1),R.Y(y1));g.addColorStop(0,`rgba(${col||'8,9,10'},${a})`);g.addColorStop(1,`rgba(${col||'8,9,10'},0)`);c.fillStyle=g;c.fillRect(R.px-9,R.py-9,R.w+18,R.h+18);},
    blots(R,n,q){if(O.wear)for(let i=0;i<n;i++)k.soft(R,R.u0+r()*(R.u1-R.u0),R.v0+r()*(R.v1-R.v0),(.1+r()*.42)*z,(.06+r()*.26)*z,(.05+r()*.08)*(q||1),r()<.5?'16,17,16':T.sn>.5?'236,240,242':'198,188,160');},
    /* water and rust run down from a seam at height y */
    runs(R,y,n,len,q){if(O.wear)for(let i=0;i<n;i++){const x=R.u0+r()*(R.u1-R.u0),l=(.1+r()*.5)*(len||1)*z,d=r()<.5?'14,14,13':r()<.5?'112,66,38':'190,182,158',g=c.createLinearGradient(0,R.Y(y),0,R.Y(y-l));g.addColorStop(0,`rgba(${d},${(.12+r()*.2)*(q||1)})`);g.addColorStop(1,`rgba(${d},0)`);c.fillStyle=g;c.fillRect(R.X(x),R.Y(y),1.2+r()*.022*z*R.S,l*R.S);}},
    /* splinter camouflage on named parts: straight-edged pieces that run on from side to roof. For the enemy broad bands with soft corners */
    camo(names,o){if(!O.camo)return;o=o||{};const q=rng(o.seed||19),A=Object.values(L.A[[].concat(names)[0]]||{}),m=o.m||z,u0=Math.min(...A.filter(R=>R.s!=='f'&&R.s!=='a').map(R=>R.u0),1e8),u1=Math.max(...A.filter(R=>R.s!=='f'&&R.s!=='a').map(R=>R.u1),-1e8),X0=u0>1e7?-2:u0-m,X1=u0>1e7?2:u1+m,Q=[];
      for(const[j,d,big]of L.foe?[[0,1.1,1.1],[1,.8,.95],[2,.95,.72]]:[[0,1.5,1],[1,1.15,.85],[2,1,.55]]){const n=Math.max(3,Math.round((X1-X0)/m*d*(o.d||1)));for(let i=0;i<n;i++){const cx=X0+(i+q())/n*(X1-X0),cs=(q()*2-1)*3.2*m,a=(q()<.5?.5:-.62)+(q()-.5)*.5+(L.foe?.75:0),l=(1+q()*1.5)*big*m,w=(.32+q()*.5)*big*m;
          Q.push({j,P:[[-l,-w*.2],[-l*.45,-w],[l*.25,-w*.55],[l*.6,-w*1.05],[l,w*.1],[l*.35,w*.9],[-l*.1,w*.45],[-l*.55,w]].map(([u,v])=>[cx+u*Math.cos(a)-v*Math.sin(a),cs+u*Math.sin(a)+v*Math.cos(a)])});}}
      k.on(names,o.sides,(R,s,n)=>{const zz=(L.A[n].t||L.A[n].b||{v1:1}).v1,top=(L.A[n].l||L.A[n].f||{v1:1}).v1,f=s==='l'?(x,y)=>[x,top-(y-zz)]:s==='r'?(x,y)=>[x,top+(y+zz)]:s==='t'?(x,y)=>[x,y]:s==='b'?(x,y)=>[x,y+2]:(x,y)=>[y,x*.6];
        for(const{j,P}of Q){const p=P.map(([x,y])=>f(x,y));if(!L.foe){k.poly(R,p,T.camo[j]);continue;}c.fillStyle=T.camo[j];c.beginPath();const M=p.map((a,i)=>{const b=p[(i+1)%p.length];return[(a[0]+b[0])/2,(a[1]+b[1])/2];});c.moveTo(R.X(M[M.length-1][0]),R.Y(M[M.length-1][1]));p.forEach((a,i)=>c.quadraticCurveTo(R.X(a[0]),R.Y(a[1]),R.X(M[i][0]),R.Y(M[i][1])));c.closePath();c.fill();}});},
    /* a wheel seen from outside, painted once for all of them: tyre, rim, hub and bolts */
    wheel(n,Rt,Rr,o){o=o||{};k.on(n,'lr',R=>{k.disc(R,0,0,Rt+.1,'#1c1d1e',128);for(let i=0;i<(o.lug||26);i++){const a=i/(o.lug||26)*TAU,q=[[Rt*.86,-.05],[Rt*1.04,-.05],[Rt*1.04,.05],[Rt*.86,.05]].map(([l,t])=>[Math.cos(a+t)*l,Math.sin(a+t)*l]);h.fillStyle='rgb(178,178,178)';h.beginPath();q.forEach(([x,y],j)=>j?h.lineTo(R.X(x),R.Y(y)):h.moveTo(R.X(x),R.Y(y)));h.fill();}
        k.ring(R,0,0,Rt*.84,.014,.8);k.ring(R,0,0,Rr+.03,.02);k.disc(R,0,0,Rr,o.col||lvHex(T.a,.86),150);k.ring(R,0,0,Rr*.86,.014);k.ring(R,0,0,Rr*.52,.016);k.disc(R,0,0,Rr*.3,lvHex(T.a,.55),190);if(o.holes)for(let i=0;i<o.holes;i++){const a=(i+.5)/o.holes*TAU;k.disc(R,Math.cos(a)*Rr*.7,Math.sin(a)*Rr*.7,Rr*.11,'#121315',60);}k.bolts(R,0,0,Rr*.42,o.bolts||8,.014);
        if(O.wear){for(let i=0;i<26;i++){const a=r()*TAU,l=r()*Rt;k.soft(R,Math.cos(a)*l,Math.sin(a)*l,.05+r()*.16*z,.04+r()*.12*z,.1+r()*.16,T.mud.join());}k.ring(R,0,0,Rt*.93,Rt*.18/z,1,`rgba(${T.mud.join()},.3)`);}});
      k.on(n,'w',R=>{c.fillStyle='#1a1b1c';c.fillRect(R.px-9,R.py-9,R.w+18,R.h+18);const m=(R.v0+R.v1)/2,w=(R.v1-R.v0)/2,st=TAU*(L.g[n].R||Rt)/(o.lug||26);for(let i=-40;i<41;i++){const u=i*st;if(u<R.u0-st||u>R.u1+st)continue;for(const g of[c,h]){g.fillStyle=g===c?'#262728':'rgb(196,196,196)';for(const e of[-1,1]){g.beginPath();[[u,m],[u+st*.55,m],[u+st*(.95),m+e*w],[u+st*.4,m+e*w]].forEach(([x,y],j)=>j?g.lineTo(R.X(x),R.Y(y)):g.moveTo(R.X(x),R.Y(y)));g.fill();}}}k.blots(R,30,1.6);if(O.wear){c.fillStyle=`rgba(${T.mud.join()},.22)`;c.fillRect(R.px-9,R.py-9,R.w+18,R.h+18);}});}};
  L.paint(k);
  /* the model's own edges: outward ones are where paint wears off, inward ones where dirt gathers */
  if(O.wear){for(const[n,s,u0,v0,u1,v1,sg]of L.edges){const R=L.A[n]&&L.A[n][s];if(!R||(L.g[n]||{}).soft||(L.g[n]||{}).patch)continue;c.save();c.beginPath();c.rect(R.px-3,R.py-3,R.w+6,R.h+6);c.clip();c.strokeStyle=sg>0?'rgba(226,222,206,.13)':'rgba(8,9,10,.4)';c.lineWidth=sg>0?px(R,.02):px(R,.05);c.beginPath();c.moveTo(R.X(u0),R.Y(v0));c.lineTo(R.X(u1),R.Y(v1));c.stroke();c.restore();
      if(sg>0){h.strokeStyle='rgb(150,150,150)';h.lineWidth=px(R,.016);h.beginPath();h.moveTo(R.X(u0),R.Y(v0));h.lineTo(R.X(u1),R.Y(v1));h.stroke();}}}
  /* the last coat: uneven sun-bleached paint, bare metal where it has worn off along the edges and seams, and dried mud that has splashed up from the ground */
  const cd=c.getImageData(0,0,W,Ht),hd=h.getImageData(0,0,W,Ht),D=cd.data,A=hd.data,G=new Uint8ClampedArray(W*Ht),mk=new Float32Array(W*Ht);
  if(O.wear&&L.mud)for(const n in L.mud){const[y0,y1,a]=L.mud[n];for(const s of['l','r','f','a','b']){const R=L.A[n]&&L.A[n][s];if(!R)continue;for(let y=Math.max(0,R.py-L.pad);y<Math.min(Ht,R.py+R.h+L.pad);y++){const v=s==='b'?y0:R.v1-(y-R.py)/R.S,q=1-(v-y0)/(y1-y0);if(q>-1)for(let x=Math.max(0,R.px-L.pad);x<Math.min(W,R.px+R.w+L.pad);x++)mk[y*W+x]=q*a;}}}
  const step=Math.max(2,Math.round(px({S:L.px},.022)));
  for(let y=0;y<Ht;y++)for(let x=0;x<W;x++){const i=y*W+x,o=i*4,a=nz.at(x*.45,y*.45),b=nz.at(x*1.9+90,y*1.9+37),hh=A[o];let q=O.wear?.86+a*.22+b*.06:1,g=O.wear?.42+a*.3-b*.1:.5;if(D[o]+D[o+1]+D[o+2]<100)g*=.45;
    if(O.wear){const e=Math.max(Math.abs(hh-(A[o-4*step]??hh)),Math.abs(hh-(A[o+4*step]??hh)),Math.abs(hh-(A[o-4*step*W]??hh)));if(e>18&&b>.6&&hh>120){const m=clamp((b-.6)*7,0,.75);D[o]+=(168-D[o])*m;D[o+1]+=(168-D[o+1])*m;D[o+2]+=(162-D[o+2])*m;g=.9;}
      if(mk[i]!==0){const m=clamp(mk[i]*1.15+(a-.5)*1.5+(b-.5)*.9-.12,0,1)*.8;if(m>0){D[o]+=(T.mud[0]-D[o])*m;D[o+1]+=(T.mud[1]-D[o+1])*m;D[o+2]+=(T.mud[2]-D[o+2])*m;g*=1-m*.85;}}}
    D[o]*=q;D[o+1]*=q;D[o+2]*=q;G[i]=g*255*(L.foe?.55:1);}/* the enemy's paint is matter than ours */
  c.putImageData(cd,0,0);
  /* the patches for the parts without a tag, in greys that the part's own colour shines through */
  const pat=(i,g,f)=>{const[x0,y0,P]=L.P[i],n=P+6,im=c.createImageData(n,n),hm=h.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const[a,b]=f(x,y),o=(y*n+x)*4;im.data[o]=im.data[o+1]=im.data[o+2]=clamp(a,0,1)*255;hm.data[o]=hm.data[o+1]=hm.data[o+2]=clamp(b,0,1)*255;im.data[o+3]=hm.data[o+3]=255;}c.putImageData(im,x0-3,y0-3);h.putImageData(hm,x0-3,y0-3);for(let y=Math.max(0,y0-3);y<Math.min(Ht,y0+P+3);y++)G.fill(g*255,y*W+x0-3,y*W+x0+P+3);};
  pat(0,.55,(x,y)=>{const a=nz.at(x*2.1,y*2.1),b=nz.at(x*5+a*40,y*1.3+x*.2);return[.74+a*.24+(O.wear&&b>.7?(b-.7)*1.6:0),.5+(a-.5)*.1];});pat(1,.04,(x,y)=>{const a=nz.at(x*3,y*3);return[.78+a*.22,.5+(a-.5)*.2];});pat(2,1,()=>[1,.5]);pat(3,.2,(x,y)=>{const a=nz.at(x*.7,y*.7),b=nz.at(x*2.3+40,y*2.3);return O.wear?[.86+a*.16-(b>.74?(b-.74)*1.1:0),.5+(b-.5)*.05]:[.97,.5];});
  /* the relief as slopes, so that the smaller copies of the sheet even it out by themselves */
  const hf=h.getImageData(0,0,W,Ht),Q=hf.data,V=new Uint8ClampedArray(W*Ht);for(let i=0;i<V.length;i++)V[i]=Q[i*4];for(let y=0;y<Ht;y++){const u=(y?y-1:0)*W,d=(y<Ht-1?y+1:y)*W,m=y*W;for(let x=0;x<W;x++){const o=(m+x)*4;Q[o]=128+(V[m+(x?x-1:0)]-V[m+(x<W-1?x+1:x)])*.5;Q[o+1]=128+(V[d+x]-V[u+x])*.5;Q[o+2]=G[m+x];Q[o+3]=255;}}
  h.putImageData(hf,0,0);
  const an=Math.min(8,rd?rd.capabilities.getMaxAnisotropy():1),tx=(cv,n)=>{let q=cv;if(n>1){q=mkCanvas(W/n,Ht/n);const e=q.getContext('2d');e.imageSmoothingQuality='high';e.drawImage(cv,0,0,W/n,Ht/n);}const t=new THREE.CanvasTexture(q);t.anisotropy=an;return t;};
  if(!L.U)L.U=[1,2,4].map(n=>({n,uLc:{value:null},uLn:{value:null},uLr:L.uLr,uLs:L.uLs}));for(const u of L.U)for(const[n,cv]of[['uLc',C],['uLn',H]]){if(u[n].value)u[n].value.dispose();u[n].value=tx(cv,u.n);}
  L.key=unitSkin().key;L.C=C;L.Hc=H;L.ms=performance.now()-t0;}
/* ================= shapes ================= */
const PV=(x,y,z)=>new THREE.Vector3(x,y,z);
/* a closed body over sections along x, each [x, [[z,y],...]] with equally many points */
const pkBody=S=>hkSkin(S.map(([x,A])=>A.map(q=>PV(x+(q[2]||0),q[1],q[0]))));
/* a polygon drawn in by c, corner by corner */
function pkIn(P,c){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1];}const g=s>0?1:-1,N=P.length;
  return P.map((p,i)=>{const a=P[(i+N-1)%N],b=P[(i+1)%N],l1=Math.hypot(p[0]-a[0],p[1]-a[1])||1,l2=Math.hypot(b[0]-p[0],b[1]-p[1])||1,n1=[-(p[1]-a[1])/l1*g,(p[0]-a[0])/l1*g],n2=[-(b[1]-p[1])/l2*g,(b[0]-p[0])/l2*g],d=Math.max(.35,1+n1[0]*n2[0]+n1[1]*n2[1]);return[p[0]+(n1[0]+n2[0])/d*c,p[1]+(n1[1]+n2[1])/d*c];});}
/* a side profile [[x,y],...] w wide, a plan [[x,z],...] from y0 to y1, both with chamfered edges */
function pkSide(P,w,c,w2){const q=w/2,I=c?pkIn(P,c):P,f=(A,z)=>A.map(([x,y])=>PV(x,y,z));return hkSkin(c?[f(I,-q),f(P,-q+c),f(P,q-c),f(I,q)]:[f(P,-q),f(P,q)]);}
function pkSlab(P,y0,y1,c){const I=c?pkIn(P,c):P,f=(A,y)=>A.map(([x,z])=>PV(x,y,z));return hkSkin(c?[f(P,y0),f(P,y1-c),f(I,y1)]:[f(P,y0),f(P,y1)]);}
/* a box with every edge chamfered */
function pkBox(w,h,d,c){const k='pb'+[w,h,d,c];if(!GEOS.has(k)){c=c==null?Math.min(w,h,d)*.14:c;const y=h/2,z=d/2,P=[[-z,-y+c],[-z,y-c],[-z+c,y],[z-c,y],[z,y-c],[z,-y+c],[z-c,-y],[-z+c,-y]],I=P.map(([a,b])=>[Math.sign(a)*Math.min(Math.abs(a),z-c),Math.sign(b)*Math.min(Math.abs(b),y-c)]);const g=pkBody([[-w/2,I],[-w/2+c,P],[w/2-c,P],[w/2,I]]);g.parameters={width:w,height:h,depth:d};GEOS.set(k,g);}return GEOS.get(k);}
/* a turned part: profile [[along, radius],...] about the x axis (or y, z), round in the light, sharp where the profile turns */
function pkTurn(P,n,ax){const pos=[],nor=[],m=(l,r,a)=>ax==='y'?[Math.cos(a)*r,l,-Math.sin(a)*r]:ax==='z'?[Math.cos(a)*r,Math.sin(a)*r,l]:[l,Math.cos(a)*r,Math.sin(a)*r];
  const Q=[...P];if(Q[Q.length-1][0]<Q[0][0])Q.reverse();if(Q[0][1]>0)Q.unshift([Q[0][0],0]);if(Q[Q.length-1][1]>0)Q.push([Q[Q.length-1][0],0]);
  for(let i=0;i<Q.length-1;i++){const[l0,r0]=Q[i],[l1,r1]=Q[i+1],L=Math.hypot(l1-l0,r1-r0);if(L<1e-6)continue;const nl=-(r1-r0)/L,nr=(l1-l0)/L;for(let k=0;k<n;k++){const a=k/n*TAU,b=(k+1)/n*TAU,V=[[l0,r0,a],[l1,r1,a],[l1,r1,b],[l0,r0,b]],T=[];if(r1>0)T.push([0,2,1]);if(r0>0)T.push([0,3,2]);if(r1<=0&&r0>0)T[0]=[0,3,1];
      for(const t of T)for(const q of t){pos.push(...m(...V[q]));nor.push(...m(nl,nr,V[q][2]));}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  /* wound so that the faces look the way their light does */
  const p=g.attributes.position.array,N=g.attributes.normal.array;for(let i=0;i<p.length;i+=9){const ux=p[i+3]-p[i],uy=p[i+4]-p[i+1],uz=p[i+5]-p[i+2],vx=p[i+6]-p[i],vy=p[i+7]-p[i+1],vz=p[i+8]-p[i+2],sx=N[i]+N[i+3]+N[i+6],sy=N[i+1]+N[i+4]+N[i+7],sz=N[i+2]+N[i+5]+N[i+8];if((uy*vz-uz*vy)*sx+(uz*vx-ux*vz)*sy+(ux*vy-uy*vx)*sz<0)for(const A of[p,N])for(let q=0;q<3;q++){const t=A[i+3+q];A[i+3+q]=A[i+6+q];A[i+6+q]=t;}}
  return g;}
/* a rod between two points, and a bent tube through several */
const _pkY=new THREE.Vector3(0,1,0);
function pkRod(a,b,r,n,r2){const A=PV(...a),d=PV(...b).sub(A),l=d.length(),g=cyl(r2==null?r:r2,r,l,n||6).clone();g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(_pkY,d.clone().normalize())));g.translate(A.x+d.x/2,A.y+d.y/2,A.z+d.z/2);return g;}
const pkTube=(g,m,P,r,n)=>{for(let i=0;i<P.length-1;i++)g.add(new THREE.Mesh(pkRod(P[i],P[i+1],r,n||5),m));};
/* a mirrored pair: f(side) for +z and -z */
const pkBoth=f=>{f(1);f(-1);};
const pkCirc=(r,n,a0)=>Array.from({length:n},(_,i)=>{const a=(i+(a0||0))/n*TAU;return[Math.cos(a)*r,Math.sin(a)*r];});

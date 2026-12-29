// Issue 325 (23 Dec): a house that is hit burns down to a ruin instead of being squashed. The model (burnParts, burnVilla) for every kind of
// house and many seeds: at the hit it looks like the house, no part has a bad number, nothing sticks out through the whole walls, and the
// ruin is lower than the house. And the hit marks the fire with its house, so that the flames follow the roof down. Issue 329 (25 Dec): the
// farm's buildings, which carry salvage, burn the same way when they are shot apart, but not when BÄVER tears them down.
const THREE=require('three');const L=require('./lib.js');L.seed();const{ok,done}=L.head();
// the houses' own part of the source, with the small helpers they use
const src=L.source(),cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('not found: '+a);return src.slice(i,j)+'\n';},line=a=>cut(a,'\n');
const M=new Function('THREE',"const PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,GL=new THREE.MeshLambertMaterial(),winMatFor=()=>GL;\n"+line('const MATS=new Map()')+line('function rng(seed)')+line('function hash2(')+line('function mat(c){')+line('function box(w,h,d){')+line('function cyl(a,b,h,n){')+line('function mesh(geo,m,x,y,z){')
  +line('function sh(g){')+cut('function gableGeo(right){','function mkBoat(')+cut('function mkVilla(v){',"/* spray from a hovercraft's")+cut('const CABIN={','function mkCabins(')+cut('function mkShed(){','function mkDecor(')+cut('/* BURNT HOUSES (issue 325)','/* burnt houses in the game')
  +'return{burnParts,burnVilla,houseParts,cabinParts,CABIN,VILLA,RFIRE,BURNS};')(THREE);
const d=new THREE.Object3D(),v=new THREE.Vector3();
const span=A=>{d.position.set(A[0],A[1],A[2]);d.scale.set(A[3],A[4],A[5]);d.rotation.set(A[6],A[8],A[7]);d.updateMatrix();const lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];
  for(const x of[-.5,.5])for(const y of[-.5,.5])for(const z of[-.5,.5]){v.set(x,y,z).applyMatrix4(d.matrix).toArray().forEach((q,i)=>{lo[i]=Math.min(lo[i],q);hi[i]=Math.max(hi[i],q);});}return{lo,hi};};
let bad=0,out=0,late=0,count=0,most=0,high=[];const kinds=[...Object.keys(M.CABIN).map(t=>['c',t]),...Object.keys(M.VILLA).map(t=>[M.BURNS[t]||'v',t])];
for(const[k,type]of kinds)for(let s=1;s<=40;s++){const c={type,pal:s%4,seed:s*7919,x:s*13,y:s*29},P=k==='c'?M.burnParts(c):M.burnVilla(c),F=M.RFIRE[k];
  const old=(k==='c'?M.cabinParts(c).map(q=>q.slice(2)):M.houseParts(c).map(q=>q.A)),H=old.map(span),hi=[0,1,2].map(i=>Math.max(...H.map(q=>q.hi[i]))),lo=[0,1,2].map(i=>Math.min(...H.map(q=>q.lo[i])));count++;most=Math.max(most,P.length);
  for(const q of P){if([...q.A,...q.B,q.a,q.b,q.t0,q.t1,q.c0,q.c1].some(x=>!Number.isFinite(x))||q.A.length!==9||q.B.length!==9)bad++;
    if(q.t1>150)late++;if(!(q.from>1)){const A=span(q.A);if([0,1,2].some(i=>A.hi[i]>hi[i]+.12||i!==1&&A.lo[i]<lo[i]-.12))out++;}}
  const chimney=q=>(q.B[3]<1.1&&q.B[4]>.9&&q.B[5]<1.1||q.m==='y'&&q.B[4]===9)&&q.t1===0;const top=Math.max(...P.filter(q=>q.until==null&&!chimney(q)).map(q=>span(q.B).hi[1]));if(k!=='c'||type!=='ahus')high.push(top/hi[1]);}
ok(count===kinds.length*40&&kinds.length===19,'nineteen kinds of house (the four crofts of issue 352 and the three farm buildings of issue 354 among them), 40 seeds each ('+count+'), at most '+most+' parts');
ok(!bad,'every part has a start, an end, colours and times that are numbers ('+bad+' without)');
ok(!out,'at the hit nothing sticks out of the house ('+out+' parts)');ok(!late,'every part has come to rest before the villa\'s fire goes out at 150 s');
ok(Math.max(...high)<.97,'apart from the chimney and the farm\'s flagpole the ruin is lower than the house (at most '+Math.max(...high).toFixed(2)+' of it)');
const a=JSON.stringify(M.burnVilla({type:'rod',pal:0,seed:5,x:0,y:0}));ok(a===JSON.stringify(M.burnVilla({type:'rod',pal:0,seed:5,x:0,y:0}))&&a!==JSON.stringify(M.burnVilla({type:'rod',pal:0,seed:6,x:0,y:0})),'the same house gives the same ruin, another house another one');
const B=L.game();B.newGame(9822);const G=B.G,D=B.W.decor;let n=0,wrong=0;
for(const[k,list]of[['v',D.villas],['c',D.cabins],['s',D.sheds]])(list||[]).forEach((h,i)=>{const c=G.fires.length;B.decorHit(h.x,h.y,4);const f=G.fires.slice(c).find(q=>q.x===h.x&&q.y===h.y);if(!f)return;n++;if(f.k!==k||f.i!==i||f.h!==0||G.ddead[k][i]!==G.time)wrong++;});
ok(n>5&&!wrong,'a burning house\'s fire knows its house ('+n+' hit, '+wrong+' wrong)');
// the farm's buildings (issue 329)
{const F=G.structs.filter(q=>(q.kind==='house'||q.kind==='shed')&&!q.dead);ok(F.length>2,'there are farm buildings on the island ('+F.length+')');
  const a=F.find(q=>q.kind==='house')||F[0],b=F.find(q=>q!==a);let c=G.fires.length;const wr=()=>G.wrecks[G.wrecks.length-1];
  B.killStruct(a,null,'shot');const f=G.fires[c];ok(a.burnt===G.time&&f&&f.k===(a.kind==='house'?'g':'l')&&G.structs[f.i]===a&&f.h===0,'shot apart it burns, and the fire knows its house');
  ok(wr().kind==='rubble'&&wr().burnt===true&&wr().value===Math.round(Math.round(a.value*.6/5)*5*B.SALVAGE.mult/5)*5,'the salvage is there as before ('+wr().value+')');
  c=G.fires.length;B.killStruct(b,null,'demo');ok(b.dead&&b.burnt==null&&G.fires.length===c&&!wr().burnt&&wr().value>0,'torn down it does not burn, and leaves its pile');}
done();

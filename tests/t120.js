// The campaign's first scenario models (issue 129, Magnus 4 nov): mkKraftverk, mkCistern (whole and broken), mkPumphus and mkTanker, built headless with the
// game's own code (cut out of g2.js the way t99 does) and checked against the description: the measured parts (userData.hall, body, house, hull) are within a few
// percent of the sizes, the triangle budget and the number of draw calls hold, the model stands on the ground (the ship floats at its waterline), nothing is NaN,
// and the glass is R3.winMat and the lamps R3.lampMat. T120_PROBE=1 prints the measures. Since issue 349 (29 Dec) the buildings are painted and have finer shapes: eaves, gutters,
// pipes and rails stand outside the walls, so the walls' size is a range, and the budgets are the new models' own with a margin (the draw calls went down: one painted mesh).
const fs=require('fs'),path=require('path');global.performance={now:()=>0};
const THREE=require('three');const {ok,done}=require('./lib.js').head();
const L=require('./lib.js'),{src,i,R0,j,k}=L.marks();
const a0=src.indexOf('/* ---- issue 129 models'),a1=src.indexOf('/* ---- end of the issue 129 models ---- */');
ok(i>0&&R0>i&&j>R0&&k>j&&a0>R0&&a1>a0&&a1<j,'the issue 129 models are where this test looks for them (after let R3, before mkEnemyMesh)');
if(!(i>0&&a0>R0&&a1>a0)){console.log('FAILED');process.exit(1);}
const M=L.models(THREE,'mkKraftverk,mkCistern,mkPumphus,mkTanker');
const lampMat=new THREE.MeshLambertMaterial({color:0xe8e4d0}),winMat=new THREE.MeshLambertMaterial({color:0x2f4a5a});lampMat.userData.lit=winMat.userData.lit=true;
M.setR3({lampMat,winMat});

const measure=g=>{g.updateMatrixWorld(true);let tri=0,calls=0,bad=0,win=0,lamp=0;const bb=new THREE.Box3();
  g.traverse(o=>{if(!o.isMesh)return;calls++;const ge=o.geometry,p=ge.attributes.position;tri+=(ge.index?ge.index.count:p.count)/3;
    for(let n=0;n<p.array.length;n++)if(!isFinite(p.array[n])){bad++;break;}
    if(o.material===winMat)win++;if(o.material===lampMat)lamp++;});
  bb.setFromObject(g);return{tri,calls,bad,win,lamp,bb,size:bb.getSize(new THREE.Vector3())};};
const near=(v,t,tol)=>Math.abs(v-t)<=t*tol;
const within=(v,a,b)=>v>=a-.01&&v<=b+.01;
const probe=!!process.env.T120_PROBE;
const check=(name,g,o)=>{const m=measure(g);if(probe)console.log(name,'tri',m.tri,'calls',m.calls,'size',m.size.toArray().map(v=>+v.toFixed(2)),'min',m.bb.min.toArray().map(v=>+v.toFixed(2)),'win',m.win,'lamp',m.lamp);
  ok(g.isGroup,name+' is a THREE.Group');ok(m.bad===0,name+' has no NaN');ok(m.tri<=o.tri,name+' stays under '+o.tri+' triangles ('+Math.round(m.tri)+')');
  ok(m.calls<=o.calls,name+' stays under '+o.calls+' draw calls ('+m.calls+')');
  ok(Math.abs(m.bb.min.y-o.floor)<=(o.dig||.3),name+' stands on '+o.floor+' (lowest point '+m.bb.min.y.toFixed(2)+')');
  ok(m.win>=o.win,name+' has windows in R3.winMat ('+m.win+' draw call'+(m.win===1?'':'s')+')');ok(m.lamp>=o.lamp,name+' has lamps in R3.lampMat ('+m.lamp+')');
  const sub=n=>{const s=g.userData[n];ok(s&&s.isObject3D,name+' keeps userData.'+n);const b=new THREE.Box3().setFromObject(s);return{b,s:b.getSize(new THREE.Vector3())};};
  return{m,sub};};

{const g=M.mkKraftverk(),{m,sub}=check('kraftverk',g,{tri:26000,calls:8,floor:0,dig:.6,win:1,lamp:1});
  const h=sub('hall');ok(within(h.s.x,36,42)&&within(h.s.z,18,20)&&within(h.s.y,9,10),'the hall is 36 x 18 x 9 m and what stands out from it ('+h.s.toArray().map(v=>v.toFixed(1)).join(' x ')+')');
  const st=sub('stacks');ok(near(st.b.max.y,18,.02),'the tallest stack is 18 m ('+st.b.max.y.toFixed(1)+')');ok(g.userData.stackH[0]===18&&g.userData.stackH[1]===14,'the stacks are 18 and 14 m');
  const y=sub('yard');ok(near(y.s.x,14,.08)&&near(y.s.z,12,.06),'the transformer yard is 14 x 12 m ('+y.s.x.toFixed(1)+' x '+y.s.z.toFixed(1)+')');
  ok(within(m.bb.max.y,18,18.7),'the whole is 18 m tall, a lightning rod aside ('+m.bb.max.y.toFixed(2)+')');}
for(const br of[false,true]){const nm='cistern'+(br?' (broken)':''),g=M.mkCistern(br),{m,sub}=check(nm,g,{tri:9000,calls:8,floor:0,dig:.35,win:0,lamp:0});
  const b=sub('body');ok(within(b.s.x,22,23)&&within(b.s.z,22,23),nm+' is 22 m across ('+b.s.x.toFixed(1)+' x '+b.s.z.toFixed(1)+')');
  if(!br)ok(within(b.b.max.y,13.8,15),nm+' is 14 m high ('+b.s.y.toFixed(2)+')');else ok(b.s.y<=14.05&&b.s.y>=12,nm+' has a lower, sunk top ('+b.s.y.toFixed(2)+')');
  const bd=sub('bund');ok(within(bd.s.x,36,37.5)&&within(bd.s.z,36,37.5)&&within(bd.b.max.y,2.9,3.2),nm+' has a 36 x 36 m bund, 3 m high ('+bd.s.toArray().map(v=>v.toFixed(1)).join(' x ')+')');
  ok(m.bb.max.y<=15.3,nm+' is no taller than 14 m, the rail aside ('+m.bb.max.y.toFixed(2)+')');}
{const b0=measure(M.mkCistern(false)),b1=measure(M.mkCistern(true));ok(b1.tri!==b0.tri,'the broken cistern differs from the whole one');}
{const g=M.mkPumphus(),{sub}=check('pumphus',g,{tri:4500,calls:8,floor:0,dig:.5,win:1,lamp:1});
  const h=sub('house');ok(within(h.s.x,12,13.6)&&within(h.s.z,8,8.8)&&within(h.b.max.y,5,5.4),'the pumphouse is 12 x 8 x 5 m with its eaves and steps ('+h.s.toArray().map(v=>v.toFixed(1)).join(' x ')+')');
  const p=sub('pipes');ok(within(p.b.max.y,1.7,2.4)&&p.b.min.y>=-.45,'the pipes are 0.8 m across on 1 m supports, with their valves ('+p.s.y.toFixed(2)+' high)');}
/* since issue 350 (29 Dec) the tanker is one painted mesh with its glass and lamps, so its parts are measured by where they stand: the hull is what lies under the deck, the house what stands above it aft */
{const g=M.mkTanker(),{m}=check('tanker',g,{tri:28000,calls:4,floor:-10,win:1,lamp:1}),part=f=>{const b=new THREE.Box3(),v=new THREE.Vector3();g.traverse(o=>{if(!o.isMesh)return;const P=o.geometry.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(f(v))b.expandByPoint(v);}});return{b,s:b.getSize(new THREE.Vector3())};};
  const h=part(v=>v.y<=8.01);ok(near(h.s.x,150,.015)&&near(h.s.z,24,.03),'the hull is 150 x 24 m ('+h.s.x.toFixed(1)+' x '+h.s.z.toFixed(1)+')');
  ok(near(h.b.max.y,8,.03)&&g.userData.freeboard===8,'the freeboard is 8 m ('+h.b.max.y.toFixed(2)+')');ok(Math.abs(h.b.min.y+10)<.01,'the hull goes 10 m below the waterline');
  ok(near(m.size.x,150,.02),'nothing sticks out beyond the 150 m');ok(Math.abs(m.bb.min.x+m.bb.max.x)<150*.02,'amidships is the origin');
  const s=part(v=>v.y>11.5&&v.y<21&&v.x<-47);ok(near(s.s.z,22,.12)&&s.b.max.y>=17&&s.b.max.y<=30,'the superstructure is about 22 m wide and four decks high ('+s.s.z.toFixed(1)+' wide, top '+s.b.max.y.toFixed(1)+')');
  ok(s.b.max.x<-40&&s.b.min.x<-60,'the superstructure is aft (-x)');
  ok(h.b.max.x>74&&h.b.min.x>-76,'the bow is toward +x');}
{const a=measure(M.mkTanker()),b=measure(M.mkTanker());ok(a.tri===b.tri,'the tanker builds the same twice');}
done('PASSED',n=>'FAILED '+n);

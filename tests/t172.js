// Code review 19 dec. Issue 220: the field yard stopped for any enemy within VARV_CONTEST by its true place, and said so, so the captain
// got free scouting round every yard. Now it stops for an enemy that is seen (by its last known place) or that fires on something at the yard.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G,r=null;
for(const seed of [1264,3402,6795,9052,2024,5555]){B.newGame(seed);G=B.G;r=G.relays.find(q=>q.type==='varv');if(r)break;}
ok(!!r,'an island with a field yard');
const setup=()=>{G.running=true;G.netAll=true;G.units=[];G.kroks=[];B.LOS.on=false;r.captured=true;G.buildAt=r.id;G.fbuild=[{kind:'scout',t:500,total:500,at:r.id}];G.log=[];};
const steps=n=>{for(let i=0;i<n;i++)B.step(.05);};
const said=re=>(G.log||[]).some(l=>re.test(l.text||''));
if(r){
  setup();const e=B.makeEnemy({id:'T1',kind:'turret',x:r.x+130,y:r.y});G.enemies=[e];e.seen=false;/* beyond the 110 m a taken station sees itself */
  steps(4);ok(!G.fbuild[0].paused,'an enemy nobody has seen 130 m from the yard does not stop it ('+e.seen+')');
  ok(!said(/står still/),'and nothing is said about it');
  e.seen=true;e.lx=e.x;e.ly=e.y;steps(2);ok(G.fbuild[0].paused,'seen there, it stops the yard');
  e.lx=e.x+400;e.ly=e.y;steps(2);ok(!G.fbuild[0].paused,'last seen 400 m away, it does not');

  setup();const f=B.makeEnemy({id:'T2',kind:'turret',x:r.x+420,y:r.y});G.enemies=[f];f.seen=false;
  const u=B.makeUnit('tank',r.x+10,r.y);G.units=[u];f.flashOn=u;f.lastFire=G.time;
  steps(1);ok(G.fbuild[0].paused,'an unseen enemy 420 m away firing on a unit at the yard stops it');
  f.lastFire=G.time-30;steps(1);ok(!G.fbuild[0].paused,'when it has been quiet a while, the yard builds again');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

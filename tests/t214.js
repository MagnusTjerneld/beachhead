// Issue 250 (Magnus 19 dec): in Bärgningen the enemy answers through the captain's picture, with the command's delay. Troops go for the vehicle
// when an enemy has seen one of our units at it and the report has reached the captain, not the moment one of our units sees the vehicle.
// Without the captain (CAP.on false) as before.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G,w,u;
const seedRand=s=>{let x=s>>>0;Math.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
/* the vehicle with one of our tanks beside it (it cannot fire or die), and no enemy within 450 m of it */
function fix(cap){seedRand(3);B.newGame(2547,'djup',{uppdrag:'barg'});G=B.G;G.running=true;G.netAll=true;G.mines=[];G.krokAuto=false;B.setCap(cap);B.CAP2.on=true;
  w=G.misW;G.enemies=G.enemies.filter(e=>Math.hypot(e.x-w.x,e.y-w.y)>450);
  u=B.makeUnit('tank',w.x+15,w.y);u.hp=u.maxhp=1e6;u.cd=1e9;G.units=[u];}
const run=(sec,f)=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++){B.step(.05);if(f&&f())return true;}return false;};

ok(B.BARG.nearR===80,'the distance is a named constant (BARG.nearR '+B.BARG.nearR+')');
fix(true);
{ok(G.mission==='barg'&&!!w&&G.enemies.some(e=>e.mobile),'the salvage mission, with mobile enemies further off');
  run(30);ok(w.seen&&!w.react1,'our tank sees the vehicle, but no enemy has seen us there: nobody is sent in 30 s');
  const e=B.makeEnemy({id:'OBS',kind:'inf',x:w.x+60,y:w.y+20});e.cd=1e9;G.enemies.push(e);B.LOS.on=false;const t0=G.time;let at=null;
  run(40,()=>{if(w.react1){at=G.time;return true;}});B.LOS.on=true;
  ok(at!==null&&at-t0>=B.CAP.lag-.1,'an enemy sees our tank at it: troops are sent after the command\'s delay ('+(at&&(at-t0).toFixed(1))+' s, lag '+B.CAP.lag+' s)');
  w.tow=u;B.LOS.on=false;const t1=G.time;let at2=null;run(30,()=>{if(w.react2){at2=G.time;return true;}});B.LOS.on=true;w.tow=null;
  ok(at2!==null&&at2-t1>=B.CAP.lag-.1,'taken in tow while the enemy sees it: more are sent after the delay ('+(at2&&(at2-t1).toFixed(1))+' s)');}
fix(false);
{run(2);ok(w.seen&&w.react1,'without the captain as before: troops go when our unit sees the vehicle');}
B.setCap(true);
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

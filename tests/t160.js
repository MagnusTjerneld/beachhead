// Code review 19 dec. Issue 239: a gathering is let go when the captain falls silent (the command centre taken, or the captain turned off);
// e.gath was cleared only in capGather, which a silent captain never reaches, so the troops stood at the rally point for the rest of the game.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G;
function fresh(seed){B.newGame(seed||1264);G=B.G;G.running=true;G.netAll=true;G.mines=G.mines||[];G.units=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;B.setCap(true);}
function gather(){B.step(.05);const C=G.eCap,mob=G.enemies.filter(x=>x.mobile&&!x.dead).slice(0,4),r=G.relays.find(q=>q.type!=='central'&&q.type!=='hamn');
  for(const x of mob){x.patR=[{x:x.x,y:x.y},{x:x.x+20,y:x.y}];x.route=x.patR;x.pat=true;}
  r.captured=true;const n=B.capGatherStart(C,{i:G.relays.indexOf(r)},mob,r,[],{});return{C,u:mob.filter(x=>x.gath),n};}
for(const how of['central','off']){
  fresh();const g=gather();
  if(g.n<2){ok(true,'(no rally group could be formed on this island: '+g.n+')');continue;}
  if(how==='central')G.relays.find(q=>q.type==='central').captured=true;else B.setCap(false);
  B.capTick(.05);
  ok(!g.C.gath&&g.u.every(e=>!e.gath&&e.capTo==null),how+': the gathering is let go ('+g.u.filter(e=>e.gath).length+' of '+g.u.length+' still gathering)');
  for(const e of g.u){e.march=null;B.updateEnemy(e,.1);}
  ok(g.u.every(e=>!!e.route),how+': and the troops take up their patrol again');
  B.setCap(true);}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

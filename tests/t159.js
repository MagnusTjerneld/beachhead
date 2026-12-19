// Code review 19 dec. Issue 238: a troop the captain sent stands RETAKE.hold s from its arrival, not from the send; after a march
// longer than the hold it was released the frame it arrived, and the station was never taken back.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G;
function fresh(seed){B.newGame(seed||1264);G=B.G;G.running=true;G.netAll=true;G.mines=G.mines||[];G.units=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;B.setCap(true);}
fresh();B.step(.05);
{const r=G.relays.find(q=>q.type!=='central'&&q.type!=='hamn'&&q.type!=='farja'&&q.type!=='radar'),i=G.relays.indexOf(r);r.captured=true;r.capT=G.time;
  const e=B.makeEnemy({id:'RT1',kind:'inf',x:r.x+10,y:r.y});e.patR=[{x:r.x+200,y:r.y},{x:r.x+220,y:r.y}];e.hx=e.x;e.hy=e.y;e.route=null;e.march=null;G.enemies=[e];
  G.time=500;e.capTo=i;e.capT=G.time-200;e.capArr=G.time;/* a march of 200 s, just arrived */
  const C=G.eCap;
  for(let k=0;k<100;k++){G.time+=.1;B.updateEnemy(e,.1);B.capRetake(C,.1);}
  ok(e.capTo===i&&!e.route,'ten seconds after a 200 s march the troop still stands at the station (capTo '+e.capTo+')');
  ok(!r.captured,'and the station is taken back');
  const f=B.makeEnemy({id:'RT2',kind:'inf',x:r.x+10,y:r.y});f.patR=e.patR;f.hx=f.x;f.hy=f.y;f.route=null;f.march=null;G.enemies=[f];
  f.capTo=i;f.capT=G.time-10;f.capArr=G.time-10-B.RETAKE.hold;f.capKeep=false;
  B.updateEnemy(f,.1);ok(f.capTo==null,'one that has stood the whole hold since it arrived is released');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

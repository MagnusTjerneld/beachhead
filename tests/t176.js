// Code review 19 dec. Issue 256: the chart drew an enemy's shots and muzzle flashes from where the shooter really stands, also when nobody had
// it in sight or reported it. Now fxSeen lets them through only when the shooter shows (e.shown) or the one it fires on sees the flash and is in
// contact (markKnown's rflash, which shows it at the next look); the flash carries its shooter (f.a). Out of sight the hull bar shows the hull
// as last reported (e.lhp).
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(1264);const G=B.G;G.running=true;B.KNOW.on=true;B.LOS.on=false;
const r0=G.relays[0],u=B.makeUnit('tank',r0.x+300,r0.y);G.units=[u];
const e=B.makeEnemy({id:'T1',kind:'turret',x:u.x+100,y:u.y});G.enemies=[e];e.seen=false;e.shown=false;
const fl={k:'flash',side:'e',a:e,x:e.x,y:e.y,t:0,ttl:.09},sh={k:'shot',side:'e',a:e,x1:e.x,y1:e.y,x2:u.x,y2:u.y,t:0,ttl:.3};
u.cont=false;e.reveal=1.6;e.flashOn=u;
ok(!B.fxSeen(fl)&&!B.fxSeen(sh),'fired on a unit out of contact: neither the flash nor the tracer is on the chart');
u.cont=true;ok(B.fxSeen(fl)&&B.fxSeen(sh),'on a unit in contact: both are (it sees the flash and reports it)');
e.flashOn={x:0,y:0,id:'birka'};ok(!B.fxSeen(sh),'fired on something that is not a unit, by an enemy nobody sees: not on the chart');
e.shown=true;ok(B.fxSeen(sh),'a shooter that shows: on the chart');
e.shown=false;e.reveal=0;e.flashOn=u;ok(!B.fxSeen(sh),'the flash gone and out of sight: not on the chart');
ok(B.fxSeen({k:'shot',side:'f',a:u}),'our own shots are always drawn');
// the flash from launch carries its shooter
{const s=B.makeEnemy({id:'T2',kind:'turret',x:u.x+60,y:u.y});G.enemies=[s];s.seen=true;s.cd=0;let f=null;
  for(let i=0;i<200&&!f;i++){B.step(.05);f=G.fx.find(q=>q.k==='flash'&&q.side==='e');}
  ok(!!f&&f.a===s,'an enemy\'s muzzle flash carries its shooter ('+(f?f.a&&f.a.id:'no flash')+')');}
// the hull as last reported
{const s=B.makeEnemy({id:'T3',kind:'turret',x:u.x+50,y:u.y});G.enemies=[s];u.cont=true;s.hp=80;for(let i=0;i<6;i++)B.step(.05);
  ok(s.shown&&s.lhp===80,'seen in contact, the reported hull is kept ('+s.lhp+')');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

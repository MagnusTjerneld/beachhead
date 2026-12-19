// Issue 256 (Magnus 19 dec): an enemy that dies where no one of ours sees it stays on the chart as last seen, fading as other unseen marks do,
// and its wreck is not drawn, until we know it is dead: an own unit in contact sees the place it died or the place the chart has it.
// Only the chart: e.dead, e.seen and the targets are as before. drawMap reads deadHid(e) for the mark and the wreck.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const run=sec=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++)B.step(.05);};
let G;
function fresh(){B.newGame(5756);G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.enemies=[];G.krokAuto=false;B.LOS.on=false;
  for(const r of G.relays)r.captured=false;}
const land=(x,y)=>B.passLand(B.cellIdx(x,y));
function spot(){for(let i=0;i<5000;i++){const x=600+Math.random()*1800,y=600+Math.random()*1800;if(land(x,y)&&land(x-300,y)&&land(x-60,y)&&!G.relays.some(r=>Math.hypot(r.x-x,r.y-y)<200))return{x,y};}}
// 1. a bunker that dies unseen: kept as last seen, its wreck hidden, until a VARG comes to look
fresh();
{const p=spot(),e=B.makeEnemy({id:'T9',kind:'turret',x:p.x,y:p.y});G.enemies.push(e);e.seen=true;e.lx=e.x;e.ly=e.y;e.shown=false;
  const v=B.makeUnit('tank',p.x-400,p.y);v.id='V1';G.units.push(v);
  B.killEnemy(e,null);
  ok(e.dead&&e.seen,'it is dead for the game, as before');
  ok(B.deadHid(e),'but the chart still has it as last seen');
  const w=G.wrecks.find(q=>q.of===e);ok(!!w,'its wreck knows whose it is');
  run(5);ok(B.deadHid(e),'no one has seen the place: still on the chart');
  v.x=p.x-60;run(1);ok(!B.deadHid(e)&&e.knownDead,'a VARG 60 m from the place sees it is gone');}
// 2. one that dies where it shows is known dead at once
fresh();
{const p=spot(),e=B.makeEnemy({id:'T8',kind:'turret',x:p.x,y:p.y});G.enemies.push(e);e.seen=true;e.lx=e.x;e.ly=e.y;e.shown=true;
  B.killEnemy(e,null);ok(!B.deadHid(e),'killed in sight: gone from the chart at once');}
// 3. a team that moved and died elsewhere: the mark stays at the old place until someone looks there
fresh();
{const p=spot(),e=B.makeEnemy({id:'I7',kind:'inf',x:p.x,y:p.y});G.enemies.push(e);e.seen=true;e.lx=p.x-250;e.ly=p.y;e.shown=false;
  const v=B.makeUnit('tank',p.x-700,p.y);v.id='V2';G.units.push(v);
  B.killEnemy(e,null);ok(B.deadHid(e)&&e.ghost.x===p.x-250,'the mark stays where it was last seen, not where it died');
  run(2);ok(B.deadHid(e),'still there');
  v.x=p.x-300;run(1);ok(!B.deadHid(e),'a VARG looking at the marked place learns it is gone');}
// 4. a unit out of contact does not tell the chart
fresh();
{const p=spot(),e=B.makeEnemy({id:'T7',kind:'turret',x:p.x,y:p.y});G.enemies.push(e);e.seen=true;e.lx=e.x;e.ly=e.y;e.shown=false;
  const v=B.makeUnit('tank',p.x-40,p.y);v.id='V3';G.units.push(v);B.killEnemy(e,null);
  ok(B.KNOW.on,'(Vad vi vet is on)');G.netAll=false;v.cont=false;ok(B.deadSeen(e)===false,'a VARG out of contact by the place does not count');
  v.cont=true;ok(B.deadSeen(e)===true,'(in contact it does)');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

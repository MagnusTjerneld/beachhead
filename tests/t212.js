// Issue 231 (Magnus 19 dec): every shot and blast of the player's is heard the same way (fireHeard): the captain through capHear, and the mobile
// enemies within CAP.hearR of the shooter or the impact walk towards the chart square it came from, not the shooter's exact place; only one
// that itself sees the shooter gets the exact place. Before, shoot gave every mobile enemy within 320 m of the target the exact place, and
// areaFire, the charges of GETING and MUS and HÖK's gun without a target were not heard by the captain at all.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G,P;
const seedRand=s=>{let x=s>>>0;Math.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
function fix(){seedRand(7);B.newGame(1264);G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.known.fill(1);G.knownV++;G.krokAuto=false;
  B.setCap(true);B.CAP2.on=true;P=G.relays.find(q=>!['central','radar'].includes(q.type));G.relays.find(q=>q!==P&&q.type!=='central').captured=true;G.enemies=[];run(.1);/* the captain exists */}
const run=sec=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++)B.step(.05);};
const S=B.CAP.hearSq,sqc=p=>({x:(Math.floor(p.x/S)+.5)*S,y:(Math.floor(p.y/S)+.5)*S});
const near=(a,b,d)=>a&&Math.hypot(a.x-b.x,a.y-b.y)<(d||.5);

ok(B.CAP.hearSq===200&&typeof B.fireHeard==='function','the square is a named constant (CAP.hearSq '+B.CAP.hearSq+') and fireHeard exists');

// 1. a shot from far away: the mobile enemy near the target does not see the shooter and goes for the square, not the shooter's place
fix();
{const tgt=B.makeEnemy({id:'T1',kind:'turret',x:P.x,y:P.y}),m=B.makeEnemy({id:'M1',kind:'inf',x:P.x+30,y:P.y});G.enemies.push(tgt,m);
  const u=B.makeUnit('tank',P.x-500,P.y+37);u.hp=u.maxhp=1e6;G.units.push(u);
  ok(!B.sees(m,u)||Math.hypot(m.x-u.x,m.y-u.y)>m.vision,'the mobile enemy does not see the shooter ('+Math.round(Math.hypot(m.x-u.x,m.y-u.y))+' m, vision '+m.vision+')');
  B.shoot(u,tgt,1,0,'f','cannon');const q=sqc(u);
  ok(m.alert&&near(m.alert,q)&&!near(m.alert,u),'it goes for the chart square of the shooter ('+(m.alert&&Math.round(m.alert.x)+','+Math.round(m.alert.y))+', square '+q.x+','+q.y+'), not the shooter at '+Math.round(u.x)+','+Math.round(u.y));
  run(.1);ok(G.eCap.ear.ev.length===1,'the captain hears it');}

// 2. one that sees the shooter gets its exact place
fix();
{const tgt=B.makeEnemy({id:'T1',kind:'turret',x:P.x,y:P.y});G.enemies.push(tgt);const u=B.makeUnit('tank',P.x-60,P.y+3);u.hp=u.maxhp=1e6;G.units.push(u);
  const m=B.makeEnemy({id:'M1',kind:'inf',x:u.x+25,y:u.y});G.enemies.push(m);B.LOS.on=false;
  ok(B.sees(m,u),'the mobile enemy 25 m away sees the shooter');B.shoot(u,tgt,1,0,'f','cannon');
  ok(near(m.alert,u),'it gets the exact place ('+(m.alert&&Math.round(m.alert.x)+','+Math.round(m.alert.y))+')');B.LOS.on=true;}

// 3. the paths that were not heard before: areaFire, a GETING charge, a MUS charge
fix();
{const e=B.makeEnemy({id:'E1',kind:'at',x:P.x,y:P.y}),m=B.makeEnemy({id:'M1',kind:'inf',x:P.x+40,y:P.y+40});G.enemies.push(e,m);
  const u=B.makeUnit('tank',P.x-150,P.y);u.hp=u.maxhp=1e6;G.units.push(u);e.fireX=e.x;e.fireY=e.y;e.firedT=G.time;u.turret=0;u.cd=0;
  B.areaFire(u,e,.05);ok(G.eCap.ear.ev.length===1,'areaFire is heard by the captain');ok(!!m.alert,'and by the mobile enemy near the impact');}
fix();
{const m=B.makeEnemy({id:'M1',kind:'inf',x:P.x+100,y:P.y});G.enemies.push(m);const g=B.makeUnit('scout',P.x,P.y);G.units.push(g);
  B.getingBlast(g,P.x,P.y);ok(G.eCap.ear.ev.length===1,'a GETING charge is heard by the captain');ok(near(m.alert,sqc(P)),'and the mobile enemy 100 m away goes for its square');}
fix();
{const m=B.makeEnemy({id:'M1',kind:'inf',x:P.x+100,y:P.y});G.enemies.push(m);const v=B.makeUnit('tank',P.x-30,P.y);G.units.push(v);
  const r=B.makeUnit('mus',P.x,P.y);r.owner=v.id;G.units.push(r);B.roverBlast(r);ok(G.eCap.ear.ev.length===1,'a MUS charge is heard by the captain');}

console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

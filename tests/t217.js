// Issue 235 (Magnus 19 dec): a charge has a certain effect whatever it hits. GETING's blast does the same damage by distance to a bunker, a tank
// and a team on foot; no factor by class. The code already did so (only the comment said otherwise), so this test locks it in.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(3402);const G=B.G;G.running=true;G.units=[];
const x=1200,y=1200,kinds=['turret','tank','inf'];
for(const d of [2,6,10]){
  const es=kinds.map((k,i)=>{const a=i*2.1,e=B.makeEnemy({id:'E'+i,kind:k,x:x+Math.cos(a)*d,y:y+Math.sin(a)*d});e.hp=e.maxhp=1000;return e;});
  G.enemies=es;const u=B.makeUnit('scout',x,y+400);u.id='S1';G.units=[u];
  B.getingBlast(u,x,y);const lost=es.map(e=>1000-e.hp);
  ok(lost[0]>0&&lost.every(l=>Math.abs(l-lost[0])<1e-9),d+' m: bunker, tank and robotskytt lose the same ('+lost.map(l=>l.toFixed(1)).join(', ')+')');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

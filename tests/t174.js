// Code review 19 dec. Issue 232: GÄDDA planned against the coast artillery's whole circle, though it fires only in its cone (kustSees, issue 172).
// Now gaddaExposed, gaddaSpot, gaddaHot and gaddaOut count the cone for the coast artillery (gThreat); the bunker keeps its whole circle, since
// its embrasure turns towards a threat.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(1264);const G=B.G;G.running=true;G.units=[];
const k=B.makeEnemy({id:'KA1',kind:'kust',x:0,y:0});k.seen=true;k.lx=k.x;k.ly=k.y;k.face=0;k.cone={a0:-.6,a1:.6};G.enemies=[k];
const at=(x,y)=>({x:k.x+x,y:k.y+y});
ok(B.gaddaExposed(at(150,0)),'150 m out in the cone: exposed');
ok(B.gaddaExposed(at(250,40)),'250 m out near the middle of the cone: exposed');
ok(!B.gaddaExposed(at(-150,0)),'150 m behind the battery, outside its cone: not exposed');
ok(!B.gaddaExposed(at(0,-200)),'200 m to the side, well outside the cone: not exposed');
const side=.6+.15;/* just outside the edge, about 30 m from it at 200 m */
ok(B.gaddaExposed(at(Math.cos(.6+.05)*200,Math.sin(.6+.05)*200)),'10 m outside the cone\'s edge: within GÄDDA.threat, exposed');
ok(!B.gaddaExposed(at(Math.cos(side)*200,Math.sin(side)*200)),'30 m outside the cone\'s edge: not exposed');
k.cone=null;ok(B.gaddaExposed(at(-150,0)),'without a cone the whole circle counts as before');
const t=B.makeEnemy({id:'T1',kind:'turret',x:0,y:0});t.seen=true;t.lx=0;t.ly=0;t.cone={a0:-.6,a1:.6};G.enemies=[t];
ok(B.gaddaExposed({x:-100,y:0}),'a bunker keeps its whole circle, its embrasure turns');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

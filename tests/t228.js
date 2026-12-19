// Issue 228: the foam behind a VARG on the water (vargFoam, from gaddaWake in updateUnit, also headless) drew Math.random in the simulation's
// step, the same sequence as BH_SEED's, so a change to the foam changed every seeded result after it. Now it is a hash of the clock and the unit.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(1264);const G=B.G;G.time=12.34;
const u=B.makeUnit('tank',500,500);u.id='V7';u.heading=.3;u.wkR=.2;
const mr=Math.random;let n=0;Math.random=()=>{n++;return mr();};
B.vargFoam(u,500,500,u.speed);Math.random=mr;
ok(typeof B.vargFoam==='function'&&u.wf&&u.wf.length===2,'two patches of foam at full speed ('+(u.wf?u.wf.length:0)+')');
ok(n===0,'and no draw from Math.random ('+n+')');
const a=JSON.stringify(u.wf);u.wf=[];B.vargFoam(u,500,500,u.speed);ok(JSON.stringify(u.wf)===a,'the same clock and unit give the same foam');
u.wf=[];G.time+=.05;B.vargFoam(u,500,500,u.speed);ok(JSON.stringify(u.wf)!==a,'another moment gives other foam');
const p=u.wf[0];ok(p&&p.g>=1.7&&p.r>=0&&p.r<Math.PI*2&&Math.hypot(p.x-500,p.y-500)<6,'the patches lie behind the unit as before');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

// Issue 308: a lone VARG at a fixed target that fires on vehicles (a robot team) gets a staging point from fireSpot, but o.go was set only in a
// group, so it drove at the last known place, stopped "at the staging point: waiting for the others" and stood there for ever with the state
// "Anfaller ..." when the target had moved. Now a lone VARG drives to its staging point and goes on from there, and at its firing spot, with
// nothing seen, it goes closer to see for itself as any VARG does (issue 300).
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const run=(sec,f)=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++){B.step(.05);if(f&&f())return true;}return false;};
B.newGame(5756);const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;G.units=[];G.enemies=[];
let L=null;for(let i=0;i<5000&&!L;i++){const x=600+Math.random()*1800,y=600+Math.random()*1800,land=(a,b)=>B.passLand(B.cellIdx(a,b));
  if(!land(x,y)||!land(x-400,y)||!land(x-200,y)||!land(x-100,y)||!land(x,y+220)||G.relays.some(r=>Math.hypot(r.x-x,r.y-y)<300))continue;L={x,y};}
ok(!!L,'a place on land');
/* a robot team last seen at L, now 220 m away where no one sees it */
const e=B.makeEnemy({id:'RB9',kind:'rb',x:L.x,y:L.y+220});G.enemies.push(e);e.hx=e.x;e.hy=e.y;e.seen=true;e.lx=L.x;e.ly=L.y;e.visibleNow=false;
const v=B.makeUnit('tank',L.x-400,L.y);v.id='V1';G.units.push(v);
G.selIds=[v.id];G.sel=v.id;B.groupOrder({enemy:e});
const o=v.orders[0];ok(o&&o.type==='attack'&&o.enemy===e,'the order is an attack on the robot team');
run(3);ok(!!(o.arc&&o.arc.st),'it has a firing spot with a staging point');
run(60,()=>o.go);ok(!!o.go,'it goes on from the staging point on its own ('+v.state+')');
run(120,()=>G.log.some(l=>l.uid==='V1'&&/Går närmare/.test(l.text)));
ok(G.log.some(l=>l.uid==='V1'&&/Går närmare för att se själv/.test(l.text)),'and with nothing seen at its spot it goes closer to see for itself ('+v.state+')');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

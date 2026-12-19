// Issue 309: a VARG that went closer to see for itself (issue 300, o.close) and still saw nothing stood "I position, väntar på spaning" for
// ever, since o.close is set only once. Now, SPOT_WAIT s later with nothing seen, it says the target is not where it was last seen and
// the order goes. The set-up is t223's: a lone VARG at a robot team last seen 220 m from where it stands now.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const run=(sec,f)=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++){B.step(.05);if(f&&f())return true;}return false;};
B.newGame(5756);const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;G.units=[];G.enemies=[];
let L=null;for(let i=0;i<5000&&!L;i++){const x=600+Math.random()*1800,y=600+Math.random()*1800,land=(a,b)=>B.passLand(B.cellIdx(a,b));
  if(!land(x,y)||!land(x-400,y)||!land(x-200,y)||!land(x-100,y)||!land(x,y+220)||G.relays.some(r=>Math.hypot(r.x-x,r.y-y)<300))continue;L={x,y};}
ok(!!L,'a place on land');
const e=B.makeEnemy({id:'RB9',kind:'rb',x:L.x,y:L.y+220});G.enemies.push(e);e.hx=e.x;e.hy=e.y;e.seen=true;e.lx=L.x;e.ly=L.y;e.visibleNow=false;
const v=B.makeUnit('tank',L.x-400,L.y);v.id='V1';G.units.push(v);
G.selIds=[v.id];G.sel=v.id;B.groupOrder({enemy:e});
const o=v.orders[0];ok(o&&o.type==='attack'&&o.enemy===e,'the order is an attack on the robot team');
const closer=()=>G.log.some(l=>l.uid==='V1'&&/Går närmare för att se själv/.test(l.text));
run(180,closer);ok(closer(),'it goes closer to see for itself ('+v.state+')');
const gone=()=>G.log.some(l=>l.uid==='V1'&&/där den senast sågs/.test(l.text));
run(150,gone);
ok(gone(),'with nothing seen there either it says the target is not where it was last seen ('+v.state+')');
ok(!v.orders.includes(o),'and the attack order is gone');
ok(!e.dead&&!e.visibleNow,'(the robot team was never seen)');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

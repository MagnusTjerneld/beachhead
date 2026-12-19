// Code review 19 dec. Issue 251: a BÄVER standing within reach of a known air defence asked KROK for a lift every 3 s (autoLift checked only
// the landing zone), and KROK struck the lift every time (krokOrders: "står inom räckhåll för kända hot"), three lines in the log each time.
// Now autoLift checks the pickup too and waits quietly, as without a landing zone: one line per 25 s and no lift for KROK to strike.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(1185);const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.enemies=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;
for(const b of G.barriers)b.cleared=true;B.computeLock();
const k=G.kroks[0];k.orders=[];
// a BÄVER on land and a target on land 600 m or more away, both with open land around them
const open=(x,y,r)=>{for(let q=0;q<=r;q+=10)for(let a=0;a<16;a++)if(!B.passLand(B.cellIdx(x+Math.cos(a*Math.PI/8)*q,y+Math.sin(a*Math.PI/8)*q)))return false;return true;};
let P=null,T=null;
for(let y=300;y<1900&&!T;y+=40)for(let x=300;x<1900&&!T;x+=40){if(!open(x,y,40))continue;if(!P){P={x,y};continue;}if(Math.hypot(x-P.x,y-P.y)>600)T={x,y};}
ok(!!P&&!!T,'found open land for the BÄVER and the target');
if(P&&T){
  const u=B.makeUnit('eng',P.x,P.y);u.post='off';G.units.push(u);
  ok(!!B.safeLZ(u,T.x,T.y),'there is a safe landing zone at the target');
  const e=B.makeEnemy({id:'LV9',kind:'aa',x:P.x+60,y:P.y});e.seen=true;e.lx=e.x;e.ly=e.y;G.enemies.push(e);
  ok(!!B.airDanger(k,u.x,u.y),'the BÄVER stands within reach of the known air defence');
  G.log.length=0;
  const r=B.autoLift(u,T.x,T.y);
  ok(r===false,'autoLift orders no lift');
  ok(!k.orders.length,'KROK has nothing in its queue to strike');
  ok(u.hold&&u.unsafeWait,'the BÄVER waits');
  ok(G.log.length===1&&/räckhåll/.test(G.log[0].text),'one line says why: '+(G.log[0]&&G.log[0].text));
  for(let i=0;i<6;i++){G.time+=3;B.autoLift(u,T.x,T.y);}
  ok(G.log.length===1,'asked again every 3 s for 18 s it says nothing more ('+G.log.length+' lines)');
  // out of reach it is lifted as before
  e.dead=true;u.hold=false;u.unsafeWait=false;
  ok(B.autoLift(u,T.x,T.y)===true&&k.orders.some(o=>o.type==='lift'&&o.unit===u),'with the threat gone KROK is sent');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

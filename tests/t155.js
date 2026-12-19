// Code review 19 dec. Issue 248: KROK that has waited with a load and then gets an order to fly somewhere waits there with the load
// when the order is done, as the log says; it flew home to Birka, since the wait was only worked out again for a new load.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const run=s=>{for(let i=0;i<s*20;i++)B.step(.05);};
{B.newGame(1490);const G=B.G;G.running=true;G.netAll=true;for(const e of G.enemies)e.dead=true;G.known.fill(1);G.knownV++;run(2);
  const k=G.kroks[0],u=G.units.find(v=>v.kind==='eng'),L=G.relays[0];k.x=L.x;k.y=L.y;k.orders=[];k.cargo=u;u.carried=k.id;
  run(4);ok(k.holdAt&&Math.hypot(k.x-L.x,k.y-L.y)<15,'with BÄVER on the hook and no order KROK waits where it is ('+Math.hypot(k.x-L.x,k.y-L.y).toFixed(0)+' m)');
  const tx=L.x+200,ty=L.y;B.krokOrder(k,{type:'move',x:tx,y:ty});
  for(let i=0;i<60*20&&k.orders.length;i++)B.step(.05);ok(!k.orders.length,'the move order is flown');
  run(15);const d=Math.hypot(k.x-tx,k.y-ty),dp=Math.hypot(k.x-k.pad.x,k.y-k.pad.y);
  ok(k.cargo===u&&d<20,'then it waits there with BÄVER, not over Birka ('+d.toFixed(0)+' m from the point, '+dp.toFixed(0)+' m from the pad): '+k.status);}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

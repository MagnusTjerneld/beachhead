// Code review 19 dec. Issue 249: a field repair BÄVER set off for on its own is broken off when the unit gets an order of the captain's
// before BÄVER is there; at 60 m BÄVER emptied the unit's orders, and the new one was lost. Under 30 % the repair stays.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G;
function fresh(sd,doc){B.newGame(sd,doc);G=B.G;G.running=true;G.netAll=true;G.mines=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;G.units=[];G.enemies=[];return G;}
const put=(k,x,y)=>{const u=B.makeUnit(k,x,y);G.units.push(u);return u;};
fresh(9163,'framskjutet');
{const L=G.relays[0],v=put('tank',L.x+40,L.y),b=put('eng',L.x+40,L.y+150);
  v.hp=v.maxhp*.67;b.orders=[{type:'repair',unit:v,post:'def',auto:true}];
  B.giveOrder(v,{type:'move',x:L.x+40,y:L.y+120,post:'def'},false);
  ok(!b.orders.length,'BÄVER leaves the repair when the VARG at 67 % gets an order');
  ok(G.log.some(l=>l.uid===b.id&&/avbryts/.test(l.text)),'and says so');
  for(let i=0;i<30*20;i++)B.step(.05);
  ok(!v.awaitRep&&Math.hypot(v.x-L.x-40,v.y-L.y-120)<15,'the VARG drives to the place it was sent ('+Math.hypot(v.x-L.x-40,v.y-L.y-120).toFixed(0)+' m off), not stopped for a repair');}
fresh(9163,'framskjutet');
{const L=G.relays[0],v=put('tank',L.x+40,L.y),b=put('eng',L.x+40,L.y+150);
  v.hp=v.maxhp*.2;b.orders=[{type:'repair',unit:v,post:'def',auto:true}];
  B.giveOrder(v,{type:'move',x:L.x+40,y:L.y+120,post:'def'},false);
  ok(b.orders.length===1&&b.orders[0].type==='repair','under 30 % the repair stays');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

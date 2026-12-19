// Code review 19 dec. Issue 222: a VARG under 30 % that seeks out a BÄVER for a field repair keeps its queue behind the repair, as the way
// through goRtb and the turn to a BÄVER on the way to service do; the queue was overwritten and the VARG stood without orders after the repair.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(9163,'framskjutet');const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;G.units=[];G.enemies=[];
const L=G.relays[0],put=(k,x,y)=>{const u=B.makeUnit(k,x,y);G.units.push(u);return u;};
const open=(x,y)=>{for(let d=0;d<300;d+=6)for(let k=0;k<12;k++){const a=k*Math.PI/6,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(B.passLand(B.cellIdx(px,py))&&!B.onDeck(px,py))return{x:px,y:py};}return null;};
const pv=open(L.x+40,L.y),pb=open(L.x+40,L.y+100),v=put('tank',pv.x,pv.y),b=put('eng',pb.x,pb.y);
const q=[{type:'move',x:L.x+200,y:L.y,post:'def'},{type:'move',x:L.x+250,y:L.y+50,post:'off'},{type:'move',x:L.x+300,y:L.y,post:'def'}];
v.orders=q.slice();v.hp=v.maxhp*.2;v.lastHit=G.time-10;
B.step(.05);
ok(v.orders[0]&&v.orders[0].toRep===b.id,'the VARG under 30 % heads for BÄVER');
ok(q.every(o=>v.orders.includes(o)),'and keeps its three queued orders behind it ('+(v.orders.length-1)+' left)');
let mended=false;for(let i=0;i<20*120&&!(mended&&!v.awaitRep);i++){B.step(.05);if(v.awaitRep)mended=true;}
ok(mended&&!v.awaitRep&&v.hp>v.maxhp*.5,'BÄVER mends it ('+Math.round(v.hp/v.maxhp*100)+' %)');
ok(v.orders.length===3&&v.orders[0]===q[0],'and after the repair it goes on with its queue ('+v.orders.length+' orders)');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

// Code review 19 dec. Issue 233: a unit recycled at Birka is dead to the orders of others. recycle took it out of G.units without u.dead,
// and every order that names a unit asks .dead: a HÖK kept escorting it, BÄVER kept driving to mend it, and its MUS the same.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const run=s=>{for(let i=0;i<s*20;i++)B.step(.05);};
B.newGame(1234);const G=B.G;G.running=true;G.netAll=true;for(const e of G.enemies)e.dead=true;run(.2);
const C=B.CARRIER,L=G.relays[0],v=B.makeUnit('tank',C.x,C.y),m=B.makeUnit('mus',C.x,C.y),b=B.makeUnit('eng',L.x,L.y);G.units.push(v,m,b);
m.owner=v.id;v.musId=m.id;m.carried=v.id;
const v2=B.makeUnit('tank',C.x+300,C.y);G.units.push(v2);const h=B.makeUnit('drone',C.x+200,C.y);G.units.push(h);
v.x=C.x;v.y=C.y;v.hp=v.maxhp*.5;
h.orders=[{type:'follow',unit:v,escort:true,group:[v.id,v2.id],post:'def'}];h.mission=h.orders[0];
b.orders=[{type:'repair',unit:v,post:'def'}];
const aboard=!!m&&m.carried===v.id;
B.recycle([v]);
ok(!G.units.includes(v)&&v.dead===true,'the recycled VARG is gone and dead');
ok(aboard&&m.dead===true,'and its MUS aboard too');
run(1);
ok(!b.orders.some(o=>o.type==='repair'&&o.unit===v),'BÄVER drops the repair of the recycled VARG');
ok(h.orders[0]&&h.orders[0].unit===v2,'the HÖK escorts the next one in the group ('+(h.orders[0]&&h.orders[0].unit&&h.orders[0].unit.name)+')');
{const l=G.log.find(x=>x.uid===h.id&&/Eskorterar nu/.test(x.text));ok(!!l&&!/förlorat/.test(l.text)&&l.text.includes(v.name+' återvunnen'),'and says the VARG was recycled, not lost: '+(l&&l.text));}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

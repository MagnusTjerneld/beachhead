// Code review 19 dec. Issue 227: a hidden point was reported by netOf(u) while an enemy is reported by contact (contactOf, with the net's
// hysteresis, KNOW), and one seen out of contact was forgotten. So a unit just come into the net reported a hidden point two seconds before
// the enemy beside it, and a point seen out there was never reported. Now points follow the enemy's rule: through contact, and kept (u.pendR)
// until the unit is back in contact.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
B.newGame(2024);const G=B.G;G.running=true;G.netAll=true;G.enemies=[];B.LOS.on=false;B.KNOW.on=true;
const r=G.relays.find(x=>!x.captured&&x.type!=='radar');r.hid=true;r.seen=false;
const v=B.makeUnit('tank',r.x+30,r.y);v.orders=[];G.units=[v];
// just come into the net: not in contact yet
v.cont=false;v.inT=0;v.outT=0;B.step(.05);
ok(!r.seen&&v.pendR&&v.pendR[r.id]!=null,'seen while not yet in contact: kept by the unit, not reported ('+r.id+')');
const n0=G.log.length;let t=0;while(!r.seen&&t<5){B.step(.05);t+=.05;}
ok(r.seen&&t>=B.KNOW.back-.1,'reported when contact comes back after '+t.toFixed(2)+' s');
ok(G.log.slice(0,G.log.length-n0).some(l=>/sett av .* utanför ledningsnätet/.test(l.text||'')&&l.text.indexOf(r.id)>=0),'the log says it was seen out of contact');
ok(!v.pendR,'and the unit\'s list is emptied');
// in contact from the start: at once
r.seen=false;v.cont=true;B.step(.05);ok(r.seen,'in contact: reported at once');
done();

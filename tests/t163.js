// Code review 19 dec. Issue 221: a carried unit has the contact of whoever carries it. A MUS that saw a bunker out of the net and drove back
// into its VARG reported at once, though the VARG had no contact either; what it saw is reported when the VARG is back in the net.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(1264);const G=B.G;G.running=true;G.netAll=false;G.units=[];
const e=G.enemies.find(x=>!x.dead);e.seen=false;
const v=B.makeUnit('tank',e.x+300,e.y),m=B.makeUnit('mus',v.x,v.y);m.owner=v.id;v.musId=m.id;m.carried=v.id;G.units.push(v,m);
v.cont=false;v.inT=v.outT=0;m.cont=false;m.pend={[e.id]:{x:e.x,y:e.y,t:G.time}};
B.contactTick(.1);
ok(m.cont===false&&!e.seen,'the MUS aboard a VARG out of contact does not report what it saw');
v.cont=true;B.contactTick(.1);
ok(m.cont===true&&e.seen===true,'it reports when its VARG is in contact');
const k=B.makeKrok?B.makeKrok():null;
if(k){const w=B.makeUnit('tank',e.x+300,e.y+40);w.cont=false;w.pend={[e.id]:{x:e.x,y:e.y,t:G.time+1}};w.carried=k.id;G.kroks.push(k);G.units.push(w);e.seen=false;
  B.contactTick(.1);ok(w.cont===true&&e.seen===true,'a load under a KROK is in contact, as before');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

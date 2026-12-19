// Issue 247: small things in the captain. C.hist kept a destroyed unit's history for ever (the dead check stood before the age check, in
// capReadV2 and capRead), so obsState ran on it every second; and the window for how long a sent troop counts was 120 s from the send in two
// places, where capHold keeps it RETAKE.hold s from its arrival.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(1264);const G=B.G;G.running=true;B.step(.05);const C=G.eCap;C.hist.clear();
ok(!!C&&B.CAP.on,'the captain is on');
const post=G.enemies.find(e=>!e.dead&&!e.mobile);
const v=B.makeUnit('tank',post.x+100,post.y);v.id='X9';G.units.push(v);
G.eRep=new Map();G.eRep.set(post.id+'|X9',[{t:0,x:v.x,y:v.y,k:'tank',hp:v.hp,by:post.id,bys:[post.id]}]);
G.time=B.CAP.fixLag+1;B.capRead(C);G.eRep=new Map();
ok(C.hist.has('X9')&&C.seen.has('X9'),'the captain has the VARG in his picture');
v.dead=true;G.time=B.CAP.keep+B.CAP.fixLag+5;B.capRead(C);
ok(!C.seen.has('X9'),'dead, it is out of the picture');
ok(!C.hist.has('X9'),'and its history is let go when it has aged out, as for a living unit');
const src=require('fs').readFileSync(__dirname+'/../index.html','utf8');
ok(!/G\.time-e\.capT<120/.test(src),'no window of 120 s from the send for the sent troops');
ok((src.match(/e\.capTo===(m\.z|z\.i)&&G\.time-\(e\.capArr\?\?e\.capT\)<RETAKE\.hold/g)||[]).length===2,'both counts use capHold\'s window, RETAKE.hold s from the arrival');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

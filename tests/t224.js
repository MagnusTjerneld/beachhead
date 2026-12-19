// Issue 243: the air defence's flight and new place, and the retaking's break, read only what the enemy sees. The flight from a vehicle within
// 150 m needs a line of sight to it (sees); startScoot's place away from the player is reckoned from the units it sees and those in the
// captain's picture, not from every unit; and the countdown at a taken station is broken only by a ground unit an arrived team sees, not by
// an aircraft over it or a unit behind the ground.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
B.newGame(4711);const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.krokAuto=false;
const aa=G.enemies.find(e=>e.kind==='aa');G.enemies=[aa];G.units=[];if(G.eCap)G.eCap.seen=new Map();
aa.seen=false;aa.sc=null;aa.firedHere=false;aa.scootEnd=-99;aa.px=aa.x;aa.py=aa.y;
B.LOS.on=true;
/* a spot round o at r0 to r1 m that o does (want) or does not see, on land a vehicle can stand on */
const spot=(o,r0,r1,want)=>{for(let r=r0;r<=r1;r+=5)for(let k=0;k<72;k++){const a=k/72*Math.PI*2,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;if(!B.passTank(B.cellIdx(x,y)))continue;
  const u=B.makeUnit('tank',x,y);u.id='P'+r+'_'+k;if(B.sees(o,u)===want)return{x,y};}return null;};
// 1. the flight
const hid=spot(aa,90,140,false),open=spot(aa,90,140,true);
ok(!!hid&&!!open,'a spot behind the ground and one in the open within 150 m of the air defence');
const v=B.makeUnit('tank',hid.x,hid.y);v.id='V1';v.orders=[];v.hold=true;G.units.push(v);
for(let i=0;i<60;i++)B.step(.05);
ok(!aa.sc,'no flight from a VARG behind the ground ('+Math.round(D(v,aa))+' m)');
v.x=open.x;v.y=open.y;v.path=null;for(let i=0;i<20;i++)B.step(.05);
ok(!!aa.sc,'it flees from one it sees ('+Math.round(D(v,aa))+' m)');
// 2. the new place: away from what it sees, not from a unit it does not see
const ends=n=>{const r=[];for(let k=0;k<n;k++){aa.sc=null;if(B.startScoot(aa))r.push(aa.sc.path[aa.sc.path.length-1]);}aa.sc=null;return r;};
G.enemies=[aa];aa.x=aa.px;aa.y=aa.py;v.x=hid.x;v.y=hid.y;if(G.eCap)G.eCap.seen=new Map();
const avg=a=>a.reduce((s,p)=>s+D(p,v),0)/Math.max(1,a.length);
const unseen=avg(ends(40));B.LOS.on=false;const seen=avg(ends(40));B.LOS.on=true;
ok(seen>unseen+15,'the new place keeps away from a VARG it sees ('+Math.round(seen)+' m), not from one it does not ('+Math.round(unseen)+' m)');
// 3. the retaking
G.units=[];const ri=G.relays.findIndex(r=>!B.RETAKE.keep.includes(r.type));const r=G.relays[ri];r.captured=true;r.rt=0;
const f=B.makeEnemy({id:'K1',kind:'tank',x:r.x+20,y:r.y});f.capTo=ri;f.capArr=0;f.seen=false;G.enemies=[f];
const C=G.eCap||{stat:{},log:[],q:new Map(),seen:new Map()};
const tick=s=>{for(let t=0;t<s;t+=.05)B.capRetake(C,.05);};
const sp=B.makeUnit('scout',r.x-30,r.y);sp.id='S1';sp.air=true;G.units.push(sp);
tick(B.RETAKE.t+1);ok(!r.captured,'a GETING over the station does not hold it');
r.captured=true;r.rt=0;G.units=[];
const hidR=spot(f,40,140,false);ok(!!hidR&&D(hidR,r)<=B.CAP.nearR,'a spot near the station the team does not see');
if(hidR){const w=B.makeUnit('tank',hidR.x,hidR.y);w.id='V2';G.units.push(w);tick(B.RETAKE.t+1);ok(!r.captured,'nor a VARG the team does not see ('+Math.round(D(w,r))+' m from it)');
  r.captured=true;r.rt=0;B.LOS.on=false;tick(B.RETAKE.t+1);ok(r.captured,'a VARG it sees holds the station');B.LOS.on=true;}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

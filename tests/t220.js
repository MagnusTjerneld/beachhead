// Issue 300 (Magnus 19 dec): a VARG waiting on a spotter that is there but does not see the target (it has left the place) goes closer to see
// for itself SPOT_WAIT s after the spotter is there. Before, spotterFor zeroed the wait as long as the spotting order stood, and the VARG
// stood "I position, väntar på spaning" for ever (also the deadlock in the comment on issue 229).
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const run=(G,sec)=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++)B.step(.05);};
B.newGame(5756);const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;G.units=[];G.enemies=[];
let L=null;for(let i=0;i<5000&&!L;i++){const x=600+Math.random()*1800,y=600+Math.random()*1800,land=(a,b)=>B.passLand(B.cellIdx(a,b));
  if(!land(x,y)||!land(x-130,y)||!land(x-60,y)||!land(x-30,y)||G.relays.some(r=>Math.hypot(r.x-x,r.y-y)<150))continue;L={x,y};}
/* a camouflaged team last seen at L, now 400 m away where no one sees it */
const e=B.makeEnemy({id:'I9',kind:'inf',x:L.x+400,y:L.y});e.camo=true;G.enemies.push(e);e.seen=true;e.lx=L.x;e.ly=L.y;e.shown=false;e.visibleNow=false;
const v=B.makeUnit('tank',L.x-130,L.y),h=B.makeUnit('drone',L.x-60,L.y+10);v.id='V1';h.id='H1';G.units.push(v,h);
v.orders=[{type:'attack',enemy:e,post:'def'}];
h.orders=[{type:'obs',x:L.x-40,y:L.y,post:'def',spotFor:e,spotWho:'V1',orbR:5}];
ok(B.spotterFor(e)===h,'the HÖK spots for the VARG');
run(G,5);ok(Math.hypot(h.x-e.lx,h.y-e.ly)<=B.airSeeR(h,e),'the HÖK is there ('+Math.round(Math.hypot(h.x-e.lx,h.y-e.ly))+' m from the place)');
ok(!G.log.some(l=>l.uid==='V1'&&/Går närmare/.test(l.text)),'the VARG waits at first ('+v.state+')');
run(G,10);ok(!G.log.some(l=>l.uid==='V1'&&/Går närmare/.test(l.text)),'and still 10 s later');
run(G,(B.SPOT_WAIT??20)+5);
ok(G.log.some(l=>l.uid==='V1'&&/Går närmare för att se själv/.test(l.text)),'then it goes closer to see for itself ('+v.state+')');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

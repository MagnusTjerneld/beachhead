// saved games (19 okt, issue 56): a save of the whole state as a graph, put back over a freshly built island, gives the same game:
// units, enemies, orders pointing at the same enemies and points, an order that is also a unit's mission still one object, the
// island's grid as it stood, and the game goes on from there
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(7341);let G=B.G;G.running=true;G.netAll=true;
const L=G.relays[0],t=B.makeUnit('tank',G.units[0].x+30,G.units[0].y),e=G.units.find(u=>u.kind==='eng');G.units.push(t);
const foe=G.enemies.filter(x=>!x.dead).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y))[0];
B.giveOrder(t,{type:'attack',enemy:foe,post:'off'},false);B.giveOrder(e,{type:'capture',relay:L,post:'def'},false,'mission');
for(let i=0;i<60*20;i++)B.step(.05);
const st=B.G.structs.find(s=>!s.dead);B.killStruct(st,t,'demolish');for(let i=0;i<20;i++)B.step(.05);
/* a unit whose order is its mission, the same object */
const m=B.makeUnit('eng',e.x+5,e.y);G.units.push(m);const mo={type:'capture',relay:L,post:'def'};m.mission=mo;m.orders=[mo];
G=B.G;const sv=JSON.parse(JSON.stringify(B.saveState())),size=JSON.stringify(sv).length;
const snap=g=>({time:g.time,res:Math.round(g.res),units:g.units.map(u=>u.id+':'+Math.round(u.x)+','+Math.round(u.y)+':'+Math.round(u.hp)).join(' '),enemies:g.enemies.filter(x=>!x.dead).length,known:g.known.reduce((a,b)=>a+b,0),wrecks:g.wrecks.length});
const before=snap(G),grid0=Array.from(B.W.grid).join(''),te=G.units.find(u=>u.id===t.id),missionSame=e.orders[0]===e.mission;
ok(size<4e6,'a save is '+Math.round(size/1024)+' kB');
B.newGame(1490);B.newGame(7341);ok(B.G.time===0,'(a fresh game in between)');
B.applySave(sv);G=B.G;const after=snap(G);
ok(JSON.stringify(before)===JSON.stringify(after),'the state comes back: '+JSON.stringify(after).slice(0,160));
ok(Array.from(B.W.grid).join('')===grid0,'the island\'s grid as it stood (the torn-down building open)');
const t2=G.units.find(u=>u.id===t.id),e2=G.units.find(u=>u.id===e.id);
const o=t2.orders[0];ok(!o||o.type!=='attack'||G.enemies.includes(o.enemy),'an attack order points at an enemy of the loaded game'+(o?' ('+o.type+')':''));
const m2=G.units.find(u=>u.id===m.id);ok(m2.orders[0]===m2.mission&&G.relays.includes(m2.mission.relay),'an order that is also the mission of the unit is still one object, at the loaded point');
ok(G.enemies.every(x=>!x.tgtU||G.units.includes(x.tgtU)||G.kroks.includes(x.tgtU)),'the enemies\' targets are units of the loaded game');
let err=null;try{for(let i=0;i<60*20;i++)B.step(.05);}catch(x){err=x;}
ok(!err&&G.time>before.time+59,'and the game goes on for a minute ('+(err?err.message:Math.round(G.time)+' s')+')');
/* issue 305: the fields of G are what a save holds, and a save of another layout must not load as this one. The names below (G's keys after
   newGame, and every G.x the source assigns) belong to SAVE.ver; a change to G without a new SAVE.ver fails here. When it fails: raise
   SAVE.ver in index.html (with a line in its comment), and write the new version and the names printed here into GFIELDS */
const GFIELDS={ver:10,names:'activeView assault barriers beach box briefFirst briefWas bu3 build buildAt cam camDeadT camDown camOrb camZoom colorIdx cont count coverTold ctrl ctrlMark ctrlSel ddead doc doy drag eCap eRep enemies failed fbuild feed2 feed2T fires firing followMe fx gHot gaddaDown gaddaFired getingSpent grpN gyaw harbor helpWas hokDown ju3 known knownHi knownV krokAuto krokMsg krokN krokQ kroks kt kustIsle kustWhy landPct late lock lockN lockV log lostValue masts mineT mines misBat misCrew misCrewU misGot misLimit misRing misW mission mlook netAll netShip newC nextId nextW over overrides pads paused pings pitch power ramp reachAll relays res resumedAt running salvaged salvagedOwn scen seed sel selIds selK speed spotSaid start structs svcSpent testfall tfPing tfWreck time tl tod tver units unitsLost unlockFx wingOrd wings wrecks'};
{B.newGame(7341);const src=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),names=new Set(Object.keys(B.G));
  for(const m of src.matchAll(/\bG\.([A-Za-z_$][\w$]*)\s*(?:=(?!=)|\+=|-=|\|\|=|\?\?=)/g))names.add(m[1]);
  const now=[...names].sort().join(' '),was=new Set(GFIELDS.names.split(' ')),nw=new Set(now.split(' ')),ver=+String(B.saveState().ver).replace(/^s/,'')/* GAME_VER is 's'+SAVE.ver */;
  const diff=[...nw].filter(n=>!was.has(n)).map(n=>'+'+n).concat([...was].filter(n=>!nw.has(n)).map(n=>'-'+n)).join(' ');
  ok(ver===GFIELDS.ver&&!diff,ver!==GFIELDS.ver?'SAVE.ver is '+ver+' but the list of G\'s fields is for '+GFIELDS.ver+': write the version and these names into GFIELDS: '+now
    :diff?'G\'s fields changed ('+diff+') with SAVE.ver still '+ver+': raise SAVE.ver and write these names into GFIELDS: '+now:'G\'s fields are those of SAVE.ver '+ver+' ('+nw.size+' names)');}
console.log(fail?fail+' FAILED':'all passed');process.exit(fail?1:0);

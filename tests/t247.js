// Issue 317, the leaks listed there: besides the flight paths, everything the player's side plans around knew at once that an enemy
// had died where none of ours saw it. KROK's warning under manual control, salvage (wreckSafe, wreckWhy, krokPick and the hidden wreck),
// the ground threats (threatAt, groundThreat, the ground routes, firing spots), HÖK's landing (landThreat) and GÄDDA (gaddaFoes) now
// treat it as alive where the chart still has it until its death is known (deadKnown), through kSeen and kFoes.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
B.newGame(1185);const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.enemies=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=true;
const p={x:1200,y:1200};
const e=B.makeEnemy({id:'BU7',kind:'turret',x:p.x,y:p.y});G.enemies.push(e);e.seen=true;e.lx=e.x;e.ly=e.y;e.lhp=e.hp;e.shown=false;
const a=B.makeEnemy({id:'LV7',kind:'aa',x:p.x+40,y:p.y});G.enemies.push(a);a.seen=true;a.lx=a.x;a.ly=a.y;a.lhp=a.hp;a.shown=false;
const gm=()=>B.groundThreat()[B.cellIdx(p.x,p.y)];
ok(!!B.threatAt(p.x+20,p.y)&&!!gm(),'alive and known: a ground threat where it stands');
ok(B.gaddaFoes().some(f=>f.id==='BU7'),'alive and known: one of GÄDDA\'s foes');
ok(!!B.landThreat(p.x+20,p.y),'alive and known: HÖK does not land beside it');
B.killEnemy(e,null);B.killEnemy(a,null);
ok(e.dead&&B.deadHid(e)&&B.deadHid(a),'both die unseen and stay on the chart');
ok(!!B.threatAt(p.x+20,p.y)&&!!gm(),'unknown death: still a ground threat (threatAt, groundThreat)');
const gf=B.gaddaFoes().find(f=>f.id==='BU7');
ok(!!gf&&gf.lx===e.ghost.x&&gf.hp>0,'unknown death: still one of GÄDDA\'s foes, at the chart\'s place with its last reported hull');
ok(!!B.landThreat(p.x+20,p.y),'unknown death: HÖK still does not land beside it');
const w=G.wrecks.find(x=>x.of===e);
ok(!!w&&B.wreckHid(w),'its wreck is hidden until the death is known');
ok(!B.wreckSafe({x:p.x+60,y:p.y}),'a pile beside the air defence that died unseen is not safe to fetch');
const k=G.kroks[0];k.orders=[];
ok(B.krokPick(k)!==w,'KROK\'s automatic salvage does not pick the hidden wreck');
B.deadKnown(e,null);B.deadKnown(a,null);
ok(!B.threatAt(p.x+20,p.y)&&!gm(),'known dead: no longer a ground threat');
ok(!B.gaddaFoes().some(f=>f.id==='BU7')&&!B.landThreat(p.x+20,p.y),'known dead: not GÄDDA\'s foe, HÖK may land');
ok(!B.wreckHid(w),'known dead: the wreck shows');
// one never seen that dies is no threat at any time, as before
const f=B.makeEnemy({id:'BU6',kind:'turret',x:p.x,y:p.y+400});G.enemies.push(f);f.seen=false;f.shown=false;
B.killEnemy(f,null);ok(!B.threatAt(f.x,f.y)&&!B.kSeen(f),'one never seen that died unseen is no threat (we never knew it)');
done();

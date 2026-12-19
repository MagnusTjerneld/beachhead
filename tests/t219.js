// Issue 237 (Magnus 19 dec): the eyes on the target that stretch a HÖK's robot ROCKET_EXT further must reach command (contactOf) or the HÖK they
// guide, directly (P2P) within EYES_P2P m. A GETING out of contact far from the HÖK no longer counts; one within the link of the HÖK does, and
// one in contact does at any distance.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
B.newGame(2024);const G=B.G;G.running=true;G.netAll=true;G.units=[];G.enemies=[];B.LOS.on=false;
const x=1200,y=1200,P=B.EYES_P2P;
ok(P>0,'EYES_P2P is '+P+' m');
const e=B.makeEnemy({id:'XP',kind:'tank',x,y});e.visibleNow=true;e.seen=true;G.enemies.push(e);
const g=B.makeUnit('scout',x-60,y);g.high=false;
const h=B.makeUnit('drone',x-60-P-40,y);G.units.push(h,g);
g.cont=false;ok(B.eyesOn(e,h)===false,'a GETING out of contact '+Math.round(Math.hypot(g.x-h.x,g.y-h.y))+' m from the HÖK: no eyes on the target');
ok(B.reachR(h,e)===h.range,'and the robot reaches '+B.reachR(h,e)+' m');
h.x=x-60-P+40;ok(B.eyesOn(e,h)===true,'out of contact but '+Math.round(Math.hypot(g.x-h.x,g.y-h.y))+' m from the HÖK it talks to it directly');
h.x=x-60-P-40;g.cont=true;ok(B.eyesOn(e,h)===true,'in contact with command it counts at any distance');
done();

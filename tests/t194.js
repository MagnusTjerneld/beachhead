// Code review 19 dec. Issue 237: a HÖK reaches ROCKET_EXT further at a target another kind of unit has eyes on (eyesOn), but eyesOn asked only
// the distance: not the line of sight, not cover (a team in a wood is seen from the air only within HIDE_AIR). Now it asks the sight rule itself
// (canSee, shared with step). Whether the eyes must also be in contact is a question on the issue.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
B.newGame(2024);const G=B.G;G.running=true;G.netAll=true;G.units=[];G.enemies=[];B.LOS.on=false;
const x=1200,y=1200,h=B.makeUnit('drone',x-200,y);G.units.push(h);
const e=B.makeEnemy({id:'XP',kind:'at',x,y});e.camo=true;e.inCover=true;e.visibleNow=true;G.enemies.push(e);
const g=B.makeUnit('scout',x-100,y);g.high=false;g.alt=30;G.units.push(g);
ok(g.vision>100,'a low GETING sees '+g.vision+' m in the open');
ok(B.eyesOn(e,h)===false,'a team in cover 100 m from a low GETING: no eyes on it (HIDE_AIR)');
g.x=x-30;ok(B.eyesOn(e,h)===true,'at 30 m it has eyes on it');
e.inCover=false;e.camo=false;g.x=x-100;ok(B.eyesOn(e,h)===true,'in the open at 100 m too');
// the line of sight: a VARG 55 m off whose sight line is blocked (a ridge; set in sees' cache) has no eyes on it
B.LOS.on=true;
{const v=B.makeUnit('tank',x-55,y);G.units=[h,v];B.LOS.g=G;B.LOS.c.set(v.id+'|'+e.id,{t:G.time,x:v.x,y:v.y,bx:e.x,by:e.y,v:false});
  ok(B.eyesOn(e,h)===false,'a VARG 55 m off behind a ridge: no eyes on it');
  B.LOS.c.set(v.id+'|'+e.id,{t:G.time,x:v.x,y:v.y,bx:e.x,by:e.y,v:true});ok(B.eyesOn(e,h)===true,'with the sight line clear it has');}
B.LOS.on=false;
done();

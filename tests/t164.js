// Code review 19 dec. Issue 240: behind a bunker's embrasure the same filters hold as in front: a MUS is seen at ROVER.seeFixed m at most,
// a high GETING not at all without radar. The check behind came before them, so a bunker saw both within TURRET.backSee m on its blind side,
// turned round and reported, though in front it saw the MUS only at 40 m and the GETING never.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const PI=Math.PI;
B.newGame(1185);const G=B.G;G.running=true;B.LOS.on=false;
const e=G.enemies.find(q=>q.kind==='turret'&&!q.coast&&q.cone&&!q.radar);
ok(!!e,'a bunker with a cone and no radar on 1185');
G.enemies=[e];G.units.length=0;
const at=(a,r)=>({x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r});
function behind(kind,r,set){G.units.length=0;const p=at(e.face+PI,r),u=B.makeUnit(kind,p.x,p.y);if(set)set(u);G.units.push(u);
  e.aim=e.face;e.cone=B.coneOf(e.face,B.TURRET.arc);e.alert=null;e.tgtU=null;e.shT=0;G.eRep=new Map();B.updateEnemy(e,.05);
  return{alert:!!e.alert,rep:[...G.eRep.keys()].some(k=>k.endsWith('|'+u.id))};}
const lim=B.ROVER.seeFixed;
let r=behind('tank',B.TURRET.backSee-10);ok(r.alert,'a VARG '+(B.TURRET.backSee-10)+' m behind it is seen, as before');
r=behind('mus',lim+10);ok(!r.alert&&!r.rep,'a MUS '+(lim+10)+' m behind it is not seen (in front it is seen at '+lim+' m)');
r=behind('mus',lim-10);ok(r.alert,'a MUS '+(lim-10)+' m behind it is');
r=behind('scout',30,u=>{u.high=true;u.ga=B.GETING.hi;});ok(!r.alert&&!r.rep,'a high GETING 30 m behind it is not seen by a bunker without radar');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

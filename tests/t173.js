// Code review 19 dec. Issue 230: two of tankCombat's fire paths did not ask for a free line of sight: a VARG on its way back (u.rtb) and the
// wing firing on the target the driver marked (markOf). Both shot through a ridge as soon as someone else saw the target. Now both ask sees().
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G,pair=null;
for(const seed of [3402,1264,6795,9052]){B.newGame(seed);G=B.G;G.running=true;G.units=[];B.LOS.on=true;
  const land=(x,y)=>B.passLand(B.cellIdx(x,y));
  for(let i=0;i<4000&&!pair;i++){const x=(Math.random()-.5)*2400,y=(Math.random()-.5)*2400;if(!land(x,y))continue;
    const a=Math.random()*Math.PI*2,d=70+Math.random()*50,ex=x+Math.cos(a)*d,ey=y+Math.sin(a)*d;if(!land(ex,ey))continue;
    const u=B.makeUnit('tank',x,y),e=B.makeEnemy({id:'X1',kind:'inf',x:ex,y:ey});u.id='U1';
    if(d<u.range&&!B.sees(u,e)&&!B.sees(e,u))pair={u,e};}
  if(pair)break;}
ok(!!pair,'a VARG and an enemy within range with a ridge between them');
if(pair){const {u,e}=pair;G.units=[u];G.enemies=[e];e.visibleNow=true;e.seen=true;e.lx=e.x;e.ly=e.y;
  const run=()=>{u.target=null;B.tankCombat(u,.05,'def');return u.target;};
  u.rtb=true;u.orders=[];ok(run()!==e,'on its way back it does not fire at an enemy it cannot see');
  B.LOS.on=false;ok(run()===e,'(with the line of sight off it does, so the target is otherwise valid)');B.LOS.on=true;
  u.rtb=false;u.orders=[{type:'move',x:u.x,y:u.y,me:1}];G.ctrlMark={e,t:G.time};
  ok(run()!==e,'the wing does not fire at the driver\'s mark through the ridge');
  B.LOS.on=false;ok(run()===e,'(with the line of sight off it does)');B.LOS.on=true;}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

// Issue 230 (Magnus 19 dec): manual fire needs a free line of sight too. aimTarget (and so manualFire and HÖK's droneRocket) does not take a
// target behind a ridge; no shot goes, and the driver is told "Inget fritt skottfält", once as long as he keeps trying (hysteresis).
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G;
/* a unit of the kind and an enemy within its range with the ground between them */
function find(kind,dmin,dmax){
  for(const seed of [3402,1264,6795,9052,2024,5555]){B.newGame(seed);G=B.G;G.running=true;G.units=[];G.enemies=[];B.LOS.on=true;
    const land=(x,y)=>B.passLand(B.cellIdx(x,y));
    for(let i=0;i<6000;i++){const x=(Math.random()-.5)*2400,y=(Math.random()-.5)*2400;if(!land(x,y))continue;
      const a=Math.random()*Math.PI*2,d=dmin+Math.random()*(dmax-dmin),ex=x+Math.cos(a)*d,ey=y+Math.sin(a)*d;if(!land(ex,ey))continue;
      const u=B.makeUnit(kind,x,y),e=B.makeEnemy({id:'X1',kind:'inf',x:ex,y:ey});u.id='U1';
      if(!B.sees(u,e)){G.units=[u];G.enemies=[e];e.visibleNow=true;e.seen=true;e.lx=e.x;e.ly=e.y;u.turret=u.heading=a;return{u,e};}}}
  return null;}
const blocked=n=>G.log.filter(l=>l.uid==='U1'&&/Inget fritt skottfält/.test(l.text)).length;

// 1. VARG: the cannon
{const p=find('tank',50,110);ok(!!p,'a VARG and an enemy within range with a ridge between them');
  if(p){const {u,e}=p;
    ok(B.aimTarget(u)===null&&u.aimBlocked===e,'the sight does not take the enemy behind the ridge, and keeps it as the reason');
    u.cd=0;const hp=e.hp,fx=G.fx.length;B.manualFire(u);
    ok(u.cd<=0&&G.fx.length===fx,'no shot goes');ok(blocked()===1,'the driver is told why ('+(G.log[0]&&G.log[0].text)+')');
    for(let i=0;i<20;i++){G.time+=.25;B.manualFire(u);}ok(blocked()===1,'not again while he keeps trying');
    G.time+=10;B.manualFire(u);ok(blocked()===2,'again after a pause');
    B.LOS.on=false;ok(B.aimTarget(u)===e,'(with the line of sight off the sight takes it, so the target is otherwise valid)');
    u.cd=0;B.manualFire(u);ok(u.cd>0,'(and the cannon fires)');B.LOS.on=true;}}
// 2. HÖK: the robot
{const p=find('drone',50,110);ok(!!p,'a HÖK and an enemy within range with the ground between them');
  if(p){const {u,e}=p;u.ammo=u.maxAmmo;u.cd=0;const a0=u.ammo;B.droneRocket(u);
    ok(u.ammo===a0,'no robot goes');ok(blocked()===1,'the pilot is told why');
    B.LOS.on=false;B.droneRocket(u);ok(u.ammo===a0-1,'(with the line of sight off it fires)');B.LOS.on=true;}}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

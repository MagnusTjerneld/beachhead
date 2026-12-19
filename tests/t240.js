// Issue 310 (Magnus 20 dec): en VARG på väg hem som redan står inom räckhåll för det hot raka vägen går genom, och som beskjuts,
// väntar inte 5 s på stället utan kör ut direkt ur räckhållet. Utan beskjutning väntar den som förut (t132).
global.performance={now:()=>Date.now()};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const run=(n,f)=>{for(let i=0;i<n;i++){B.step(.05);if(f&&f())return i;}return n;};
const Lp=p=>{let t=0;for(let i=1;i<p.length;i++)t+=Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y);return t;};
function setup(){B.newGame(2929);const G=B.G;G.running=true;G.known.fill(0);G.knownV++;G.mines=[];
  const C=B.CARRIER,f=G.enemies.find(q=>!q.dead&&q.canGround);let u=null,pl=null;
  for(let k=0;k<400&&!u;k++){const x=200+(k*397)%1800,y=200+(k*613)%1800;if(B.W.grid[B.cellIdx(x,y)]!==3)continue;const d=Math.hypot(x-C.x,y-C.y);if(d<400||d>800)continue;
    const p=B.astar(x,y,C.x,C.y,B.passTank,()=>1);if(p&&p.length>4&&Lp([{x,y},...p])<d*1.3){u=B.makeUnit('tank',x,y);pl=p;}}
  if(!u)return null;
  /* the gun a quarter along the way, reaching 300 m past the VARG, so that no spot within escapePt's 220 m is out of reach and goRtb gives no way out (o.via): before, it waited 5 s at a time on the spot ("Väntar: raka vägen") */
  const m=pl[pl.length>>2];f.x=f.lx=m.x;f.y=f.ly=m.y;f.range=Math.hypot(m.x-u.x,m.y-u.y)+300;
  for(const g of G.enemies)if(g!==f)g.dead=true;f.seen=true;f.mobile=false;f.canMove=false;
  G.units.push(u);u.hp=u.maxhp*.3;return {G,u,f};}
{const s=setup();ok(!!s,'a VARG in reach of a known gun on the way to Birka');
  if(s){const {G,u,f}=s;B.goRtb(u,'Svåra skador.');ok(!u.orders[0].via,'(no spot out of reach near by)');const x0=u.x,y0=u.y;
    /* hit every step, as the gun would */
    const hit=()=>{u.lastHit=G.time;u.hitBy[f.id]=G.time;};/* the gun's real shots may land too: the hull is held at 30 % so it lives */
    let waited=0,outT=null;
    for(let i=0;i<200;i++){if(Math.hypot(u.x-f.lx,u.y-f.ly)<f.range)hit();u.hp=Math.max(u.hp,u.maxhp*.3);B.step(.05);if(outT==null&&/^Väntar: raka vägen/.test(u.state||''))waited++;/* out of reach it may wait, as before */
      if(outT==null&&Math.hypot(u.x-f.lx,u.y-f.ly)>f.range)outT=i*.05;}
    ok(waited===0,'under fire it never waits on the spot ("Väntar: raka vägen"): '+waited+' steps');
    const mv=Math.hypot(u.x-x0,u.y-y0);ok(mv>40,'it drives on: '+Math.round(mv)+' m in 10 s');}}
{const s=setup();if(s){const {G,u,f}=s;u.lastHit=-99;f.cd=1e9;/* the gun holds its fire */B.goRtb(u,'Svåra skador.');const o=u.orders[0];o.via=null;
  run(100);ok(/^Väntar: raka vägen till/.test(u.state||''),'not under fire, it still waits and asks: '+u.state);}}
console.log(fail?fail+' FAIL':'all ok');process.exit(fail?1:0);

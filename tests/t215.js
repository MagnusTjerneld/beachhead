// Issue 225 (Magnus 19 dec): the mark on the chart of an enemy that can move fades from the time of the last report, not from the moment the
// enemy really moves, which no one has seen. Before, e.stale was set when the enemy's true position left the last seen one, so the mark began to
// fade the same second an unseen air defence drove off, and an enemy that stood still out of sight never faded.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const G=()=>B.G;
function fix(){B.newGame(2024,'fastning');G().running=true;G().units=[];const e=G().enemies.find(x=>x.kind==='tank'&&!x.dead)||G().enemies.find(x=>x.mobile&&!x.dead);
  for(const x of G().enemies)if(x!==e)x.dead=true;e.seen=true;e.lx=e.x;e.ly=e.y;e.repT=G().time;e.hold=true;e.hx=e.x;e.hy=e.y;e.route=null;e.march=null;return e;}
// 1. out of sight and standing still: the mark still fades from the report
{const e=fix(),t0=e.repT;for(let i=0;i<20*20;i++){e.x=e.lx;e.y=e.ly;B.step(.05);}
  ok(e.seen&&e.stale!=null&&Math.abs(e.stale-t0)<.2,'an enemy out of sight that has not moved fades from its last report (stale '+(e.stale==null?'none':e.stale.toFixed(1))+', report '+t0.toFixed(1)+')');}
// 2. it moves 20 s after the report: the fading still counts from the report, so the chart does not tell when it moved
{const e=fix(),t0=e.repT;for(let i=0;i<20*20;i++){e.x=e.lx;e.y=e.ly;B.step(.05);}e.x+=200;e.hx=e.x;for(let i=0;i<20;i++){e.x=e.lx+200;B.step(.05);}
  ok(e.stale!=null&&Math.abs(e.stale-t0)<.2,'it drives off 20 s later: the mark does not start over then ('+(e.stale==null?'none':(e.stale-t0).toFixed(1))+' s after the report)');}
process.exit(fail?1:0);

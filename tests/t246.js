// Issue 316: a patrol whose sight flickers (the target seen, lost, seen: issue 311) ran astar for its way back to the route at every loss.
// From the same cell to the same point of the same route within PATROL.bkT s it now takes the way it had (e.bk), and runs astar again only
// when it has moved to another cell, the route point is another, or the time is out. The patrol's behaviour is t243's.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
let G=null,e=null;
for(const sd of [5756,2024,3402,1264,9052]){B.newGame(sd);G=B.G;e=G.enemies.find(q=>q.patR&&q.patR.length>3&&q.mobile&&q.canGround&&q.kind!=='inf');if(e)break;}
ok(!!e,'a patrol with a route ('+(e&&e.id+' '+e.kind)+')');
if(e){G.running=true;G.netAll=true;G.mines=[];G.units=[];G.kroks.forEach(k=>{k.dead=true;});B.LOS.on=false;
  for(const f of G.enemies)if(f!==e)f.dead=true;
  const R=e.patR,q=R[R.length>>1],a=Math.atan2(R[(R.length>>1)+1].y-q.y,R[(R.length>>1)+1].x-q.x)+Math.PI/2;
  let p=null;for(const r of [60,-60,50,-50,70,-70]){const x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r;if(B.passLand(B.cellIdx(x,y))){p={x,y};break;}}
  ok(!!p,'a place 60 m off the route');
  if(p){e.x=p.x;e.y=p.y;e.offR=true;e.leash=1e4;e.hx=e.x;e.hy=e.y;e.march=null;e.alert=null;e.bk=null;
    B.patrolBack(e);const p0=e.march;ok(!!p0&&p0.length>0,'off its route: a way back (astar)');
    // the sight flickers: the target breaks the march (issue 311) and is lost again, three times, the patrol still in the same cell
    let same=0;for(let i=0;i<3;i++){e.march=null;e.mBack=null;e.offR=false;G.time+=.3;B.patrolBack(e);if(e.march===p0)same++;}
    ok(same===3,'lost again in the same cell: the same way, astar not run again ('+same+' of 3)');
    ok(e.mi===0&&e.mBack===p0,'and it marches it from the start as a way back (e.mBack, issue 311)');
    // moved to another cell: a new way
    e.march=null;e.x+=12;e.y+=12;if(!B.passLand(B.cellIdx(e.x,e.y))){e.x-=24;e.y-=24;}G.time+=.3;B.patrolBack(e);
    ok(!!e.march&&e.march!==p0,'in another cell it plans the way again');
    // the same cell after the time is out: a new way
    const p1=e.march;e.march=null;G.time+=B.PATROL.bkT+.1;B.patrolBack(e);
    ok(!!e.march&&e.march!==p1,'after '+B.PATROL.bkT+' s it plans the way again');}}
done();

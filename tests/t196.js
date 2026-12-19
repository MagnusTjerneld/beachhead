// Code review 19 dec. Issue 244: a patrol takes up its route again by patrolBack (astar beyond PATROL.back) when the captain's send or a march
// is over, since those set e.route to null. The chase and the alarm left e.route as it was, so afterwards the patrol walked with enemyStep
// straight at e.route[e.ri], which could lie behind water or a cliff. Now they mark e.offR, and the way back is patrolBack's.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
let found=null;
for(const sd of[2024,3402,1035,5555,9052,7670,4836]){B.newGame(sd);const G=B.G;
  for(const e of G.enemies){if(!e.pat||!e.patR||!e.mobile)continue;
    // a land cell 50 to 90 m from every point of its route, reached from the route over land
    for(let r=50;r<=90&&!found;r+=10)for(let a=0;a<6.28&&!found;a+=.3){const x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;
      if(!B.passLand(B.cellIdx(x,y)))continue;if(e.patR.some(p=>Math.hypot(p.x-x,p.y-y)<50))continue;
      const k=e.patR.reduce((b,p,i)=>Math.hypot(p.x-x,p.y-y)<Math.hypot(e.patR[b].x-x,e.patR[b].y-y)?i:b,0);
      const pth=B.astar(x,y,e.patR[k].x,e.patR[k].y,B.passLand,()=>1);if(pth&&pth.length)found={sd,e,x,y};}
    if(found)break;}
  if(found)break;}
ok(!!found,'a patrol with land off its route ('+(found&&('ö '+found.sd+' '+found.e.id))+')');
if(found){const G=B.G,e=found.e;G.units=[];G.running=true;for(const o of G.enemies)if(o!==e)o.dead=true;
  e.x=found.x;e.y=found.y;e.march=null;e.capTo=null;e.leash=1e4;
  // the alarm: it walks towards the sighting, off its route
  e.alert={x:e.x+Math.cos(1)*80,y:e.y+Math.sin(1)*80,t:G.time};B.updateEnemy(e,.05);
  ok(e.route===e.patR,'during the alarm it keeps its route (e.route)');
  // the alarm is over
  e.alert.t=G.time-30;B.updateEnemy(e,.05);
  ok(!!e.march&&e.march.length>0,'when the alarm is over it plans its way back to the route ('+(e.march?e.march.length+' steps':'straight')+')');
  const end=e.march&&e.march[e.march.length-1],k=e.ri;
  ok(end&&Math.hypot(end.x-e.patR[k].x,end.y-e.patR[k].y)<15,'to the nearest point of the route');}
done();

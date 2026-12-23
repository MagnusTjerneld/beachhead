// Issue 311: a patrol that loses its target for a moment (one frame) sets off back to its route (patrolBack, e.march, issue 244); when
// the target shows again it should take up the chase, not walk the march back to the route to its end.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
let G=null,e=null;
for(const sd of [5756,2024,3402,1264,9052]){B.newGame(sd);G=B.G;e=G.enemies.find(q=>q.patR&&q.patR.length>3&&q.mobile&&q.canGround&&q.kind!=='inf');if(e)break;}
ok(!!e,'a patrol with a route ('+(e&&e.id+' '+e.kind)+')');
if(e){G.running=true;G.netAll=true;G.mines=[];G.units=[];G.kroks.forEach(k=>{k.dead=true;});B.LOS.on=false;
  for(const f of G.enemies)if(f!==e)f.dead=true;
  /* the patrol stands 60 m off its route, where a chase took it */
  const R=e.patR,q=R[R.length>>1],a=Math.atan2(R[(R.length>>1)+1].y-q.y,R[(R.length>>1)+1].x-q.x)+Math.PI/2;
  let p=null;for(const r of [60,-60,50,-50,70,-70]){const x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r;if(B.passLand(B.cellIdx(x,y))){p={x,y};break;}}
  ok(!!p,'a place 60 m off the route');
  if(p){e.x=p.x;e.y=p.y;e.offR=true;e.leash=1e4;e.hx=e.x;e.hy=e.y;e.march=null;e.alert=null;
    /* the target is gone this frame: back to the route */
    B.step(.05);ok(!!e.march,'with no target it sets off back to its route (e.march)');
    /* the target shows again, inside the patrol's sight but past 85 % of its reach, where it closes in, on the side away from the route */
    const away=Math.atan2(p.y-q.y,p.x-q.x),rr=Math.min(e.vision-8,Math.max(e.vision*.93,(e.range||100)*.95));/* inside its sight, past 85 % of its reach, where it closes in */let u=null;
    for(const d of [rr,rr-4,rr+4]){const x=p.x+Math.cos(away)*d,y=p.y+Math.sin(away)*d;if(B.passTank(B.cellIdx(x,y))){u=B.makeUnit('tank',x,y);break;}}
    ok(!!u,'a VARG out there');
    if(u){u.hp=u.maxhp*100;u.maxhp=u.hp;G.units.push(u);u.orders=[];u.hold=true;const d0=Math.hypot(e.x-u.x,e.y-u.y),r0=Math.hypot(e.x-q.x,e.y-q.y);
      let seen=0,marching=0;for(let i=0;i<40;i++){u.cd=99;u.mgcd=99;/* it holds its fire */B.step(.05);if(e.tgtU===u){seen++;if(e.march)marching++;}}
      const d1=Math.hypot(e.x-u.x,e.y-u.y);
      ok(seen>0,'it has the VARG as its target (range '+e.range+', sight '+e.vision+', '+seen+' of 40 steps)');
      ok(marching===0,'the target seen breaks the march back ('+marching+' steps marching with the target in sight)');
      ok(d1<d0-2,'and it goes for the VARG: '+Math.round(d0)+' m to '+Math.round(d1)+' m');}}}
done();

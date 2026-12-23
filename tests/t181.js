// Code review 19 dec. Issue 209: validWorld's check "Birkas väg över land" could not fail since the navigator came (23 okt): birkaClear walked
// birkaPath, which is only the last 170 m or less from the point off the berth, and stopped 200 m before its end. Now it walks her planned way
// in (P.route) with her hull's outline in the navigator's field, which counts holms and shoals laid out after the way was planned. Here: the
// finished way passes on real islands, and a rock put on it after it was planned fails the world. (The check "Birka kan inte lägga till vid
// kajen" read a flag that was never set and is gone.)
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
for(const seed of[2024,3410]){B.newGame(seed);const W=B.WORLD,R=W.birkaPath&&W.birkaPath.route;
  ok(R&&R.length>2,'ö '+seed+': Birka has a planned way in ('+(R?R.length:0)+' points)');if(!R)continue;
  ok(B.birkaClear(W)===true,'ö '+seed+': her finished way in is clear');
  ok(W.valid===true,'ö '+seed+': and the world was built valid');
  // a holm of rock, 12 m round, on the middle of her way
  let len=0;const seg=[];for(let k=0;k<R.length-1;k++){const d=Math.hypot(R[k+1].x-R[k].x,R[k+1].y-R[k].y);seg.push([k,len,d]);len+=d;}
  const half=len/2,[k,l0,d]=seg.find(([,a,dd])=>a+dd>=half),t=d?(half-l0)/d:0,px=R[k].x+(R[k+1].x-R[k].x)*t,py=R[k].y+(R[k+1].y-R[k].y)*t;
  const g=W.baseGrid,keep=g.slice();let n=0;/* any cell that is not DEEP or SHAL is land to the field */
  for(let y=py-12;y<=py+12;y+=2)for(let x=px-12;x<=px+12;x+=2)if(Math.hypot(x-px,y-py)<=12){g[B.cellIdx(x,y)]=200;n++;}
  W._navK=null;
  ok(n>0&&B.birkaClear(W)===false,'ö '+seed+': a rock 12 m round on her way, '+Math.round(half)+' m along it, fails the check');
  ok(B.validWorld(W)===false&&W.why==='Birkas väg över land','ö '+seed+': and validWorld says "'+W.why+'"');
  g.set(keep);W._navK=null;ok(B.birkaClear(W)===true,'ö '+seed+': with the rock gone it is clear again');}
done();

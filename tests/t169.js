// Code review 19 dec. Issue 252: the crew's board order on a KROK was let go only when KROK lifted for an enemy, fire or the time limit.
// A new order to KROK, a cleared queue, the retreat or flying it by hand ended the landing and left the crew walking after KROK.
// Now crewTick lets go of a board order on a KROK whose order is no longer the landing for this crew.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const run=(n,f)=>{for(let i=0;i<n;i++){B.step(.05);if(f&&f())return i;}return n;};
let G;
function fresh(sd){B.newGame(sd,null,{uppdrag:'crew'});G=B.G;G.running=true;G.netAll=true;G.mines=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;return G.mission==='crew';}
const put=(k,x,y)=>{const u=B.makeUnit(k,x,y);G.units.push(u);return u;};
const found=()=>{const q=G.misCrew,v=put('tank',q.x+25,q.y);B.misTick(.05);return{v,c:B.crewU()};};
let SD=null;
for(const sd of[3402,1035,5555,1012,2024,2551,4836,5795,2107,2255,1888,1148,9052,7670]){if(!fresh(sd))continue;if(G.misCrew.noAA||G.misCrew.noLand)continue;G.enemies=[];if(B.landSpot(G.kroks[0],G.misCrew.x,G.misCrew.y,[])){SD=sd;break;}}
ok(SD!=null,'a crew island with ground for KROK ('+SD+')');
const landed=()=>{fresh(SD);G.enemies=[];const{v,c}=found();v.dead=true;const k=G.kroks[0];G.selIds=[];G.sel=null;
  B.krokOrder(k,{type:'crewland',mode:'load',unit:c},false);const sp=c.speed;c.speed=0;run(6000,()=>k.landed);
  /* the crew a walk away from where KROK landed, on land */
  let p=null;for(let r=40;r<90&&!p;r+=5)for(let a=0;a<6.28&&!p;a+=.3){const x=k.x+Math.cos(a)*r,y=k.y+Math.sin(a)*r;if(B.passLand(B.cellIdx(x,y))&&B.astar(x,y,k.x,k.y,B.passLand,()=>1))p={x,y};}
  if(p){c.x=p.x;c.y=p.y;}c.speed=sp;run(4);return{k,c};};
if(SD!=null){
  for(const[how,f]of[['a new order to KROK',k=>B.krokOrder(k,{type:'move',x:k.pad.x,y:k.pad.y},false)],['a cleared queue (clearKrok)',k=>{k.orders=[];k.path=null;}]]){
    const{k,c}=landed();
    ok(k.landed&&c.orders[0]&&c.orders[0].type==='board'&&c.orders[0].unit===k,how+': KROK landed and the crew told to board');
    const x0=c.x,y0=c.y;f(k);run(60);
    ok(!c.orders.length,how+': the crew lets go of its board order');
    ok(Math.hypot(c.x-x0,c.y-y0)<1,how+': and stays where it was ('+Math.hypot(c.x-x0,c.y-y0).toFixed(1)+' m)');}
  // the landing itself still takes it aboard
  {const{k,c}=landed();run(6000,()=>!!k.crew);ok(k.crew===c.id,'with the landing on, the crew goes aboard as before');}}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

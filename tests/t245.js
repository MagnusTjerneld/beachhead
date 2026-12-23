// Issue 315: a Shift order to a unit that KROK has been ordered to lift but has not yet begun to fetch was lost: the start of the lift
// cleared the unit's orders (u.orders=[] unless o.keep). Now the Shift order is marked with the lift (afterLift), the unit does not start it
// before the lift, the start of the lift keeps it, and after the set-down the unit drives it, as a Shift order given while it waits (issue 253).
global.performance={now:()=>0};
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
const run=(n,f)=>{for(let i=0;i<n;i++){B.step(.05);if(f&&f())return i;}return n;};
const landPt=(G,r0,r1)=>{const C=B.CARRIER;for(let r=r0;r<r1;r+=20)for(let a=0;a<6.28;a+=.15){const x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r;if(B.W.grid[B.cellIdx(x,y)]===3&&B.passTank(B.cellIdx(x,y))&&!(G.lock&&G.lock[B.cellIdx(x,y)]))return{x,y};}return null;};
const fresh=seed=>{B.newGame(seed);const G=B.G;G.running=true;G.netAll=true;G.known.fill(1);G.knownV++;G.mines=[];G.krokAuto=false;for(const e of G.enemies)e.dead=true;G.units=G.units.filter(v=>v.kind==='tank'||v.kind==='eng'?false:true);return G;};
const hasLift=(k,u)=>k.orders.some(o=>o.type==='lift'&&o.unit===u);
// KROK first flies somewhere else, then lifts the VARG (the captain's lift, which clears the unit's orders when it begins)
const G=fresh(2929),p=landPt(G,300,900),u=B.makeUnit('tank',p.x,p.y);G.units.push(u);const k=G.kroks[0];
B.krokOrder(k,{type:'move',x:(k.x+p.x)/2,y:(k.y+p.y)/2+150},false);
B.krokOrder(k,{type:'lift',unit:u},true);B.krokOrder(k,{type:'drop',x:p.x+120,y:p.y},true);
const lf=k.orders.find(o=>o.type==='lift');
ok(!!lf&&!lf.started&&!u.awaitKrok,'the lift is ordered but not begun');
const o={type:'move',x:p.x+160,y:p.y+40,post:'def'};B.giveOrder(u,o,true);
ok(u.orders[0]===o&&o.afterLift===lf,'the Shift order is queued, marked with the lift');
const x0=u.x,y0=u.y;let mv=0,st='';const w=run(2000,()=>{mv=Math.max(mv,Math.hypot(u.x-x0,u.y-y0));if(!lf.started)st=u.state;return lf.started;});
ok(lf.started&&w>5,'KROK begins the lift after its first order ('+w+' steps)');
ok(mv<1,'until then the VARG does not start the Shift order ('+mv.toFixed(1)+' m, '+st+')');
ok(u.orders.includes(o),'the start of the lift keeps the Shift order');
const n=run(3000,()=>!u.carried&&!u.awaitKrok&&!hasLift(k,u)&&!k.cargo&&u.orders[0]===o&&!o.afterLift);
ok(n<3000,'after KROK has set it down the Shift order is its order ('+(u.orders[0]&&u.orders[0].type)+')');
const d0=Math.hypot(u.x-o.x,u.y-o.y);run(200);const d1=Math.hypot(u.x-o.x,u.y-o.y);
ok(u.orders[0]!==o||d1<d0-5,'and it drives it: '+Math.round(d0)+' m to '+Math.round(d1)+' m ('+u.state+')');
// an order given before the lift without Shift is cleared by the lift as before (the lift's own rule)
{const G2=fresh(2929),q=landPt(G2,300,900),v=B.makeUnit('tank',q.x,q.y);G2.units.push(v);const k2=G2.kroks[0];
  B.krokOrder(k2,{type:'lift',unit:v},false);B.krokOrder(k2,{type:'drop',x:q.x+120,y:q.y},true);
  v.orders=[{type:'move',x:q.x-200,y:q.y,post:'def'}];
  run(2000,()=>k2.orders[0]&&k2.orders[0].started);ok(!v.orders.length,'orders from before the lift are cleared when it begins, as before');}
// issue 315 (Magnus 20 dec): a new order WITHOUT Shift strikes a lift KROK has not begun to fetch (and the set-down after it); a lift that keeps the orders stays
{const G3=fresh(2929),q=landPt(G3,300,900),v=B.makeUnit('tank',q.x,q.y);G3.units.push(v);const k3=G3.kroks[0];
  B.krokOrder(k3,{type:'move',x:(k3.x+q.x)/2,y:(k3.y+q.y)/2+150},false);B.krokOrder(k3,{type:'lift',unit:v},true);B.krokOrder(k3,{type:'drop',x:q.x+120,y:q.y},true);
  ok(hasLift(k3,v)&&!v.awaitKrok,'a lift is queued, not begun');
  const o3={type:'move',x:q.x-100,y:q.y,post:'def'};B.giveOrder(v,o3,false);
  ok(!hasLift(k3,v)&&!k3.orders.some(o=>o.type==='drop'),'a new order without Shift strikes the lift and its set-down');
  ok(v.orders[0]===o3,'and the new order is the unit order');}
{const G4=fresh(2929),q=landPt(G4,300,900),v=B.makeUnit('tank',q.x,q.y);G4.units.push(v);const k4=G4.kroks[0];
  B.krokOrder(k4,{type:'move',x:(k4.x+q.x)/2,y:(k4.y+q.y)/2+150},false);B.krokOrder(k4,{type:'lift',unit:v,keep:true},true);
  B.giveOrder(v,{type:'move',x:q.x-100,y:q.y,post:'def'},false);
  ok(hasLift(k4,v),'a lift that keeps the orders is not struck');}
// issue 318 (Magnus 20 dec): Halt strikes a lift KROK has not begun to fetch, as a new order does; one that keeps the orders stays
{const G5=fresh(2929),q=landPt(G5,300,900),v=B.makeUnit('tank',q.x,q.y);G5.units.push(v);const k5=G5.kroks[0];
  B.krokOrder(k5,{type:'move',x:(k5.x+q.x)/2,y:(k5.y+q.y)/2+150},false);B.krokOrder(k5,{type:'lift',unit:v},true);B.krokOrder(k5,{type:'drop',x:q.x+120,y:q.y},true);
  ok(hasLift(k5,v)&&!v.awaitKrok&&!v.orders.length,'a lift is queued for a unit with no orders');
  G5.selK=null;G5.selIds=[v.id];B.haltSel();
  ok(!hasLift(k5,v)&&!k5.orders.some(o=>o.type==='drop'),'Halt strikes the lift and its set-down');
  const G6=fresh(2929),r=landPt(G6,300,900),w=B.makeUnit('tank',r.x,r.y);G6.units.push(w);const k6=G6.kroks[0];
  B.krokOrder(k6,{type:'move',x:(k6.x+r.x)/2,y:(k6.y+r.y)/2+150},false);B.krokOrder(k6,{type:'lift',unit:w,keep:true},true);
  G6.selK=null;G6.selIds=[w.id];B.haltSel();ok(hasLift(k6,w),'Halt leaves a lift that keeps the orders');}
done();

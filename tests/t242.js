// Issue 253 (Magnus 20 dec): a unit waiting for KROK keeps its lift when it gets a Shift order, which waits in its queue until KROK has
// set it down; an order without Shift lets go of the lift, but only when it is really given: a group order that leaves the unit out (on its
// way to service) or ends in a question does not touch the lift (issue 174, more than one writer of the order queue).
global.performance={now:()=>0};
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
const run=(n,f)=>{for(let i=0;i<n;i++){B.step(.05);if(f&&f())return i;}return n;};
const landPt=(G,r0,r1)=>{const C=B.CARRIER;for(let r=r0;r<r1;r+=20)for(let a=0;a<6.28;a+=.15){const x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r;if(B.W.grid[B.cellIdx(x,y)]===3&&B.passTank(B.cellIdx(x,y))&&!(G.lock&&G.lock[B.cellIdx(x,y)]))return{x,y};}return null;};
const fresh=seed=>{B.newGame(seed);const G=B.G;G.running=true;G.netAll=true;G.known.fill(1);G.knownV++;G.mines=[];G.krokAuto=false;for(const e of G.enemies)e.dead=true;G.units=G.units.filter(v=>v.kind==='tank'||v.kind==='eng'?false:true);return G;};
const hasLift=(k,u)=>k.orders.some(o=>o.type==='lift'&&o.unit===u);
const lifted=(seed,n)=>{const G=fresh(seed),p=landPt(G,300,900),us=[];for(let i=0;i<(n||1);i++){const u=B.makeUnit('tank',p.x+i*12,p.y);G.units.push(u);us.push(u);}const k=G.kroks[0];
  B.airlift([us[0]],{x:p.x+120,y:p.y},true,false);const w=run(600,()=>us[0].awaitKrok);return{G,us,u:us[0],k,p,w};};
// 1. Shift: the lift stays, the order waits behind it, and after the set-down the unit drives it
{const r=lifted(2929),{u,k,p}=r;ok(!!u.awaitKrok&&hasLift(k,u),'the VARG waits for KROK (after '+r.w+' steps)');
  const o={type:'move',x:p.x+160,y:p.y+40,post:'def'};B.giveOrder(u,o,true);
  ok(!!u.awaitKrok&&hasLift(k,u),'a Shift order keeps the lift');
  ok(u.orders.includes(o),'and waits in the queue');
  const n=run(3000,()=>!u.carried&&!u.awaitKrok&&!hasLift(k,u)&&!k.cargo&&u.orders[0]===o);
  ok(n<3000,'after KROK has set it down the Shift order is its order ('+(u.orders[0]&&u.orders[0].type)+')');
  const d0=Math.hypot(u.x-o.x,u.y-o.y);run(200);const d1=Math.hypot(u.x-o.x,u.y-o.y);
  ok(u.orders[0]!==o||d1<d0-5,'and it drives it: '+Math.round(d0)+' m to '+Math.round(d1)+' m ('+u.state+')');}
// 2. without Shift: the lift goes, as before (t133)
{const r=lifted(2929),{u,k,p}=r;B.giveOrder(u,{type:'move',x:p.x-40,y:p.y,post:'def'},false);
  ok(!u.awaitKrok&&!hasLift(k,u),'an order without Shift lets go of the lift');}
// 3. a group order that leaves the waiting unit out (on its way to service) does not touch its lift
{const r=lifted(2929,2),{G,us,u,k,p}=r;const v=us[1];u.rtb=true;
  B.groupOrder({world:{x:p.x-80,y:p.y},us:[u,v]},false);
  ok(!!u.awaitKrok&&hasLift(k,u),'a group order the unit is filtered out of keeps its lift');
  ok(v.orders.length>0,'the other one takes the order');u.rtb=false;}
// 4. the questions (coverAsk), towSet and dryFor return before any order is given: the lift is let go only in giveOrder
{const src=L.source(),a=src.indexOf('\nfunction groupOrder('),body=src.slice(a,src.indexOf('\n}\n',a));
  ok(!/for\(const u of us\)if\(u\.awaitKrok\)cancelLift\(u\);/.test(body),'groupOrder no longer lets go of the lifts before its filters and questions');
  const s=src.indexOf('\nfunction giveOrder('),gb=src.slice(s,src.indexOf('\n}\n',s));
  ok(/if\(!append\)\{if\(u\.awaitKrok\)cancelLift\(u\);else cancelPendLift\(u\);\}/.test(gb),'giveOrder lets go of a lift only without Shift');}
done();

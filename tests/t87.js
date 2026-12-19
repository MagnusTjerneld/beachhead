// The beach landing (Magnus 23 okt): with the beach secured the captain takes Birka in from the anchorage onto the beach, her bow ramp
// on the sand; vehicles, BÄVER too, drive ashore and back to service over it; service stands still while she moves; back out to the
// anchorage on an order; the harbour waits for her there
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const run=s=>{for(let i=0;i<s*20;i++)B.step(.05);};const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const until=(f,s)=>{for(let i=0;i<s*20;i++){if(f())return G().time;B.step(.05);}return f()?G().time:null;};const G=()=>B.G;
// 1. the berth is planned with the island: on 9949 by the landing, afloat all the way in
B.newGame(9949);G().running=true;G().netAll=true;
{const W=B.W,b=W.beach;ok(!!b,'ö 9949 has a berth on the beach');
  ok(d(b.tip,W.landing)<30,'the ramp\'s end lies '+Math.round(d(b.tip,W.landing))+' m from the landing');
  ok(Math.abs(b.ax-B.CARRIER.x)<.01&&Math.abs(b.ay-B.CARRIER.y)<.01,'she starts at the anchorage the berth is planned from');
  ok(b.route.length>1&&b.route.every((p,i)=>i===0||B.navFree(B.W,p.x,p.y,p.a+Math.PI)),'the navigator route from there to the approach point keeps her hull clear of land ('+b.route.length+' poses)');
  ok(B.heightAt(b.x,b.y)<-1.5,'the water under her at the berth is dredged ('+B.heightAt(b.x,b.y).toFixed(1)+' m)');}
// 2. not secured while a seen enemy is left in the beach's zone or reaches her way in
{const st=B.beachState();const e=G().enemies.find(e=>!e.dead&&B.W.zid[B.cellIdx(e.x,e.y)]===B.W.zones.land);
  if(e){e.seen=true;e.lx=e.x;e.ly=e.y;const s2=B.beachState();ok(!s2.ok&&/strandens sektor/.test(s2.why),'a seen '+e.kind+' in the beach\'s zone: "'+s2.why+'"');}
  for(const e of G().enemies)e.dead=true;ok(B.beachState().ok,'with no seen enemy it is secured');
  const a=G().enemies.find(e=>e.kind==='turret');a.dead=false;a.seen=true;const b=B.W.beach,m=b.route[Math.floor(b.route.length/2)],ca=Math.cos(m.a),sa=Math.sin(m.a);a.lx=a.x=m.x-sa*(a.range+5);a.ly=a.y=m.y+ca*(a.range+5);const s3=B.beachState();
  ok(!s3.ok&&/når Birkas väg in/.test(s3.why),'a seen bunker just within reach of the middle of her route: "'+s3.why+'"');a.dead=true;
  ok(!B.beachGo(false),'she cannot back out from the anchorage');}
// 3. in: ramps up, turn, run in, ramps down on the sand
{const S=G().beach,b=B.W.beach;ok(B.beachGo(true),'the order to go in is taken');
  const tUp=until(()=>S.ph!=='ramp',10);ok(tUp!=null&&G().ramp.bow===0,'the ramps fold up first ('+(tUp&&tUp.toFixed(1))+' s)');
  const t0=G().time,tOn=until(()=>S.st==='on',240);ok(tOn!=null,'she lies on the beach after '+(tOn==null?'-':Math.round(tOn-t0))+' s');
  ok(d(B.CARRIER,b)<.5&&Math.abs(B.CARRIER.a-b.a)<.01,'at the berth');
  run(5);ok(G().ramp.bow===1,'the bow ramp is down again');
  ok(G().log.some(l=>/ligger på stranden/.test(l.text)),'and the log says so');}
// 4. BÄVER drives ashore over the bow ramp, without KROK
{const e=G().units.find(u=>u.kind==='eng');const b=B.W.beach,f={x:-Math.cos(b.a),y:-Math.sin(b.a)},tgt={x:b.tip.x+f.x*60,y:b.tip.y+f.y*60};
  B.giveOrder(e,{type:'move',x:tgt.x,y:tgt.y,post:'def'},false);const t=until(()=>d(e,tgt)<12,120);
  ok(t!=null,'BÄVER drives off the deck to 60 m up the beach ('+(t==null?Math.round(d(e,tgt))+' m left, '+e.state+', '+B.W.baseGrid[B.cellIdx(tgt.x,tgt.y)]:'ok')+')');
  ok(!G().kroks.some(k=>k.orders.some(o=>o.type==='lift'))&&!e.carried,'without a lift by KROK');
  // and back to service on Birka's pads, over the ramp
  e.hp=e.maxhp*.6;G().res=500;B.groupService([e],'Kaptenen');const t2=until(()=>e.onPad&&e.hp>=e.maxhp-.5,180);
  ok(t2!=null,'and back aboard to a pad and repaired ('+(t2==null?e.state:'ok')+')');}
// 5. service stands still while she moves; out to the anchorage
{const S=G().units.find(u=>u.kind==='eng'),q=B.beachIcon(),b0=B.W.beach,far={x:b0.tip.x-Math.cos(b0.a)*150,y:b0.tip.y-Math.sin(b0.a)*150};S.x=far.x;S.y=far.y;S.orders=[];S.path=null;/* away, so that VARG is not repaired in the field by it */
  const V=B.makeUnit('tank',q.x,q.y);G().units.push(V);V.hp=V.maxhp*.6;G().res=500;B.groupService([V],'Kaptenen');
  ok(until(()=>V.onPad&&V.pad.key==='ship',120)!=null,'a VARG on the beach drives up the bow ramp to a pad on Birka ('+V.state+', eng '+S.state+' pad '+!!S.pad+')');
  V.hp=V.maxhp*.6;ok(B.beachGo(false),'the order to back out is taken');until(()=>G().beach.ph==='run',20);const h0=V.hp;run(5);
  ok(V.hp>h0&&B.birkaMoving(),'service goes on while she moves (issue 134; VARG on its pad from '+Math.round(h0/V.maxhp*100)+' to '+Math.round(V.hp/V.maxhp*100)+' %)');
  const tA=until(()=>G().beach.st==='anchor',300);const b=B.W.beach;ok(tA!=null&&Math.hypot(B.CARRIER.x-b.ax,B.CARRIER.y-b.ay)<.5,'back at the anchorage');
  ok(!onDeckOf(S)&&B.W.baseGrid[B.cellIdx(S.x,S.y)]>1&&d(S,B.CARRIER)>60,'BÄVER, driven off its pad onto the beach after service, is left on land ('+S.state+')');}
function onDeckOf(u){const f={x:Math.cos(B.CARRIER.a),y:Math.sin(B.CARRIER.a)},dx=u.x-B.CARRIER.x,dy=u.y-B.CARRIER.y;return Math.abs(-dx*f.y+dy*f.x)<16&&Math.abs(dx*f.x+dy*f.y)<45;}
// 5b. a unit left standing on the ramp with nothing to do drives off it when she is to leave
{B.beachGo(true);until(()=>G().beach.st==='on',240);run(5);const m=B.makeUnit('tank',0,0);G().units.push(m);const pt=(lat,fwd)=>{const f={x:Math.cos(B.CARRIER.a),y:Math.sin(B.CARRIER.a)};return{x:B.CARRIER.x-f.y*lat+f.x*fwd,y:B.CARRIER.y+f.x*lat+f.y*fwd};};
  const p=pt(0,-50);m.x=p.x;m.y=p.y;m.orders=[];run(.5);B.beachGo(false);const t=until(()=>G().beach.ph==='run',30);
  ok(t!=null,'a VARG standing idle on the ramp drives off it and she leaves ('+(t==null?m.state:'ok')+')');until(()=>G().beach.st==='anchor',300);m.dead=true;}
// 6. the harbour taken while she lies on the beach: she waits for the captain, then backs off the beach and the navigator takes her straight
// to the harbour (Magnus 23 okt: test the way from the beach to the harbour too), not round by the anchorage
for(const sd of[1490,9001,9949]){B.newGame(sd);G().running=true;G().netAll=true;for(const e of G().enemies)e.dead=true;const H=G().harbor,b=B.W.beach;
  if(!H||!b){ok(false,'ö '+sd+' has a harbour and a berth');continue;}
  B.beachGo(true);until(()=>G().beach.st==='on',300);const hr=G().relays.find(r=>r.type==='hamn');hr.captured=true;run(3);
  ok(H.secured&&H.wait&&!H.ph,'ö '+sd+': the harbour taken while she is on the beach: the harbour waits for the captain');
  ok(!B.beachState().ok&&!B.beachGo(true),'the beach cannot be taken again');
  let nearA=1e9;B.beachGo(false);const t=until(()=>{nearA=Math.min(nearA,Math.hypot(B.CARRIER.x-b.ax,B.CARRIER.y-b.ay));return H.docked;},900),d0=B.W.harbor.dock;
  ok(t!=null&&Math.hypot(B.CARRIER.x-d0.x,B.CARRIER.y-d0.y)<.5,'she backs off the beach and lies docked at the quay ('+(t==null?(H.ph||G().beach.st):'ok')+')');
  const P=B.beachClear();ok(H.route&&Math.hypot(H.route[0].x-P.x,H.route[0].y-P.y)<1,'her way to the harbour starts where she is clear to turn off the beach, not at the anchorage (came within '+Math.round(nearA)+' m of it)');}
// 6b. every island's way to the harbour is the navigator's, its poses clear of land, ending where the berthing starts
for(const sd of[9949,3019,4242]){B.newGame(sd);const P=B.W.birkaPath;if(!P){ok(true,'ö '+sd+' has no harbour');continue;}const R=P.route,e=R[R.length-1];
  ok(R.length>2&&R.every((p,i)=>i===0||i===R.length-1||B.navFree(B.W,p.x,p.y,p.a+Math.PI))&&Math.hypot(e.x-P.pts[0].x,e.y-P.pts[0].y)<.01,'ö '+sd+': the way to the harbour is planned by the navigator ('+R.length+' poses), ending where the berthing starts');}
// 7. every landing beach has a berth: 2718, 6263 and 9033, where the straight way in from the anchorage hit the shore, get one by the navigator
for(const sd of[2718,6263,9033]){B.newGame(sd);G().running=true;G().netAll=true;for(const e of G().enemies)e.dead=true;const b=B.W.beach;
  ok(!!b,'ö '+sd+' has a berth ('+(b?Math.round(Math.hypot(b.tip.x-B.W.landing.x,b.tip.y-B.W.landing.y))+' m from the landing':'')+')');if(!b)continue;B.beachGo(true);const t=until(()=>G().beach.st==='on',300);ok(t!=null&&Math.hypot(B.CARRIER.x-b.x,B.CARRIER.y-b.y)<.5,'and she gets there ('+(t==null?G().beach.ph:Math.round(t)+' s')+')');
  B.beachGo(false);ok(until(()=>G().beach.st==='anchor',400)!=null&&Math.hypot(B.CARRIER.x-b.ax,B.CARRIER.y-b.ay)<.5,'and back to the anchorage');
  B.beachGo(true);ok(until(()=>G().beach.st==='on',300)!=null,'and in again from the heading she came back with');}
// 8. turned back half way in she backs out along her way
{B.newGame(9033);G().running=true;G().netAll=true;for(const e of G().enemies)e.dead=true;B.beachGo(true);until(()=>G().beach.ph==='run'&&G().beach.i>3,200);B.beachGo(false);
  const b=B.W.beach;ok(until(()=>G().beach.st==='anchor',400)!=null&&Math.hypot(B.CARRIER.x-b.ax,B.CARRIER.y-b.ay)<.5,'turned back on her way in, she is back at the anchorage');}
console.log(fail?fail+' failed':'all passed');process.exit(fail?1:0);

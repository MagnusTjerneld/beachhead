// livelier fights (decided 14 okt): enemy guns turn at their own pace and fire only when on target, keep their target while it stays
// in reach, several VARG on one target take firing positions clear of other known weapons (since 21 okt the best spots, kept 25 m
// apart and gladly on the same safe side, no longer spread round an arc), and stand with their front to it while they fire
global.performance={now:()=>0};
process.env.BH_TURRET='0';/* issue 190: this test is not about the bunker's embrasure; it fires all round as before */require('./lib.js').game();const B=globalThis.__BH;B.LOS.on=false;/* laid out before the line of sight (issue 38), which t76 tries */B.START.res=500;B.START.units=['drone','tank','tank','eng'];B.SHAPE_CFG.force='rund';B.SHAPE_CFG.rough=0;const {ok,done}=require('./lib.js').head();
/* the scenarios were laid out round R1 as it stood before 19 okt (issue 57 moved it into its yard), so they keep that spot */
const OLD_R1={x:1175,y:1405};
const run=s=>{for(let i=0;i<s*20;i++)B.step(.05);};
const setup=()=>{B.newGame(7341);const G=B.G;G.running=true;G.netAll=true;for(const e of G.enemies)e.dead=true;G.known.fill(1);G.knownV++;return G;};
const live=(G,kind,x,y)=>{const e=G.enemies.find(q=>q.dead&&q.kind===kind);e.dead=false;e.hp=e.maxhp;e.x=x;e.y=y;e.hx=x;e.hy=y;e.lx=x;e.ly=y;e.seen=true;e.route=null;e.march=null;e.alert=null;return e;};
// 1. a bunker whose gun points away has to turn before it fires, and it does not jump to a nearer target
{const G=setup();const L=OLD_R1,[v1,v2]=G.units.filter(u=>u.kind==='tank');const t=live(G,'turret',L.x+200,L.y);
  v1.x=t.x+110;v1.y=t.y;v2.x=t.x-300;v2.y=t.y;v1.orders=[];v2.orders=[];v1.hold=true;v2.hold=true;
  t.aim=Math.PI;t.cd=0;const hp0=v1.hp;run(.6);ok(v1.hp===hp0,'the bunker does not fire while its gun turns ('+Math.round(Math.abs(t.aim)*57)+' degrees off at 0.6 s)');
  run(7);ok(v1.hp<hp0||t.cd>0,'it fires once it is on target (180 degrees takes a bunker about 4.5 s)');ok(t.tgtU===v1,'it is on VARG-1');
  v2.x=t.x-90;v2.y=t.y;run(1);ok(t.tgtU===v1,'a nearer VARG behind it does not pull its gun round while VARG-1 is in reach');}
// 2. two VARG attacking one bunker spread on an arc, outside the reach of another known weapon, and slide while firing
{const G=setup();const L=OLD_R1,[v1,v2]=G.units.filter(u=>u.kind==='tank');const t=live(G,'turret',L.x+200,L.y);t.hp=t.maxhp=5000;t.camo=false;/* a known, uncamouflaged bunker: no wait for spotting */
  const other=live(G,'tank',t.x,t.y+170);other.mobile=false;other.speed=0;
  v1.x=t.x-260;v1.y=t.y-20;v2.x=t.x-260;v2.y=t.y+20;for(const v of[v1,v2]){v.hp=v.maxhp=1e5;v.orders=[{type:'attack',enemy:t,post:'off'}];}
  run(2);const f1=v1.orders[0].fp,f2=v2.orders[0].fp;
  ok(f1&&f2&&v1.orders[0].arc&&v2.orders[0].arc,'both get a firing position on the arc');
  if(f1&&f2){const a1=Math.atan2(f1.y-t.y,f1.x-t.x),a2=Math.atan2(f2.y-t.y,f2.x-t.x),sep=Math.abs(Math.atan2(Math.sin(a1-a2),Math.cos(a1-a2)));
    ok(Math.hypot(f1.x-f2.x,f1.y-f2.y)>=B.FIRE.gap-1,'they stand '+Math.round(Math.hypot(f1.x-f2.x,f1.y-f2.y))+' m apart ('+Math.round(sep*57)+' degrees round the target)');
    ok([f1,f2].every(f=>Math.hypot(f.x-other.lx,f.y-other.ly)>other.range+19),'both stay out of the other weapon\'s reach');
    const r1=Math.hypot(f1.x-t.x,f1.y-t.y);ok(r1<v1.range&&r1>v1.range*.6,'inside their reach ('+Math.round(r1)+' m; 85 % of it, or 90 % of their sight while nobody else sees the target)');}
  run(25);const p0={x:v1.x,y:v1.y};run(5);const moved=Math.hypot(v1.x-p0.x,v1.y-p0.y);
  ok(moved<1.5,'VARG-1 stands with its front to the target while it fights, no sliding along the arc since 19 okt ('+moved.toFixed(1)+' m in 5 s, '+v1.state+')');
  ok(t.hp<5000,'and the bunker is being hit');}
// 2b. a coordinated attack: the VARG that arrives first waits at its staging point outside the bunker's reach until the other is
//     in place, then both go in together
{const G=setup();const L=OLD_R1,[v1,v2]=G.units.filter(u=>u.kind==='tank');const t=live(G,'turret',L.x+200,L.y);t.hp=t.maxhp=5000;t.camo=false;
  v1.x=t.x-230;v1.y=t.y-20;v2.x=t.x-280;v2.y=t.y+20;/* 50 m behind: since 24 okt one more than STAGE_LATE s off is not waited for */for(const v of[v1,v2]){v.hp=v.maxhp=1e5;v.orders=[{type:'attack',enemy:t,post:'off'}];}
  run(2);const st=v1.orders[0].arc&&v1.orders[0].arc.st;ok(!!st&&Math.hypot(st.x-t.x,st.y-t.y)>t.range+20,'VARG-1 has a staging point outside the bunker\'s reach');
  let waited=false,minD=1e9;for(let i=0;i<120&&!v1.orders[0].go;i++){run(.5);minD=Math.min(minD,Math.hypot(v1.x-t.x,v1.y-t.y));if(/väntar på resten/.test(v1.state))waited=true;}
  ok(waited,'VARG-1 waits in position for VARG-2');ok(minD>t.range,'and stays out of the bunker\'s reach meanwhile (closest '+Math.round(minD)+' m)');
  ok(v1.orders[0].go&&v2.orders[0].go,'they go in together');ok(G.log.some(l=>/Alla i position/.test(l.text)),'the log says all are in position');}
// 3. a lone attacker picks its firing position the same way (since 21 okt), but has nobody to stage for
{const G=setup();const L=OLD_R1,[v1]=G.units.filter(u=>u.kind==='tank');const t=live(G,'turret',L.x+200,L.y);v1.x=t.x-260;v1.y=t.y;v1.orders=[{type:'attack',enemy:t,post:'off'}];run(1);
  const f=v1.orders[0].fp;ok(f&&Math.hypot(f.x-t.x,f.y-t.y)<v1.range,'one VARG alone takes a firing position in its reach');run(3);ok(!/Samlas|väntar på resten/.test(v1.state),'and goes straight there, without staging ('+v1.state+')');}
// 4. a VARG pulling back with heavy damage keeps firing on what it sees and reaches, without stopping, except straight astern, where its
//    own fans stand in the way (28 Dec, issue 345, t265)
{const G=setup();const L=OLD_R1,[v1]=G.units.filter(u=>u.kind==='tank');v1.x=L.x+150;v1.y=L.y;v1.orders=[];v1.hp=v1.maxhp*.25;v1.lastHit=G.time;
  const e=live(G,'light',v1.x+110,v1.y);e.mobile=false;e.speed=0;e.hp=e.maxhp=1e4;const p0={x:v1.x,y:v1.y};run(3);
  ok(v1.rtb,'the damaged VARG pulls back ('+v1.state+')');
  const d3=Math.hypot(v1.x-p0.x,v1.y-p0.y);ok(d3>15,'and keeps driving ('+Math.round(d3)+' m in 3 s)');
  /* what it flees from lies straight astern, where its fans stand: it holds that fire (issue 345), but not at one off to the side */
  const ast=Math.abs(Math.atan2(Math.sin(Math.atan2(e.y-v1.y,e.x-v1.x)-v1.heading),Math.cos(Math.atan2(e.y-v1.y,e.x-v1.x)-v1.heading)));ok(ast>B.TURMAX+.1&&!v1.target&&e.hp===1e4,'and holds its fire at what lies straight astern ('+Math.round(ast*57)+' degrees off the bow)');
  const e2=live(G,'light',v1.x+80*Math.cos(v1.heading+1.2),v1.y+80*Math.sin(v1.heading+1.2));e2.mobile=false;e2.speed=0;e2.hp=e2.maxhp=1e4;run(.3);ok(v1.target===e2,'and fires on '+e2.id+' abeam meanwhile ('+(v1.target?v1.target.id:'none')+')');
  for(let i=0;i<16&&e2.hp>=1e4&&v1.target===e2;i++)run(.5);ok(e2.hp<1e4,'it hits');}
// 5. two tanks that cover each other: every VARG still gets a planned spot and a staging point, so nobody charges in alone
{const G=setup();const L=OLD_R1,vs=G.units.filter(u=>u.kind==='tank');vs.push(B.makeUnit('tank',0,0));G.units.push(vs[2]);
  const t1=live(G,'tank',L.x+200,L.y-30),t2=live(G,'tank',L.x+210,L.y+30);for(const t of[t1,t2]){t.mobile=false;t.speed=0;}
  vs.forEach((v,i)=>{v.x=L.x-220;v.y=L.y+(i-1)*26;v.orders=[{type:'attack',enemy:t1,post:'off'}];});run(1.5);
  ok(vs.every(v=>v.orders[0].arc&&v.orders[0].arc.st),'all three VARG get an arc spot and a staging point ('+vs.map(v=>v.orders[0].arc?(v.orders[0].arc.st?'st':'arc'):'-').join(', ')+')');
  ok(vs.every(v=>!v.orders[0].go),'and wait for each other');}
// 6. troops under trees only show from the air within 40 m, so a HÖK sent to spot them goes that close
{const G=setup();const L=OLD_R1,h=G.units.find(u=>u.kind==='drone');let p=null;
  for(let r=50;r<900&&!p;r+=10)for(let a=0;a<6.28&&!p;a+=.2){const x=L.x+Math.cos(a)*r,y=L.y+Math.sin(a)*r;if(B.coverAt(x,y))p={x,y};}
  /* only while troops under trees hide from the air (FOREST_HIDE, off since 16 okt) */
  if(B.FOREST_HIDE&&!p)ok(false,'(FOREST_HIDE is on but no trees on this island)');
  else if(B.FOREST_HIDE){const e=live(G,'at',p.x,p.y),q=B.spotPoint(h,e,{x:L.x,y:L.y});const d=q?Math.hypot(q.x-e.lx,q.y-e.ly):-1;ok(q&&d<40,'the spotting point for pansarvärn under trees is '+Math.round(d)+' m from it');}
  else ok(B.FOREST_HIDE===false,'FOREST_HIDE is off: nothing hides under trees from the air, so there is no closer spotting point to test');}
// 7. staying or leaving: a VARG below 30 % fights on when the guns on it are nearly out, and pulls out early when it is clearly losing
{const G=setup();const L=OLD_R1,[v1,v2]=G.units.filter(u=>u.kind==='tank');v1.x=L.x+150;v1.y=L.y;v2.x=L.x+150;v2.y=L.y+25;v1.orders=[];v2.orders=[];
  const a=live(G,'tank',v1.x+100,v1.y-20),b=live(G,'tank',v1.x+100,v1.y+30);for(const e of[a,b]){e.mobile=false;e.speed=0;e.hp=12;e.visibleNow=true;}
  v1.hp=v1.maxhp*.28;v1.hitBy[a.id]=G.time;v1.hitBy[b.id]=G.time;v1.lastHit=G.time;run(.3);
  ok(!v1.rtb,'below 30 % with two nearly beaten tanks on it, VARG-1 stays ('+v1.state+')');
  ok(G.log.some(l=>/Stannar kvar/.test(l.text)),'and says why');
  B.ENGAGE.calc=false;v1.engT=0;v1.hitBy[a.id]=G.time;v1.lastHit=G.time;a.hp=b.hp=12;run(.3);ok(v1.rtb||v1.orders.some(o=>o.toRep),'with the calculation off it pulls back at 30 % as before');B.ENGAGE.calc=true;}
{const G=setup();const L=OLD_R1,[v1,v2]=G.units.filter(u=>u.kind==='tank');v1.x=L.x+150;v1.y=L.y;v2.x=L.x-400;v2.y=L.y;v1.orders=[];v2.orders=[];v2.hold=true;
  const a=live(G,'tank',v1.x+125,v1.y-20),b=live(G,'tank',v1.x+125,v1.y+25);for(const e of[a,b]){e.mobile=false;e.speed=0;}
  v1.hp=v1.maxhp*.5;v1.hitBy[a.id]=G.time;v1.hitBy[b.id]=G.time;v1.lastHit=G.time;run(.3);
  ok(v1.rtb,'at 50 % alone against two whole tanks it pulls out before 30 % ('+v1.state+')');ok(G.log.some(l=>/Förlorar mot/.test(l.text)),'and says it is losing');}
// 8. nobody fires from where its target cannot see it: an anti-tank team at 165 m shows to the VARG it fires on
{const G=setup();const L=OLD_R1,[v1,v2]=G.units.filter(u=>u.kind==='tank');v1.x=L.x+150;v1.y=L.y;v2.x=L.x-500;v2.y=L.y;v1.orders=[];v2.orders=[];v1.hold=true;v2.hold=true;
  for(const u of G.units)if(u.kind!=='tank'){u.x=L.x-600;u.y=L.y;}
  const e=live(G,'at',v1.x+165,v1.y);e.mobile=false;e.speed=0;e.aim=Math.PI;e.cd=0;e.seen=false;let seenAt=null;
  for(let i=0;i<120&&seenAt==null;i++){B.step(.05);if(e.visibleNow)seenAt=G.time;}
  ok(v1.hitBy[e.id]!=null,'the anti-tank team fires on VARG-1 from 165 m');ok(seenAt!=null,'and VARG-1 sees it when it fires');}
done('all passed',n=>'FAILED '+n);

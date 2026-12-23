// Issue 317: the flight paths of HÖK and KROK (airDanger, airPath, krokPath, krokReach, safeOrbR, hokWeave) knew at once that an air
// defence had died where none of ours saw it, and flew across the threat ring the chart still showed. Since issue 256 the chart, 3D and
// the log wait until the death is known (deadKnown); now the flight paths keep clear of it where the chart has it until then too.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
const G0=()=>B.G;
B.newGame(1185);const G=G0();G.running=true;G.netAll=true;G.mines=[];G.units=[];G.enemies=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;
const k=G.kroks[0];k.orders=[];
const h=B.makeUnit('drone',0,0);h.post='def';G.units.push(h);
// an air defence in the middle of the map, a straight leg across it
const p={x:1200,y:1200},A={x:p.x-500,y:p.y},Bp={x:p.x+500,y:p.y};
const e=B.makeEnemy({id:'LV7',kind:'aa',x:p.x,y:p.y});G.enemies.push(e);e.seen=true;e.lx=e.x;e.ly=e.y;e.shown=false;
const minD=pts=>{let m=1e9,q=A;for(const r of pts){const n=Math.max(1,Math.ceil(Math.hypot(r.x-q.x,r.y-q.y)/5));for(let i=0;i<=n;i++){const x=q.x+(r.x-q.x)*i/n,y=q.y+(r.y-q.y)*i/n;m=Math.min(m,Math.hypot(x-p.x,y-p.y));}q=r;}return m;};
const kPath=()=>{k.x=A.x;k.y=A.y;return B.krokPath(k,Bp.x,Bp.y,false)||[];};
const hPath=()=>{h.x=A.x;h.y=A.y;return B.airPath(h,Bp.x,Bp.y,{type:'move',post:'def'});};
ok(!!B.airDanger(h,p.x,p.y)&&!!B.airDanger(k,p.x,p.y),'alive and known: inside its reach is a danger to HÖK and KROK');
const k0=minD(kPath()),h0=minD(hPath());
ok(k0>200&&h0>150,'alive: both fly round it (KROK '+Math.round(k0)+' m, HÖK '+Math.round(h0)+' m at the nearest)');
// it dies where none of ours sees it
const v0=G.tver||0;
B.killEnemy(e,null);
ok(e.dead&&!e.knownDead&&B.deadHid(e),'dead for the game, not known dead, still on the chart');
ok(!!B.airDanger(h,p.x,p.y)&&!!B.airDanger(k,p.x,p.y),'unknown death: still a danger to HÖK and KROK');
const k1=minD(kPath()),h1=minD(hPath());
ok(k1>200&&h1>150,'unknown death: both still fly round it (KROK '+Math.round(k1)+' m, HÖK '+Math.round(h1)+' m)');
// the place is seen: the death is known, the way is free
B.deadKnown(e,null);
ok((G.tver||0)>v0+1,'the known death changes the known air threats (G.tver) so cached ways are planned again');
ok(!B.airDanger(h,p.x,p.y)&&!B.airDanger(k,p.x,p.y),'known dead: no longer a danger');
const k2=minD(kPath()),h2=minD(hPath());
ok(k2<30&&h2<30,'known dead: both fly straight across (KROK '+Math.round(k2)+' m, HÖK '+Math.round(h2)+' m)');
// one never seen that dies is no danger at any time
const f=B.makeEnemy({id:'LV6',kind:'aa',x:p.x,y:p.y+300});G.enemies.push(f);f.seen=false;f.shown=false;
B.killEnemy(f,null);ok(!B.airDanger(h,f.x,f.y),'one never seen that died unseen is no danger (we never knew it)');
done();

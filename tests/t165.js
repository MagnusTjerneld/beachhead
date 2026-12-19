// Code review 19 dec. Issue 241: an enemy takes a KROK as its target only with a free line of sight to it, as it does a unit, and what it sees
// of a KROK reaches the captain's picture (shareNote). The loop over G.kroks had neither: a gun fired at a KROK through a ridge, and a KROK was never reported.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let found=null;
for(const sd of[1185,1264,9163,3410,6795,2024,5555,9052]){B.newGame(sd);const G=B.G;G.running=true;G.units.length=0;B.LOS.on=true;
  const k=B.makeKrok();k.landed=true;G.kroks=[k];
  for(const e of G.enemies){if(e.dead||!e.canGround||e.kind==='kust'||e.sc||e.mobile)continue;const R=Math.min(e.range||0,(e.vision||e.range)*.9);
    let vis=null,hid=null;
    for(let a=0;a<24&&!(vis&&hid);a++)for(const f of[.5,.75,.95]){const x=e.x+Math.cos(a*Math.PI/12)*R*f,y=e.y+Math.sin(a*Math.PI/12)*R*f;if(!B.passLand(B.cellIdx(x,y)))continue;k.x=x;k.y=y;
      if(B.turrCone(e)&&!B.inCone(e,k))continue;if(B.sees(e,k)){if(!vis)vis={x,y};}else if(!hid)hid={x,y};}
    if(vis&&hid){found={sd,e,k,vis,hid,G};break;}}
  if(found)break;}
ok(!!found,'found a gun with a KROK on the ground in sight and one behind a rise'+(found?' (island '+found.sd+', '+found.e.kind+')':''));
if(found){const{e,k,vis,hid,G}=found;G.enemies=[e];
  const look=p=>{k.x=p.x;k.y=p.y;e.tgtU=null;e.shT=0;e.cd=99;G.eRep=new Map();B.updateEnemy(e,.05);return{tgt:e.tgtU===k,rep:[...G.eRep.keys()].some(q=>q.endsWith('|'+k.id))};};
  let r=look(hid);ok(!r.tgt,'behind the rise the gun does not take the KROK as its target');
  r=look(vis);ok(r.tgt,'in sight it does');ok(r.rep,'and the KROK it sees goes into the reports for the captain');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

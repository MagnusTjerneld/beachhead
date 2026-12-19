global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};/* issue 293: the lines are assertions */B.START.res=500;B.START.units=['drone','tank','tank','eng'];B.SHAPE_CFG.force='rund';B.SHAPE_CFG.rough=0;/* the game's 500 material (issue 103), with a fixed force */
for(const seed of [7341,1234,9001,31,77,2718]){
  B.newGame(seed);const G=B.G;G.running=true;G.res=5000;for(const b of G.barriers){b.cleared=true;for(const c of b.cells)B.W.grid[c]=B.W.baseGrid[c];}B.computeLock();// the defence planner may put a point behind a barrier; this test is about the yard and the counterattack
  const types=G.relays.map(r=>r.id+':'+r.type).join(' ');
  const out=[types];
  for(const r of G.relays){
    if(r.type==='verkstad'){for(const e of G.enemies)if(Math.hypot(e.x-r.x,e.y-r.y)<450){e.dead=true;}B.capturePoint(r,null);const d=G.units.find(u=>u.kind==='drone');d.x=r.x+250;d.y=r.y;d.fuel=20;d.orders=[{type:'move',x:r.x+400,y:r.y,post:'def'}];
      let at=null;for(let i=0;i<20*40;i++){B.step(.05);if(!at&&Math.hypot(d.x-r.x,d.y-r.y)<22)at=Math.round(G.time);}out.push('verkstad: drone reached '+(at!=null?'yes':'NO')+' fuel '+Math.round(d.fuel)+'/'+d.maxFuel+' dead '+d.dead+' state '+d.state);ok(at!=null&&!d.dead&&d.fuel>20,seed+' verkstad: the drone reaches the yard, is refuelled and lives (fuel '+Math.round(d.fuel)+')');}
    if(r.type==='radar'){const n0=G.enemies.filter(e=>e.seen).length;B.capturePoint(r,null);for(let i=0;i<10;i++)B.step(.05);const n1=G.enemies.filter(e=>e.seen).length;let kn=0;for(const v of G.known)kn+=v;out.push('radar: seen '+n0+' -> '+n1);ok(n1>=n0,seed+' radar: taking it hides nothing ('+n0+' -> '+n1+')');}
    if(r.type==='varv'){for(const e of G.enemies)if(Math.hypot(e.x-r.x,e.y-r.y)<160)e.dead=true;B.capturePoint(r,null);const marching=G.enemies.filter(e=>e.march).map(e=>e.id+'@'+Math.round(Math.hypot(e.x-r.x,e.y-r.y)));
      G.fbuild.push({kind:'tank',t:1,total:1,at:r.id});const n0=G.units.length;let paused=0;for(let i=0;i<20*120;i++){B.step(.05);if(G.fbuild[0]&&G.fbuild[0].paused)paused++;}
      const near=G.enemies.filter(e=>!e.dead&&!(e.pat&&e.route)&&e.capTo==null/* a patrol on its round may pass the yard, and the captain's counterattack is his to send (issue 215: on 31 the patrols' new
        ways put SV1 near R1, and the captain sent it there) */&&Math.hypot(e.x-r.x,e.y-r.y)<60).map(e=>e.id);
      out.push('varv: marching '+marching.join(',')+' | built '+(G.units.length-n0)+' paused steps '+paused+' | enemies at yard after 120s: '+near.join(','));ok(marching.length===0&&G.units.length-n0>=1&&paused===0&&near.length===0,seed+' varv: nothing marches on a taken yard, it builds ('+(G.units.length-n0)+'), is never paused, no enemy at it after 120 s');}
  }
  const c=G.relays.find(r=>r.type==='central');B.capturePoint(c,null);out.push('central -> over '+G.over);ok(G.over===true,seed+' central: taking it ends the game');
  console.log(seed,out.join('\n   '));
}
console.log(fail?'FAILED':'ALL OK');process.exit(fail?1:0);

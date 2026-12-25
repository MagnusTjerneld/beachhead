global.performance={now:()=>0};
const B=require('./lib.js').game();
const V=process.argv[2]||'base';
/* the old start and round islands, so results compare; the captain bot (tests/kapten.js) plays today's islands and start, as Magnus does */
if(V!=='kapten'){B.WIN.all=false;B.COAST.n=0;B.SHAPE_CFG.force='rund';B.SHAPE_CFG.rough=0;}if(process.env.SALV)B.SALVAGE.mult=+process.env.SALV;if(process.env.ESHARE)B.ENEMY_SHARE.on=process.env.ESHARE!=='0';if(process.env.LOS)B.LOS.on=process.env.LOS!=='0';if(process.env.HEIGHT)B.HEIGHT_F.on=+process.env.HEIGHT;if(process.env.RANGEAIR)B.RANGE_F.air=+process.env.RANGEAIR;/* before any island is built: the piles get their value then */
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

/* reachability without A*: the bot asked A* once per defender every tick, and for unreachable targets A* floods the whole map.
   Connected components of the ground (4-connected, which is what A* without corner cutting reaches) give the same answer. */
/* the game's own predicate for a VARG (passTank: everything but rock and wall, and the ship's hull cells), not a copy of it (issue 181, 17 nov);
   passLand would be wrong here, the VARG is amphibious */
const GWc=B.GW,CELLc=B.CELL,passC=B.passTank;
const cellC=(x,y)=>Math.max(0,Math.min(GWc-1,Math.floor(y/CELLc)))*GWc+Math.max(0,Math.min(GWc-1,Math.floor(x/CELLc)));
let RV=null,LAB=null,NP=new Map(),FPC=new Map();
function reachVer(){const g=B.W.grid;let h=g.length;for(let i=0;i<g.length;i++)if(!passC(i))h=(Math.imul(h,31)+i)|0;
  if(h!==RV){RV=h;NP.clear();FPC.clear();const N=g.length;LAB=new Int32Array(N);let L=0;const q=new Int32Array(N);
    for(let i=0;i<N;i++){if(LAB[i]||!passC(i))continue;L++;let qh=0,qt=0;q[qt++]=i;LAB[i]=L;while(qh<qt){const c=q[qh++],cx=c%GWc,cy=(c/GWc)|0;
      if(cx>0&&!LAB[c-1]&&passC(c-1)){LAB[c-1]=L;q[qt++]=c-1;}if(cx<GWc-1&&!LAB[c+1]&&passC(c+1)){LAB[c+1]=L;q[qt++]=c+1;}
      if(cy>0&&!LAB[c-GWc]&&passC(c-GWc)){LAB[c-GWc]=L;q[qt++]=c-GWc;}if(cy<GWc-1&&!LAB[c+GWc]&&passC(c+GWc)){LAB[c+GWc]=L;q[qt++]=c+GWc;}}}}}
function nearestP(t){if(NP.has(t))return NP.get(t);const N=GWc*GWc,seen=new Uint8Array(N),qu=[t];seen[t]=1;let r=-1;
  for(let h=0;h<qu.length;h++){const c=qu[h];if(passC(c)){r=c;break;}const cx=c%GWc,cy=(c/GWc)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GWc||ny>=GWc)continue;const n=ny*GWc+nx;if(!seen[n]){seen[n]=1;qu.push(n);}}}
  NP.set(t,r);return r;}
function labsOf(s){if(passC(s))return[LAB[s]];const cx=s%GWc,cy=(s/GWc)|0,o=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=cx+dx,ny=cy+dy;if((!dx&&!dy)||nx<0||ny<0||nx>=GWc||ny>=GWc)continue;const n=ny*GWc+nx;if(passC(n)&&(!(dx&&dy)||(passC(cy*GWc+nx)&&passC(ny*GWc+cx))))o.push(LAB[n]);}return o;}
function reach(sx,sy,tx,ty){const s=cellC(sx,sy);let t=cellC(tx,ty);if(!passC(t)){t=nearestP(t);if(t<0)return false;}if(s===t)return true;return labsOf(s).includes(LAB[t]);}
function fpOK(u,e){const k=labsOf(cellC(u.x,u.y)).join(',')+'|'+e.id+'|'+e.visibleNow;if(!FPC.has(k))FPC.set(k,!!B.firingPoint(u,e));return FPC.get(k);}
let kapten=null;
function play(seed,limit){
  if(process.env.T45_UPPDRAG)B.newGame(seed,'auto',{uppdrag:process.env.T45_UPPDRAG,isle:seed});else B.newGame(seed);const G=B.G;G.running=true;
  if(V==='kapten')kapten=require('./kapten.js')(B,{reach,fpOK,reachVer});
  // T45_EXPLORE=1: one extra SPARV explores freely from the start and is left alone by the bot; T45_RADIO sets its radio range
  if(process.env.T45_RADIO)B.RADIO.r=+process.env.T45_RADIO;const exK={};let exS=null;if(process.env.T45_EXPLORE){exS=B.makeUnit('scout',B.W.landing.x,B.W.landing.y+60);exS.simX=1;G.units.push(exS);B.giveOrder(exS,{type:'explore',post:'def'},false,'mission');}
  const landPct=()=>{let a=0,k=0;const g=B.W.baseGrid;for(let i=0;i<g.length;i+=2)if(g[i]>1){a++;if(G.known[i])k++;}return Math.round(k/a*100);};
  if(V==='nosalv')G.krokAuto=false;
  if(process.env.START)G.res=+process.env.START;if(process.env.BASE)B.INCOME.base=+process.env.BASE;if(process.env.RELAY)B.INCOME.relay=+process.env.RELAY;
  // KROK_BROKE=0 keeps a KROK hit below 60 % on its pad until it is repaired, as before 23 okt
  if(process.env.KROK_BROKE!=null)B.KROK_BROKE.on=process.env.KROK_BROKE!=='0';
  const lostK={},seenDead=new Set(),killers={};
  const cat={},known=new Map();let logTop=null,res15=null,res30=null,tick=0,maxRes=0,krokBusy=0,krokN=0,firstRelay=null,zeroT=0;
  while(G.time<limit&&!G.over){
    if(exS)for(const m of [300,600,890])if(!exK[m]&&G.time>=m)exK[m]=landPct()+(exS.dead?'x':'');
    B.step(.05);tick++;
    // T45_LOG=1 prints the game's log as it goes, for following one game
    if(process.env.T45_LOG){/* the log is newest first and keeps 40 */const nw=[];for(const l of G.log){if(l===logTop)break;nw.push(l);}if(G.log[0])logTop=G.log[0];for(const l of nw.reverse())console.log(Math.round(l.t),l.who||'',l.text);}
    // salvage accounting
    if(tick%20===0){const now=new Set(G.wrecks.map(w=>w.id));for(const w of G.wrecks)known.set(w.id,w);for(const[id,w]of known)if(!now.has(id)){const k=w.own?'own':w.kind==='rubble'||w.kind==='crate'||w.kind==='hulk'?w.kind:'enemy';cat[k]=(cat[k]||0)+w.value;known.delete(id);}
      for(const u of G.units)if(u.dead&&!seenDead.has(u.id)){seenDead.add(u.id);lostK[u.kind]=(lostK[u.kind]||0)+1;if(u.kind==='scout'||process.env.ALLK){let k='?',t=-1;for(const id in u.hitBy)if(u.hitBy[id]>t){t=u.hitBy[id];k=id;}const e=G.enemies.find(x=>x.id===k);const key=u.kind+'<'+(e?e.kind+(e.seen?'':'(osedd)'):k);killers[key]=(killers[key]||0)+1;}}
      for(const k of G.kroks){krokN++;if(k.state!=='idle')krokBusy++;}maxRes=Math.max(maxRes,G.res);if(res15==null&&G.time>=900)res15=Math.round(G.res);if(res30==null&&G.time>=1800)res30=Math.round(G.res);
      if(firstRelay===null&&G.relays.some(r=>r.captured))firstRelay=Math.round(G.time);if(G.res<2)zeroT++;}
    if(tick%40)continue;
    if(kapten){kapten(G);if(process.env.T45_WHY&&tick%1200===0){const a=G.units.filter(u=>!u.dead&&u.kind!=='mus');console.log(Math.round(G.time),'res',Math.round(G.res),'kills',G.enemies.filter(e=>e.dead).length,G.kap.why,G.kap.tgt?'mål '+G.kap.tgt.id:'',G.kap.blocker?'[blk '+G.kap.bkWhy+']':'',G.kap.scan?'[scan '+G.kap.scan.key+(G.kap.scan.done?' klar':'')+' '+Math.round(G.time-G.kap.scan.t)+']':'',a.map(u=>u.name+':'+Math.round(u.hp/u.maxhp*100)+(u.rtb?'s':'')).join(' '));}continue;}
    const alive=G.units.filter(u=>!u.dead);
    const cnt=k=>alive.filter(u=>u.kind===k).length+G.build.filter(b=>b.kind===k).length;
    const aaAlive=G.enemies.some(e=>!e.dead&&e.kind==='aa');
    const want=V==='rush'?[['eng',1],['tank',6]]:V==='farm'?[['eng',3]]:[...(aaAlive?[['scout',1]]:[]),['tank',2],['drone',1],['tank',3],['eng',2],['tank',Math.min(7,4+Math.floor(G.res/350))]];
    /* the plan in order, saving up for the next rather than skipping to something cheaper, as the captain bot does: with the game's start of 500
       (issue 103) a list that bought whatever it could afford spent it on a BÄVER, HÖK and GETING and never reached a VARG (Magnus 30 okt) */
    /* cost, build time and the queue are the game's own (TYPES, buildCost, queueBuild; issue 181, 17 nov): the bot had its own table, with a GETING at 40 and 8 s
       where the game says 60 and 10 */
    const unmet=want.find(([k,n])=>cnt(k)<n);if(unmet&&G.res>=B.buildCost(unmet[0]))B.queueBuild(unmet[0]);
    if(V!=='nosalv'&&G.kroks.length+G.build.filter(b=>b.kind==='krok').length<(V==='farm'?4:3)&&G.res>=(V==='farm'?B.KROK_COST:400)&&G.wrecks.filter(w=>!w.claimed).length>4){G.res-=B.KROK_COST;G.build.push({kind:'krok',t:20,total:20});}
    if(V==='farm'){for(const e of alive.filter(u=>u.kind==='eng')){if(e.orders.length)continue;const ss=G.structs.filter(s=>!s.dead&&!G.enemies.some(x=>!x.dead&&d(x,s)<x.range+40)).sort((a,b)=>d(a,e)-d(b,e));const s=ss.find(s=>!G.units.some(o=>o!==e&&o.orders[0]&&o.orders[0].s===s));if(s){s.krok=true;B.giveOrder(e,{type:'demolish',s,post:'def'},false);}}continue;}
    const tanks=alive.filter(u=>u.kind==='tank');
    const cen=tanks.length?{x:tanks.reduce((s,u)=>s+u.x,0)/tanks.length,y:tanks.reduce((s,u)=>s+u.y,0)/tanks.length}:{x:G.units[0]?G.units[0].x:0,y:0};
    const defs0=G.enemies.filter(e=>!e.dead).sort((a,b)=>d(a,cen)-d(b,cen));
    const t0=tanks[0];let tgt=null;
    reachVer();
    for(const e of defs0){if(!t0){tgt=e;break;}if(reach(t0.x,t0.y,e.x,e.y)||fpOK(t0,e)){tgt=e;break;}}
    if(tgt)tgt.seen=true;
    /* service costs material (19 okt): with none left a VARG on the plate waits for good, so the bot sends it out unrepaired, as a
       player would; below 30 % it stays */
    const stuck=t=>t.rtb&&t.onPad&&t.noResT!=null&&G.res<2&&t.hp>=t.maxhp*.3;
    for(const t of tanks){if((t.rtb&&!stuck(t))||t.awaitRep||(t.orders[0]&&t.orders[0].toRep)||t.hp<t.maxhp*.3)continue;if(tgt&&(!t.orders[0]||t.orders[0].enemy!==tgt)){t.orders=[];B.giveOrder(t,{type:'attack',enemy:tgt,post:'off'},false);}}
    if(V!=='rush'&&tgt&&!tgt.visibleNow&&tgt.kind==='aa'){const h=alive.find(u=>u.kind==='drone');if(h&&!h.rtb&&h.hp>h.maxhp*.6&&tanks.some(t=>d(t,tgt)<t.range)){const dir=Math.atan2(cen.y-tgt.y,cen.x-tgt.x),p={x:tgt.x+Math.cos(dir)*165,y:tgt.y+Math.sin(dir)*165};const o=h.orders[0];if(!o||o.type!=='obs'||d(o,p)>25||o.post!=='off'){h.orders=[];B.giveOrder(h,{type:'obs',x:p.x,y:p.y,post:'off'},false);}}}
    else if(V!=='rush'&&tgt&&!tgt.visibleNow){
      const dir=Math.atan2(cen.y-tgt.y,cen.x-tgt.x);
      const umbrella=G.enemies.some(a=>!a.dead&&a.kind==='aa'&&d(a,tgt)<215);
      const sc=alive.find(u=>u.kind==='scout'&&!u.simX),h=alive.find(u=>u.kind==='drone');
      const sp=umbrella&&sc?sc:h;
      if(sp&&!sp.rtb){/* outside the reach the target hears a low GETING at (sig 70 since 22 okt; 68 m was chosen when it was 45) */const R=sp===sc?Math.min(sc.vision-10,B.reachVs(tgt,sc)+20):150;const p={x:tgt.x+Math.cos(dir)*R,y:tgt.y+Math.sin(dir)*R};const o=sp.orders[0];const post=sp===sc&&umbrella?'off':'def';if(!o||o.type!=='obs'||d(o,p)>25||o.post!==post){sp.orders=[];B.giveOrder(sp,{type:'obs',x:p.x,y:p.y,post},false);}}
    }
    const engs=alive.filter(u=>u.kind==='eng'),e=engs[0];
    if(e&&!e.orders.length){
      const job=[...G.relays.filter(r=>!r.captured&&!r.guards.some(id=>G.enemies.find(x=>x.id===id&&!x.dead))).map(r=>({type:'capture',relay:r})),
                 ...G.barriers.filter(b=>!b.cleared&&!G.enemies.some(x=>!x.dead&&x.kind!=='aa'&&(d(x,b)<x.range+5||b.sides.some(sd=>sd.z!==b.far&&d(x,sd)<x.range+5)))).map(b=>({type:'clear',barrier:b})),
                 ...(G.mines||[]).filter(m=>m.found&&!m.cleared).map(m=>({type:'demine',mine:m}))];
      const pass=i=>B.W.grid[i]!==4&&B.W.grid[i]!==5;const reachable=j=>j.relay?reach(e.x,e.y,j.relay.x,j.relay.y):j.mine?(()=>{const sd=B.mineSide(j.mine,e);return reach(e.x,e.y,sd.x,sd.y);})():j.barrier.sides.some(s=>reach(e.x,e.y,s.x,s.y));
      job.sort((a,b)=>d(e,a.relay||a.barrier||a.mine)-d(e,b.relay||b.barrier||b.mine));const okj=job.filter(reachable);job.length=0;job.push(...okj);
      if(job[0]){job[0].post='def';B.giveOrder(e,job[0],false);e.override=true;}
    }
    const e2=engs[1];
    if(V!=='nosalv'&&e2&&!e2.orders.length){const ss=G.structs.filter(s=>!s.dead&&!G.enemies.some(x=>!x.dead&&d(x,s)<x.range+40)).sort((a,b)=>d(a,e2)-d(b,e2));const s0=ss.slice(0,6).find(s=>reach(e2.x,e2.y,s.x,s.y));if(s0){s0.krok=true;B.giveOrder(e2,{type:'demolish',s:s0,post:'def'},false);}}
  }
  const lost={};for(const l of G.log)0;
  if(process.env.DBG&&G.kap)console.log('kapten:',G.kap.why,G.kap.tgt&&G.kap.tgt.id,G.kap.bound&&[Math.round(G.kap.bound.x),Math.round(G.kap.bound.y)]);
  if(process.env.DBG){for(const u of G.units.filter(u=>!u.dead))console.log(u.name,Math.round(u.x),Math.round(u.y),u.state,u.orders[0]&&u.orders[0].type,u.orders[0]&&u.orders[0].enemy&&u.orders[0].enemy.id);for(const e of G.enemies.filter(e=>!e.dead))console.log(' ',e.id,e.kind,Math.round(e.x),Math.round(e.y),'seen',e.seen,'vis',e.visibleNow,'hp',Math.round(e.hp));console.log(G.relays.map(r=>r.id+':'+r.captured+':'+r.guards).join(' '),'barriers',G.barriers.map(b=>b.id+(b.cleared?'x':'')).join(' '));}
  return {seed,failed:!!G.failed,cen:(G.relays.find(r=>r.type==="central")||{}).capT,lim:G.misLimit||undefined,kills:G.enemies.filter(e=>e.dead).length,explore:exS?exK:undefined,over:G.over,t:Math.round(G.time),r1:firstRelay,cap:G.relays.filter(r=>r.captured).length,lost:G.unitsLost,net:G.lostValue-G.salvagedOwn,res:Math.round(G.res),maxRes:Math.round(maxRes),res15,res30,zeroT,svc:Math.round(G.svcSpent||0),salv:G.salvaged,cat,kroks:G.kroks.length,krokBusy:krokN?Math.round(krokBusy/krokN*100):0,lostK,killers,structsLeft:G.structs.filter(s=>!s.dead).length+'/'+G.structs.length,ek:G.eCap?G.eCap.stat:undefined};
}
// seeds: a comma list, 'quick' (four islands, about a minute) or nothing (all ten, two to three minutes)
/* the captain bot's ten start with the five islands Magnus has recorded long games on */
const seeds=(process.argv[3]==='quick'?'1234,7341,4242,9001':process.argv[3]||(V==='kapten'?'1490,9949,3019,1234,9027,7341,4242,9001,2718,5555':'1234,7341,4242,9001,2718,5555,31,77,1001,1002')).split(',').map(Number);
const lim=+(process.argv[4]||3600);
const summary=rs=>{const won=rs.filter(r=>r.over&&!r.failed);const avg=(a,f)=>a.length?Math.round(a.reduce((s,r)=>s+f(r),0)/a.length):'-';
console.log(V,'won',won.length+'/'+rs.length,'avg time(won)',avg(won,r=>r.t),'avg lost',avg(rs,r=>r.lost),'avg kills',avg(rs,r=>r.kills),'lost/kill',(rs.reduce((a,r)=>a+r.lost,0)/Math.max(1,rs.reduce((a,r)=>a+r.kills,0))).toFixed(2),'avg net',avg(rs,r=>r.net),'avg salv',avg(rs,r=>r.salv),'avg endRes',avg(rs,r=>r.res),'avg s at 0',avg(rs,r=>r.zeroT),'krokBusy%',avg(rs,r=>r.krokBusy));};
// several seeds run in parallel child processes, one per core (each game is independent); T45_SERIAL=1 runs them in turn
if(seeds.length>1&&!process.env.T45_SERIAL&&!process.env.T45_CHILD){
  const {spawn}=require('child_process'),n=Math.max(1,+(process.env.T45_JOBS||require('os').cpus().length));const out=new Map();let next=0,live=0;
  const go=()=>{while(live<n&&next<seeds.length){const sd=seeds[next++];live++;let buf='';
    const c=spawn(process.execPath,[__filename,V,String(sd),String(lim)],{env:Object.assign({},process.env,{T45_CHILD:'1'})});
    c.stdout.on('data',d=>buf+=d);let err='';c.stderr.on('data',d=>{err=(err+d).slice(-2000);process.stderr.write(d);});c.on('error',e=>err+=e.message);
    c.on('close',(code,sig)=>{live--;const line=buf.split('\n').find(l=>l.startsWith('{'));if(line){out.set(sd,JSON.parse(line));console.log(line);}else console.log('seed',sd,'failed: exit code '+code+(sig?', signal '+sig:'')+', last output: '+((err||buf).trim().split('\n').slice(-3).join(' | ').slice(-400)||'none'));/* issue 332: a seed failed under load without a word on why */
      if(out.size+(next-out.size-live)>=seeds.length&&!live&&next>=seeds.length)summary(seeds.map(s2=>out.get(s2)).filter(Boolean));else go();});}};go();
}else{const rs=[];for(const s of seeds){const r=play(s,lim);rs.push(r);console.log(JSON.stringify(r));}if(!process.env.T45_CHILD)summary(rs);}

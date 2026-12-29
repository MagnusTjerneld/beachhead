// The land division laid out on the game's islands (issue 351): node tests/lant.js from to [more islands, by commas]. Not part of run.js: about two seconds an island, each built with and without it.
// Flags what may not happen: a division that fails, an island that can no longer be won, a point without a road, a house in water, on a road, on another house or by a light, a tree on a road or in a
// house, a dock in Birka's way, a number that is none, two builds that differ, and a failed division that leaves something behind. LANT_TRACE=1 prints the whole error.
process.env.BH_KUST=process.env.BH_KUST||'1';const L=require('./lib.js');L.seed();const B=L.game(),{GW,GH,CELL,LANT,cellIdx,heightAt}=B,[,,a,b,more]=process.argv;
const list=[];for(let s=+a;s<=+b;s++)list.push(s);for(const s of(more||'').split(',').filter(Boolean))list.push(+s);
const bad={},add=(k,s)=>(bad[k]||(bad[k]=[])).push(s),D2=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),sum={n:0,ok:0,ms:[],was:{},now:{}};
const segD=(p,u,v)=>{const x=v.x-u.x,y=v.y-u.y,l=x*x+y*y||1,t=Math.max(0,Math.min(1,((p.x-u.x)*x+(p.y-u.y)*y)/l));return Math.hypot(p.x-u.x-x*t,p.y-u.y-y*t);},lineD=(p,R)=>{let d=1e9;for(const r of R||[])for(let i=1;i<r.length;i++)d=Math.min(d,segD(p,r[i-1],r[i]));return d;};
const isle=(s,on)=>{LANT.on=on;B.newGame(s);return B.W;},hash=W=>{let h=7;const put=v=>{h=(Math.imul(h,31)+(Math.round(v*100)|0))|0;};for(const k of['grid','baseGrid','mark','skog','road','lane','vcls','diag','ev'])for(const v of W[k])put(v);
  for(const v of W.lawn||[])put(v);for(const k of['villas','cabins'])for(const q of W.decor[k]||[])if(q.deck)for(const n in q.deck)put(n==='k'?q.deck.k.charCodeAt(0):q.deck[n]);
  for(const k of['treeAll','coastStones','ridgeStones','bushes','junipers'])for(const q of W[k]||[]){put(q.x);put(q.y);}for(const k of['villas','cabins','sheds','jetties','boats','yards'])for(const q of W.decor[k]||[]){put(q.x);put(q.y);put(q.a);put(q.h||0);}for(const k of['roads','lanes','paths'])for(const r of W[k]||[])for(const p of r){put(p.x);put(p.y);}return h;};
const decks=W=>[...(W.decor.villas||[]),...(W.decor.cabins||[])].filter(q=>q.deck);
const count=W=>({decks:decks(W).length,lawn_m2:(W.lawn||[]).reduce((n,v)=>n+v*6.25,0),villas:(W.decor.villas||[]).length,cabins:(W.decor.cabins||[]).length,yards:(W.decor.yards||[]).length,boathouses:(W.decor.sheds||[]).length,docks:(W.decor.jetties||[]).length,boats:(W.decor.boats||[]).length,roads:W.roads.length,lanes:(W.lanes||[]).length,paths:(W.paths||[]).length,trees:W.treeAll.length});
for(const s of list){try{
  let W=isle(s,0);const v0=B.validWorld(W)/* asked after the defence is laid out, as for the new one: it says no to most then */,h0=hash(W),c0=count(W),far0=(W.relays||[]).map(r=>lineD(r,[...W.roads,...W.lanes]));W=isle(s,1);const D=W.decor;sum.n++;
  if(W.landWhy===undefined){add('the division was not run',s);continue;}if(W.landWhy){add('the division failed',s+': '+W.landWhy);if(hash(W)!==h0)add('a failed division left something behind',s);continue;}
  sum.ok++;sum.ms.push(W.landMs);const c1=count(W);for(const k in c1){sum.was[k]=(sum.was[k]||0)+c0[k];sum.now[k]=(sum.now[k]||0)+c1[k];}
  if(v0&&!B.validWorld(W))add('no longer to be won',s+': '+W.why);for(const v of W.ev)if(!Number.isFinite(v)){add('a height that is no number',s);break;}
  const H=[...D.villas.map(q=>[q,'villa']),...D.cabins.map(q=>[q,'cabin'])],lights=[...(D.secs||[]),...(D.light?[D.light]:[]),...(D.baks||[])],R=[...W.roads,...W.lanes];
  for(const[q,k]of[...H,...D.sheds.map(q=>[q,'boathouse']),...D.yards.map(q=>[q,q.k]),...D.jetties.map(q=>[q,'dock']),...D.boats.map(q=>[q,'boat'])])if(![q.x,q.y,q.a].every(Number.isFinite)||q.h!==undefined&&!Number.isFinite(q.h))add('a place that is no number',s+' '+k);
  H.forEach(([q,k],i)=>{if(heightAt(q.x,q.y)<.4)add('a house in the water',s+' '+k);if(W.road[cellIdx(q.x,q.y)])add('a house on a road',s+' '+k);if(lineD(q,R)<4.5)add('a road through a house',s+' '+k+' '+lineD(q,R).toFixed(1));if(Math.abs(q.h-heightAt(q.x,q.y))>.05)add('a house off the ground',s+' '+k);
    if(lights.some(z=>D2(z,q)<195))add('a house by a light',s+' '+k);for(let j=i+1;j<H.length;j++)if(D2(H[j][0],q)<9)add('two houses together',s+' '+D2(H[j][0],q).toFixed(1));
    let lo=1e9,hi=-1e9;for(let n=0;n<8;n++){const h=heightAt(q.x+Math.cos(n*Math.PI/4)*5,q.y+Math.sin(n*Math.PI/4)*5);lo=Math.min(lo,h);hi=Math.max(hi,h);}if(hi-lo>2.2)add('a house on a slope',s+' '+k+' '+(hi-lo).toFixed(1));});
  (W.relays||[]).forEach((r,i)=>{const d=lineD(r,R);if(d>Math.max(30,far0[i]+8))add('a point without a road',s+' R'+(i+1)+' '+d.toFixed(0)+' m, before '+far0[i].toFixed(0));});
  for(const j of D.jetties)if(W.nearPath(j.x+Math.cos(j.a)*j.len,j.y+Math.sin(j.a)*j.len,20))add('a dock in the way of Birka',s);
  {const bs=D.boats.map(b=>B.boatBox(b));let hit=0,dk=0;for(let i=0;i<bs.length;i++){for(let k=i+1;k<bs.length;k++)if(B.boxTouch(bs[i],bs[k],0))hit++;for(const j of D.jetties)if(B.boxTouch(bs[i],B.dockBox(j),0))dk++;}if(hit)add('boats that touch',s+' '+hit);if(dk)add('a boat in a dock',s+' '+dk);}
  /* the decks: on the ground that is there, off the roads, clear of other houses, docks and trees; and the lawns off the roads and out of the water */
  for(const q of decks(W)){const k=q.deck,T=B.DECK[k.k],base=heightAt(q.x,q.y)-(q.style?.1:0),m=B.deckPt(q,k,0,T.o/2);let up=-9,dn=9,near=99;for(let i=0;i<=8;i++)for(let j=0;j<=4;j++){const p=B.deckPt(q,k,(i/8-.5)*T.w,j/4*T.o),g=heightAt(p.x,p.y)-base;up=Math.max(up,g-T.top);dn=Math.min(dn,g-T.top);near=Math.min(near,lineD(p,R));}
    const n=s+' '+(q.style||q.type)+' '+k.k;if(up>-.05)add('the ground through a deck',n+' '+up.toFixed(2));if(-dn>B.DECK_DROP[k.n]+.35)add('a deck in the air',n+' '+dn.toFixed(2));if(near<2)add('a deck on a road',n+' '+near.toFixed(1));
    for(const[o]of H)if(o!==q&&D2(o,m)<9)add('a deck by another house',n+' '+D2(o,m).toFixed(1));for(const t of W.treeAll)if(Math.abs(t.x-m.x)<4&&Math.abs(t.y-m.y)<4&&D2(t,m)<T.o/2+.5){add('a tree in a deck',n);break;}}
  {let rd=0,wt=0;const w=GW*4;(W.lawn||[]).forEach((v,i)=>{if(!v)return;const p={x:(i%w)*2.5+1.25,y:((i/w)|0)*2.5+1.25};if(heightAt(p.x,p.y)<1)wt++;if(W.road[cellIdx(p.x,p.y)]&&lineD(p,W.roads)<2)rd++;});if(wt)add('a lawn in the water',s+' '+wt);if(rd)add('a lawn on a road',s+' '+rd);}
  let tr=0,th=0;for(const t of W.treeAll){if(W.road[t.ci]&&lineD(t,W.roads)<3)tr++;for(const[q]of H)if(Math.abs(q.x-t.x)<6&&Math.abs(q.y-t.y)<6&&D2(q,t)<6){th++;break;}}if(tr)add('trees on a road',s+' '+tr);if(th)add('trees in a house',s+' '+th);
  const h1=hash(W);isle(s+100000,1);for(const k of[1,2,3,4,5,6,7,8])isle(s+100000+k,0);W=isle(s,1);if(hash(W)!==h1)add('two builds that differ',s);
}catch(e){add('an error',s+': '+(process.env.LANT_TRACE?e.stack:e.message));}}
/* a division that fails half way leaves the island as it was */
{const s=list[0],W=isle(s+200000,0),h0=hash(W),v=W.valid,w=console.warn;let r;console.warn=()=>{};W.valid=true;const g=W.gateCells,k=W.beach;W.beach=null;/* validWorld says no at the end, when all is laid out */try{r=W._divide();}catch(e){r='threw '+e.message;}
  console.warn=w;W.beach=k;W.gateCells=g;W.valid=v;if(r!==false)add('a forced failure was not caught',r);else if(hash(W)!==h0)add('a failed division left something behind',s+200000);}
sum.ms.sort((x,y)=>x-y);console.log(a+' to '+b+(more?' and '+more:'')+': '+sum.ok+' of '+sum.n+' islands divided, '+(sum.ms[sum.ms.length>>1]||0)+' ms (most '+(sum.ms[sum.ms.length-1]||0)+')');
console.log('  an island, before and now: '+Object.keys(sum.now).map(k=>k+' '+(sum.was[k]/sum.ok).toFixed(1)+' > '+(sum.now[k]/sum.ok).toFixed(1)).join(', '));
for(const k in bad)console.log('  FLAG '+k+': '+bad[k].length+' ('+bad[k].slice(0,6).join('; ')+')');process.exit(Object.keys(bad).length?1:0);

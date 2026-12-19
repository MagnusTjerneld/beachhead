// Code review 19 dec. Issue 214: another doctrine than the island's own (W._replan) planned the defence on the grid from before the buildings,
// so a bunker or a troop could stand on a building's cell or inside a villa or cottage. Now a new plan keeps the buildings' cells and a margin
// round them, the farms', masts' and the decoration's houses, out of every enemy's place (planDefense, issue 214).
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const near=8,docs=['framskjutet','djup','fastning','rorligt'],seeds=[1264,3402,6795,2024,9052,5555];let n=0,bad=[],base=0;
for(const seed of seeds)for(const doc of docs){B.newGame(seed,doc);const G=B.G,W=B.W,D=W.decor||{};n++;
  const H=[...(D.villas||[]),...(D.cabins||[]),...(D.sheds||[]),...(D.light?[D.light]:[])];
  const sc=new Set(G.structs.map(s=>s.cell));
  for(const e of G.enemies){if(e.dead)continue;const c=B.cellIdx(e.x,e.y);
    const s=G.structs.find(q=>Math.hypot(q.x-e.x,q.y-e.y)<near),h=H.find(q=>Math.hypot(q.x-e.x,q.y-e.y)<near);
    if(sc.has(c)||s||h){const r=seed+' '+(G.doc||W.baseDoc)+': '+e.id+(sc.has(c)?' on a building\'s cell':s?' within '+near+' m of '+s.kind:' within '+near+' m of a house');if(G.doc)bad.push(r);else base++;console.log('  '+r);}}}
ok(n===seeds.length*docs.length,'played '+n+' islands and doctrines');
ok(bad.length===0,'no enemy of another doctrine on or within '+near+' m of a building, villa, cottage, boathouse or the lighthouse ('+bad.length+')');
ok(base===0,'nor of the island\'s own doctrine ('+base+')');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

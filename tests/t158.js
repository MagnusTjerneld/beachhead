// Code review 19 dec. Issue 212: a bunker the plan puts by a barrier, a minefield or a gap to cover it faces it, so the obstacle lies in
// its embrasure; it faced the way in to the nearest point, or the landing, and could not fire on what it was put there for.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let n=0,inC=0,bad=[];
for(const sd of [1185,1490,2024,3019,5555,7341,9027,9163,4242,2718]){B.newGame(sd);
  for(const e of B.W.enemies){if(e.kind!=='turret'||!e.watch)continue;n++;if(B.inCone(e,e.watch))inC++;else bad.push(sd+' '+e.id);}}
ok(n>=10,n+' bunkers set to cover a barrier, a minefield or a gap on ten islands');
ok(inC===n,inC+' of '+n+' have it in their embrasure'+(bad.length?': not '+bad.join(', '):''));
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

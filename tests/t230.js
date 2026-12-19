// Issue 218: W.plan agrees with what is put out. The plan (left, spent) was written before the harbour's guard bunker, which was taken with
// take('turret') without reading the answer and so was put out past the budget too, and the pockets' robot teams past the budget (over++) were
// not counted in spent. Now the plan is written last and every defender put out, past the budget or not, is in spent.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const check=sd=>{B.newGame(sd);const P=B.W.plan,cnt={},sp={};for(const e of B.W.enemies)cnt[e.kind]=(cnt[e.kind]||0)+1;
  for(const k in P.spent){const kk=k.replace(/^g_/,'');if(kk==='barrier'||kk==='mine')continue;sp[kk]=(sp[kk]||0)+P.spent[k];}
  return{P,diff:Object.keys({...cnt,...sp}).filter(k=>(cnt[k]||0)!==(sp[k]||0)).map(k=>k+' '+(cnt[k]||0)+' utlagda, '+(sp[k]||0)+' i spent')};};
/* 49: djup, a pocket's robot team past the budget */
{const r=check(49);ok(r.P.overBudget>=1,'ö 49 puts a robot team out past the budget (overBudget '+r.P.overBudget+')');
  ok(r.diff.length===0,'ö 49: spent counts every defender put out'+(r.diff.length?' ('+r.diff.join(', ')+')':''));}
for(const sd of[1264,3410,22]){const r=check(sd);ok(r.diff.length===0,'ö '+sd+': spent counts every defender put out'+(r.diff.length?' ('+r.diff.join(', ')+')':''));}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

// Code review 19 dec. Issue 226: checkWin and misFail set G.over in the middle of step, but the rest of the step ran anyway (income, units,
// the enemy), and frameBody's loop ran up to three more steps in the same frame, so the end screen and the result could differ by a step.
// Now step returns once G.over is set, after the mission's tick and after the units (a point taken that won), and the loop stops.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
B.newGame(2024);const G=B.G;G.running=true;
B.step(.033);
const t0=G.kt;G.misW={kind:'tank',mis:true};G.misGot=false;
B.step(.033);
ok(G.over&&G.failed,'the lost cargo ends the mission in step');
ok(G.kt===t0,'nor does the rest of the step run (markKnown\'s clock '+t0+' -> '+G.kt+')');
ok(/for\(const u of G\.units\)updateUnit\(u,dt\);\s*if\(G\.over\)return;/.test(src),'step returns after the units when a taken point won the map');
ok(/while\(t>1e-6&&!G\.over\)\{const st=Math\.min\(t,\.033\);step\(st\);/.test(src),'frameBody\'s loop stops at the end');
done();

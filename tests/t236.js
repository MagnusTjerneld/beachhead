// Issue 266: fields and parameters that were written and never read (search over index.html, tests and proto): mkCistern's fireAt and hp
// (OIL.bigHp is what counts), mkCisternS's fireAt, mkKraftverk's lampAt, mkPumphus's pipeEnd, the tanker's and the ferry's funnelTop, ram in the
// GÄDDA branch, aimTarget's hidden (never true), buildWorldTry's move, W.shapeFrom, V.r1From, V.r1Swap, V.r1Stuck and W.r2moved; the east
// cardinal mark's cones set twice and then over again; and the shot found as G.fx[G.fx.length-2], which counted on one flash after it: launch
// returns the shot now. (sit.office, also on the list, is read since issue 262.)
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
const code=src.replace(/\/\*[\s\S]*?\*\//g,'');/* the comments may name them */
for(const[re,what]of[[/userData\.(fireAt|lampAt|pipeEnd|funnelTop|hp)=/,'model fields no one reads'],[/ram=U\.ram/,'ram in the GÄDDA branch'],[/function aimTarget\(u,hidden\)|aimTarget\(u,false\)/,'aimTarget\'s hidden'],
  [/function buildWorldTry\(seed,tryK,type,move\)|buildWorldTry\([^)]*,true\)/,'buildWorldTry\'s move'],[/\b(W\.shapeFrom|V\.r1From|V\.r1Swap|V\.r1Stuck|W\.r2moved)\b/,'the world\'s unread diagnostics'],
  [/G\.fx\[G\.fx\.length-2\]/,'the shot found two places from the end'],[/g\.children\[g\.children\.length-2\]\.position\.y=top\+1\.0/,'the east mark\'s cones set over again']])
  ok(!re.test(code),'gone: '+what+(re.test(code)?' ('+code.match(re)[0]+')':''));
/* launch gives the shot it put in G.fx */
B.newGame(5756);const G=B.G,u=B.makeUnit('tank',G.units[0].x,G.units[0].y),e=B.makeEnemy({id:'X1',kind:'inf',x:u.x+60,y:u.y});G.enemies.push(e);
G.units.push(u);
{const s0=G.fx.length;B.launchTest(u,e,0);const sh=G.fx.slice(s0).find(q=>q.k==='shot');ok(!!sh&&sh.t===0&&G.fx.length===s0+2,'launchTest finds its shot through launch\'s return (a shot and a flash)');}
done();

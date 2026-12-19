// Code review 19 dec. Issue 229: a high GETING never sees troops, so it is neither sent to spot a camouflaged team on foot nor counted
// as an aircraft already seeing it; it hovered blind, and the VARG waited for ever.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G;
function fresh(sd){B.newGame(sd);G=B.G;G.running=true;G.netAll=true;G.mines=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;G.units=[];G.enemies=[];return G;}
const put=(k,x,y)=>{const u=B.makeUnit(k,x,y);G.units.push(u);return u;};
const foe=()=>{const L=G.relays[0],e=B.makeEnemy({id:'I9',kind:'inf',x:L.x,y:L.y});G.enemies.push(e);e.seen=true;e.lx=e.x;e.ly=e.y;e.shown=false;e.visibleNow=false;return e;};
const high=g=>{g.high=true;g.ga=null;return g;};
// a lone high GETING is not sent: the line asks for spotting from the air instead
fresh(5756);
{const e=foe(),v=put('tank',e.x+150,e.y),g=high(put('scout',e.x+300,e.y));
  B.requestSpot(v,e);ok(!(g.orders[0]&&g.orders[0].spotFor===e),'a high GETING is not sent to spot troops');
  ok(G.log.some(l=>/Ser inte/.test(l.text)),'the VARG says it cannot see them and asks for spotting');}
// a high GETING over the troops does not count as seeing them: a low one is sent
fresh(5756);
{const e=foe(),v=put('tank',e.x+150,e.y),g=high(put('scout',e.x+20,e.y)),g2=put('scout',e.x+400,e.y);
  B.requestSpot(v,e);ok(g2.orders[0]&&g2.orders[0].spotFor===e,'with a high GETING over them, the low GETING is sent');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

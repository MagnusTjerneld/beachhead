// Issue 245 (Magnus 19 dec): no coordinated counterattack without the captain. With the captain on and the command centre taken, taking a forward
// yard or the harbour sends nobody there; the units react only to what they see themselves. Before, the old counterattack sent the three nearest
// mobile enemies at once, whatever they were doing. With the captain off the old counterattack stands, as the game without him.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const seedRand=s=>{let x=s>>>0;Math.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
function fix(cap,type){seedRand(7);B.newGame(1264);const G=B.G;G.running=true;G.units=[];B.setCap(cap);
  G.relays.find(q=>q.type==='central').captured=true;
  let r=G.relays.find(q=>q.type===type);if(!r){r=G.relays.find(q=>!['central','radar','hamn','farja'].includes(q.type));r.type=type;}
  const n=G.enemies.filter(e=>!e.dead&&e.mobile).length;for(const e of G.enemies)e.march=null;B.capturePoint(r,null);
  return{G,r,n,sent:G.enemies.filter(e=>!e.dead&&e.mobile&&e.march).length,line:G.log.some(l=>/rycker ut mot/.test(l.text))};}
for(const t of['varv','hamn']){
  const a=fix(true,t);ok(a.n>=3&&a.sent===0&&!a.line,t+': captain on, command centre taken: nobody is sent ('+a.sent+' of '+a.n+' mobile)');
  const b=fix(false,t);ok(b.sent>=1&&b.line,t+': captain off: the old counterattack goes ('+b.sent+')');}
B.setCap(true);
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

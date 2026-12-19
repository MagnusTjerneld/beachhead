// Issue 242 (Magnus 19 dec): the enemy captain does not know that a station is taken until somebody has seen it. A taken station goes the same way
// as a silent post (issue 188): the captain finds it at the roll call every CAP.roll s, or when a mobile enemy comes within CAP.findR of it.
// Before, the counterattack (or "avvaktar") came CAP.lag s after the taking, read from the world, also when no enemy was near.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G,S;
const seedRand=s=>{let x=s>>>0;Math.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
/* a station S taken by the player with nobody of ours there, and a reserve of mobile troops far from it */
function fix(){seedRand(7);B.newGame(1264);G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;
  B.setCap(true);B.CAP2.on=true;
  const ok2=q=>!['central','radar','hamn','farja'].includes(q.type);S=G.relays.find(ok2);
  const far=G.relays.filter(q=>q!==S&&q.type!=="central"&&Math.hypot(q.x-S.x,q.y-S.y)>150).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0];
  G.enemies=[];for(let i=0;i<6;i++)G.enemies.push(B.makeEnemy({id:'RS'+(i+1),kind:'inf',x:far.x+10+i*6,y:far.y+10}));
  S.captured=true;S.capT=G.time;S.capKnown=null;}
const run=(sec,f)=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++){B.step(.05);if(f)f(i);}};
const dec=()=>G.eCap?G.eCap.log.filter(d=>['counter','gather','wait'].includes(d.type)&&d.z===G.relays.indexOf(S)):[];

// 1. nobody near the station: no decision about it before the roll call
fix();
{ok(G.enemies.every(e=>Math.hypot(e.x-S.x,e.y-S.y)>B.CAP.findR),'the reserve stands more than '+B.CAP.findR+' m from the station');
  run(B.CAP.roll-10);ok(dec().length===0&&S.capKnown==null,'no counterattack, gathering or wait '+(B.CAP.roll-10)+' s after the taking ('+dec().map(d=>d.type)+')');
  let at=null;run(30,()=>{if(at===null&&S.capKnown!=null)at=G.time;});
  ok(at!==null&&at>=B.CAP.roll-.1&&at<=B.CAP.roll+2,'the roll call finds it at '+B.CAP.roll+' s ('+(at&&at.toFixed(1))+')');
  run(30);ok(dec().length>=1,'and then the captain decides about it ('+dec().map(d=>d.type)+')');}

// 2. a mobile enemy that comes within CAP.findR finds it at once
fix();
{run(20);ok(S.capKnown==null&&dec().length===0,'20 s after the taking nothing is known');
  const e=G.enemies[0];e.x=S.x+30;e.y=S.y;e.hx=e.x;e.hy=e.y;e.route=null;e.march=null;run(1.5);
  ok(S.capKnown!=null&&S.capKnown<=G.time,'a mobile enemy 30 m from it finds it');
  run(15);ok(dec().length>=1,'and the captain decides about it ('+dec().map(d=>d.type)+')');}

console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

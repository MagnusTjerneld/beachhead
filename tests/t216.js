// Issue 303 (Magnus 19 dec): a KROK that the enemy's guns see only raises the alarm. Since issue 241 it is reported to the captain like every other
// unit; it still counts in his alert level and his alarm (the guns turn to it), but no longer as a threat to a zone (reinforcement) or as seen
// strength by a taken point (the counterattack's weighing and what it was built on).
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let G,S,P;
const seedRand=s=>{let x=s>>>0;Math.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
const run=sec=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++)B.step(.05);};
/* a post at P that sees a KROK (a big one: hp 5000) at the point given, a reserve of mobile troops, nobody of ours on the island */
function fix(atS){seedRand(7);B.newGame(1264);G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.known.fill(1);G.knownV++;G.krokAuto=false;
  B.setCap(true);B.CAP2.on=true;const ok2=q=>!['central','radar','hamn','farja'].includes(q.type);S=G.relays.find(ok2);P=G.relays.find(q=>q!==S&&!['central','radar'].includes(q.type));
  G.enemies=[B.makeEnemy({id:'OB',kind:'turret',x:P.x+20,y:P.y})];for(let i=0;i<6;i++)G.enemies.push(B.makeEnemy({id:'RS'+(i+1),kind:'inf',x:S.x+40+i*6,y:S.y+30}));
  if(atS){S.captured=true;S.capT=-1000;S.capKnown=30;/* found after the KROK has reached the picture */}
  run(.1);const p=atS?S:P,k={id:'K9',kind:'krok',x:p.x+10,y:p.y+10,hp:5000};B.shareNote(G.enemies[0],k);return k;}

// 1. a KROK by an untaken point: alarm level, but no reinforcement for it
fix(false);
{run(40);const C=G.eCap;ok(C.seen.has('K9'),'the KROK has reached the captain\'s picture');
  ok(B.capLevel()==='alarm','the alert level is raised');
  ok(!C.stat.reinf&&!G.enemies.some(e=>e.capTo!=null),'no reinforcement is sent for it ('+JSON.stringify(C.stat)+')');}
// 2. a KROK by a taken point: it is not weighed as seen strength, so the counterattack goes and is not built on it
fix(true);
{run(40);const C=G.eCap,d=C.log.filter(x=>['counter','gather','wait'].includes(x.type)&&x.z===G.relays.indexOf(S));
  ok(C.seen.has('K9'),'the KROK has reached the captain\'s picture');
  ok(d.length>=1&&!d.some(x=>x.type==='wait')&&!d.some(x=>(x.refs||[]).includes('K9')),'the counterattack goes and is not built on it ('+d.map(x=>x.type+':'+(x.refs||[]).join('/')).join(', ')+')');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

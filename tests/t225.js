// Issue 215: the patrol generator's ways run between posts: the relays, the fixed defenders and the observation posts. The filter read e.mobile
// on the plan's own objects, where it comes first with makeEnemy, so every enemy's place was a post, the reserve's and those of the units
// put out on patrol too. And an observation post that walks got the vehicles' 1.3 times longer round.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const seedRand=s=>{let x=s>>>0;Math.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
const SEEDS=[1264,2024,3402,5555,9052,4787,7968,6795,3410,1490,1234,4711,8080,6586,1231/* an observation post walks */];
let bad=0,n=0,longFoot=0,nFoot=0;const where=[];
for(const sd of SEEDS){B.PATROL.on=false;seedRand(5);B.newGame(sd);const infOff=B.W.enemies.filter(e=>e.kind==='inf').map(e=>({x:e.x,y:e.y}));B.PATROL.on=true;seedRand(5);B.newGame(sd);const G=B.G,WE=B.W.enemies;
  /* the posts as the generator sees them: relays, the fixed defenders and the observation posts where they stand with the flag off (a walking one
     leaves its post) */
  const posts=[...G.relays.map(r=>({x:r.x,y:r.y})),...WE.filter(e=>!e.route&&!B.ENEMY[e.kind].mobile).map(e=>({x:e.x,y:e.y})),...infOff];
  const walk=WE.filter(e=>e.route&&e.pat&&e.kind==='inf');
  for(const e of WE.filter(q=>q.route&&q.pat&&q.kind!=='light')){/* the vehicle patrol P on the beach road has its own way */
    for(const q of[e.route[0],e.route[e.route.length-1]]){n++;const at=posts.some(p=>Math.hypot(p.x-q.x,p.y-q.y)<1);
      if(!at){bad++;where.push(sd+' '+e.id+e.kind);}}}
  for(const e of walk){nFoot++;const L=B.polyLen(e.route);if(L<B.PATROL.footLen[0]-1||L>B.PATROL.footLen[1]+1)longFoot++;}}
ok(n>0,'patrol ends checked: '+n);
ok(bad===0,'every patrol ends at a post (a relay, a fixed defender or an observation post)'+(bad?': '+bad+' do not ('+where.slice(0,6).join(', ')+')':''));
ok(longFoot===0,'a walking observation post keeps to the foot length ('+nFoot+' walking posts)');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

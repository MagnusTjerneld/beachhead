// Issue 286: a recording follows a new island. REC.head (seed, island, doctrine, world) was written once, and the title's Ny ö calls newGame
// directly, not restart, so a recording begun at the page's start pointed at the wrong island, and tests/resume.js wrote one timeline for
// rounds whose clocks both began at 0. Now newGame writes the event ö with seed, doctrine and world, and resume.js starts a round at it.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const R=require('./resume.js');
B.newGame(1264);B.REC.on=true;B.REC.ev=[];
B.G.time=42;B.recEv('meddelande',{who:null,text:'R1 tagen.'});
B.newGame(3410,'djup');
const e=B.REC.ev.find(q=>q.type==='ö');
ok(!!e,'newGame writes the event ö');
ok(e&&e.seed===3410&&e.doctrine===B.G.doc&&e.t===0,'with the new island\'s seed and doctrine, at its time 0 ('+JSON.stringify(e&&{seed:e.seed,doctrine:e.doctrine,t:e.t})+')');
ok(e&&e.world&&e.world.landing&&typeof e.world.landing.x==='number'&&e.world.carrier&&e.island,'and its world and name, as in the head');
B.G.time=5;B.recEv('meddelande',{who:null,text:'R2 tagen.'});B.REC.on=false;
const L=R.resume({seed:1264,events:B.REC.ev});
const i=L.findIndex(l=>/Ny ö: Ö 3410/.test(l));
ok(i>0,'resume.js starts a round at the new island ('+L.join(' | ')+')');
ok(i>0&&/tog R1/.test(L[i-1])&&/tog R2/.test(L[i+1]),'what happened before it stays before it, though its time was later');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

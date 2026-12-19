// Issue 211: the harbour's site when none is clean. The fallback took the best score, where a wall above HARB_WALL.h took off only a fortieth
// per metre, so a site with a 30 m wall could win over one with 12 m. Now harbBetter decides: a site with no wall wins, by score between two
// such, and between two with a wall the lower wall, by score between equal walls.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const H=B.HARB_WALL.h,site=(base,wall)=>{const fB=wall>H?0:1;return{fB,wall,sc:base+fB-Math.max(0,wall-H)/40};};
const better=B.harbBetter||((f,b)=>!b||f.sc>b.sc)/* the old rule, so that the test says what fails */;
ok(typeof B.harbBetter==='function','harbBetter is exported');
const w12=site(3.0,12),w30=site(3.5,30);
ok(w30.sc>w12.sc,'by the old score the 30 m wall wins ('+w30.sc.toFixed(2)+' against '+w12.sc.toFixed(2)+')');
ok(better(w12,w30)&&!better(w30,w12),'the 12 m wall is taken over the 30 m one');
const w0=site(2.0,4),w15=site(3.4,15);
ok(better(w0,w15)&&!better(w15,w0),'a site with no wall wins over one with a wall, also with a lower score');
const a=site(3.2,6),b=site(3.0,8);ok(better(a,b)&&!better(b,a),'between two with no wall the better score');
const c=site(3.2,14),d=site(3.0,14);ok(better(c,d)&&!better(d,c),'between equal walls the better score');
ok(better(w12,null),'anything is better than nothing');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

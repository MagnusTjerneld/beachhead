// Code review 19 dec. Issue 213: the patrols took the fortress's reserve from the wreck. W._pat's free units (light, tank, anti-tank without
// cover or guard) took the reserve placed round the wreck in Bärgningen with the fortress (issue 139, tagged anc), on every island measured,
// often 250 to 1 650 m from the wreck. Now anchored units are left out, and the patrols are made from the rest as before.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
let tried=0,res=0,resPat=0,pat=0,rows=[];
for(let i=0;i<8;i++){const seed=1100+i*173;B.newGame(seed,'fastning',{uppdrag:'barg'});const G=B.G;if(G.mission!=='barg'||!G.misW||G.doc!=='fastning')continue;tried++;
  const r=G.enemies.filter(e=>e.anc&&(e.kind==='light'||e.kind==='tank'||e.kind==='at')),rp=r.filter(e=>e.route);res+=r.length;resPat+=rp.length;
  const p=G.enemies.filter(e=>e.route).length;pat+=p;
  rows.push(seed+': reserve '+r.length+', of them patrolling '+rp.length+' ('+rp.map(e=>e.id+' '+Math.round(Math.hypot(e.x-G.misW.x,e.y-G.misW.y))+' m').join(', ')+'), patrols '+p);}
console.log(rows.join('\n'));
ok(tried>=5,'at least five islands gave Bärgningen with the fortress ('+tried+')');
ok(res>0,'the fortress has a reserve round the wreck ('+res+' units)');
ok(resPat===0,'none of the reserve patrols ('+resPat+')');
ok(pat>0,'the islands still have patrols ('+pat+')');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

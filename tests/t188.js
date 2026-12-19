// Code review 19 dec. Issue 283: the build queue had two copies of its rules. The yard's buttons checked price, lock, KROK_MAX and MAXUNITS on their
// own and pushed into G.build and G.fbuild, and only the log's Bygg HÖK, GETING and BÄVER went through queueBuild, so the recording's bygg almost
// never came, and the copies had drifted (KROK and the field yard only in the button, the field yard's entries without their cost). Now the button
// calls queueBuild(k, G.buildAt), which knows KROK and the field yard, and nothing else pushes into the queues.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
B.newGame(2024);const G=B.G,said=()=>G.log.slice(0,3).map(l=>l.text).join(' | '),has=t=>G.log.some(l=>l.text&&l.text.indexOf(t)>=0);
G.res=5000;G.build=[];G.fbuild=[];
let r0=G.res;ok(B.queueBuild('krok')===true&&G.build.length===1&&G.build[0].kind==='krok'&&G.build[0].cost===B.KROK_COST&&G.res===r0-B.KROK_COST,'KROK goes into Birka\'s queue through queueBuild at '+B.KROK_COST);
while(G.kroks.length+G.build.filter(b=>b.kind==='krok').length<B.KROK_MAX)G.build.push({kind:'krok',t:1,total:1,cost:B.KROK_COST});
r0=G.res;const n0=G.build.length;ok(B.queueBuild('krok')===false&&G.build.length===n0&&G.res===r0&&has('Fullt, max '+B.KROK_MAX+' KROK'),'with '+B.KROK_MAX+' KROK there is no fifth, and it says so ('+said()+')');
G.build=[];const V=G.relays.find(r=>r.type==='varv');ok(!!V,'ö 2024 has a field yard ('+(V&&V.id)+')');
if(V){V.captured=false;r0=G.res;ok(B.queueBuild('tank',V.id)===true&&G.build.length===1&&G.fbuild.length===0,'with the yard not taken, VARG is built on Birka');
  G.build=[];V.captured=true;const T=B.TYPES.tank,c=B.buildCost('tank');r0=G.res;
  ok(B.queueBuild('tank',V.id)===true&&G.fbuild.length===1&&G.fbuild[0].at===V.id&&G.fbuild[0].cost===c&&Math.abs(G.fbuild[0].total-T.build*B.VARV_SLOW)<1e-9&&G.res===r0-c,'with it taken, VARG goes into the field yard\'s queue, slower, and the entry keeps its cost ('+c+')');
  r0=G.res;ok(B.queueBuild('eng',V.id)===false&&G.fbuild.length===1&&G.res===r0&&has('byggs inte på fältvarvet'),'BÄVER is not built at the field yard, and it says so');
  G.fbuild=[];}
G.build=[];ok(B.queueBuild('scout')===true&&has('i byggkö på fartyget'),'the log\'s Bygg GETING still builds on Birka');
const pushes=(src.match(/G\.build\.push\(/g)||[]).length,fpushes=(src.match(/G\.fbuild\.push\(/g)||[]).length,q=src.indexOf('\nfunction queueBuild('),qe=src.indexOf('\n/* ----',q);
const inQ=s=>(src.slice(q,qe).match(s)||[]).length;
ok(pushes===inQ(/G\.build\.push\(/g)&&fpushes===inQ(/G\.fbuild\.push\(/g)&&pushes===1&&fpushes===1,'nothing but queueBuild pushes into G.build and G.fbuild ('+pushes+' and '+fpushes+')');
ok(/b\.addEventListener\('click',\(\)=>\{queueBuild\(k,G\.buildAt\);/.test(src),'the yard\'s buttons call queueBuild(k, G.buildAt)');
ok(/queueBuild=wrap\(queueBuild,'bygg',\(k,at\)=>/.test(src),'and the recording\'s bygg has the place');
done();

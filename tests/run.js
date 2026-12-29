// runs the fast tests in parallel (one per core) and prints a short summary; exit code 1 if any failed.
// Issue 181 (10 nov): the slowest first, by the times of the last run (tests/.runtimes.json, not in git); t63, t73, t84 and t109 run in parts
// ('t63#0/2' sets SHARD=0/2 for the test); every test gets the same seeded Math.random (BH_SEED, see lib.js), so a run is the same
// every time; a line fails only if it starts with FAIL or is an uncaught error, not because an ok line contains the word.
// Issue 289 (19 dec): a test that runs past three times its last time, and at least RUN_LIMIT s (300), is killed and fails with "timeout", and a
// test killed by a signal (the OOM killer in CI) fails; it passed as "ok" before. RUN_ONLY=a,b runs only those tests, without building g2.js
// or writing the times (for t180, which runs run.js on tests of its own).
// RUN_PART=0/4 runs every fourth test from the first, 1/4 from the second and so on: together the parts are the whole list, each on a machine of its own (branch.yml, 29 Dec).
const {spawn}=require('child_process'),path=require('path'),os=require('os'),fs=require('fs');
const ONLY=process.env.RUN_ONLY?process.env.RUN_ONLY.split(','):null,LIM=+process.env.RUN_LIMIT||300;
if(!ONLY)require('./lib.js').build();/* issue 294: the build lives in lib.js (mk.py runs the same) */
const list=ONLY||['t272','t271','t270','t269','t268','t267','t266','t265','t264','t263','t262','t261','t260','t259','t258','t257','t256','t255','t254','t253','t252','t251','t250','t249','t248','t247','t246','t245','t244','t243','t242','t241','t240','t239','t238','t237','t236','t235','t234','t233','t232','t231','t230','t229','t228','t227','t226','t225','t224','t223','t222','t221','t220','t219','t218','t217','t216','t215','t214','t213','t212','t211','t210','t209','t208','t207','t206','t205','t204','t203','t202','t201','t200','t199','t198','t197','t196','t195','t194','t193','t192','t191','t190','t189','t188','t187','t186','t185','t184','t183','t182','t181','t180','t179','t178','t177','t176','t175','t174','t173','t172','t171','t170','t169','t168','t167','t166','t165','t164','t163','t162','t161','t160','t159','t158','t157','t156','t155','t154','t153','t152','t151','t150','t148','t147','t143','t149','t146','t145','t144','t142','t141','t140','t139','t138','t137','t136','t133','t134','t135','t130','t131','t132','t23','t51','t58','t60','t61','t62','t63#0/2','t63#1/2','t64','t65','t66','t67','t68','t69','t70','t71','t72','t73#0/3','t73#1/3','t73#2/3','t74','t75','t76','t77','t79','t80','t81','t82','t83','t84#0/2','t84#1/2','t85','t86','t87','t88','t89','t90','t91','t92','t93','t96','t97','t98','t99','t100','t101','t102','t103','t104','t105','t106','t107','t108','t109#0/2','t109#1/2','t110','t111','t112','t113','t114','t115','t117','t120','t118','t122','t121','t119','t116','t125','t126','t127','t124','t128','t129'];
const TF=path.join(__dirname,'.runtimes.json');let last={};try{last=JSON.parse(fs.readFileSync(TF,'utf8'));}catch(_){}
const PART=!ONLY&&process.env.RUN_PART?process.env.RUN_PART.split('/').map(Number):null;if(PART&&!(PART.length===2&&PART[1]>0&&PART[0]>=0&&PART[0]<PART[1]))throw new Error('RUN_PART is wrong: '+process.env.RUN_PART);
const tests=list.filter((t,i)=>!PART||i%PART[1]===PART[0]).sort((a,b)=>(last[b]||30)-(last[a]||30));/* unknown tests count as slow, so a new one is not left to the end */
const n=+process.env.RUN_N||Math.max(4,Math.round(os.cpus().length*2/3)),res=[],times={};let next=0,live=0;const t0=Date.now();
const bad=l=>/^FAIL|^\S*Error\b|^\s+at\s/.test(l);
const go=()=>{while(live<n&&next<tests.length){const t=tests[next++],[file,shard]=t.split('#');live++;const s=Date.now();let out='';
  const env={...process.env,BH_SEED:process.env.BH_SEED||'12345'};if(shard)env.SHARD=shard;
  const c=spawn(process.execPath,[path.join(__dirname,file+'.js')],{cwd:__dirname,env});c.stdout.on('data',d=>out+=d);c.stderr.on('data',d=>out+=d);
  const lim=Math.max(LIM,3*(last[t]||0));let late=false;const tm=setTimeout(()=>{late=true;c.kill('SIGKILL');},lim*1000);
  c.on('close',(code,signal)=>{clearTimeout(tm);live--;const secs=(Date.now()-s)/1000;if(late)out+='\nFAIL timeout: killed after '+lim.toFixed(0)+' s';else if(signal)out+='\nFAIL killed by '+signal;
    const fails=out.split(/\r?\n/).filter(bad);if(!late)times[t]=secs;
    const b=code!==0||!!signal||fails.length;res.push({t,code:b});console.log((b?'FAIL ':'ok   ')+t+' '+secs.toFixed(1)+' s'+(fails.length?'\n     '+fails.slice(0,5).join('\n     '):''));
    if(res.length===tests.length){if(!ONLY)try{fs.writeFileSync(TF,JSON.stringify({...last,...times}));}catch(_){}
      console.log((PART?'part '+PART.join('/')+', '+tests.length+' of '+list.length+' tests, ':'')+'total '+((Date.now()-t0)/1000).toFixed(1)+' s, '+(res.some(r=>r.code)?'FAILED':'all passed'));process.exit(res.some(r=>r.code)?1:0);}go();});}};go();

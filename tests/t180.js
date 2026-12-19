// Code review 19 dec. Issue 289: run.js had no time limit per test, and a test killed by a signal (code null) counted as passed. Here run.js runs
// three small tests of its own (RUN_ONLY, which builds nothing and writes no times) with a limit of 2 s (RUN_LIMIT): one that hangs, one that
// passes and one that kills itself. The one that hangs must be killed and fail with "timeout" within seconds, the one that kills itself must fail.
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path');let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const T={_t180hang:"setTimeout(()=>{},60000);console.log('ok   waiting');",_t180pass:"console.log('ok   fine');",_t180kill:"console.log('ok   about to die');process.kill(process.pid,'SIGKILL');"};
for(const k in T)fs.writeFileSync(path.join(__dirname,k+'.js'),T[k]+'\n');
let r;const t0=Date.now();
try{r=spawnSync(process.execPath,[path.join(__dirname,'run.js')],{cwd:__dirname,env:{...process.env,RUN_ONLY:Object.keys(T).join(','),RUN_LIMIT:'2',RUN_N:'3'},encoding:'utf8',timeout:45000});}
finally{for(const k in T)try{fs.unlinkSync(path.join(__dirname,k+'.js'));}catch(_){}}
const out=(r.stdout||'')+(r.stderr||''),secs=(Date.now()-t0)/1000;console.log(out.trim().split(/\r?\n/).map(l=>'  | '+l).join('\n'));
ok(!r.error&&secs<30,'run.js finished in '+secs.toFixed(1)+' s, not waiting a minute for the test that hangs');
ok(/^FAIL _t180hang/m.test(out)&&/FAIL timeout: killed after 2 s/.test(out),'the test that hangs is killed and fails with timeout');
ok(/^ok   _t180pass/m.test(out),'the test that passes passes');
ok(/^FAIL _t180kill/m.test(out),'the test that is killed fails');
ok(r.status===1&&/FAILED/.test(out),'and run.js fails as a whole (exit '+r.status+')');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

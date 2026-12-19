// Code review 19 dec. Issue 285: the recording's wrapper round diagErr called recEv before diagErr itself left out repeats (DIAG.seen), so an
// error thrown every frame wrote sixty 'fel' events a second into the recording. Now the wrapper writes an error the first time only. The wrapper
// sits in the part of the page that is not exported, so its statement is cut out of the source and run with stand-ins.
global.performance={now:()=>0};
const L=require('./lib.js');let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const src=L.source(),i=src.indexOf("\n  {const de=diagErr;diagErr=function(where,err){");
ok(i>=0,'the wrapper is where the recording wraps the game\'s functions');
if(i>=0){const st=src.slice(i,src.indexOf('\n',i+1));
  const DIAG={seen:new Set()},ev=[];let shown=0;
  let diagErr=function(where,err){const m=where+': '+(err&&err.message||err);if(DIAG.seen.has(m))return;DIAG.seen.add(m);shown++;};
  const recEv=(type,d)=>ev.push({type,...d});
  diagErr=new Function('DIAG','recEv','diagErr',st+'\nreturn diagErr;')(DIAG,recEv,diagErr);
  for(let k=0;k<600;k++)diagErr('frame',new Error('x is undefined'));
  ok(ev.length===1&&ev[0].type==='fel'&&ev[0].msg==='x is undefined','ten seconds of the same error every frame: one event in the recording ('+ev.length+')');
  diagErr('frame',new Error('another'));ok(ev.length===2,'a new error is written too ('+ev.length+')');
  ok(shown===2,'and diagErr itself still runs ('+shown+')');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

// Code review 19 dec. Issue 290: tests/resume.js left out the captain's decisions gather (the gathering before a counterattack) and retake (the
// retaking's countdown, its break and the station taken back), and any decision without a case vanished without a word. Now both have rows, an
// unknown decision is written raw, and every decision kind the game records (capLog's types, recEv('kapten',{d:...}), capNote) is read from
// index.html and must have its own row, so that the next kind is not lost either.
const R=require('./resume.js'),fs=require('fs');let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const rec={events:[
  {t:40,type:'kapten',d:'gather',z:1,p:'R2',n:3,refs:[],why:{wait:60,held:1},at:{x:120,y:-40}},
  {t:50,type:'kapten',d:'retake',z:1,p:'R2',n:0,refs:[],why:{ph:'start'}},
  {t:55,type:'kapten',d:'retake',z:1,p:'R2',n:0,refs:[],why:{ph:'break'}},
  {t:60,type:'kapten',d:'retake',z:1,p:'R2',n:0,refs:[],why:{ph:'done'}},
  {t:70,type:'kapten',d:'nytt',z:2,n:4}]};
const L=R.resume(rec);
ok(L.length===5,'every decision is a row ('+L.length+')');
ok(/samlar 3 förband vid 120,-40 före motanfall mot R2 \[wait 60, held 1\]/.test(L[0]),'gather: '+L[0]);
ok(/framme vid R2, räknar ned/.test(L[1])&&/nedräkningen vid R2 bryts/.test(L[2])&&/tar tillbaka R2/.test(L[3]),'retake: start, break and done');
ok(/beslut nytt \{.*"z":2.*"n":4/.test(L[4]),'an unknown decision is written raw: '+L[4]);
// every kind the game records has its own row, not the raw one
const src=fs.readFileSync(__dirname+'/../index.html','utf8'),kinds=new Set();
for(const m of src.matchAll(/capLog\(C,\{type:'([a-z]+)'/g))kinds.add(m[1]);
for(const m of src.matchAll(/recEv\('kapten',\{d:'([a-z]+)'/g))kinds.add(m[1]);
for(const m of src.matchAll(/capNote\([^,]+,\{d:'([a-z]+)'/g))kinds.add(m[1]);
ok(kinds.size>=10,'the game records '+kinds.size+' kinds of decision ('+[...kinds].join(', ')+')');
const raw=[...kinds].filter(d=>R.resume({events:[{t:1,type:'kapten',d,z:0,p:'R1',n:1,u:'u1',why:{ph:'start'}}]}).some(l=>/beslut /.test(l)));
ok(raw.length===0,'each has a row of its own in resume.js'+(raw.length?' (missing: '+raw.join(', ')+')':''));
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

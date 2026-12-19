// Code review 19 dec. Issue 282: the player's answers to questions were not recorded. The buttons on a log line, in the question box over the view
// and in KROK's question about a set-down ran the answer (often through giveOrder, which has no wrapper: "Anfall ändå", "Fortsätt trots risk",
// "Kör raka vägen", ...) without a trace in the file; only the question was there, as a message. Now each of them, and each box's Vänta, records
// the event svar (who, the question, the button) before it runs. The handlers are DOM, so the source is read; resume.js writes the event.
const fs=require('fs'),path=require('path'),R=require('./resume.js');let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const clicks=[...src.matchAll(/addEventListener\('click',(?:ev)?(?:\(\))?=>\{(?:ev\.stopPropagation\(\);)?([^\n]{0,240}?)a\.f\(\)/g)];
ok(clicks.length===3,'three buttons run an answer a.f() ('+clicks.length+')');
ok(clicks.every(m=>/recEv\('svar',\{who:[^}]*,text:[^}]*,val:a\.l,via:'[a-zåäö]+'\}\)/.test(m[1])),'and each records svar with who, text and the button first');
const waits=[...src.matchAll(/wt\.addEventListener\('click',(?:\(\)|ev)=>\{(?:if\(ev\.detail>1\)return;)?([^\n]{0,120})/g)];
ok(waits.length===2&&waits.every(m=>/^recEv\('svar',\{[^}]*val:'Vänta'/.test(m[1])),'both boxes\' Vänta are recorded too ('+waits.length+')');
const leg=(/legend:'([^']*)'/.exec(src)||[])[1]||'';ok(/ svar \(spelaren svarade på en fråga/.test(leg),'the legend describes the event svar');
const out=R.resume({events:[{t:125,type:'svar',who:'VARG 2',text:'Pansar framför. Anfalla ändå?',val:'Anfall ändå',via:'logg'}]});
ok(out.length===1&&/du\s+svarade "Anfall ändå" till VARG 2 på "Pansar framför/.test(out[0]),'resume.js writes the answer: '+out[0]);
ok(R.resume({events:[{t:1,type:'svar',val:'x'}]},{bara:true}).length===0,'and leaves it out with --bara-beslut');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

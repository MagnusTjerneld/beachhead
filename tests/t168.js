// Code review 19 dec. Issue 274: a question put aside with Vänta could no longer be answered. The log showed buttons only on the twelve
// newest lines and only within 90 s, and G.log was cut at 40 lines. Now a line whose ask still holds stays in G.log and in the rows shown
// (logRows) with its buttons; renderLog itself, which draws them, is in the DOM part and is not reached headless.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(1185);const G=B.G;G.running=true;G.units=[];G.log.length=0;
const u=B.makeUnit('eng',1000,1000);G.units.push(u);
let waits=true;const Q=B.say(u,'Ingen landväg. Begär lufttransport?',[{l:'Begär lufttransport',f:()=>{}}],false,()=>waits);
const P=B.say(u,'En fråga som inte gäller längre.',[{l:'Gör',f:()=>{}}],false,()=>false);
G.time+=200;
for(let i=0;i<60;i++)B.say(null,'Rad '+i+'.');
ok(G.log.includes(Q),'the line that still asks stays in the log after 60 newer lines');
ok(!G.log.includes(P),'one whose question is over goes as before');
ok(G.log.length===40,'the log still holds 40 lines ('+G.log.length+')');
const rows=B.logRows();
ok(rows.includes(Q)&&rows.indexOf(Q)>=12,'it is shown below the twelve newest');
ok(rows.length===13,'and only it beside them ('+rows.length+')');
waits=false;
ok(!B.logRows().includes(Q),'when the wait is over it is no longer shown');
B.say(null,'En till.');ok(!G.log.includes(Q),'and it leaves the log with the next line');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

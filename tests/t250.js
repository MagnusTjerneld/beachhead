// Issue 191 (Magnus 17 Nov: the next job): the end screen says how unseen the player was, from the enemy captain's own count (issue 188):
// the number of alarms, the time to the first ("Fienden upptäckte dig aldrig" when there was none) and the posts put out of action before
// their report reached the captain. Without the captain the rows are not shown.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
B.newGame(2024);const G=B.G;G.running=true;
B.setCap(false);G.eCap=null;ok(B.endStealth()===null,'with the captain off there is nothing to show');
B.setCap(true);ok(B.endStealth()===null,'nor before the captain has started');
for(let t=0;t<1;t+=.1){G.time+=.1;B.capTick(.1);}const C=G.eCap;ok(!!C,'the captain starts');
G.time=600;let q=B.endStealth();ok(q&&q.never&&q.larm===0&&q.first===600&&q.mute===0,'a game without alarms: none, unseen the whole game ('+JSON.stringify(q)+')');
// two alarms, at 754 s and 900 s; and one other decision that is not an alarm
G.time=754;B.capLog(C,{type:'alarm',z:0,refs:[],n:1});G.time=820;B.capLog(C,{type:'reinforce',z:0,refs:[],n:1});G.time=900;B.capLog(C,{type:'hear',z:1,refs:[],n:1});
// a sample its two posts never sent: both put out of action first, counted once each, also when a second sample has the same posts
const E=G.enemies.filter(e=>!e.dead).slice(0,2);B.capMute(C,{bys:E.map(e=>e.id)});B.capMute(C,{bys:E.map(e=>e.id)});
G.time=1200;q=B.endStealth();
ok(q.larm===2&&!q.never,'two alarms counted, the other decision not ('+q.larm+')');
ok(q.first===754,'the time to the first alarm ('+q.first+')');
ok(q.mute===2,'two posts put out of action before they reported, each once ('+q.mute+')');
// the end screen's markup and fill
const html=require('fs').readFileSync(require('path').join(L.ROOT,'index.html'),'utf8');
ok(/id="rStealth" hidden/.test(html)&&/id="rLarm"/.test(html)&&/id="rFirst"/.test(html)&&/id="rMute"/.test(html)&&/id="rNever" class="hint" hidden>Fienden upptäckte dig aldrig\./.test(html),'the end screen has the three figures and the line for never');
ok(/const q=endStealth\(\);\$\('rStealth'\)\.hidden=!q;\$\('rNever'\)\.hidden=!q\|\|!q\.never;/.test(src),'showEnd shows them only with the captain, and the line only without alarms');
// the fewest alarms as a record per island, mission and doctrine (Magnus 22 Dec): the result keeps the count, a won map with fewer alarms
// beats the record, a failed map never does, a map without the captain's count neither, and a trim keeps the alarm record
{const store={};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}};
 const r0={s:2024,m:'frita',o:'djup',w:true,t:900,l:100};
 let q=B.resSave({...r0,a:3});ok(q.larm&&!q.prevLarm,'the first won map with a count sets the record');
 q=B.resSave({...r0,a:5,l:0});ok(!q.larm&&q.prevLarm.a===3&&q.isle,'more alarms is no alarm record, though a better result');
 q=B.resSave({...r0,a:1,l:400});ok(q.larm&&q.prevLarm.a===3,'fewer alarms is a new record, also with a worse result');
 q=B.resSave({...r0,a:0,w:false});ok(!q.larm,'a failed map never sets it');
 q=B.resSave({...r0,a:null});ok(!q.larm,'nor a map without the captain');
 q=B.resSave({...r0,s:5555,a:2});ok(q.larm&&!q.prevLarm,'another island has its own record');
 for(let i=0;i<300;i++)B.resSave({...r0,s:9000+i,w:false,a:0});
 const kept=B.resLoad();ok(kept.length===300&&kept.some(r=>r.s===2024&&r.a===1)&&kept.some(r=>r.s===2024&&r.l===0),'the trim keeps the alarm record beside the best result');
 delete global.localStorage;}
G.time=600;ok('a' in B.resultOf(),'a finished map saves its alarm count');
ok(/id="rLarmBest" class="hint" hidden/.test(html)&&/Minst larm/.test(html),'the end screen has a line for the record, and the results a column');
B.setCap(true);done();

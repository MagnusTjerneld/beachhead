// Code review 19 dec. Issue 278: the question box over the view (a unit that waits, KROK's set-down) ran the answer and then uiTick(true),
// which emptied the box and built the next question in the same place at once, so the second click of a double click hit the new
// question's first button ("Fortsätt trots risk"). Now each of the box's buttons, the answers and Vänta, leaves a click that is the second
// or later of a series (ev.detail>1). The box is DOM: the source of uiTick is read, and the guard is run on stand-in clicks.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source();
const a=src.indexOf("{const el=$('mapAsk')"),box=src.slice(a,src.indexOf('\n  }',a));
const hs=[...box.matchAll(/(?:bt|wt)\.addEventListener\('click',([^\n]{0,40})/g)].map(m=>m[1]);
ok(hs.length===4,'the box has four kinds of button: answers and Vänta, for a waiting unit and for KROK ('+hs.length+')');
ok(hs.every(h=>h.startsWith('ev=>{if(ev.detail>1)return;')),'each leaves the second click of a double click');
let ran=0;const f=new Function('ev','f','if(ev.detail>1)return;f();');f({detail:1},()=>ran++);f({detail:2},()=>ran++);f({detail:0},()=>ran++);
ok(ran===2,'a single click and a key (detail 0) answer, the second click of a double click does not');
done();

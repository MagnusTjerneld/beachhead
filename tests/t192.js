// Code review 19 dec. Issue 236: GÄDDA sent home damaged is mended alongside Birka, and its order ends only when the hull is whole. Without
// material svcPay refuses, the log says "Service står still" every 20 s, but the status line said "Lagas vid HMS Birka 40 %" as if it were
// being mended. Now it says that it waits for material. (Whether the queue behind the home order should go on is a question on the issue.)
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
const G=()=>B.G,until=(f,s)=>{for(let i=0;i<s*20;i++){if(f())return true;B.step(.05);}return !!f();};
B.testfall('gomlad');G().paused=false;const u=G().units.find(v=>v.kind==='gadda');
u.hp=u.maxhp*.4;G().res=0;B.gaddaHome(u);
ok(until(()=>B.atBirkaSide(u)&&/HMS Birka/.test(u.state)&&!/Återvänder/.test(u.state),200),'home alongside Birka ('+u.state+')');
until(()=>false,3);G().res=0;until(()=>false,1);
ok(/väntar på material/.test(u.state)&&!/Lagas/.test(u.state)&&u.hp<u.maxhp*.5,'without material the line says it waits for material: '+u.state);
G().res=5000;until(()=>false,2);
ok(/^Lagas vid HMS Birka/.test(u.state)&&u.hp>u.maxhp*.4,'with material it is mended: '+u.state);
done();

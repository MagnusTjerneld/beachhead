// Code review 19 dec. Issue 275: the panel's Till service (bRtb) wrote its own rtb order: no escape route out of the fire, no saved queue
// for Fortsätt trots risk, and GÄDDA lost her queue. It now goes through goRtb as the own menu does (rtbSel). The button itself is in the DOM part.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(1185);const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.enemies=[];G.krokAuto=false;B.LOS.on=false;
for(const b of G.barriers)b.cleared=true;B.computeLock();
const put=(k,x,y)=>{const u=B.makeUnit(k,x,y);G.units.push(u);return u;};
// open land with room around it
let p=null;
for(let y=300;y<1900&&!p;y+=20)for(let x=300;x<1900&&!p;x+=20){let all=true;for(let r=10;r<=100&&all;r+=10)for(let a=0;a<16;a++)if(!B.passLand(B.cellIdx(x+Math.cos(a*Math.PI/8)*r,y+Math.sin(a*Math.PI/8)*r))){all=false;break;}if(all)p={x,y};}
ok(!!p,'found open land');
if(p){
  const v=put('tank',p.x,p.y);v.hp=v.maxhp*.4;
  const e=B.makeEnemy({id:'SV9',kind:'tank',x:p.x+60,y:p.y});e.seen=true;e.lx=e.x;e.ly=e.y;G.enemies.push(e);v.hitBy[e.id]=G.time;
  v.orders=[{type:'move',x:p.x-100,y:p.y,post:'def'},{type:'move',x:p.x-150,y:p.y+50,post:'def'}];
  B.rtbSel([v]);
  const o=v.orders[0];
  ok(o&&o.type==='rtb'&&v.rtb,'the VARG goes to service');
  ok(o&&o.via,'by the escape route out of the reach of the tank firing on it');
  ok(v.saved&&v.saved.length===2,'with its queue kept for after the service');

  const g=put('gadda',p.x,p.y);g.orders=[{type:'move',x:p.x+10,y:p.y+10,post:'def'}];
  B.rtbSel([g]);
  ok(g.orders[0]&&g.orders[0].type==='rtb'&&g.orders.length===2,'GÄDDA keeps her queue behind the service');
  /* Magnus 19 dec: the button passes over the crew and MUS, as the own menu does */
  const c=put('crew',p.x+5,p.y),m=put('mus',p.x-5,p.y),w=put('tank',p.x,p.y+5);c.hp=c.maxhp*.5;m.hp=m.maxhp*.5;w.hp=w.maxhp*.5;
  c.orders=[];m.orders=[];w.orders=[];B.rtbSel([c,m,w]);
  ok(!c.rtb&&!c.orders.some(q=>q.type==='rtb'),'the crew is passed over');ok(!m.rtb&&!m.orders.some(q=>q.type==='rtb'),'MUS is passed over');
  ok(w.orders[0]&&w.orders[0].type==='rtb','the VARG chosen with them goes');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

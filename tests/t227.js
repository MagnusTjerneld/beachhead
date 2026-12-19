// Issue 258: a minefield found out of contact (issue 98) closes the ground for every unit's way, but is not reported until the finder is back in
// contact. A refusal it causes named nothing ("En spärr eller klippa blockerar", or a barrier near by): now the line says "okänt hinder".
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const seedRand=s=>{let x=s>>>0;Math.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
seedRand(11);B.newGame(1264);const G=B.G;G.running=true;G.mines=[];G.units=[];G.known.fill(1);G.knownV++;B.LOS.on=false;G.krokAuto=false;G.netAll=false;G.log.length=0;
for(const e of G.enemies)e.dead=true;
const land=(x,y)=>B.passLand(B.cellIdx(x,y));
/* a goal in the net with open land round it, the VARG 150 m from it in the net, and a MUS out of the net */
let P=null,S=null;for(let i=0;i<20000&&!S;i++){const x=200+Math.random()*1800,y=200+Math.random()*1800;if(!B.inNet(x,y)||!land(x,y))continue;
  let all=true;for(let k=0;k<24&&all;k++)for(const r of[20,28,36])if(!land(x+Math.cos(k/24*6.283)*r,y+Math.sin(k/24*6.283)*r))all=false;if(!all)continue;
  for(let k=0;k<12;k++){const sx=x+Math.cos(k/12*6.283)*150,sy=y+Math.sin(k/12*6.283)*150;if(B.inNet(sx,sy)&&land(sx,sy)&&B.astar(sx,sy,x,y,B.passTank,()=>1)){P={x,y};S={x:sx,y:sy};break;}}}
let F=null;for(let i=0;i<20000&&!F;i++){const x=100+Math.random()*2000,y=100+Math.random()*2000;if(!B.inNet(x,y)&&B.passLand(B.cellIdx(x,y)))F={x,y};}
ok(!!P&&!!F,'a goal and a start in the net, and a place out of it');
const mus=B.makeUnit('mus',F.x,F.y);mus.id='M1';mus.orders=[];G.units.push(mus);for(let i=0;i<20;i++)B.step(.05);
ok(!B.contactOf(mus),'the MUS is out of contact');
/* the field: a ring of cells 18 to 38 m round the goal, found by the MUS */
const ring=[];{const C=10,x0=Math.floor((P.x-40)/C),x1=Math.floor((P.x+40)/C),y0=Math.floor((P.y-40)/C),y1=Math.floor((P.y+40)/C);
  for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){const d=Math.hypot(gx*C+5-P.x,gy*C+5-P.y);if(d>=18&&d<=38)ring.push(B.cellIdx(gx*C+5,gy*C+5));}}
const m={id:'M9',x:P.x+28,y:P.y,r:16,cells:ring,walled:[],found:false,cleared:false,prog:0};G.mines.push(m);B.mineFound(m,mus);
ok(m.hidden&&m.walled.length>0,'the field is found out of contact and walled ('+m.walled.length+' cells)');
ok(!B.astar(S.x,S.y,P.x,P.y,B.passTank,()=>1),'it closes every way to the goal');
ok(B.hiddenOpen&&B.hiddenOpen(()=>!!B.astar(S.x,S.y,P.x,P.y,B.passTank,()=>1))===true&&!B.astar(S.x,S.y,P.x,P.y,B.passTank,()=>1),'hiddenOpen opens the hidden field for the question and closes it again');
const v=B.makeUnit('tank',S.x,S.y);v.id='V1';v.orders=[];G.units.push(v);
B.giveOrder(v,{type:'move',x:P.x,y:P.y,post:'def',player:true},false);
for(let i=0;i<80;i++)B.step(.05);
const said=G.log.filter(l=>l.uid==='V1').map(l=>l.text);
ok(m.hidden,'the field is still not reported');
ok(said.some(t=>/okänt hinder/.test(t)),'the refusal says "okänt hinder" ('+(said.find(t=>/framkomlig/.test(t))||said[0]||'nothing')+')');
ok(!said.some(t=>/minfält|M9/i.test(t)),'and names no minefield');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

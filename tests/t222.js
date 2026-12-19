// Issue 267 (Magnus 19 dec): 3D shows a known enemy that no one sees as it was last seen: the gun's bearing, the hull and the air defence's
// stowed gun, legs and beams. The pose is kept in e.lpose wherever e.lx is set (poseSet), and sync3D draws it when the enemy is not shown.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const run=sec=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++)B.step(.05);};
B.newGame(5756);const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.enemies=[];G.krokAuto=false;B.LOS.on=false;
for(const r of G.relays)r.captured=false;
const land=(x,y)=>B.passLand(B.cellIdx(x,y));let p=null;
for(let i=0;i<5000&&!p;i++){const x=600+Math.random()*1800,y=600+Math.random()*1800;if(land(x,y)&&land(x-50,y)&&!G.relays.some(r=>Math.hypot(r.x-x,r.y-y)<300))p={x,y};}
const e=B.makeEnemy({id:'T9',kind:'turret',x:p.x,y:p.y});G.enemies.push(e);e.aim=1;
const v=B.makeUnit('tank',p.x-50,p.y);v.id='V1';v.hold=true;G.units.push(v);
run(.5);ok(e.shown&&e.lpose&&Math.abs(e.lpose.aim-e.aim)<.1,'seen: the pose is kept as it is ('+(e.lpose&&e.lpose.aim.toFixed(2))+' against '+e.aim.toFixed(2)+')');
v.x=p.x-1500;run(.5);ok(!e.shown&&e.seen&&e.x===e.lx,'out of sight, known and not moved: still drawn in 3D');
const a0=e.lpose.aim;e.aim=a0+1.5;run(.5);ok(e.lpose.aim===a0&&Math.abs(e.aim-a0)>.2,'the gun turns unseen; the kept pose does not ('+e.lpose.aim.toFixed(2)+' against '+e.aim.toFixed(2)+')');
/* the air defence packing unseen keeps the pose it had when last seen */
const a=B.makeEnemy({id:'L9',kind:'aa',x:p.x,y:p.y+20});G.enemies.push(a);v.x=p.x-50;run(.5);ok(a.shown&&!!a.lpose,'the air defence is seen and its pose kept');
v.x=p.x-1500;run(.5);const L={...a.lpose};ok(!a.shown,'then out of sight');
B.startScoot(a);run(1);ok(!!a.sc&&a.x===a.lx&&a.lpose.st===L.st&&a.lpose.sd===L.sd&&B.aaStay(a)!==L.sd,'it packs unseen; 3D keeps it as seen (sd '+L.sd.toFixed(2)+', true '+B.aaStay(a).toFixed(2)+')');
// sync3D draws the kept pose when the enemy is not shown (it needs WebGL, so its source is read)
const src=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split(String.fromCharCode(13)).join('');
const i0=src.indexOf('function sync3D('),body=src.slice(i0,src.indexOf('\nfunction ',i0+10));
ok(/const lp=!e\.shown&&e\.lpose,aim=lp\?lp\.aim:e\.aim,hd=lp\?lp\.hd:e\.hd;/.test(body),'sync3D takes aim and hull from the kept pose when the enemy is not shown');
ok(/const st=lp\?lp\.st:/.test(body)&&/const sd=lp\?lp\.sd:aaStay\(e\)/.test(body),'and the air defence\'s stowing and legs');
ok(!/head\.rotation\.y=-e\.aim;|head\.rotation\.y=-\(e\.aim-/.test(body),'no turret in sync3D reads the true bearing any more');
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

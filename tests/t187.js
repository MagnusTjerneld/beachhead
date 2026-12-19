// Code review 19 dec. Issue 284: the enemy's snapshots in a recording lacked the stealth game's state: where a bunker's gun pointed (e.aim), whether
// it was alerted (e.alert), where the captain had sent it (e.capTo) and whether it was a patrol (e.pat). Now recEnemy writes aim in degrees rounded
// to 5 (so that recTick's diff does not write a new row each second while a gun swings slowly), al, to and pat. recEnemy is in the part of the page
// that is not exported, so it is cut out of the source and run with stand-ins.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source(),PI=Math.PI;
const a=src.indexOf('\nfunction recEnemy(');ok(a>0,'recEnemy is in the page');
const m=/\n(?![ \t])/g;m.lastIndex=a+1;m.exec(src);const body=src.slice(a,m.lastIndex);
const G={time:100},r1=v=>v==null?v:Math.round(v*10)/10,r0=v=>v==null?v:Math.round(v);
const rec=new Function('G','PI','r1','r0',body+'\nreturn recEnemy;')(G,PI,r1,r0);
const base={id:'B1',kind:'bunker',x:10,y:20,lx:10,ly:20,hp:50};
let r=rec(Object.assign({},base,{aim:.1}));ok(r.aim===5,'a gun at 0.10 rad is written as 5 degrees ('+r.aim+')');
const s1=JSON.stringify(rec(Object.assign({},base,{aim:.08}))),s2=JSON.stringify(rec(Object.assign({},base,{aim:.12})));
ok(s1===s2,'a swing from 0.08 to 0.12 rad (4.6 to 6.9 degrees) gives the same row, so the diff writes nothing new');
ok(rec(Object.assign({},base,{aim:-PI/2})).aim===270&&rec(Object.assign({},base,{aim:2*PI-.01})).aim===0,'angles are written from 0 to 355 (-90 degrees is 270, just under a turn is 0)');
ok(rec(base).aim===undefined,'without a gun no aim');
ok(rec(Object.assign({},base,{alert:{x:0,y:0,t:95}})).al===1&&rec(Object.assign({},base,{alert:{x:0,y:0,t:70}})).al===undefined,'al is 1 within the 20 s an alert steers it, and gone after');
ok(rec(Object.assign({},base,{capTo:0})).to===0&&rec(Object.assign({},base,{capTo:3})).to===3&&rec(Object.assign({},base,{capTo:null})).to===undefined,'to is the zone the captain sent it to, zone 0 included');
ok(rec(Object.assign({},base,{pat:true})).pat===1&&rec(base).pat===undefined,'pat marks a patrol');
// on a real island: the patrols and the bunkers' guns are there
B.newGame(3410);const E=B.G.enemies.map(rec);
ok(E.some(e=>e.pat===1)&&E.some(e=>e.aim!=null),'on ö 3410 the snapshot shows '+E.filter(e=>e.pat).length+' patrol units and '+E.filter(e=>e.aim!=null).length+' guns with their aim');
const leg=(/legend:'([^']*)'/.exec(src)||[])[1]||'';ok(/aim = vart pjäsen pekar/.test(leg)&&/al = larmad/.test(leg)&&/to = zonen/.test(leg)&&/pat = patrull/.test(leg),'the legend describes aim, al, to and pat');
done();

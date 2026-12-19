// Issue 256 (Magnus 20 dec): an enemy that dies where none of ours sees it is not known dead anywhere until the place is seen: no blast
// (fx 'boom'), no fire and no line "utslagen" until then, 3D draws it whole as last seen (sync3D, read from the source since it needs
// WebGL) and does not blow it apart when it is found, and a field yard does not start building again until we know. Also one never seen.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
const run=sec=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++)B.step(.05);};
let G;
function fresh(){B.newGame(5756);G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.enemies=[];G.krokAuto=false;B.LOS.on=false;
  for(const r of G.relays)r.captured=false;}
const land=(x,y)=>B.passLand(B.cellIdx(x,y));
function spot(){for(let i=0;i<5000;i++){const x=600+Math.random()*1800,y=600+Math.random()*1800;if(land(x,y)&&land(x-300,y)&&land(x-60,y)&&!G.relays.some(r=>Math.hypot(r.x-x,r.y-y)<200))return{x,y};}}
const said=id=>G.log.filter(l=>new RegExp(id+' utslagen').test(l.text)).length;
const boom=p=>G.fx.some(f=>f.k==='boom'&&Math.hypot(f.x-p.x,f.y-p.y)<1);
const fire=p=>G.fires.some(f=>Math.hypot(f.x-p.x,f.y-p.y)<1);
// 1. a bunker known to us dies unseen: nothing tells of it until a VARG sees the place
fresh();
{const p=spot(),e=B.makeEnemy({id:'T9',kind:'turret',x:p.x,y:p.y});G.enemies.push(e);e.seen=true;e.lx=e.x;e.ly=e.y;e.shown=false;
  const v=B.makeUnit('tank',p.x-400,p.y);v.id='V1';G.units.push(v);
  B.killEnemy(e,v);
  ok(e.dead&&!e.knownDead,'dead for the game, not known dead');
  ok(said('T9')===0,'no line "utslagen" yet');
  ok(!boom(p)&&!fire(p),'no blast and no fire where it died');
  run(3);ok(said('T9')===0&&!fire(p),'still nothing after 3 s');
  v.x=p.x-60;run(.5);
  ok(e.knownDead&&said('T9')===1,'a VARG 60 m from the place sees it: one line "utslagen"');
  ok(fire(p),'and its wreck burns from then');
  const l=G.log.find(q=>/T9 utslagen/.test(q.text));ok(l&&l.uid===v.id,'the line comes from the one that killed it ('+(l&&l.uid)+')');}
// 2. killed in sight: as before, at once
fresh();
{const p=spot(),e=B.makeEnemy({id:'T8',kind:'turret',x:p.x,y:p.y});G.enemies.push(e);e.seen=true;e.lx=e.x;e.ly=e.y;e.shown=true;
  B.killEnemy(e,null);ok(e.knownDead&&said('T8')===1&&boom(p)&&fire(p),'killed in sight: the blast, the fire and the line at once');}
// 3. one never seen that dies unseen tells nothing either, until the place is seen
fresh();
{const p=spot(),e=B.makeEnemy({id:'I6',kind:'inf',x:p.x,y:p.y});G.enemies.push(e);e.seen=false;e.shown=false;
  const v=B.makeUnit('tank',p.x-400,p.y);v.id='V2';G.units.push(v);
  B.killEnemy(e,null);ok(!e.knownDead&&said('I6')===0&&!boom(p),'never seen: no line and no blast');
  const w=G.wrecks.find(q=>q.of===e);ok(!w||B.deadQuiet(e),'its wreck is not drawn while the death is not known');
  v.x=p.x-60;run(.5);ok(e.knownDead&&said('I6')===1,'seen: the line comes');}
// 4. a field yard stands still for an enemy that died unseen near it until we know
fresh();
{const r=G.relays.find(q=>q.type!=='hamn')||G.relays[0];r.captured=true;
  const e=B.makeEnemy({id:'T7',kind:'turret',x:r.x+120,y:r.y});G.enemies.push(e);e.seen=true;e.lx=e.x;e.ly=e.y;e.shown=false;
  G.fbuild=[{kind:'tank',at:r.id,t:30}];run(.2);ok(G.fbuild[0]&&G.fbuild[0].paused,'the yard stands still for a known enemy near it');
  r.captured=false;/* the point itself does not look */B.killEnemy(e,null);r.captured=true;
  const saw=B.deadSeen(e);
  if(!saw){run(.2);ok(G.fbuild[0]&&G.fbuild[0].paused&&!e.knownDead,'dead unseen: it still stands still');}
  else ok(true,'(the taken point sees the place itself; the yard check is not tried here)');}
// 5. sync3D: drawn whole as last seen, and not blown apart when found
{const a=src.indexOf('\nfunction sync3D('),body=src.slice(a,src.indexOf('\n}\n',a));
  ok(/const dq=deadHid\(e\)&&!e\.mobile&&e\.x===e\.ghost\.x&&e\.y===e\.ghost\.y;/.test(body)&&/if\(!dq&&\(e\.dead&&e\.kind!=='kust'/.test(body),'sync3D keeps a fixed enemy that died unseen whole where it was last seen');
  ok(/e&&e\.dead&&!e\.ghost&&WRECK_KINDS\.enemy\.has\(e\.kind\)\)blowApart/.test(body),'and does not blow it apart when it is found later');
  ok(/m\.visible=\(!w\.mis\|\|!!w\.seen\|\|G\.over\)&&!\(w\.of&&deadQuiet\(w\.of\)\)/.test(body),'its wreck is hidden in 3D until then');}
done();

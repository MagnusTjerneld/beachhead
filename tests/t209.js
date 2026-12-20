// Code review 19 dec. Issue 287: a row in the list of saves (and a checkpoint of a recording) ran if(TITLE.on)startGame();loadGame(...),
// and loadGame refuses a save in an older format after startGame had already let the title's island go: from the title screen the player
// was dropped in the middle of the title's island, running, without the opening and the briefing. The rows marked "(äldre format)" could be
// clicked; since 20 dec (Magnus) they are not listed at all. Now both go through loadPick, which looks at the version before it starts anything and says why on the title screen.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source(),get=n=>{const a=src.indexOf('\nfunction '+n+'(');return a<0?'':src.slice(a,src.slice(a+1).search(/\n\S/)+a+1);};/* to the next line that is not indented */
const fn=get('loadPick');ok(!!fn,'loadPick is there');
const run=(titleOn,sv)=>{const log=[];new Function('TITLE','GAME_VER','startGame','loadGame','recAsk',fn+'\nloadPick(arguments[5]);')
  ({on:titleOn},7,()=>log.push('start'),s=>{log.push('load');return!!s&&s.ver===7;},t=>log.push('ask:'+t),sv);return log.join(',');};
if(fn){
  ok(run(true,{ver:7})==='start,load','a save of this version from the title: the game starts and the save is loaded');
  const old=run(true,{ver:6});ok(/^ask:/.test(old)&&!/start|load/.test(old),'one in an older format from the title: the title stays and a box says why ('+old.slice(0,60)+')');
  ok(run(false,{ver:6})==='load','in the middle of a game loadGame refuses it and says so in the log, as before');
  ok(run(false,{ver:7})==='load','and loads one of this version');}
const sd=get('saveDialog'),lc=get('loadCheckpoints');
ok(/\(\)=>loadPick\(saveRead\(x\.k\)\)/.test(sd)&&!/startGame\(\)/.test(sd),'saveDialog\'s rows go through loadPick');
ok(/\(\)=>loadPick\(e\.save\)/.test(lc)&&!/if\(TITLE\.on\)startGame\(\);loadGame\(e\.save\)/.test(lc),'and the checkpoints too');
/* Magnus 20 dec: the rows in an older format are gone from both lists; the lists show only what can be loaded */
ok(/rows=all\.filter\(x=>x\.m\.ok\)/.test(sd)&&!/äldre format\)/.test(sd),'saveDialog lists only saves of this version, and no row says "(äldre format)"');
ok(/cps=cp0\.filter\(e=>e\.save\.ver===GAME_VER\)/.test(lc),'loadCheckpoints lists only checkpoints of this version');
{const dlg=store=>{let got=null;new Function('SAVE','saveMeta','saveRead','recAsk','fmtT','loadPick',sd+'\nsaveDialog();')
    ({auto:['a1','a2'],man:'m'},sv=>sv&&{seed:1,island:sv.island,t:0,saved:sv.saved,ok:sv.ver===7},k=>store[k]||null,(t,rows)=>{got={t,rows};},()=>'0:00',()=>{});return got;};
  const a=dlg({a1:{ver:7,island:'Ny',saved:2},a2:{ver:6,island:'Gammal',saved:3},m:{ver:7,island:'Egen',saved:1}});
  ok(a&&a.rows.length===3&&!a.rows.some(r=>/Gammal/.test(r[0])),'the list in Inställningar: two rows of this version and Avbryt, the old one left out ('+(a&&a.rows.map(r=>r[0]).join(' | '))+')');
  const b=dlg({a2:{ver:6,island:'Gammal',saved:3}});ok(b&&b.rows.length===1&&/äldre sparformat/.test(b.t),'only old ones: the box says they are in an older format ('+(b&&b.t)+')');}
{const meta=new Function('GAME_VER','return '+src.slice(src.indexOf('const saveMeta=')+15,src.indexOf('\n',src.indexOf('const saveMeta=')))).call(null,7);
  ok(meta({ver:7,island:'A'}).ok===true&&meta({ver:6,island:'B'}).ok===false,'saveMeta marks the version (ok), which the list filters on');}
done();

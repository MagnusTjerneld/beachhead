// Code review 19 dec. Issue 287: a row in the list of saves (and a checkpoint of a recording) ran if(TITLE.on)startGame();loadGame(...),
// and loadGame refuses a save in an older format after startGame had already let the title's island go: from the title screen the player
// was dropped in the middle of the title's island, running, without the opening and the briefing. The rows marked "(äldre format)" can be
// clicked. Now both go through loadPick, which looks at the version before it starts anything and says why on the title screen.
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
done();

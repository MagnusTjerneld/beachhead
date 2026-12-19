// Code review 19 dec. Issue 257: the save format. SAVE.ver is 10 (the captain's Maps since 11 nov, issue 187, were not followed by a raise); a
// save carries the settings the island was built with (cfg, WORLD.cfgKey) and loading one made with other settings warns; a failing autosave is
// said once, not each minute, and again only after one has gone through. saveAuto and loadGame sit in the part of the page that is not
// exported, so they are cut out of the source and run with stand-ins.
global.performance={now:()=>0};
const L=require('./lib.js'),B=L.game();let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
const src=L.source();
const cut=n=>{const a=src.indexOf('\nfunction '+n+'(');if(a<0)throw new Error(n+' not found');const m=/\n(?![ \t])/g;m.lastIndex=a+1;m.exec(src);return src.slice(a,m.lastIndex);};/* the function and its indented lines */
ok(/const SAVE=\{ver:10,/.test(src),'SAVE.ver is 10');
B.newGame(1264);const sv=B.saveState();
ok(sv.ver==='s10','a save is of format s10 ('+sv.ver+')');
ok(typeof sv.cfg==='string'&&sv.cfg===B.W.cfgKey,'and carries the island\'s settings ('+sv.cfg+')');
// the autosave that fails says so once
{const said=[],SAVE={auto:['a0','a1','a2'],failSaid:false};let okNext=false;
  const f=new Function('SAVE','saveMeta','saveRead','saveWrite','G','say',cut('saveAuto')+'\nreturn saveAuto;')(SAVE,()=>null,()=>null,()=>okNext,{running:true,over:false},(u,t)=>said.push(t));
  f();f();f();ok(said.length===1&&/Autosparningen misslyckades/.test(said[0]),'three failing autosaves: one line ('+said.length+')');
  okNext=true;f();okNext=false;f();ok(said.length===2,'after one that went through, a new failure is said again ('+said.length+')');}
// loading with other settings warns, with the same does not
{const run=cfg=>{const said=[];const W={cfgKey:'A'};
    const f=new Function('GAME_VER','restart','applySave','SAVE','G','WORLD','R3','renderLog','uiTick','say','fmtT','cardIds','flagDiff',cut('loadGame')+'\nreturn loadGame;')
      ('s10',()=>{},()=>{},{},{time:0},W,null,()=>{},()=>{},(u,t)=>said.push(t),t=>t+' s','',B.flagDiff/* issue 281 */);
    f({ver:'s10',saved:0,seed:1,island:'X',t:0,cfg});return said;};
  ok(!run('A').some(t=>/Varning/.test(t)),'a save with the same settings loads without a warning');
  ok(run('B').some(t=>/Varning: sparningen gjordes med andra inställningar/.test(t)),'a save with other settings warns');
  ok(!run(undefined).some(t=>/Varning/.test(t)),'a save without settings (none of s10 lacks them) does not');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

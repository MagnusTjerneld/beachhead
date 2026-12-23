// Code review 19 dec. Issue 276: the help in the middle of a game (Hur man spelar, bHelp) paused the game but the key handler did not look at
// it, so space let the pause go behind the help, E took control and the digits changed wing; Escape did not close it, nor the results.
// And Fortsätt went through startGame, which always let the pause go, also one the player had set before opening the help.
// Now bHelp keeps the pause in G.helpWas and startGame lets it go only after the title or when the game ran before the help, and the key
// handler gives Escape to the two dialogs and nothing else. The handlers are DOM: startGame is run on stand-ins, the handler's source read.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source(),sg=L.fnSrc(src,'startGame');
/* the pause goes through setPaused since issue 307; its own line from the source */
const sp=(i=>src.slice(i,src.indexOf('\n',i+1)+1))(src.indexOf('\nfunction setPaused('));
const run=(titleOn,G)=>{const el={hidden:false},TITLE={on:titleOn};
  new Function('TITLE','G','$','uiTick','placePanes','R3',sp+sg+'\nstartGame();')(TITLE,G,()=>el,()=>{},()=>{},null);return G;};
ok(run(false,{time:50,paused:true,helpWas:true}).paused===true,'Fortsätt keeps a pause the player had set before the help');
ok(run(false,{time:50,paused:true,helpWas:false}).paused===false,'and lets the help\'s own pause go');
ok(run(true,{time:0,paused:true,helpWas:true}).paused===false,'from the title the game always starts');
ok(/\$\('bHelp'\)\.addEventListener\('click',\(\)=>\{G\.helpWas=G\.paused;setPaused\(true\);/.test(src),'bHelp keeps the pause before it sets its own (through setPaused, issue 307)');
const kd=src.slice(src.indexOf("window.addEventListener('keydown',e=>{\n  if(FILM.on)"));
const lines=kd.split('\n').slice(0,8).join('\n'),iT=lines.indexOf('if(TITLE.on){'),iR=lines.indexOf("if(!$('resDlg').hidden){if(e.key==='Escape'){e.preventDefault();resDialog(false);}return;}"),
  iI=lines.indexOf("if(!TITLE.on&&!$('intro').hidden){if(e.key==='Escape'){e.preventDefault();$('bStart').click();}return;}");
ok(iR>0&&iR<iT,'the key handler gives the results dialog Escape and nothing else, before the title\'s keys');
ok(iI>0&&iI<iT,'and the help in the middle of a game: Escape is Fortsätt, the game\'s keys wait');
done();

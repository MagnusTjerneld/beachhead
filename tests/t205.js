// Code review 19 dec. Issue 279: a held key repeats, and the keys that switch something did it again on each repeat: E held half a second
// took and let go the control over and over with a log and radio line each time, space paused and went on, M, N, Q, G and F flipped, and a
// call key (B, H, V, K) called in again. Only X and F for GETING looked at e.repeat. Now the handler drops a repeat before the first of
// those keys; the driving keys and R (HÖK's rocket, which waits for its own reload) still repeat while you steer. The handler is DOM: the
// source is read, and the guard is run on stand-in events.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source();
const kd=src.slice(src.indexOf("window.addEventListener('keydown',e=>{\n  if(FILM.on)"));const body=kd.slice(0,kd.indexOf('\n});'));
const G1="if(e.repeat&&!(G.ctrl&&(DRIVE.includes(e.code)||e.code==='KeyR')))return;";
const iG=body.indexOf(G1),iEsc=body.indexOf("if(e.key==='Escape'){closeWheel();"),iCall=body.indexOf('if(CALLKEY[e.code]'),iQ=body.indexOf("if(e.code==='KeyQ'");
ok(iG>0,'the handler drops a held key\'s repeats');
ok(iG>iEsc&&iG<iCall&&iG<iQ,'after Escape and before the call keys, Q and the rest');
const DRIVE=['KeyW','KeyA','KeyS','KeyD','ArrowUp'],pass=(e,G)=>new Function('e','G','DRIVE',G1+'return true;')(e,G,DRIVE)===true;
ok(!pass({repeat:true,code:'KeyE'},{ctrl:'u1'})&&!pass({repeat:true,code:'Space'},{ctrl:null})&&!pass({repeat:true,code:'KeyB'},{ctrl:null}),'a repeated E, space or B is dropped');
ok(pass({repeat:true,code:'KeyW'},{ctrl:'u1'})&&pass({repeat:true,code:'KeyR'},{ctrl:'d1'}),'a held driving key or R under control still repeats');
ok(pass({repeat:false,code:'KeyE'},{ctrl:null}),'and a first press goes through');
done();

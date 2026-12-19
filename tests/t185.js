// Code review 19 dec. Issue 281: a recording and a save did not say which trials and flags (Prov… and Autopaus) were on, so a recording could not
// tell whether the gun port, the patrols or the silent attack were on, and a checkpoint loaded on a computer with other flags played on other rules
// without a word. Now flagState() goes into the save (and so into each checkpoint's save), the recording's head and each checkpoint, an event
// flaggor is written when one is switched, and loading warns with the names flagDiff gives. resume.js writes the event with the game's names.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),fs=require('fs'),path=require('path'),R=require('./resume.js');
B.newGame(2024);const f=B.flagState(),sv=B.saveState();
ok(sv.flags&&JSON.stringify(sv.flags)===JSON.stringify(f),'the save carries the flags as they stand ('+Object.keys(f).length+': '+Object.keys(f).join(', ')+')');
ok(['cap','share','know','cap2','turret','armor','patrol','retake','reserve','kust','selcam','fade','tline','autopause'].every(k=>typeof f[k]==='boolean'),'every trial under Prov… and Autopaus is there, as true or false');
ok(B.flagDiff(sv.flags).length===0&&B.flagDiff(undefined).length===0,'loaded with the same flags, or from a save without them, nothing differs');
const c0=B.CAP2.on,p0=B.PATROL.on;B.CAP2.on=!c0;B.PATROL.on=!p0;const d=B.flagDiff(sv.flags);B.CAP2.on=c0;B.PATROL.on=p0;
ok(d.length===2&&d.includes('Tyst anfall'+(c0?' på':' av'))&&d.includes('Patruller'+(p0?' på':' av')),'with Tyst anfall and Patruller switched since, the warning names both as they were in the save ('+d.join(', ')+')');
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
ok(/screen:innerWidth\+'x'\+innerHeight,flags:flagState\(\)/.test(src),'the recording\'s head carries the flags');
ok(/layout:LAYOUT\.on\?'bred':'standard'\},flags:flagState\(\)/.test(src),'and each checkpoint');
ok(/recEv\('flaggor',\{flags:f,changed:/.test(src),'a switch during the recording is the event flaggor');
ok(/const fd=flagDiff\(sv\.flags\);if\(fd\.length\)say\(null,'Varning:/.test(src),'loading a save or a checkpoint with other flags warns');
const leg=(/legend:'([^']*)'/.exec(src)||[])[1]||'';ok(/flaggor \(/.test(leg)&&/flags \(i huvudet/.test(leg),'the legend describes the event flaggor and the field flags');
ok(JSON.stringify(R.FLAG_NAME)===JSON.stringify(B.FLAG_NAME),'resume.js has the game\'s names for the flags');
const out=R.resume({events:[{t:65,type:'flaggor',flags:Object.assign({},f,{cap2:false}),changed:['cap2']}]});
ok(out.length===1&&/prov\s+slog om Tyst anfall av/.test(out[0]),'resume.js writes the switch: '+out[0]);
done();

// Issue 332 (Magnus 23 dec): the second small group is grey-green, the first pale grey; the tank carries its group (t.g) to the building
// (s.grp), and mkCisternS takes green. Before that, issue 264: mkCisternS took a paint for a grey-green small cistern by place, and its comment said so, but no call passed one: every small
// cistern was pale grey. The parameter and the comment's promise went; the gallery's copy follows.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source(),fs=require('fs'),path=require('path');
const f0=src.indexOf('\nfunction mkCisternS('),f=src.slice(f0,src.indexOf('\nfunction ',f0+5)),c=src.slice(src.lastIndexOf('/*',src.indexOf('\nfunction mkCisternS(')),src.indexOf('\nfunction mkCisternS('));
ok(/^\nfunction mkCisternS\(broken,green\)\{/.test(f)&&/broken\?0x4a4745:green\?0x[0-9a-f]{6}:0xd6d7d0/.test(f),'mkCisternS: sooted when broken, else grey-green or pale grey');
ok(/pale grey, or grey-green for the second small group/.test(c),'its comment says which group is which');
ok(/mkCisternS\(false,st\.grp===2\)/.test(src)&&/s\.grp=t\.g;/.test(src)&&/mkCisternS\(true\)/.test(src),'the call passes the group, and the tank gives its group to the building');
const gal=fs.readFileSync(path.join(__dirname,'..','proto','enhetsgalleri.html'),'utf8');
ok(gal.includes('function mkCisternS(broken,green){'),'the gallery has the same mkCisternS');
done();

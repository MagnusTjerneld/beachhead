// Issue 264: mkCisternS took a paint for a grey-green small cistern by place, and its comment said so, but no call passed one: every small
// cistern was pale grey. The parameter and the comment's promise are gone (the colour by place is not built); the gallery's copy follows.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source(),fs=require('fs'),path=require('path');
const f0=src.indexOf('\nfunction mkCisternS('),f=src.slice(f0,src.indexOf('\nfunction ',f0+5)),c=src.slice(src.lastIndexOf('/*',src.indexOf('\nfunction mkCisternS(')),src.indexOf('\nfunction mkCisternS('));
ok(/^\nfunction mkCisternS\(broken\)\{/.test(f)&&!/paint/.test(f),'mkCisternS has no paint');
ok(/pale grey/.test(c)&&!/\(paint\)/.test(c),'its comment says pale grey and promises no paint by place');
ok((src.match(/mkCisternS\((true|false)\)/g)||[]).length>=2,'the calls pass broken only');
const gal=fs.readFileSync(path.join(__dirname,'..','proto','enhetsgalleri.html'),'utf8');
ok(gal.includes('function mkCisternS(broken){'),'the gallery has the same mkCisternS');
done();

// Code review 19 dec. Issue 271: a dead KROK leaves G.kroks after 4 s, but sync3D never took its model out of R3.kroks and the scene, so
// every lost KROK stayed there hidden until the island changed. sync3D needs the whole scene, so the clearing line is cut from its source
// and run on a stand-in scene: the model of a KROK that has left G.kroks goes, the one still in it stays.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source();
const a=src.indexOf('\nfunction sync3D('),b=src.indexOf('\n}\n',a),body=src.slice(a,b);
const m=/for\(const\[id,km\]of R3\.kroks\)[^\n]*?R3\.kroks\.delete\(id\);\}/.exec(body);
ok(a>0&&!!m,'sync3D has a line that clears the models of KROKs no longer in G.kroks');
if(m){const kept={id:'K1'},D={kids:new Set(['m1','m2']),remove(o){this.kids.delete(o);}};
  const R3={kroks:new Map([['K1','m1'],['K2','m2']])},G={kroks:[kept]};
  new Function('R3','G','D',m[0])(R3,G,D);
  ok(!R3.kroks.has('K2')&&!D.kids.has('m2'),'the model of the KROK that left G.kroks is out of R3.kroks and the scene');
  ok(R3.kroks.has('K1')&&D.kids.has('m1'),'the living KROK keeps its model');}
const k=body.indexOf(m?m[0]:'@@'),t=body.indexOf('for(const ke of G.kroks)');
ok(k>t&&t>0,'the clearing comes after the KROKs of the frame are drawn');
done();

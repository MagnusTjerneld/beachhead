// Issue 255: the mission Kustbatteriet placed KB1 with its own copies of the island battery's rock score (hl), face (faceOf) and coast
// conditions, so the next change of where a battery stands had to be made twice. Now both use kustHall, kustFace, kustRock and kustClear;
// the mission keeps only its own rules (the way that must stay open, the landing NR+60 m off, the nearness to the fairway). Measured when it
// was built: the same battery on 48 islands with the mission and 13 with the island battery as before.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
const a=src.indexOf("if(G.mission==='kust'){"),m=src.slice(a,src.indexOf("else if(G.mission==='crew')",a)),k=L.fnSrc(src,'kustIsle');
ok(a>0&&!/hl=\(x,y\)=>|faceOf=|W\.hall\[/.test(m)&&!/misNear\(/.test(m),'the mission has no copy of the rock score, the face or the coast conditions');
ok(/kustHall\(/.test(m)&&/kustFace\(/.test(m)&&/kustRock\(/.test(m)&&/kustClear\(/.test(m),'it uses kustHall, kustFace, kustRock and kustClear');
ok(/kustRock\(/.test(k)&&/kustClear\(/.test(k)&&!/misNear\(/.test(k),'and so does the island battery');
B.newGame(1012,null,{uppdrag:'kust'});const e=B.G.enemies.find(q=>q.kind==='kust');
ok(B.G.mission==='kust'&&e&&Math.round(e.x)===1055&&Math.round(e.y)===645,'ö 1012 has its battery where it stood ('+(e?Math.round(e.x)+','+Math.round(e.y):'-')+')');
done();

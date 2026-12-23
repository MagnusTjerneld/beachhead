// Issue 307, four small things after round 7 of the review: (1) a KROK shot down blows apart where it is hit (krokBlow, called by sync3D
// before the model goes invisible), once; (2) the log's answer buttons ignore the second click of a double click, as the question box does
// (issue 278); (3) the pauses of the help, the briefing, Autopaus and Spela vidare go through setPaused, so that a recording has them;
// (4) R held under control of a HÖK repeats droneRocket quietly: a repeat fires when it can but adds no line when it cannot.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
/* (1) krokBlow run on stand-ins */
{let f=null;try{const k0=src.indexOf('\nfunction krokBlow(');if(k0>=0)f=new Function('blowApart',src.slice(k0,src.indexOf('\n',k0+1))+'\nreturn krokBlow;');/* one line */}catch(e){}
  ok(!!f,'there is a krokBlow');
  if(f){let n=0;const kb=f(()=>{n++;}),km={visible:true,userData:{}};
    kb({dead:false},km);ok(n===0,'a living KROK is not blown apart');
    kb({dead:true},km);kb({dead:true},km);ok(n===1,'a dead KROK is blown apart once ('+n+')');
    const hid={visible:false,userData:{}};kb({dead:true},hid);ok(n===1,'not when its model is already hidden');}
  const a=src.indexOf('\nfunction sync3D('),body=src.slice(a,src.indexOf('\n}\n',a)),i=body.indexOf('krokBlow(ke,km)'),j=body.indexOf('km.visible=!ke.dead');
  ok(i>0&&j>i,'sync3D blows the KROK apart before its model goes invisible');}
/* (2) the log's buttons */
{const r=L.fnSrc(src,'renderLog');ok(/bt\.addEventListener\('click',ev=>\{ev\.stopPropagation\(\);if\(ev\.detail>1\)return;/.test(r),'a log button ignores the second click of a double click');}
/* (3) no pause set past setPaused */
{/* a function up to the next top-level declaration (some are one or three lines, with no closing brace of their own) */
  const fn=n=>{const a=src.indexOf('\nfunction '+n+'(');if(a<0)return '';const e=[/\n(function |const |let |\$\(|\/\*)/g].map(r=>{r.lastIndex=a+1;const m=r.exec(src);return m?m.index:src.length;})[0];return src.slice(a,e);};
  const fns=['autoPause','briefShow','briefClose','startGame','playOn'].map(n=>[n,fn(n)]);
  for(const[n,f]of fns)ok(!/G\.paused=(true|false)/.test(f)&&/setPaused\(/.test(f),n+' pauses through setPaused');
  const h=src.slice(src.indexOf("$('bHelp').addEventListener"),src.indexOf('\n',src.indexOf("$('bHelp').addEventListener")));
  ok(h.length>0&&!/G\.paused=true/.test(h)&&/setPaused\(true\)/.test(h),'the help pauses through setPaused');}
/* (4) R held */
{B.newGame(5756);const G=B.G;G.running=true;G.netAll=true;G.enemies=[];const u=B.makeUnit('drone',G.units[0].x,G.units[0].y);G.units.push(u);u.alt=30;u.cd=0;
  const n0=G.log.length;B.droneRocket(u,true);ok(G.log.length===n0,'a repeat with nothing in the sights says nothing');
  B.droneRocket(u);ok(G.log.length===n0+1&&/Inget mål/.test(G.log[0].text),'the first press says so ('+(G.log[0]&&G.log[0].text.slice(0,30))+')');
  u.ammo=0;const n1=G.log.length;B.droneRocket(u,true);ok(G.log.length===n1,'a repeat with no robots left says nothing');}
done();

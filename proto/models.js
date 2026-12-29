// The bench for the painted models (issue 347): the fifteen that were painted together on 28 Dec, each as it was before beside the game's own, in the real game's light.
// Built from proto/models/*.js (old: the models before, list, stage: the bench, check) and index.html, whose file is not changed and which holds the paint kit and the models.
// The page is as large as the game, so it is not committed: build it, and publish it as its own artifact.
//   node proto/models.js                                  builds proto/models.html (under a second)
//   node proto/models.js out.jpg '[{"m":"bjorn","scene":"close","on":"b"}]' [columns]   and a contact sheet; a picture is {m, scene, on:'ab', focus, cam:{R,yaw,pit}, mv, opt}
//   KB_MEASURE='[{"m":"bjorn","scene":"drone"}]' node ...   and prints flicker and time a picture for the old and the new one, a few seconds a scene
//   node proto/models.js check [bjorn,eaa]                turrets, barrels, rotors and the launcher turned through all they do: what they touch, and what the old ones touched
//   node proto/models.js sheet.png sheet bjorn            a model's painted sheet, and its relief beside it
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
let g=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/\r/g,'');
/* the bench for the buildings (issue 349) is built by the same code: proto/buildings.js sets KB_SET */
const SET=process.env.KB_SET==='boats'?{f:['boats/old','boats/list','models/stage'],out:'boats.html',t:'Boat bench',d:'A comparison bench for the boats and ships in a 3D strategy game: each as it was beside the painted one with finer shapes that is in the game, on the water in the game\'s own light. Turn the view, change scene and time of day.'}
  :process.env.KB_SET==='buildings'?{f:['buildings/old','buildings/list','buildings/torp','buildings/farm','models/stage'],out:'buildings.html',t:'Building bench',d:'A comparison bench for the buildings and installations in a 3D strategy game: each as it was beside the painted one with finer shapes that is in the game, in the game\'s own light. Turn the view, change scene and time of day.'}
  :{f:['models/old','models/list','models/stage','models/check'],out:'models.html',t:'Model bench',d:'A comparison bench for the vehicles, drones, boats and positions in a 3D strategy game: each model as it was beside the finer, painted one, in the game\'s own light. Turn the view, change scene and time of day.'};
const src=SET.f.map(n=>fs.readFileSync(path.join(__dirname,n+'.js'),'utf8').replace(/\r/g,'')).join('\n');
const swap=(a,b)=>{const n=g.split(a).length-1;if(n!==1)throw new Error('expected once in index.html, found '+n+': '+a);g=g.replace(a,()=>b);};
swap('function frame(now){','function frame0(now){');swap("(async()=>{\nawait bootStep('Ön tar form'",src+"\n(async()=>{\nawait bootStep('Ön tar form'");
swap("newGame(+BOOTQ.get('seed')||","newGame(+BOOTQ.get('seed')||1234||");/* always the same field */
swap('<title>Uppdrag Arkipelag</title>','<title>'+SET.t+'</title>\n<meta name="claude:search" content="'+SET.d+'">');
/* a name used twice or a slip in the code stops here, not after a wait for the browser */
for(const m of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new (require('vm').Script)(m[1],{filename:SET.out});
const page=path.join(__dirname,SET.out);if(!process.env.KB_KEEP){fs.writeFileSync(page,g);console.log(page);}/* KB_KEEP: the page is built already, so that several runs can share it */
const out=process.argv[2];if(!out)process.exit(0);
const check=out==='check',sheet=process.argv[3]==='sheet'&&process.argv[4],shots=check?[]:sheet?[{m:sheet}]:JSON.parse(process.argv[3]||'[{}]'),cols=+process.argv[4]||1;
const {chromium}=require(execSync('npm root -g').toString().trim()+'/playwright'),cloud=fs.existsSync('/opt/pw-browsers/chromium'),sw=!!process.env.KB_SW,/* KB_SW=1: no graphics card, on GitHub's machines */three=path.join(__dirname,'..','tests','node_modules','three','build','three.min.js');
const W=+process.env.KB_W||1280,H=+process.env.KB_H||Math.round(W*.5);
(async()=>{const b=await chromium.launch({executablePath:cloud?'/opt/pw-browsers/chromium':undefined,args:['--no-sandbox','--ignore-gpu-blocklist',...(cloud?['--use-gl=swiftshader','--enable-unsafe-swiftshader']:sw?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--enable-gpu'])]});
  const p=await b.newPage({viewport:{width:W,height:H}});let bad=0;let up=false;p.on('pageerror',e=>{bad++;console.log('ERR',e.message,(e.stack||'').split('\n').slice(1,6).join(' | '));if(!up)process.exit(1);});p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text())||/bench/.test(m.text())){bad++;console.log(m.type(),m.text().slice(0,1800));}});
  await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();if(u.includes('three.min.js'))return r.fulfill({path:three,contentType:'text/javascript'});r.abort();});
  await p.addInitScript(()=>{const f=window.requestAnimationFrame;window.requestAnimationFrame=g=>window.__boot&&window.__boot.warm?0:f(g);});
  await p.goto(require('url').pathToFileURL(page).href+'?nointro&seed='+(process.env.KB_SEED||1234),{waitUntil:'commit'});await p.waitForFunction(()=>window.__KBstill&&window.__boot&&__boot.warm&&!document.getElementById('boot').offsetParent,null,{timeout:sw?600000:60000,polling:300});up=true;
  if(check){console.log((await p.evaluate(o=>__KBcheck(o),process.argv[3]?process.argv[3].split(','):null)).join('\n'),bad?bad+' errors':'');await b.close();process.exit(bad?1:0);}
  const im=[];for(const o of shots){im.push(await p.evaluate(o=>__KBstill(o),o));const s=await p.evaluate(()=>{return __KB.id+' old '+__KB.tri.a.join('/')+' new '+__KB.tri.b.join('/')+' '+__KBX.line();});if(im.last!==s)console.log(im.last=s);}
  for(const o of JSON.parse(process.env.KB_MEASURE||'[]'))console.log(o.m,o.scene,o.n||1,JSON.stringify(await p.evaluate(o=>__KBmeasure(o,10),o)));
  const url=await p.evaluate(async([im,W,H,C,sheet])=>{const c=document.createElement('canvas'),g=c.getContext('2d');if(sheet){const[A,B]=__KBX.sheet();c.width=A.width*2;c.height=A.height;g.drawImage(A,0,0);g.drawImage(B,A.width,0);return c.toDataURL('image/png');}
    c.width=W*C;c.height=H*Math.ceil(im.length/C);for(let k=0;k<im.length;k++){const i=new Image();i.src=im[k];await i.decode();g.drawImage(i,k%C*W,Math.floor(k/C)*H,W,H);}return c.toDataURL('image/jpeg',.9);},[im,W,H,cols,sheet]);
  fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));console.log(out,bad?bad+' errors':'no errors');await b.close();process.exit(bad?1:0);})();

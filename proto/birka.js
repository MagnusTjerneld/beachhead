// Birka's bench (issue 343): the game's own HMS Birka in the real game's light, with twelve views, the ramps, units on deck and a print in the bay.
// Built from proto/birka.src.js and index.html; the game's file is not changed. The page is as large as the game, so it is not committed: build it, and
// publish it as its own artifact.
//   node proto/birka.js                               builds proto/birka.html (under a second)
//   node proto/birka.js out.jpg '[{"scene":"bow"}]' [columns]   and a contact sheet; a picture is {scene, cam:{R,yaw,pit,y,z}, ramps, print}
//   KB_MEASURE='[{"scene":"drone"}]' node ...         and prints flicker and time a picture, a few seconds a scene
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
let g=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/\r/g,'');
const src=fs.readFileSync(path.join(__dirname,'birka.src.js'),'utf8').replace(/\r/g,'');
const swap=(a,b)=>{const n=g.split(a).length-1;if(n!==1)throw new Error('expected once in index.html, found '+n+': '+a);g=g.replace(a,()=>b);};
swap('function frame(now){','function frame0(now){');swap("(async()=>{\nawait bootStep('Ön tar form'",src+"\n(async()=>{\nawait bootStep('Ön tar form'");
swap("newGame(+BOOTQ.get('seed')||","newGame(+BOOTQ.get('seed')||1234||");/* always the same field */
swap('<title>Uppdrag Arkipelag</title>','<title>Birka bench</title>\n<meta name="claude:search" content="A comparison bench for the player\'s ship HMS Birka in a 3D strategy game: the barge before and the armoured floating fortress now, one at a time in the same place in the game\'s own light. Turn the view, change view and time of day, move the ramps and print a unit.">');
/* a name used twice or a slip in the code stops here, not after a wait for the browser */
for(const m of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new (require('vm').Script)(m[1],{filename:'birka.html'});
const page=path.join(__dirname,'birka.html');fs.writeFileSync(page,g);console.log(page);
const out=process.argv[2];if(!out)process.exit(0);
const shots=JSON.parse(process.argv[3]||'[{"scene":"bow"}]'),cols=+process.argv[4]||1;
const {chromium}=require(execSync('npm root -g').toString().trim()+'/playwright'),cloud=fs.existsSync('/opt/pw-browsers/chromium'),sw=!!process.env.KB_SW,/* KB_SW=1: no graphics card, on GitHub's machines */three=path.join(__dirname,'..','tests','node_modules','three','build','three.min.js');
const W=+process.env.KB_W||1280,H=+process.env.KB_H||Math.round(W*.5);
(async()=>{const b=await chromium.launch({executablePath:cloud?'/opt/pw-browsers/chromium':undefined,args:['--no-sandbox','--ignore-gpu-blocklist',...(cloud?['--use-gl=swiftshader','--enable-unsafe-swiftshader']:sw?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--enable-gpu'])]});
  const p=await b.newPage({viewport:{width:W,height:H}});let bad=0;let up=false;p.on('pageerror',e=>{bad++;console.log('ERR',e.message,(e.stack||'').split('\n').slice(1,4).join(' | '));if(!up)process.exit(1);});p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text())||/bench/.test(m.text())){bad++;console.log(m.type(),m.text().slice(0,1800));}});
  await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();if(u.includes('three.min.js'))return r.fulfill({path:three,contentType:'text/javascript'});r.abort();});
  await p.addInitScript(()=>{const f=window.requestAnimationFrame;window.requestAnimationFrame=g=>window.__boot&&window.__boot.warm?0:f(g);});
  await p.goto(require('url').pathToFileURL(page).href+'?nointro&seed='+(process.env.KB_SEED||1234),{waitUntil:'commit'});await p.waitForFunction(()=>window.__KBstill&&window.__boot&&__boot.warm&&!document.getElementById('boot').offsetParent,null,{timeout:sw?600000:60000,polling:300});up=true;
  const im=[];for(const o of shots)im.push(await p.evaluate(o=>__KBstill(o),o));
  console.log(await p.evaluate(()=>JSON.stringify({tri:__KB.tri,paint_ms:Math.round(__BK.ms),model_ms:Math.round(__KB.ms),mounts:__KBship().userData.mounts.length})));
  for(const o of JSON.parse(process.env.KB_MEASURE||'[]'))console.log(o.scene,o.cam?JSON.stringify(o.cam):'',JSON.stringify(await p.evaluate(o=>__KBmeasure(o,10),o)));
  const url=await p.evaluate(async([im,W,H,C])=>{const c=document.createElement('canvas'),g=c.getContext('2d');
    c.width=W*C;c.height=H*Math.ceil(im.length/C);for(let k=0;k<im.length;k++){const i=new Image();i.src=im[k];await i.decode();g.drawImage(i,k%C*W,Math.floor(k/C)*H,W,H);}return c.toDataURL('image/jpeg',.9);},[im,W,H,cols]);
  fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));console.log(out,bad?bad+' errors':'no errors');await b.close();process.exit(bad?1:0);})();

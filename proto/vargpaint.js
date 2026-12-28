// VARG's paint bench: today's VARG, the same model with a painted surface, and the painted one with finer shapes, side by side in the real game's light.
// Built from proto/vargpaint.src.js and index.html; the game's file is not changed. The page is as large as the game, so it is not committed: build it, and
// publish it as its own artifact.
//   node proto/vargpaint.js                               builds proto/vargpaint.html (under a second)
//   node proto/vargpaint.js out.jpg '[{"scene":"ground"}]' [columns]   and a contact sheet; a picture is {scene, on:'abc', focus:'b', cam:{R,yaw,pit}, opt:{camo:false}}
//   KB_MEASURE='[{"scene":"drone"}]' node ...       and prints flicker and time a picture for each model alone, a few seconds a scene
//   node proto/vargpaint.js sheet.png sheet               the painted sheet itself, and its relief beside it
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
let g=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/\r/g,'');
let src=fs.readFileSync(path.join(__dirname,'vargpaint.src.js'),'utf8').replace(/\r/g,'');
/* the paint's shader is KROK's: the same function, reading VARG's sheet */
{const i=g.indexOf('function lvMat(){'),k=g.indexOf('\n/* ----------',i);if(i<0||k<0)throw new Error('lvMat not found in index.html');src=src.replace('/*VG-MAT*/',()=>g.slice(i,k).replace('function lvMat','function vgMat').replace(/\bLV\b/g,'VG').replace(/lvPaint/g,'vgPaint'));}
const swap=(a,b)=>{const n=g.split(a).length-1;if(n!==1)throw new Error('expected once in index.html, found '+n+': '+a);g=g.replace(a,()=>b);};
swap('function frame(now){','function frame0(now){');swap("(async()=>{\nawait bootStep('Ön tar form'",src+"\n(async()=>{\nawait bootStep('Ön tar form'");
swap("newGame(+BOOTQ.get('seed')||","newGame(+BOOTQ.get('seed')||1234||");/* always the same field */
swap('<title>Uppdrag Arkipelag</title>','<title>VARG paint bench</title>\n<meta name="claude:search" content="A comparison bench for the hover tank VARG in a 3D strategy game: today\'s model, the same model with painted panels, camouflage and markings, and a finer model, side by side in the game\'s own light. Turn the view, change scene and time of day, and switch parts of the paint on and off.">');
/* a name used twice or a slip in the code stops here, not after a wait for the browser */
for(const m of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new (require('vm').Script)(m[1],{filename:'vargpaint.html'});
const page=path.join(__dirname,'vargpaint.html');fs.writeFileSync(page,g);console.log(page);
const out=process.argv[2];if(!out)process.exit(0);
const sheet=process.argv[3]==='sheet',shots=sheet?[{scene:'ground'}]:JSON.parse(process.argv[3]||'[{"scene":"ground"}]'),cols=+process.argv[4]||1;
const {chromium}=require(execSync('npm root -g').toString().trim()+'/playwright'),cloud=fs.existsSync('/opt/pw-browsers/chromium'),three=path.join(__dirname,'..','tests','node_modules','three','build','three.min.js');
const W=+process.env.KB_W||1280,H=+process.env.KB_H||Math.round(W*.5);
(async()=>{const b=await chromium.launch({executablePath:cloud?'/opt/pw-browsers/chromium':undefined,args:['--no-sandbox','--ignore-gpu-blocklist',...(cloud?['--use-gl=swiftshader','--enable-unsafe-swiftshader']:['--enable-gpu'])]});
  const p=await b.newPage({viewport:{width:W,height:H}});let bad=0;let up=false;p.on('pageerror',e=>{bad++;console.log('ERR',e.message,(e.stack||'').split('\n').slice(1,4).join(' | '));if(!up)process.exit(1);});p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text())||/bench/.test(m.text())){bad++;console.log(m.type(),m.text().slice(0,1800));}});
  await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();if(u.includes('three.min.js'))return r.fulfill({path:three,contentType:'text/javascript'});r.abort();});
  await p.addInitScript(()=>{const f=window.requestAnimationFrame;window.requestAnimationFrame=g=>window.__boot&&window.__boot.warm?0:f(g);});
  await p.goto(require('url').pathToFileURL(page).href+'?nointro&seed='+(process.env.KB_SEED||1234),{waitUntil:'commit'});await p.waitForFunction(()=>window.__KBstill&&window.__boot&&__boot.warm&&!document.getElementById('boot').offsetParent,null,{timeout:60000,polling:300});up=true;
  const im=[];for(const o of shots)im.push(await p.evaluate(o=>__KBstill(o),o));
  console.log(await p.evaluate(()=>JSON.stringify({tri:__KB.tri,paint_ms:Math.round(__LV.ms),spot:__KB.at})));
  for(const o of JSON.parse(process.env.KB_MEASURE||'[]'))console.log(o.scene,o.cam?JSON.stringify(o.cam):'',JSON.stringify(await p.evaluate(o=>__KBmeasure(o,10),o)));
  const url=await p.evaluate(async([im,W,H,C,sheet])=>{const c=document.createElement('canvas'),g=c.getContext('2d');if(sheet){c.width=4096;c.height=2048;g.drawImage(__LV.C,0,0);g.drawImage(__LV.H,2048,0);return c.toDataURL('image/png');}
    c.width=W*C;c.height=H*Math.ceil(im.length/C);for(let k=0;k<im.length;k++){const i=new Image();i.src=im[k];await i.decode();g.drawImage(i,k%C*W,Math.floor(k/C)*H,W,H);}return c.toDataURL('image/jpeg',.9);},[im,W,H,cols,sheet]);
  fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));console.log(out,bad?bad+' errors':'no errors');await b.close();process.exit(bad?1:0);})();

// The graphics bench (issue 338): the real game with new light, air, sky, clouds and reflections on top, each with its own switch and sliders, side by side with
// today's look. Built from proto/grafik.src.js and index.html; the game's file is not changed. The page is as large as the game, so it is not committed:
// build it, and publish it as its own artifact.
//   node proto/grafik.js                              builds proto/grafik.html (under a second)
//   node proto/grafik.js out.jpg [scenes] [looks]     and a contact sheet, today beside each look (scenes: beach,evening,forest,high,birka,shore,dawn,
//                                                     night,winter; looks: today,light,rec,full, or effects joined with +, such as shad+ao); about 5 s a picture
//   GB_SEQ='{"chase":1,"speed":9}' node proto/grafik.js out boat today,rec      how much the picture flickers over eight frames, and a map of where (__GBseq)
//   GB_W=1280 (width) GB_WIND=.9 GB_COV=40 (cloud cover, %) GB_FINE=1 (clouds as sharp as in the live page) GB_V='{"ex":1}' (values) before the command
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
let g=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/\r/g,'');
const src=fs.readFileSync(path.join(__dirname,'grafik.src.js'),'utf8').replace(/\r/g,'');
const swap=(a,b)=>{const n=g.split(a).length-1;if(n!==1)throw new Error('expected once in index.html, found '+n+': '+a);g=g.replace(a,()=>b);};
swap('function drawMain(scene,cam){','function drawMain0(scene,cam){');swap('function frame(now){','function frame0(now){');
swap("(async()=>{\nawait bootStep('Ön tar form'",src+"\n(async()=>{\nawait bootStep('Ön tar form'");
swap('<title>Uppdrag Arkipelag</title>','<title>Graphics bench</title>\n<meta name="claude:search" content="A graphics test bench for a 3D strategy game set in the Stockholm archipelago. Turn ambient occlusion, haze, mist, light shafts, clouds, shadows, water reflections and colour grading on and off on a real game island, compare side by side with the current look, and play with the chosen look.">');
const page=path.join(__dirname,'grafik.html');fs.writeFileSync(page,g);console.log(page);
const out=process.argv[2];if(!out)process.exit(0);
const scenes=(process.argv[3]||'beach,evening,high,birka').split(','),looks=(process.argv[4]||'today,rec').split(',');
const {chromium}=require(execSync('npm root -g').toString().trim()+'/playwright'),cloud=fs.existsSync('/opt/pw-browsers/chromium'),three=path.join(__dirname,'..','tests','node_modules','three','build','three.min.js');
const W=+process.env.GB_W||800,H=Math.round(W*.5625);
(async()=>{const b=await chromium.launch({executablePath:cloud?'/opt/pw-browsers/chromium':undefined,args:['--no-sandbox','--ignore-gpu-blocklist',...(cloud?['--use-gl=swiftshader','--enable-unsafe-swiftshader']:['--enable-gpu'])]});
  const p=await b.newPage({viewport:{width:W,height:H}});let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message);});p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text())||/bench/.test(m.text())){bad++;console.log(m.type(),m.text().slice(0,1500));}});
  await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();if(u.includes('three.min.js'))return r.fulfill({path:three,contentType:'text/javascript'});r.abort();});
  await p.addInitScript(()=>{const f=window.requestAnimationFrame;window.requestAnimationFrame=g=>window.__boot&&window.__boot.warm?0:f(g);});/* no frames of its own: the software renderer would never be idle */
  await p.goto(require('url').pathToFileURL(page).href+'?nointro&seed='+(process.env.GB_SEED||1234),{waitUntil:'commit'});await p.waitForFunction(()=>window.__GBstill&&window.__boot&&__boot.warm&&!document.getElementById('boot').offsetParent,null,{timeout:180000,polling:300});
  if(process.env.GB_SEQ){const q=JSON.parse(process.env.GB_SEQ);let k=0;for(const l of looks)for(const s of scenes){const r=await p.evaluate(([o,n,dt])=>__GBseq(o,n,dt),[{scene:s,fine:1,...({today:1,light:1,rec:1,full:1}[l]?{preset:l}:{on:l.split('+')}),wind:+process.env.GB_WIND||undefined,...q},q.n||8,q.dt||1/30]);
    for(const m of['pic','map'])fs.writeFileSync(out.replace(/\.\w+$/,'')+'-'+s+'-'+l+'-'+m+'.png',Buffer.from(r[m].split(',')[1],'base64'));console.log(s,l,'flicker',r.flicker,'jumping pixels',r.hot,'%');}await b.close();process.exit(bad?1:0);}
  const im=[];for(const s of scenes)for(const l of looks){const o={scene:s,...(await p.evaluate(l=>({today:1,light:1,rec:1,full:1})[l],l)?{preset:l}:{on:l.split('+').map(x=>x.split(':')[0])})};if(process.env.GB_V)o.v=JSON.parse(process.env.GB_V);if(process.env.GB_COV)o.cov=+process.env.GB_COV;if(process.env.GB_WIND)o.wind=+process.env.GB_WIND;if(process.env.GB_FINE)o.fine=1;const t=Date.now();im.push([await p.evaluate(o=>__GBstill(o),o),s+' '+l]);console.log(s,l,Date.now()-t,'ms');}
  const jpg=await p.evaluate(async([im,W,H,C])=>{const c=document.createElement('canvas');c.width=W*C;c.height=H*Math.ceil(im.length/C);const g=c.getContext('2d');let k=0;for(const[u,t]of im){const i=new Image();i.src=u;await i.decode();const x=k%C*W,y=Math.floor(k/C)*H;g.drawImage(i,x,y,W,H);g.font='15px sans-serif';g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x,y,g.measureText(t).width+14,23);g.fillStyle='#fff';g.fillText(t,x+7,y+16);k++;}return c.toDataURL('image/jpeg',.88);},[im,W,H,looks.length]);
  fs.writeFileSync(out,Buffer.from(jpg.split(',')[1],'base64'));console.log(out,bad?bad+' errors':'no errors');await b.close();process.exit(bad?1:0);})();

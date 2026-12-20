// GPU memory over new islands (issue 173, 21 Dec): opens the game in Edge or Chrome on the graphics card, builds island after island the
// way Ny ö does (restart and startGame), plays each for a while at speed with a fight going, and prints renderer.info.memory (geometries
// and textures the renderer holds), the number of shader programs and the JS heap after each. Growth from island to island is a leak.
//   node tests/minne.js [--n 6] [--play 8000] [--seeds 1234,2024,4711] [--html old.html]
// About 15 s per island. Not part of run.js.
const fs=require('fs'),path=require('path'),http=require('http'),{execSync}=require('child_process');
const {chromium}=require(execSync('npm root -g').toString().trim()+'/playwright');
const argv=process.argv.slice(2),opt={};for(let i=0;i<argv.length;i++)if(argv[i].startsWith('--'))opt[argv[i].slice(2)]=argv[++i];
const root=path.join(__dirname,'..'),three=process.env.THREE_JS||path.join(__dirname,'node_modules','three','build','three.min.js');
const N=+(opt.n||6),PLAY=+(opt.play||8000),SEEDS=(opt.seeds||'1234,2024,4711').split(',').map(Number);
const MIME={'.html':'text/html','.mp3':'audio/mpeg'};
const HTML=opt.html?path.resolve(opt.html):null;/* --html: measure another copy of the page (an older version, for before and after) */
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));if(HTML&&f===path.join(root,'index.html'))f=HTML;
  if(!(f===HTML||f.startsWith(root))||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
(async()=>{await new Promise(k=>srv.listen(0,'127.0.0.1',k));const port=srv.address().port;
  let b=null;for(const channel of['msedge','chrome',undefined]){try{b=await chromium.launch({channel,headless:false,args:['--ignore-gpu-blocklist','--enable-gpu','--enable-precise-memory-info','--js-flags=--expose-gc','--window-size=1280,810']});break;}catch(e){}}
  const c=await b.newContext({viewport:{width:1280,height:720}}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.route('**/*three.min.js',r=>r.fulfill({path:three,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}));
  await p.goto('http://127.0.0.1:'+port+'/index.html?nointro&seed='+SEEDS[0],{waitUntil:'commit',timeout:120000});
  await p.waitForFunction(()=>globalThis.__BH&&__BH.R3&&__BH.G&&__BH.G.seed,null,{timeout:300000,polling:500});
  const probe=()=>p.evaluate(()=>{if(globalThis.gc)gc();const r=__BH.R3.renderer,m=r.info.memory;let objs=0;__BH.R3.scene.traverse(()=>objs++);
    return{geo:m.geometries,tex:m.textures,prog:(r.info.programs||[]).length,objs,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):null};});
  console.log('island  seed   geometries  textures  programs  scene objects  heap MB');
  for(let k=0;k<N;k++){const seed=SEEDS[k%SEEDS.length];
    await p.evaluate(s=>{__BH.restart3D(s);const G=__BH.G;G.paused=false;G.speed=4;},seed);
    await p.waitForTimeout(PLAY);await p.evaluate(()=>{__BH.G.paused=true;});await p.waitForTimeout(500);
    const q=await probe();console.log(String(k+1).padStart(6)+String(seed).padStart(6)+String(q.geo).padStart(13)+String(q.tex).padStart(10)+String(q.prog).padStart(10)+String(q.objs).padStart(15)+String(q.heap).padStart(9));}
  await b.close();srv.close();})();

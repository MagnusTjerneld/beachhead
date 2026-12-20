// The benchmark on this machine's graphics card (issue 320, 21 Dec): runs the game's own ?bench in Edge or Chrome, waits for the run
// (globalThis.__BHbench, set by benchDone) and writes it as JSON, to commit as a baseline per machine under bench/.
//   node tests/bench.js [out.json] [--label rtx4080] [--max 4] [--len 8000] [--warm 2500] [--size 1920x1080] [--efter knee,bloom] [--html old.html]
// The whole run is 25 scenarios of about 10.5 s, four and a half minutes; --max 4 takes the first four (about 45 s). Not headless:
// a visible window is what the player has, and headless Chromium may draw without the card. Not part of run.js.
const fs=require('fs'),path=require('path'),http=require('http'),{execSync}=require('child_process');
const {chromium}=require(execSync('npm root -g').toString().trim()+'/playwright');
const argv=process.argv.slice(2),opt={},pos=[];for(let i=0;i<argv.length;i++){if(argv[i].startsWith('--'))opt[argv[i].slice(2)]=argv[++i];else pos.push(argv[i]);}
const root=path.join(__dirname,'..'),three=process.env.THREE_JS||path.join(__dirname,'node_modules','three','build','three.min.js');
const [W,H]=(opt.size||'1920x1080').split('x').map(Number),label=opt.label||'run';
const out=path.resolve(pos[0]||path.join(root,'bench',label+'.json'));
const MIME={'.html':'text/html','.mp3':'audio/mpeg','.js':'text/javascript'};
const HTML=opt.html?path.resolve(opt.html):null;/* --html: bench another copy of the page (before and after) */
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));if(HTML&&f===path.join(root,'index.html'))f=HTML;
  if(!(f===HTML||f.startsWith(root))||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
(async()=>{await new Promise(k=>srv.listen(0,'127.0.0.1',k));const port=srv.address().port;
  let b=null;for(const channel of['msedge','chrome',undefined]){try{b=await chromium.launch({channel,headless:false,args:['--ignore-gpu-blocklist','--enable-gpu','--disable-gpu-vsync','--disable-frame-rate-limit','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--window-size='+W+','+(H+90)]});console.log('browser',channel||'chromium');break;}catch(e){}}
  const c=await b.newContext({viewport:{width:W,height:H}}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.route('**/*three.min.js',r=>r.fulfill({path:three,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}));
  const q=new URLSearchParams({bench:'',label});if(opt.max)q.set('benchmax',opt.max);if(opt.len)q.set('benchlen',opt.len);if(opt.warm)q.set('benchwarm',opt.warm);if(opt.efter)q.set('efter',opt.efter);
  const t0=Date.now();await p.goto('http://127.0.0.1:'+port+'/index.html?'+q.toString().replace('bench=','bench'),{waitUntil:'commit',timeout:120000});
  let last='';const tick=setInterval(async()=>{try{const t=await p.evaluate(()=>__BH.BENCH.label);if(t&&t!==last){last=t;console.log(Math.round((Date.now()-t0)/1000)+' s',t);}}catch(e){}},2000);
  await p.waitForFunction(()=>!!globalThis.__BHbench||!!(document.querySelector('#benchOut')&&!document.querySelector('#benchOut').hidden),null,{timeout:0,polling:1000});clearInterval(tick);
  const run=await p.evaluate(()=>globalThis.__BHbench||{old:true});run.size=W+'x'+H;run.tool='tests/bench.js';
  fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(run,null,1)+'\n');
  const txt=await p.evaluate(()=>document.querySelector('#benchOut pre').textContent);console.log(txt);
  console.log(out,Math.round((Date.now()-t0)/1000)+' s');await b.close();srv.close();})();

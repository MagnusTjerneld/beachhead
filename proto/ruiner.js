// The burnt cottages' test bench: builds proto/ruiner.html from proto/ruiner.src.html and the game's own cottage code in index.html, and
// renders a sheet with each kind of cottage from the hit to the ruin, and last as the game shows it today.
//   node proto/ruiner.js [out.jpg]      (a few seconds; without out.jpg it only builds the page)
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const g=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/\r/g,'');
const grab=(a,end)=>{const i=g.indexOf(a);if(i<0)throw new Error('not found in index.html: '+a);const j=g.indexOf(end,i);return g.slice(i,j+end.length);};
const game=[grab('const FALU=',';\n'),grab('function gableGeo(','GEOS.get(k);}\n'),grab('function gableSize(','\n'),grab('const CABIN={','}};\n'),grab('function cabinParts(c){','\n  return o;}\n')].join('');
const page=path.join(__dirname,'ruiner.html');fs.writeFileSync(page,fs.readFileSync(path.join(__dirname,'ruiner.src.html'),'utf8').replace(/\r/g,'').replace('/*GAME*/',()=>game));console.log(page);
const out=process.argv[2];if(!out)process.exit(0);
const {chromium}=require(execSync('npm root -g').toString().trim()+'/playwright'),cloud=fs.existsSync('/opt/pw-browsers/chromium'),three=path.join(__dirname,'..','tests','node_modules','three','build','three.min.js');
const W=440,H=320,T=['torp','sextio','ahus','modern','veranda'],COL=[[0,'ruin'],[12,'ruin'],[25.5,'ruin'],[42,'ruin'],[130,'ruin'],[130,'ruin',{orb:{a:1.0,e:.3}}],[43,'today']];
(async()=>{const b=await chromium.launch({executablePath:cloud?'/opt/pw-browsers/chromium':undefined,args:['--no-sandbox','--ignore-gpu-blocklist',...(cloud?['--use-gl=swiftshader','--enable-unsafe-swiftshader']:['--enable-gpu'])]});
  const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log('LOG',m.text()));
  await p.route('**/three.min.js',r=>r.fulfill({path:three,contentType:'text/javascript'}));
  await p.goto(require('url').pathToFileURL(page).href+'?still');await p.waitForFunction(()=>window.ready,null,{timeout:30000});
  const jpg=await p.evaluate(async({T,COL,W,H})=>{const c=document.createElement('canvas');c.width=W*COL.length;c.height=H*T.length;const g=c.getContext('2d');
    for(let y=0;y<T.length;y++)for(let x=0;x<COL.length;x++){const i=new Image();i.src=still(T[y],...COL[x]);await i.decode();g.drawImage(i,x*W,y*H);g.font='16px sans-serif';const s=T[y]+' '+COL[x][0]+' s'+(COL[x][1]==='today'?' (game today)':'');g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x*W,y*H,g.measureText(s).width+14,24);g.fillStyle='#fff';g.fillText(s,x*W+7,y*H+17);}
    return c.toDataURL('image/jpeg',.9);},{T,COL,W,H});
  console.log(await p.evaluate(()=>counts()));fs.writeFileSync(out,Buffer.from(jpg.split(',')[1],'base64'));console.log(out);await b.close();})();

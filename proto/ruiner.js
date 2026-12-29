// The burnt houses' test bench (cottages, villas, boathouse, farm): builds proto/ruiner.html from proto/ruiner.src.html and the game's own house code in index.html, and
// renders a sheet with each kind of house from the hit to the ruin, and last as the game shows it today.
//   node proto/ruiner.js [out.jpg]      (a few seconds; without out.jpg it only builds the page)
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const g=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/\r/g,'');
const grab=(a,end)=>{const i=g.indexOf(a);if(i<0)throw new Error('not found in index.html: '+a);const j=g.indexOf(end,i);return g.slice(i,j+end.length);};
const game=[grab('const FALU=',';\n'),grab('function gableGeo(','GEOS.get(k);}\n'),grab('function gableSize(','\n'),grab('const CABIN={','}};\n'),grab('const TORPT={','\nfunction cabinParts(').replace(/function cabinParts\($/,''),grab('function cabinParts(c){','\n  return o;}\n'),
  grab('const MATS=new Map()',';').replace(',GEOS=new Map()',''),grab('function mat(c){','\n'),grab('function box(w,h,d){','\n'),grab('function cyl(a,b,h,n){','\n'),grab('function mesh(geo,m,x,y,z){','\n'),grab('function gableUnder(','\n'),grab('function roofOn(','.4,.55);}\n'),
  grab('function mkVilla(v){','return sh(g);}\n'),grab('function mkShed(){','return g;}\n'),grab('function mkFarm(','return g;}\n'),grab('function hash2(','\n'),
  grab('function rng(seed){',';}\n'),grab('/* BURNT HOUSES (issue 325)','/* burnt houses in the game').replace(/\/\* burnt houses in the game$/,'')].join('');
const page=path.join(__dirname,'ruiner.html');fs.writeFileSync(page,fs.readFileSync(path.join(__dirname,'ruiner.src.html'),'utf8').replace(/\r/g,'').replace('/*GAME*/',()=>game));console.log(page);
const out=process.argv[2];if(!out)process.exit(0);
const {chromium}=require(execSync('npm root -g').toString().trim()+'/playwright'),cloud=fs.existsSync('/opt/pw-browsers/chromium'),sw=cloud||!!process.env.KB_SW/* no graphics card, on GitHub's machines */,three=path.join(__dirname,'..','tests','node_modules','three','build','three.min.js');
const W=440,H=320;
(async()=>{const b=await chromium.launch({executablePath:cloud?'/opt/pw-browsers/chromium':undefined,args:['--no-sandbox','--ignore-gpu-blocklist',...(sw?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--enable-gpu'])]});
  const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>{console.error('ERR',e.message);process.exit(1);});p.on('console',m=>console.log('LOG',m.text()));
  await p.route('**/three.min.js',r=>r.fulfill({path:three,contentType:'text/javascript'}));
  await p.goto(require('url').pathToFileURL(page).href+'?still');await p.waitForFunction(()=>window.ready,null,{timeout:sw?120000:8000});
  const jpg=await p.evaluate(async({W,H})=>{const T=shots(),COL=7,E=160,ts=h=>[[0,'ruin'],[h.black,'ruin'],[h.fall,'ruin'],[h.crumble,'ruin'],[E,'ruin'],[E,'ruin',{orb:{a:1,e:.3}}],[h.today,'today']];const c=document.createElement('canvas');c.width=W*COL;c.height=H*T.length;const g=c.getContext('2d');
    for(let y=0;y<T.length;y++){const C=ts(T[y]);for(let x=0;x<COL;x++){const i=new Image();i.src=still(T[y].id,...C[x]);await i.decode();g.drawImage(i,x*W,y*H);g.font='16px sans-serif';const s=T[y].id+' '+Math.round(C[x][0])+' s'+(C[x][1]==='today'?' (game today)':'');g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x*W,y*H,g.measureText(s).width+14,24);g.fillStyle='#fff';g.fillText(s,x*W+7,y*H+17);}}
    return c.toDataURL('image/jpeg',.9);},{W,H});
  console.log(await p.evaluate(()=>counts()));fs.writeFileSync(out,Buffer.from(jpg.split(',')[1],'base64'));console.log(out);await b.close();})();

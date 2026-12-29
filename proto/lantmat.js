// The bench for the land division (issue 351): an island divided into estates, with the roads, plots, tractor roads and details that follow, drawn as a map. Nothing of it is in the game yet.
// Built from proto/lantmateriet/ (plan.js: the division, which reads a finished island and changes nothing in it; worker.js; page.html) and the game's own generator, index.html's script run headless
// in a worker. The page holds the whole generator, so it is not committed: build it, and publish it as its own artifact.
//   node proto/lantmat.js                                       builds proto/lantmat.html (under a second)
//   node proto/lantmat.js out.jpg 1234,5132 [hab 0 to 1 or -] [columns] ['{"on":{"nr":false},"at":[x,y,scale],"year":1950}']   and a contact sheet
//   node proto/lantmateriet/count.js [seeds] [hab or -] [why]    the division in numbers, and why sites were refused
const fs=require('fs'),path=require('path'),{execSync}=require('child_process'),D=path.join(__dirname,'lantmateriet'),rd=f=>fs.readFileSync(path.join(D,f),'utf8').replace(/\r/g,'');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/\r/g,''),i=h.lastIndexOf('<script>'),j=h.lastIndexOf('</script>'),plan=rd('plan.js'),gen=h.slice(i+8,j)+'\n'+plan+'\n'+rd('worker.js');
if(/<\/script/i.test(gen))throw new Error('the generator holds a closing script tag');
const cut=(a,b)=>{const x=plan.indexOf(a),y=plan.indexOf(b,x);if(x<0||y<0)throw new Error('not found in plan.js: '+a);return plan.slice(x,y);};
let page=rd('page.html');for(const[a,b]of[['/*GENERATOR*/',gen],['/*HABS*/',cut('const lmHash=','const lmRng=')+cut('function lmHab(','const lmHabName=')]]){if(page.split(a).length!==2)throw new Error('expected once in page.html: '+a);page=page.replace(a,()=>b);}
for(const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new (require('vm').Script)(m[1],{filename:'lantmat.html'});new (require('vm').Script)(gen,{filename:'worker'});
const file=path.join(__dirname,'lantmat.html');fs.writeFileSync(file,page);console.log(file);
const out=process.argv[2];if(!out)process.exit(0);
const seeds=(process.argv[3]||'1234').split(',').map(Number),hab=process.argv[4]&&process.argv[4]!=='-'?+process.argv[4]:null,cols=+process.argv[5]||2,o=JSON.parse(process.argv[6]||'{}'),W=o.w||1100,H=o.h||900;
const {chromium}=require(execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1300,height:900}});let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message);});p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text())){bad++;console.log(m.text().slice(0,900));}});
  await p.goto(require('url').pathToFileURL(file).href);await p.waitForFunction(()=>window.__LM&&__LM.ready(),null,{timeout:60000});const im=[];for(const s of seeds)im.push(await p.evaluate(o=>__LM.still(o),{...o,w:W,h:H,seed:s,hab}));
  const url=await p.evaluate(async([im,W,H,C])=>{const c=document.createElement('canvas'),g=c.getContext('2d');C=Math.min(C,im.length);c.width=W*C;c.height=H*Math.ceil(im.length/C);for(let k=0;k<im.length;k++){const i=new Image();i.src=im[k];await i.decode();g.drawImage(i,k%C*W,Math.floor(k/C)*H);}return c.toDataURL('image/jpeg',.9);},[im,W,H,cols]);
  fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));console.log(out,bad?bad+' errors':'no errors');await b.close();process.exit(bad?1:0);})();

// Common ground for the tests (issue 181, Magnus 16 nov). One file instead of the same header copied into every test:
//   const L=require('./lib.js');
//   const B=L.game();            // a fresh g2.js (rebuilt if index.html or this file is newer), required, returns globalThis.__BH
//   const {ok,done}=L.head();    // ok(cond,msg) prints "ok   msg" or "FAIL msg" and counts; done() prints the last line and exits 1 on any FAIL
//                                // done(pass,fail) prints its own last line: pass a string, fail a string or n=>string; null prints nothing
//   L.seed();                    // BH_SEED=12345 unless set, before the game is required (run.js sets it for every test)
//   const M=L.models(THREE,'mkFerry',{extra:['krokLegs'],consts:['HOVER_Y']});   // the 3D part cut out of g2.js (t99, t107, t120, t127)
//   const B=L.game(process.argv[3]); // t50, t56: a g2 path from the command line; nothing or './g2.js' is the fresh build, any other file is read as it is
// The build (the script of index.html with a seeded Math.random in front when BH_SEED is set) lives only here (issue 294): run.js calls build(),
// and tests/mk.py and "node tests/lib.js" run it, for a test run by hand.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),G2=path.join(__dirname,'g2.js'),HTML=path.join(ROOT,'index.html'),MK=__filename;
const HEAD="if(typeof process!=='undefined'&&process.env&&process.env.BH_SEED){let s=(+process.env.BH_SEED)>>>0;"
  +"Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}\n";
const mtime=f=>{try{return fs.statSync(f).mtimeMs;}catch(_){return 0;}};
/* g2.js is stale when index.html or this file is newer (or g2.js is missing); the build goes through a temp file and a rename, so several tests
   starting at once never read a half written file */
function build(){const s=fs.readFileSync(HTML,'utf8'),i=s.lastIndexOf('<script>'),j=s.lastIndexOf('</script>');
  const tmp=G2+'.'+process.pid+'.tmp';fs.writeFileSync(tmp,HEAD+s.slice(i+8,j));fs.renameSync(tmp,G2);return G2;}
function fresh(){if(mtime(G2)<Math.max(mtime(HTML),mtime(MK)))build();return G2;}
function seed(n){if(!process.env.BH_SEED)process.env.BH_SEED=String(n||12345);return process.env.BH_SEED;}
function game(p){global.performance=global.performance||{now:()=>0};const f=p?path.resolve(__dirname,p):G2;if(f===G2)fresh();require(f);return globalThis.__BH;}
function head(){let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;return !!c;};
  const done=(pass,fmsg)=>{const m=fail?(fmsg===undefined?'FAILED '+fail:typeof fmsg==='function'?fmsg(fail):fmsg):(pass===undefined?'ALL OK':pass);
    if(m!==null)console.log(m);process.exit(fail?1:0);};return{ok,done,fails:()=>fail};}
/* the 3D part of the game script: it stops at its own "if(!hasDOM)return;" headless, so the model code is cut out of g2.js and run with THREE.
   marks() gives the cut points (for a test's own "is it where I look" check); models() runs the cut. */
const MARK='\nif(!hasDOM)return;\n';
function source(){fresh();return fs.readFileSync(G2,'utf8').split('\r').join('');}
function marks(){const src=source(),i=src.indexOf(MARK),R0=src.indexOf('\nlet R3=null;\n'),j=src.indexOf('function mkEnemyMesh(e){'),k=src.indexOf('\n}\n',j)+3;return{src,i,R0,j,k};}
const fnSrc=(src,n)=>{const a=src.indexOf('\nfunction '+n+'(');if(a<0)throw new Error('function '+n+' not found');return src.slice(a,src.indexOf('\n}\n',a)+3);};
const stSrc=(src,n)=>{const a=src.indexOf('\nconst '+n+'=');if(a<0)throw new Error('const '+n+' not found');return src.slice(a,src.indexOf('\n',a+1)+1);};
/* a canvas that takes any drawing and gives nothing back: gradients take colour stops, and image data has its pixels (issue 306: buildChart's
   createImageData came back undefined, and t150 and t182 to t184 took global.document away while an island was built) */
const imgData=(w,h)=>({width:w|0,height:h|0,data:new Uint8ClampedArray(Math.max(0,(w|0)*(h|0)*4))});
const cv=()=>({width:0,height:0,getContext:()=>new Proxy({},{get:(t,p)=>p==='createRadialGradient'||p==='createLinearGradient'||p==='createPattern'?()=>({addColorStop(){}})
  :p==='createImageData'?(w,h)=>typeof w==='object'?imgData(w.width,w.height):imgData(w,h):p==='getImageData'?(x,y,w,h)=>imgData(w,h):p==='measureText'?s=>({width:String(s).length*6}):()=>{},set:()=>true})});
// ret: what to return (names, comma list); setR3 is always added. extra: functions further down the file; consts: single line consts further down; blocks: [from,to] pieces further down
function models(THREE,ret,o){o=o||{};const m=marks();global.document={createElement:cv};if(typeof globalThis.Path2D==='undefined')globalThis.Path2D=function(){return new Proxy({},{get:()=>()=>{}});};/* the chart's lines (issue 306) */
  const body=(m.src.slice(0,m.i)+'\n'+m.src.slice(m.R0,m.k)+(o.extra||[]).map(n=>fnSrc(m.src,n)).join('')+(o.consts||[]).map(n=>stSrc(m.src,n)).join('')+(o.blocks||[]).map(([a,b])=>{const i=m.src.indexOf(a),j=m.src.indexOf(b,i);if(i<0||j<0)throw new Error('block not found: '+a);return m.src.slice(i,j);}).join('\n'))
    .replace('(function(){','').split('\n').filter(l=>!l.startsWith("if(typeof globalThis!=='undefined')globalThis.__BH=")).join('\n')
    +'\nreturn{'+ret+',setR3:o=>{R3=o;}};\n';
  return new Function('THREE',body)(THREE);}
if(require.main===module)build();/* node tests/lib.js (and tests/mk.py) builds g2.js */
module.exports={ROOT,G2,build,fresh,seed,game,head,source,marks,models,fnSrc,stSrc};

// Issue 326 (23 Dec): how the ground is drawn is a setting with four variants (0 enkel, A, B and C, C from the start), changed on the island
// at hand. The shaders are put together here for every variant and kind; the textures' life when the choice changes, the detail tiles'
// brightness, and one direction for the rows per field.
const THREE=require('three');const fs=require('fs'),path=require('path');const L=require('./lib.js');L.seed();const{ok,done}=L.head();
const src=L.source(),html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('not found: '+a);return src.slice(i,j)+'\n';},line=a=>cut(a,'\n');
const make=(q,saved,gl2=true)=>new Function('THREE','BOOTQ','localStorage','R3',"const PI=Math.PI,TAU=PI*2,GW=60,GH=60,CELL=10,WW=600,WH=600,M_HALL=1,M_AKER=4,M_HAGE=5,SHAL=1,BEACH=2,ROCK=3,clamp=(v,a,b)=>v<a?a:v>b?b:v;\n"
  +line('function rng(seed)')+line('function hash2(')+line('const SEASU=')+cut('const NOISE_GLSL=',"/* the season's values into the uniforms")
  +'return{GROUND,GDU,GD_ON,gndTex,gndApply,gdTiles,gdRows,gdInit,seasonMat,seasonShader,GMAP_N,GMAP_A,R3};')(THREE,new Map(q?[['mark',q]]:[]),{getItem:()=>saved,setItem(){}},{renderer:{capabilities:{isWebGL2:gl2}},scene:new THREE.Scene()});

// (a) the choice
ok(make().GROUND.k==='C','C from the start');
ok(make(null,'A').GROUND.k==='A'&&make('B','A').GROUND.k==='B'&&make(null,'toString').GROUND.k==='C','the saved choice is used, the address wins over it, and an unknown value is ignored');
ok(make(null,'C',false).GROUND.now()==='0','without WebGL2 the ground is enkel');
ok(/id="bMark"/.test(html)&&/localStorage\.setItem\('bh\.mark'/.test(src)&&/mark \(hur marken ritas/.test(html),'the button, the saving and the help text are there');

// (b) every variant's shaders: the marks are replaced, the right pieces are in, and the uniforms are the same in all of them
const M=make(),P=THREE.ShaderLib.phong,LA=THREE.ShaderLib.lambert,out={};let left=0,missing=0;
for(const v of['0','A','B','C'])for(const kind of['ground','road','islet','snowtop']){M.GROUND.k=v;const B=kind==='ground'||kind==='road'?P:LA,sh={uniforms:{},vertexShader:B.vertexShader,fragmentShader:B.fragmentShader},m=M.seasonMat(B===P?new THREE.MeshPhongMaterial({map:new THREE.Texture()}):new THREE.MeshLambertMaterial(),kind);
  m.onBeforeCompile(sh);const f=sh.fragmentShader;out[v+kind]={f,key:m.customProgramCacheKey(),u:Object.keys(sh.uniforms).sort().join()};
  if(/undefined|\$\{|NaN/.test(f))left++;for(const fn of['gDetail','gRock','gUv','gLay'])if(f.includes(fn+'(')&&!new RegExp('(vec2|vec3|void) '+fn+'\\(').test(f))missing++;}
ok(!left&&!missing,'no loose ends in the shaders, and every function used is declared ('+left+', '+missing+')');
ok(!/gUv|uGdC/.test(out['0ground'].f)&&/#include <map_fragment>/.test(out['0ground'].f)&&!/gRock/.test(out['0islet'].f),'enkel is the shader from before');
ok(/gUv\(vUv\)/.test(out.Aground.f)&&!/uGdC/.test(out.Aground.f)&&/gDetail\(gGd,0\.0\)/.test(out.Bground.f)&&/gDetail\(gGd,rdEdge\)/.test(out.Broad.f)&&/g\*lum\*gRock\(/.test(out.Bislet.f),'A has the borders, B the detail on the ground, the gravel and the skerries');
ok(!/normal=normalize\(normal-/.test(out.Bground.f)&&/normal=normalize\(normal-/.test(out.Cground.f)&&/if\(false\)\{/.test(out.Bground.f)&&/if\(true\)\{/.test(out.Cground.f),'only C has relief');
ok(['ground','road','islet'].every(k=>new Set(['0','A','B','C'].map(v=>out[v+k].u)).size===1&&new Set(['0','A','B','C'].map(v=>out[v+k].key)).size===4),'each variant has its own program, and all have the same uniforms (three.js keeps only the last ones)');
ok(new Set(['0','A','B','C'].map(v=>out[v+'snowtop'].f+out[v+'snowtop'].key)).size===1,'materials that are not ground do not change');
ok(['0','A','B','C'].every(v=>!/cameraPosition/.test(out[v+'islet'].f.replace(/\/\*[^]*?\*\//g,'')))&&/viewMatrix\*vec4\(vSWP,1\.0\)/.test(out.Cislet.f),"nothing in the skerries' shader uses cameraPosition, which a Lambert material never gets (issue 330)");

// (c) the detail tiles: at a distance they average out to 1, so the ground keeps its colours
const T=M.gdTiles();let worst=0,sd=[];for(let l=0;l<5;l++){const n=T.S*T.S,o=l*n*4;for(let z=0;z<3;z++){let a=0;for(let k=0;k<n;k++)a+=T.out[o+k*4+z];worst=Math.max(worst,Math.abs(a/n/127.5-1));}let s=0;for(let k=0;k<n;k++)s+=Math.abs(T.out[o+k*4+1]-127.5);sd.push(s/n);}
ok(worst<.02,'every tile averages to no change in colour (at most '+(worst*100).toFixed(1)+' % off)');
ok(sd.every(s=>s>3),'and every tile has something to see ('+sd.map(s=>s.toFixed(0)).join(' ')+')');

// (d) the rows: one direction per field, different between fields, and the edge is covered
const W={mark:new Uint8Array(3600)};for(let y=5;y<20;y++)for(let x=5;x<20;x++){W.mark[y*60+x]=4;W.mark[(y+30)*60+x]=4;W.mark[y*60+x+30]=4;}
const R=M.gdRows(W),dirs=[[5,5],[5,35],[35,5]].map(([x,y])=>{const s=new Set();for(let j=0;j<15;j++)for(let i=0;i<15;i++)s.add(R[(y+j)*60+x+i]);return[...s];});
ok(dirs.every(d=>d.length===1&&d[0]>0)&&new Set(dirs.map(d=>d[0])).size===3,'one direction per field, three fields with three directions ('+dirs.join(' ')+')');
ok(R[5*60+4]===dirs[0][0]&&R[5*60+3]===dirs[0][0]&&R[5*60+1]===0,'the direction reaches two cells outside the field, no further');

// (e) switching: the textures the choice needs, and no others on the card
{const live=new Set(),tex=t=>{t.addEventListener('dispose',()=>live.delete(t));return t;};let passes=[];
  const g={W,pass:(N,d,wd)=>passes.push([N,!!d,!!wd].join()),base:M.gndTex(new Uint8Array(4),1,false),big:null};M.R3.gnd=g;let based=0;g.base.addEventListener('dispose',()=>based++);
  const gm=M.seasonMat(new THREE.MeshPhongMaterial({map:g.base}),'ground'),im=M.seasonMat(new THREE.MeshLambertMaterial(),'islet'),other=new THREE.MeshLambertMaterial();for(const m of[gm,im,other])M.R3.scene.add(new THREE.Mesh(new THREE.BufferGeometry(),m));
  const to=k=>{M.GROUND.k=k;passes=[];M.gndApply();return passes.join(';');},v0=im.version;let gone=0;
  ok(to('C')==='1024,false,true'&&M.GDU.uGdC.value&&M.GDU.uGdN.value,'to C: the weights are made, not the colours again');for(const u of['uGdW','uGdC','uGdN'])M.GDU[u].value.addEventListener('dispose',()=>gone++);
  ok(to('A')==='2048,true,false'&&gm.map===g.big&&gone===3,"to A: the finer map is made and used, and the detail's textures leave the card");let big=0;g.big.addEventListener('dispose',()=>big++);
  ok(to('0')===''&&gm.map===g.base&&g.big===null&&big===1&&g.base.magFilter===THREE.NearestFilter,'to enkel: the map from before with its own filter, the finer one is gone');
  ok(to('C')===''&&g.base.magFilter===THREE.LinearFilter&&based===0,'back to C: nothing is computed again');
  ok(im.version>v0&&im.map==null&&other.version===0,'the skerries compile anew without getting a map, and other materials are left alone');
  M.R3.gnd={...g,W:{...W}};ok(to('C')==='1024,false,true','another island gets its own weights');}
done();

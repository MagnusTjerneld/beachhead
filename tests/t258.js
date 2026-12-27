// Issues 336 and 337 (25 Dec): the setting Träd with three variants (0 enkla, A leaves and needles, B also an uneven outline; since
// 26 Dec naturliga, issue 339, is the one from the start), changed on the island at hand, and the neighboring islands' coarser ground pattern, which follows the setting Mark.
const THREE=require('three');const fs=require('fs'),path=require('path');const L=require('./lib.js');L.seed();const{ok,done}=L.head();
const src=L.source(),html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('not found: '+a);return src.slice(i,j)+'\n';},line=a=>cut(a,'\n');
const make=(q,saved,gl2=true)=>new Function('THREE','BOOTQ','localStorage','R3',"const PI=Math.PI,TAU=PI*2,GW=60,GH=60,CELL=10,WW=600,WH=600,M_HALL=1,M_AKER=4,M_HAGE=5,SHAL=1,BEACH=2,ROCK=3,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;\n"
  +line('function rng(seed)')+line('function hash2(')+line('const SEASU=')+cut('const NOISE_GLSL=',"/* the season's values into the uniforms")+'const LK={U:{uSway:{value:null}}};'+cut('function lkSway(','/* ---------- shader parts')
  +'return{TREES,TREEU,GROUND,treesApply,folTile,folTex,FOL_N,seasonMat,R3};')(THREE,new Map(q?[['trad',q]]:[]),{getItem:()=>saved,setItem(){}},{renderer:{capabilities:{isWebGL2:gl2}},scene:new THREE.Scene()});

// (a) the choice
ok(make().TREES.k==='C','naturliga (C, issue 339) from the start');
ok(make(null,'A').TREES.k==='A'&&make('0','A').TREES.k==='0'&&make(null,'toString').TREES.k==='C','the saved choice is used, the address wins over it, and an unknown value is ignored');
ok(make(null,'B',false).TREES.now()==='0','without WebGL2 the trees are enkla');
ok(/id="bTrad"/.test(html)&&/localStorage\.setItem\('bh\.trad'/.test(src)&&/träd \(hur träden ritas/.test(html),'the button, the saving and the help text are there');

// (b) the shaders, for every kind of tree and variant
const M=make(),LA=THREE.ShaderLib.lambert,KIND=[['birch','ball'],['conifer','cone'],['conifer','ball'],['birch','bush'],['conifer','bush']],code=t=>t.replace(/\/\*[^]*?\*\//g,'');
const comp=(kind,tree)=>{const sh={uniforms:{},vertexShader:LA.vertexShader,fragmentShader:LA.fragmentShader},m=M.seasonMat(new THREE.MeshLambertMaterial(),kind,'',tree);m.onBeforeCompile(sh);return{f:code(sh.fragmentShader),v:code(sh.vertexShader),key:m.customProgramCacheKey(),u:Object.keys(sh.uniforms).sort().join(),a2c:m.alphaToCoverage};};
/* the wind's sway (issue 338) lies in every tree's shader and is off, uSway.z=0, with Ljus och luft som förut */const noSway=v=>v.replace('\nuniform vec4 uSway;','').replace(/\n  #ifdef USE_INSTANCING\n  if\(uSway[^]*?#endif\n  (?=#include <project_vertex>)/,'');
const out={};for(const v of['0','A','B']){M.TREES.k=v;for(const[k,t]of KIND)out[v+k+t]=comp(k,t);}
const all=Object.values(out),each=f=>KIND.every(([k,t])=>f(['0','A','B'].map(v=>out[v+k+t]),k,t));
ok(all.every(q=>!/undefined|\$\{|NaN/.test(q.f+q.v)),'no loose ends in the shaders');
ok(each(([o],k)=>o.f===comp(k).f&&noSway(o.v)===comp(k).v&&!/uFol/.test(o.f)),'enkla is the shader from before');
ok(each(([,a,b])=>/texture(2D|Grad)\(uFol/.test(a.f)&&!/discard/.test(a.f)&&/if\(al<\.03\)discard/.test(b.f)),'A has the leaves, B also leaves some out at the rim');
ok(each(([o,a,b])=>!o.a2c&&!a.a2c&&b.a2c),'and only B hands the edge over to the smoothing');
ok(each(q=>new Set(q.map(x=>x.u)).size===1&&new Set(q.map(x=>x.key)).size===3)&&new Set(all.map(q=>q.key)).size===all.length,'each has its own program, and the variants of one have the same uniforms (three.js keeps only the last ones)');
ok(all.every(q=>!/cameraPosition/.test(q.f)),'nothing uses cameraPosition, which a Lambert material never gets');
ok(each(([,a,b],k,t)=>[a,b].every(x=>(x.v.match(/objectNormal\s*=/g)||[]).length===(t==='cone'?0:1)&&/attribute vec3 bn/.test(x.v)===(t==='bush'))),'tufts and bushes have round light, and only the bushes ask for bn');
ok(/setAttribute\('bn'/.test(cut('function mdBushGeo(','return g;}')),'which their shape has');
{const m=M.seasonMat(new THREE.MeshLambertMaterial(),'birch','','ball'),o=new THREE.Mesh(new THREE.BufferGeometry(),m),ver=m.version;M.R3.scene.add(o);M.TREES.k='A';M.treesApply();ok(m.version>ver&&m.alphaToCoverage===false,'a new choice compiles the trees on the island anew');M.TREES.k='B';M.treesApply();ok(m.alphaToCoverage===true,'and turns the smoothing of the edge on again');}

// (c) the foliage: no change of colour on average, an even spread of leaves to leave out, no seam where it repeats
const N=M.FOL_N,D=M.folTile(),at=(x,y,c)=>D[(((y+N)%N)*N+(x+N)%N)*4+c];
for(const[n,c]of[['the leaves',0],['the needles',2]]){let m=0,seam=0,step=0;const h=new Array(10).fill(0);for(let y=0;y<N;y++)for(let x=0;x<N;x++){m+=at(x,y,c);h[Math.min(9,Math.floor(at(x,y,c+1)/25.6))]++;}
  for(let i=0;i<N;i++){seam+=Math.abs(at(0,i,c)-at(-1,i,c))+Math.abs(at(i,0,c)-at(i,-1,c));for(const k of[37,90,151,200])step+=(Math.abs(at(k,i,c)-at(k-1,i,c))+Math.abs(at(i,k,c)-at(i,k-1,c)))/4;}
  ok(Math.abs(m/N/N/127.5-1)<.03&&h.every(v=>Math.abs(v/N/N-.1)<.01)&&seam<step*1.25,n+': the mean is '+(m/N/N/127.5).toFixed(3)+', as many at every depth, and the seam is like any other place ('+(seam/step).toFixed(2)+')');}

// (d) the neighboring islands
{const far=v=>{M.GROUND.k=v;return comp('farland');},n=far('C'),o=far('0'),g=(M.GROUND.k='0',comp('ground'));
  ok(/attribute vec3 gw/.test(n.v)&&/vGW\.z\+n/.test(n.f)&&!/undefined|\$\{/.test(n.f),'the neighboring islands have a pattern, by how much rock, grass and forest floor each corner has');
  ok(!/cameraPosition/.test(n.f),'and nothing in it uses cameraPosition');
  ok(o.f===g.f&&o.key!==n.key,'with Mark: enkel they are drawn as before');
  ok(/setAttribute\('gw'/.test(src)&&/seasonMat\(mt,'farland'/.test(src)&&['24.0','8.0','3.0'].every(s=>n.f.includes('px/'+s)),'each size of the pattern fades by the size of a pixel');}
done();

// Issue 338 (26 Dec): the setting Ljus och luft, the new light and air: on from the start, the saved choice and the address, what it asks of
// the graphics card, that the haze never hides what the rules let the player see, and that every pass gets the values it asks for.
const THREE=require('three');const fs=require('fs'),path=require('path');const L=require('./lib.js');L.seed();const{ok,done}=L.head();
const src=L.source(),html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('not found: '+a);return src.slice(i,j)+'\n';};
const make=(q,saved,o={})=>{const SIKT={k:o.sikt||'lang'},R3={mist:o.mist||0,renderer:{capabilities:{isWebGL2:o.gl2!==false},extensions:{get:()=>o.ext!==false?{}:null}}},FILM={on:!!o.film};
  return new Function('THREE','BOOTQ','localStorage','R3','SIKT','FILM','SIKT_K','clamp','lerp','TAU',cut('const LK=','function lkSway(')+'return{LK,lkCan,lkNow,lkVis,lkFar,lkSet,lkFogCap,airNow};')({...THREE,WebGLMultisampleRenderTarget:1},new Map(q!=null?[['ljus',q]]:[]),{getItem:()=>saved??null},R3,SIKT,FILM,{lang:1,medel:.75,kort:.55},(v,a,b)=>Math.min(b,Math.max(a,v)),(a,b,t)=>a+(b-a)*t,2*Math.PI);};

// (a) the choice
ok(make().LK.k==='R'&&make().lkNow(),'nytt from the start');
ok(make(null,'R').LK.k==='R'&&make('0','R').LK.k==='0'&&make('L').LK.k==='L'&&!make('0').lkNow()&&make(null,'toString').LK.k==='R','the saved choice is used, the address wins over it, and an unknown value is ignored');
ok(make('R').lkNow()&&!make('R',null,{gl2:false}).lkNow()&&!make('R',null,{ext:false}).lkNow(),'on, but not without WebGL2 or a card that draws to a float buffer');
ok(make('R',null,{film:true}).lkNow()&&!make('0',null,{film:true}).lkNow(),'the trailer follows the setting (Magnus 26 Dec)');
// the trailer's sun: the same for the sky, the disc and the shading, still within a shot, and no jump as a shot goes over to night
{const vDir=new THREE.Vector3(),sunDir=new THREE.Vector3(),raw=new THREE.Vector3(),U={uSunDir:{value:new THREE.Vector3()},uSunVis:{value:0}},FILM={fires:[],sunEl:null,S:{}},G={tod:18},R3={points:[{position:vDir}],night:0,sun:{intensity:1,position:new THREE.Vector3()},hemi:{intensity:1},lookAt:new THREE.Vector3(),sky:{material:{uniforms:U}}};
  const light=new Function('G','R3','FILM','vDir','sunDir','clamp','lerp',cut('const FILM_SUN=','\n/* ---- Spara video')+'return filmLight;')(G,R3,FILM,vDir,sunDir,(v,a,b)=>Math.min(b,Math.max(a,v)),(a,b,t)=>a+(b-a)*t);
  const at=(h,n)=>{G.tod=h;R3.night=n;const a=(h-12)*.26;raw.set(-Math.sin(a),.2-(h-17)*.1,Math.cos(a)).normalize();sunDir.copy(raw);vDir.copy(raw);light();return sunDir.clone();};
  const a=at(18,0),b=at(18.1,0);ok(a.distanceTo(b)<1e-9&&Math.abs(Math.asin(a.y)-.16)<1e-6&&U.uSunDir.value.distanceTo(sunDir)<1e-9&&vDir.distanceTo(sunDir)<1e-9,'the sun stands still within a shot, at the film\'s own height, for the sky, the disc and the shading');
  FILM.S={};const c=at(18.1,0);ok(c.distanceTo(a)>.01,'and moves at the cut');FILM.S={};const d=at(18.7,.55),e=at(18.8,.65);ok(d.distanceTo(e)<1e-9,'no jump in the sky as the shot goes over to night');FILM.S={};ok(at(20,.9).distanceTo(raw)<1e-6,'a shot at night has the hour\'s own sun, far below the horizon');}
{const M=make('R');M.lkSet('0');const off=!M.lkNow();M.lkSet('L');ok(off&&M.lkNow()&&!M.LK.on.has('refl')&&M.LK.on.has('shad'),'it is switched on the island at hand, and the lighter one has no reflections');}
ok(/id="bLjus"/.test(html)&&/localStorage\.setItem\('bh\.ljus'/.test(src)&&/ljus och luft \(hur ljuset, himlen och diset ritas/.test(html),'the button, the saving and the help text are there');

// (b) the haze: what the rules let you see at 280 m stays visible, and the trees reach as far as before or further
for(const sikt of['lang','medel','kort'])for(const mist of[0,.5,1]){const M=make('R',null,{sikt,mist}),k=Math.exp(-3.912/(M.lkVis()*1000)*280);
  ok(k>=.6&&M.lkFar()>=1000*{lang:1,medel:.75,kort:.55}[sikt]*(1-.4*mist)-1,sikt+', morning mist '+mist+': '+Math.round(k*100)+' % of the contrast left at 280 m, trees to '+Math.round(M.lkFar())+' m');
  const f=k*(1-M.lkFogCap());ok(f>=.6||M.lkFogCap()<=.0201&&f>=.6*.98,'and with the thickest ground fog '+Math.round(f*100)+' %');}

// (b2) ground fog, decided by the weather (Magnus 27 Dec): clear, calm nights and dawns, most in autumn, never at midday in summer; wind and cloud keep it away, and cold air over open water makes the sea smoke
{const A=make().airNow,at=(o={})=>A(o.doy??290,o.h??-6,o.el??0,o.cov??.1,o.wind??.4,o.ice??0,o.w1??.5,o.w2??.5);
  ok(at().land>.7,'a clear, calm October dawn: fog '+at().land.toFixed(2)+', air '+at().T.toFixed(1)+' degrees');ok(at({wind:.95}).land<at().land*.3&&at({cov:.95}).land<at().land*.5,'wind or cloud keeps most of it away');
  ok(at({doy:196,h:1,el:52}).land<.01&&at({h:1,el:21}).land<.01,'none in the middle of the day');ok(at({w2:0}).land<at({w2:1}).land,'a dry island has less than a damp one');
  ok(at({doy:125,h:-9,el:-8}).land<at({h:-9,el:-20}).land,'spring is drier than autumn');ok(at({doy:20,h:0,el:8}).T<4&&at({doy:205,h:2,el:48}).T>17,'January is cold and July warm: '+at({doy:20,h:0,el:8}).T.toFixed(0)+' and '+at({doy:205,h:2,el:48}).T.toFixed(0)+' degrees');
  const w={doy:345,h:-4,el:-5,w1:0};ok(at(w).smoke>.5&&at({...w,ice:1}).smoke===0&&at({doy:196}).smoke===0,'a cold December morning the sea smokes, but not through ice and not in summer');
  let j=0;for(const doy of[15,120,196,290,345])for(let h=-12;h<12;h+=.05){const e=x=>-5+25*Math.cos(x/24*2*Math.PI);j=Math.max(j,Math.abs(at({doy,h,el:e(h)}).land-at({doy,h:h+.05,el:e(h+.05)}).land));}const mid=Math.abs(at({h:-12,el:-30}).land-at({h:12,el:-30}).land);ok(j<.06&&mid<1e-6,'it comes and goes slowly, over midnight too');}
{const g=new Function('clamp',cut('function fogGround(','\nfunction lkFogMap(')+'return fogGround;')((v,a,b)=>Math.min(b,Math.max(a,v))),N=40,hAt=(x,y)=>x<100?-5:20-(Math.hypot(x-300,y-200)<30?6:0)+(Math.hypot(x-300,y-60)<20?15:0),H=g(hAt,N,400),q=(x,y)=>H[Math.floor(y/10)*N+Math.floor(x/10)];
  ok(q(20,200)<.5&&q(300,200)>14.5&&q(300,60)<33&&H.every((v,k)=>v<=Math.max(0,hAt((k%N+.5)*10,(Math.floor(k/N)+.5)*10))+3.001),'the fog fills a hollow, leaves a hilltop clear and lies at the water over the sea');}

// the fog banks lie still when the camera climbs (issue 361): a texture whose size follows the camera stretches from the map's corner, and the banks slide. Only fixed sizes, and a fade between them
{const f=cut('float fogA(vec3 V,float D)','void main()'),n=[...f.matchAll(/texture2DLodEXT\(tCl,([^,]+),/g)].map(m=>m[1]);ok(n.length===3&&n.every(q=>/^u\/\d+\.$/.test(q)),'the fog banks are read at fixed sizes, whatever the camera\'s height: '+n.join(', '));}

// (c) the passes: no loose ends, and every uniform is given a value by lkDraw or lkClouds
const P=new Function(cut('const LKG=','/* ---------- textures made once')+'return LKS;')(),feed=cut('function lkClouds(','\nfunction drawHud(')+cut('function ppPass(','{');
for(const k in P){const code=P[k].replace(/\/\*[^]*?\*\//g,''),u=[...code.matchAll(/uniform\s+(?:highp\s+)?\w+\s+([^;]+);/g)].flatMap(m=>m[1].split(',').map(x=>x.trim())),body=code.replace(/uniform[^;]+;/g,'');
  const miss=u.filter(n=>new RegExp('\\b'+n+'\\b').test(body)&&!new RegExp('[{,.\\s]'+n+'[:,}=]').test(feed));
  ok(!/undefined|\$\{|NaN/.test(code)&&(code.match(/\{/g)||[]).length===(code.match(/\}/g)||[]).length&&new Set(u).size===u.length&&!miss.length,'the pass '+k+': '+u.length+' values, all given'+(miss.length?' MISSING '+miss:''));}

// (d) the look is put back after every picture, so that the live pictures and the old look are what they were
{const S={fog:{near:240,far:1000}},R3={scene:S,sun:{intensity:.8},hemi:{intensity:.7},clouds:{g:{visible:true}},sky:{material:'old'},water:{material:{userData:{U:{uWindDir:{value:{x:1,y:0}},uWind:{value:.5}}}}}},M=make('R');
  Object.assign(M.LK,{skyM:'new',sky0:'old'});M.LK.U.uSway.value=new THREE.Vector4();const look=new Function('R3','LK','lkOn',cut('function lkLook(','function lkSkyTick(')+'return lkLook;')(R3,M.LK,k=>M.LK.on.has(k));
  look(true);const on=S.fog.far>1e6&&R3.sun.intensity===1&&R3.sky.material==='new'&&!R3.clouds.g.visible&&M.LK.U.uSway.value.z>0;look(false);
  ok(on&&S.fog.near===240&&S.fog.far===1000&&R3.sun.intensity===.8&&R3.hemi.intensity===.7&&R3.sky.material==='old'&&R3.clouds.g.visible&&M.LK.U.uSway.value.z===0,'fog, light, sky, clouds and wind are changed for the picture and put back');}
// (e) nothing flickers in motion: the light on a bar thinner than a pixel is read inside its triangle, and the mirror image settles over some pictures, but starts anew after a cut
{const T={ShaderChunk:{...THREE.ShaderChunk},ShaderLib:{lambert:{...THREE.ShaderLib.lambert}}};new Function('THREE',cut('function lampLight(){','\nfunction sh(g)')+'lampLight();')(T);const S=T.ShaderLib.lambert,n=s=>(s.match(/CENTROID varying vec3 v(Light|Indirect|Lamp)(Front|Back);/g)||[]).length;
  ok(n(S.vertexShader)===6&&n(S.fragmentShader)===6&&!/^\s*varying vec3 v(Light|Indirect|Lamp)/m.test(S.vertexShader+S.fragmentShader),'all six light sums are read inside the triangle, in both halves of the shader');}
ok(/kH:LK\.hOk&&!cut&&!jump\?/.test(src)&&/LK\.hOk=false/.test(cut('function lkSize(','\nfunction lkT('))&&/clamp\(o,lo,hi\)/.test(P.rhist),'the last mirror image is not used after a cut, a jump or a new size, and is held to what this one shows');
done();

// Issue 334 (Magnus 25 Dec): the setting Vatten: 0 the sea from before, A waves that follow the wind at the speed their length gives them,
// B also whitecaps where they squeeze the surface together. The shaders are put together here for every variant; the waves' speed, their
// total slope (the glitter's spread) and the wind, which only moves things in A and B.
const THREE=require('three');const fs=require('fs'),path=require('path');const L=require('./lib.js');L.seed();const{ok,done}=L.head();
const src=L.source(),html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('not found: '+a);return src.slice(i,j)+'\n';};
const make=(q,saved)=>new Function('THREE','BOOTQ','localStorage','R3',"const clamp=(v,a,b)=>v<a?a:v>b?b:v,NOISE_GLSL='';\n"+cut('const WTOK=','// depth of the seabed for the foam')+'return{SEA,SEAW,SEA_GLSL,seaOmega,seaApply,mkWaterMat,R3};')
  (THREE,new Map(Object.entries(q||{})),{getItem:()=>saved,setItem(){}},{});

// (a) the choice
ok(make().SEA.k==='B'&&make(null,'A').SEA.k==='A'&&make({vatten:'0'},'A').SEA.k==='0'&&make(null,'toString').SEA.k==='B','B from the start, the saved choice is used, the address wins over it, an unknown value is ignored');
ok(make().SEA.wind===null&&make({vind:'.8'}).SEA.wind===.8&&make({vind:'9'}).SEA.wind===1,'?vind= holds the wind within its limits, otherwise it is the day\'s own');
ok(/id="bVatten"/.test(html)&&/localStorage\.setItem\('bh\.vatten'/.test(src)&&/vatten \(hur havet ritas/.test(html),'the button, the saving and the help text are there');

// (b) every variant's shader
const M=make(),W=M.SEAW,out={};
for(const v of['0','A','B']){M.SEA.k=v;const m=M.mkWaterMat(),P=THREE.ShaderLib.phong,sh={uniforms:{},vertexShader:P.vertexShader,fragmentShader:P.fragmentShader};m.onBeforeCompile(sh);out[v]={f:sh.fragmentShader,key:m.customProgramCacheKey(),u:Object.keys(sh.uniforms).sort().join()};}
ok(['0','A','B'].every(v=>!/undefined|\$\{|NaN|Infinity/.test(out[v].f)&&(out[v].f.match(/vec2 wg=/g)||[]).length===1),'no loose ends, and the slope is made once in each');
ok(/wgrad\(wpw,uTime,wfp\)\+/.test(out['0'].f)&&!/sAX|wCap/.test(out['0'].f),'0 has the waves from before and nothing of the new');
ok(/sAX/.test(out.A.f)&&!/wCap/.test(out.A.f)&&!/wgrad\(wpw/.test(out.A.f)&&/sAX/.test(out.B.f)&&/float wCap/.test(out.B.f)&&/wCap\*cS/.test(out.B.f),'A has the new waves, B also the whitecaps and their shelter');
ok(new Set(['0','A','B'].map(v=>out[v].key)).size===3&&new Set(['0','A','B'].map(v=>out[v].u)).size===1,'each has its own program, all the same uniforms');
{const m={needsUpdate:false};M.R3.water={material:m};M.seaApply();ok(m.needsUpdate===true,'a new choice compiles the water anew');}

// (c) the waves: speed from length, slope as before
const om=(out.A.f.match(/sAZ\*wpw\.y\)\*vec4\([^)]*\)-vec4\(([^)]*)\)\*uTime/)||[])[1];
ok(om&&om.split(',').every((x,i)=>Math.abs(+x-Math.sqrt(9.81*W.k[i]))<1e-3),'each wave goes at the speed of deep water ('+om+' rad/s)');
const old=[.55,.9*.7,1.7*.38,2.9*.22,4.7*.12,8.3*.06,12.1*.04,6.1*.09,9.7*.05],sq=a=>a.reduce((s,x)=>s+x*x,0);
ok(Math.abs(sq([...W.s,...W.s2,W.s3[0],W.s3[2]])/sq(old)-1)<.02,'the slopes add up to the old waves\'');
{const amp=out.A.f.match(/vec4 sL=vec4\(([^)]*)\)/)[1].split(',').map(Number);let worst=0;
  amp.forEach((A,i)=>{const q=W.q[i],N=20000;let s=0;for(let n=0;n<N;n++){const X=n/N*Math.PI*2;let f=X;for(let r=0;r<60;r++)f=X-q*Math.cos(f);const y=A*Math.cos(f)/(1-q*Math.sin(f));s+=y*y;}worst=Math.max(worst,Math.abs(s/N/(.5*W.s[i]**2)-1));});
  ok(worst<.02,'a sharpened wave tilts the light as much as a plain one on average (at most '+(worst*100).toFixed(1)+' % off)');}
ok([...W.a,...W.a2,...W.a3].every(a=>Math.abs(a)<1.3)&&W.a.every(a=>Math.abs(a)<.8),'every wave runs with the wind, the long ones the most');
ok(W.thr[0]<W.thr[1],'the rougher the water, the easier the waves break');
done();

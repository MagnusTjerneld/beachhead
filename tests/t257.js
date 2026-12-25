// Issue 334 (Magnus 25 Dec): the setting Vatten: 0 the sea from before, A waves that follow the wind at the speed their length gives them,
// B also whitecaps where they squeeze the surface together. A and B read the waves from a texture (eleven sine waves looked like maths from
// the air). The shaders are put together here for every variant; the texture itself, the layers' speed, their total slope (the glitter's spread) and the lee behind land.
const THREE=require('three');const fs=require('fs'),path=require('path');const L=require('./lib.js');L.seed();const{ok,done}=L.head();
const src=L.source(),html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('not found: '+a);return src.slice(i,j)+'\n';};
const make=(q,saved)=>new Function('THREE','BOOTQ','localStorage','R3',"const lerp=(a,b,t)=>a+(b-a)*t,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,NOISE_GLSL='';\n"+src.match(/^function rng\(.*$/m)[0]+'\n'+cut('const WTOK=','// depth of the seabed for the foam')+'return{SEA,SEAW,SEA_GLSL,seaOmega,seaApply,seaWaves,seaTex,seaLee,SEA_LEE,mkWaterMat,R3};')
  (THREE,new Map(Object.entries(q||{})),{getItem:()=>saved,setItem(){}},{});

// (a) the choice
ok(make().SEA.k==='B'&&make(null,'A').SEA.k==='A'&&make({vatten:'0'},'A').SEA.k==='0'&&make(null,'toString').SEA.k==='B','B from the start, the saved choice is used, the address wins over it, an unknown value is ignored');
ok(make().SEA.wind===null&&make({vind:'.8'}).SEA.wind===.8&&make({vind:'9'}).SEA.wind===1,'?vind= holds the wind within its limits, otherwise it is the day\'s own');
ok(/id="bVatten"/.test(html)&&/localStorage\.setItem\('bh\.vatten'/.test(src)&&/vatten \(hur havet ritas/.test(html),'the button, the saving and the help text are there');

// (b) every variant's shader
const M=make(),W=M.SEAW,out={};
for(const v of['0','A','B']){M.SEA.k=v;const m=M.mkWaterMat(),P=THREE.ShaderLib.phong,sh={uniforms:{},vertexShader:P.vertexShader,fragmentShader:P.fragmentShader};m.onBeforeCompile(sh);out[v]={f:sh.fragmentShader,key:m.customProgramCacheKey(),u:Object.keys(sh.uniforms).sort().join(),tex:sh.uniforms.uWaves.value};}
ok(['0','A','B'].every(v=>!/undefined|\$\{|NaN|Infinity/.test(out[v].f)&&(out[v].f.match(/vec2 wg=/g)||[]).length===1),'no loose ends, and the slope is made once in each');
ok(/wgrad\(wpw,uTime,wfp\)\+/.test(out['0'].f)&&!/uWaves|wCap|wLee/.test(out['0'].f)&&out['0'].tex===null,'0 has the waves from before and nothing of the new, not even the texture');
ok((out.A.f.match(/texture2D\(uWaves/g)||[]).length===W.L.length&&!/wCap/.test(out.A.f)&&!/wgrad\(wpw/.test(out.A.f)&&(out.B.f.match(/texture2D\(uWaves/g)||[]).length===W.L.length&&/float wCap/.test(out.B.f)&&/wCap\*cS/.test(out.B.f),'A reads the wave texture once a layer, B also has the whitecaps, from the same reads, and their shelter');
ok(!/--|\+-|\*-/.test(M.SEA_GLSL.waves+M.SEA_GLSL.caps),'no two signs in a row (a negative number after a minus does not compile)');
ok(out.A.tex&&out.A.tex===out.B.tex&&out.A.tex.generateMipmaps&&out.A.tex.wrapS===THREE.RepeatWrapping,'one texture for both, repeating and with smaller copies for the distance');
ok(new Set(['0','A','B'].map(v=>out[v].key)).size===3&&new Set(['0','A','B'].map(v=>out[v].u)).size===1,'each has its own program, all the same uniforms');
{const m={needsUpdate:false};M.R3.water={material:m};M.seaApply();ok(m.needsUpdate===true,'a new choice compiles the water anew');}

// (c) the wave texture
const N=W.N,D=out.A.tex.image.data,at=(x,y,c)=>(D[((y+N)%N*N+(x+N)%N)*4+c]-128)*W.max/127.5;
{const m=[0,0,0,0],q=[0,0,0,0];let clip=0;for(let i=0;i<D.length;i++){const v=(D[i]-128)*W.max/127.5;m[i%4]+=v/N/N;q[i%4]+=v*v/N/N;if(D[i]===0||D[i]===255)clip++;}
  ok(m.every(v=>Math.abs(v)<.01)&&Math.abs(q[0]+q[1]-1)<.02&&Math.abs(q[2]+q[3]-1)<.02,'no tilt on the whole, and a mean square slope of 1 in both phases ('+(q[0]+q[1]).toFixed(3)+', '+(q[2]+q[3]).toFixed(3)+')');
  ok(clip/D.length<.001&&q[0]>2*q[1]&&q[1]>.1,'hardly anything is cut off, the waves run mostly with the wind but not all the same way ('+(q[1]/q[0]).toFixed(2)+' across)');}
{/* the pattern against itself moved: one spot a crest away still looks alike, many crests away nothing does */
  const co=(dx,dy)=>{let s=0,n=0;for(let y=0;y<N;y+=3)for(let x=0;x<N;x+=3){s+=at(x,y,0)*at(x+dx,y+dy,0);n++;}return s/n;},o=co(0,0),lam=N/W.n;let far=0;
  for(let d=5*lam;d<=N/2;d+=3)for(const a of[0,.6,1.2,1.57])far=Math.max(far,Math.abs(co(Math.round(d*Math.cos(a)),Math.round(d*Math.sin(a))))/o);
  ok(far<.2,'no crest goes on for more than a few waves: five waves away and on the likeness is at most '+far.toFixed(2)+' (a sine wave has 1)');
  let jump=0,step=0;for(let y=0;y<N;y++){jump=Math.max(jump,Math.abs(at(N-1,y,0)-at(0,y,0)));for(let x=1;x<N;x+=7)step=Math.max(step,Math.abs(at(x-1,y,0)-at(x,y,0)));}ok(jump<=step*1.2,'no seam where it repeats');}
{/* the two phases: the shader's turn moves the crests along the wind */
  const S=(x,y,p)=>at(x,y,0)*Math.cos(p)+at(x,y,2)*Math.sin(p),lam=N/W.n,sh=Math.round(lam/4);let f=0,b=0;for(let y=0;y<N;y+=5)for(let x=0;x<N;x+=5){const v=S(x,y,Math.PI/2);f+=v*at(x-sh,y,0);b+=v*at(x+sh,y,0);}
  ok(f>0&&b<0&&f>N*N/25*.3,'a quarter turn later the crests are a quarter of a wave further along the wind');}

// (d) the layers: speed from length, slope as before
W.L.forEach((l,i)=>{const k=Math.PI*2/l.lam,om=Math.sqrt(9.81*k),m=out.A.f.match(new RegExp('vWPos\\.xz,e'+i+'\\)-([\\d.]+)\\*uTime')),c=out.A.f.match(new RegExp('c'+i+'=cos\\(uTime\\*([\\d.]+)\\)'));
  ok(m&&c&&Math.abs(+m[1]+ +c[1]/k-om/k)<1e-3,'waves of '+l.lam+' m go at the speed of deep water, '+(om/k).toFixed(1)+' m/s, their groups at half of it');});
const old=[.55,.9*.7,1.7*.38,2.9*.22,4.7*.12,8.3*.06,12.1*.04,6.1*.09,9.7*.05],sq=a=>a.reduce((s,x)=>s+x*x,0);
ok(Math.abs(W.L.reduce((s,l)=>s+l.w,0)-1)<1e-9&&Math.abs(W.slope2/(sq(old)/2)-1)<.02,'the slopes add up to the old waves\'');
ok(W.L.every((l,i)=>!i||Math.abs(W.L[i-1].lam/l.lam%1-.5)<.49&&l.lam<W.L[i-1].lam),'each layer is smaller than the one before');
ok(['0','A','B'].every(v=>/else diffuseColor\.a=mix\(diffuseColor\.a,1\.0,smoothstep\(2\.1/.test(out[v].f)),'outside the depth map the sea is as opaque as deep water, so the map\'s edge does not show (issue 335)');
{const src=require('fs').readFileSync(__dirname+'/../index.html','utf8').replace(/\r/g,''),m=src.match(/const rim=k=>\{.*\};\n/),B3=require('./lib.js').game();let bad=0,ring=0,inner=0;
  for(const seed of[1234,2024]){B3.newGame(seed);const W=B3.W,nx=W.SX+1,ny=W.SY+1,rim=new Function('W','nx','ny',m[0]+'return rim;')(W,nx,ny);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i,e=Math.min(i,j,nx-1-i,ny-1-j);if(rim(k)){ring++;if(e>=5)inner++;}else if(e<5&&W.ev[k]<=-5.9&&W.ev[k]>-8)bad++;}}
  ok(m&&ring>0&&!bad&&!inner,'the 6 m ring at the edge of the map is read as deep, and nothing further in ('+ring+' points)');}
// (e) the lee behind land (Magnus 25 Dec: the waves came out from the shore as if there were no land there)
{const st=10,n=161,ev=new Float32Array(n*n).fill(-5),K=(x,y)=>y*n+x;for(let y=60;y<=100;y++)for(let x=40;x<=70;x++)ev[K(x,y)]=5;ev[K(40,30)]=2;/* an island 300 x 400 m and a skerry */
  const E=M.seaLee(ev,n,n,st,0),e=(x,y)=>E[K(x,y)];
  ok(e(72,80)<.3&&e(80,80)>e(72,80)&&e(95,80)>e(80,80)&&e(118,80)>.95,'behind the island the water is sheltered and the waves grow on the way out ('+[72,80,95,118].map(x=>e(x,80).toFixed(2)).join(', ')+')');
  ok(e(38,80)>.99&&e(40,80)>.9,'the shore facing the wind has its full waves right up to the land');
  ok(e(42,30)<e(60,30)&&e(60,30)>.85&&e(55,10)>.99,'a skerry shelters only a short strip');
  let jump=0;for(let x=72;x<n;x++)for(let y=1;y<n;y++)if(ev[K(x,y)]<0&&ev[K(x,y-1)]<0)jump=Math.max(jump,Math.abs(e(x,y)-e(x,y-1)));ok(jump<.3,'the edge of the shelter is soft (at most '+jump.toFixed(2)+' between two points)');
  const Q=M.seaLee(ev,n,n,st,Math.PI);ok(Q[K(38,80)]<.3&&Q[K(72,80)]>.99,'the shelter follows the wind: blowing the other way it lies on the other side');
  const R=M.seaLee(ev,n,n,st,Math.PI/2);ok(R[K(55,102)]<.3&&R[K(55,58)]>.99,'and across');
  let rim=1;for(let i=0;i<n;i++)rim=Math.min(rim,Q[K(0,i)],E[K(n-1,i)]);ok(rim>.999,'open sea at the edge of the grid, so it does not show');
  ok(E.every(v=>v>=0&&v<=1),'always between 0 and 1');}
ok(W.lee.length===W.L.length&&W.lee.every((v,i)=>!i||v[0]>W.lee[i-1][0]&&v[1]<W.lee[i-1][1]),'the longer the wave, the less is left in the lee and the further out it is whole');
{/* the foam's age (Magnus 25 Dec: the whitecaps stretch along the wind): from the two phases at one spot, 0 when a crest is there and growing until the next. The shader's own expression, run here */
  const l=W.cap.l,c=W.L[l],om=Math.sqrt(9.81*Math.PI*2/c.lam),m=out.B.f.match(/float jA=fract\(0\.25-atan\((.*?),(t\d\.x\*c\d\+t\d\.z\*s\d)\)\*0\.159155/);
  const age=m&&new Function('t','c','s','const t'+l+'=t,c'+l+'=c,s'+l+'=s;const v=.25-Math.atan2('+m[1]+','+m[2]+')*.159155;return v-Math.floor(v);');
  /* one wave running with the wind: in phase cos(kx), a quarter later sin(kx), as seaWaves lays them down */
  const at0=(kx,p)=>age({x:Math.cos(kx),z:Math.sin(kx)},Math.cos(p),Math.sin(p));
  ok(m&&[.1,.3,.6,.9].every(b=>Math.abs(at0(Math.PI/2-b*Math.PI*2,0)-b)<1e-3),'behind a crest, against the wind, the foam is older the further away');
  ok(m&&[.1,.3,.6,.9].every(b=>Math.abs(at0(Math.PI/2,b*Math.PI*2)-b)<1e-3),'and in one spot it ages from the moment the crest passes');
  ok(/dot\(vWPos\.xz,uWindDir\)/.test(out.B.f)&&!/float wCap/.test(out.A.f),'the threads lie along the wind');}
{/* far away the crest gives way to the wave's mean foam (Magnus 25 Dec: blinking in the farthest whitecaps): the mean in SEAW is the one the shader's own profile gives, so a whitecap keeps its light on the way out */
  const F=out.B.f,ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},ex=(n)=>{const m=F.match(new RegExp('float '+n+'=([^;]+);'));return m&&m[1];},LL=ex('jL'),CC=ex('jC'),w=F.match(/wCap=jB\*mix\((max\(.*?\*0\.8\)),/);
  let r=7;const R=()=>(r=r*16807%2147483647)/2147483647,vn=()=>{const u=ss(0,1,R()),v=ss(0,1,R());return(R()*(1-u)+R()*u)*(1-v)+(R()*(1-u)+R()*u)*v;};
  const p=LL&&CC&&w&&new Function('jB','jA','jS','jK','jE','smoothstep','max','const jL='+LL+',jC='+CC+';return '+w[1]+';'),mean=b=>{let s=0;for(let i=0;i<60000;i++)s+=p(b,R(),vn()*.6+vn()*.4,vn(),.03,ss,Math.max);return s/60000;};
  const d=p?[.2,.5,1].map(b=>Math.abs(mean(b)-W.cap.mean[0]-W.cap.mean[1]*b)):[9];ok(d.every(q=>q<.03),'a far whitecap has the mean light of a near one (at most '+Math.max(...d).toFixed(3)+' off)');
  ok(/jW=smoothstep\(0\.04,0\.3,jP\)/.test(F)&&/max\(wA,wC\)\);/.test(F)&&W.cap.out[0]<W.cap.out[1],'the crest is gone from the picture before a pixel is a third of a wave, and all foam at '+W.cap.out[1]+' m a pixel');}
ok(W.thr[1]<W.thr[0],'the rougher the water, the easier the waves break');
{/* whitecaps between the gusts too (Magnus 25 Dec): how high a wave must be to break, by the shader's own line, in the pale patches and in the gusts */
  const e=out.B.f.match(/float jT=(mix\(.*?\*wShel\)\)),jO=/),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},T=e&&new Function('mix','smoothstep','uWind','wp','wShel','return '+e[1]);
  const t=(w,wp,sh=1)=>T?T(mix,ss,w,wp,sh):NaN,pale=.2,gust=.8,lo=W.thr[0],hi=W.thr[1];
  ok(t(.8,pale)<3.2&&t(.8,gust)<2.4&&t(.8,pale)-t(.8,gust)>.6&&t(1,pale)-t(1,gust)>.2,'a windy day the crests break everywhere, but most in the gusts ('+t(.8,pale).toFixed(2)+' and '+t(.8,gust).toFixed(2)+')');
  ok(t(.3,gust)>lo-.1&&t(.3,pale)>lo-.01,'in light wind none do, not even in the gusts');
  ok(t(1,pale,.55)>t(1,pale)+.5&&t(1,gust,.55)>t(1,gust)+.4,'and in the lee it takes a higher wave than out on open water');}
done();

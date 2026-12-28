// Issue 339 (26 Dec): the setting Träd, naturliga: on from the start, how the trees grow (heights that the flying and the sight rules count with,
// parts in the order of their rank, no loose numbers), how they thin out with the distance, and where undergrowth may stand.
const THREE=require('three');const fs=require('fs'),path=require('path');const L=require('./lib.js');L.seed();const{ok,done}=L.head();
const src=L.source(),html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('not found: '+a);return src.slice(i,j)+'\n';},line=a=>cut(a,'\n');
const V=new Function('THREE',"const PLATE="+/,PLATE=([\d.]+);/.exec(src)[1]+",PI=Math.PI,TAU=PI*2,WW=400,WH=400,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;let R3=null;const TREES={k:'C'};\n"+line('function rng(seed)')+cut('const VEG={','/* ---------- end of natural')
  +'return{VEG,VEG_SP,VEG_LOW,VEG_LAYERS,vegShape,vegQ,vegCover,vegBare,vegLowGeo,vegOn,gl:v=>{R3={renderer:{capabilities:{isWebGL2:v}}};}};')(THREE);

// (a) the choice
ok(/const TREES=\{k:'C',t:\{[^}]*C:'naturliga'\}/.test(src),'naturliga is on from the start');
V.gl(false);const no=V.vegOn();V.gl(true);ok(!no&&V.vegOn(),'and it needs WebGL2');
ok(/id="bTrad"[^>]*Naturliga/.test(html)&&/träd \(hur träden ritas[^)]*naturliga/.test(html),'the button and the help text tell of it');

// (b) the shapes
const top={};let bad=0,order=0,far=[],near=[];
for(const k of Object.keys(V.VEG_SP))for(let v=0;v<V.VEG_SP[k].n;v++){const S=V.vegShape(k,339+v*17),P=S.A.p,n=P.length/3;let hi=-9,lo=9,wide=0;
  for(const q of Object.values(S.A))if(q.some(x=>!Number.isFinite(x)))bad++;if(S.I.some(i=>i<0||i>=n)||S.A.n.length!==P.length||S.A.v.length!==P.length||S.A.c.length!==P.length||S.A.u.length!==n*2||n>65535)bad++;
  for(let i=0;i<n;i++){hi=Math.max(hi,P[i*3+1]);lo=Math.min(lo,P[i*3+1]);wide=Math.max(wide,Math.hypot(P[i*3],P[i*3+2]));if(S.A.v[i*3]>=V.VEG_LAYERS.length)bad++;}
  for(let i=1;i<S.rk.length;i++)if(S.rk[i][0]<S.rk[i-1][0]||S.rk[i][1]<=S.rk[i-1][1])order++;
  top[k]=Math.max(top[k]||0,hi);near.push(S.upto(1.12)/3);far.push(S.upto(V.vegQ(1000)*1.12)/3);if(S.upto(1.12)!==S.I.length||lo>0||wide>V.VEG_SP[k].R*2.1+1)bad++;}
ok(!bad,'every kind grows without loose numbers, stands in the ground and keeps its width');
ok(!order,'the parts lie in the order of their rank, so a band can draw only the first of them');
/* canopyTop counts every tree as 14.5 m at size 1, and an aircraft keeps 4 to 6 m above that */
ok(Object.entries(top).every(([k,h])=>h<=15.6&&h>=V.VEG_SP[k].H*.72),'the heights are those the flying counts with: '+Object.entries(top).map(([k,h])=>k+' '+h.toFixed(1)).join(', '));
ok(Math.max(...near)<4500&&Math.max(...far)<260,'triangles: at most '+Math.max(...near)+' close by and '+Math.max(...far)+' far away');

// (c) the distance
{let up=0;for(let d=1;d<3000;d+=7)if(V.vegQ(d+7)>V.vegQ(d))up++;ok(!up&&V.vegQ(10)===1&&V.vegQ(3000)===V.VEG.qmin,'fewer parts the further away, never none');
  ok(V.VEG.band.every((d,i,a)=>!i||d>a[i-1]),'the bands go outwards');}
{const N=256,D=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++)D[(y*N+x)*4+3]=(x*7+y*13)%10<3?255:0;const K=V.vegCover(D,N,1);ok([...K].every(v=>v>=.5&&v<=3)&&K[0]===1&&K[3]>1,'a sparse twig is kept up in the smaller copies');}

// (d) undergrowth: not on roads or by houses, and nothing in the grass that gives away the enemy
{const B=V.vegBare({roads:[[{x:50,y:200},{x:350,y:200}]],lanes:[],structs:[{x:100,y:80}],landing:{x:330,y:330}}),at=(x,y)=>B.B[(y>>1)*B.n+(x>>1)];ok(at(200,200)&&at(200,203)&&!at(200,212)&&at(100,86)&&!at(100,100)&&at(330,300)&&!at(20,20),'the roads, the houses and the landing are kept clear');
  /* the station's yard and the service plates (28 Dec: bracken came up through the paving) */
  const Y={x:200,y:200,a:.6,half:20},Q=V.vegBare({roads:[],yard:Y},[{x:60,y:60,a:.3}]),q=(p,u,v)=>{const x=p.x+u*Math.cos(p.a)-v*Math.sin(p.a),y=p.y+u*Math.sin(p.a)+v*Math.cos(p.a);return Q.B[(y>>1)*Q.n+(x>>1)];};let miss=0;for(let u=-20;u<=20;u++)for(let v=-20;v<=20;v++)if(!q(Y,u,v))miss++;for(let u=-3.8;u<=3.8;u+=.4)for(let v=-3.8;v<=3.8;v+=.4)if(!q({x:60,y:60,a:.3},u,v))miss++;ok(!miss&&!q(Y,26,0)&&!q(Y,0,-26)&&!q({x:60,y:60,a:.3},9,0),'nothing grows on the station\'s yard or on a service plate, corners included ('+miss+' spots missed)');
  const s=cut('function vegLow(cam)','\nfunction ')+cut('function vegBare(','\nfunction ')+cut('function vegSquare(','\nfunction ');ok(/G\.units/.test(s)&&!/enem|patrol|mine/i.test(s.replace(/\/\*[^]*?\*\//g,'')),'only the player\'s own units press the grass down');
  const L=V.vegLowGeo(),hi=g=>{const p=g.attributes.position.array;let m=0;for(let i=1;i<p.length;i+=3)m=Math.max(m,p[i]);return m;};ok(hi(L[0])<1&&hi(L[2])<1,'grass and bilberry are less than a metre tall');
  /* bracken (Magnus 28 Dec): raised on a bare stem, the fronds near the top reaching out over the neighbours, and never as tall as a man */
  const p=L[1].attributes.position.array,u=L[1].attributes.uv.array;let low=9,out=0,bad=0;for(let i=0;i<p.length/3;i++){if(!Number.isFinite(p[i*3]+p[i*3+1]+p[i*3+2]))bad++;if(u[i*2]<.1){if(Math.hypot(p[i*3],p[i*3+2])>.15)bad++;}else{low=Math.min(low,p[i*3+1]);out=Math.max(out,Math.hypot(p[i*3],p[i*3+2]));}}
  const m=/t===1\?\(s<\.3\?[^:]*:\.6\+(\.\d+)\*fe\+(\.\d+)\*s\)/.exec(s),top=m?hi(L[1])*(.6+ +m[1]+ +m[2]):9;
  ok(!bad&&low>.3&&out>.7&&out<1&&top<1.15,'a fern stands on a bare stem: its lowest frond at '+low.toFixed(2)+' of its height, '+out.toFixed(2)+' m out to the side, at most '+top.toFixed(2)+' m tall');
  ok(L[1].index.count/3<=50,'a fern costs '+L[1].index.count/3+' triangles');}
/* the small views keep the plain trees; the trailer has the natural ones since 26 Dec (Magnus), without those in its clearings, and the grass gives way to its actors */
ok(/const on=main&&vegOn\(\)&&!!R3\.stat/.test(src)&&/vegCull\(cam,main,far\);\}/.test(src),'only the main view and the trailer draw them');
{const I=cut('function vegIsle(){','\nfunction vegFill(');ok(/open=b=>!FILM\.on\|\|!filmClearAt\(b\.x,b\.y\)/.test(I)&&/if\(open\(t\)\)add\(/.test(I)&&/&&open\(b\)/.test(I)&&/VEG\.isle\.L=null/.test(cut('function filmClearings(','\nfunction filmWarm(')),'no trees, bushes or junipers in the trailer\'s clearings');
  ok(/FILM\.on\)for\(const q in FILM\.act\)/.test(cut('function vegLow(cam)','\nfunction ')),'the trailer\'s actors press the grass down');}
done();

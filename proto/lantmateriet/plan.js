/* ================= THE LAND DIVISION (issue 351, Magnus 29 Dec) =================
   Who owns which ground, and the roads that follow from it. Once one farm owned the whole island: the stamfastighet, 1:1. Its road went to the water; other farms were carved off, then plots,
   one at a time, each where someone could get to it: large ones by the shore first, small ones behind the shore and along the roads when the shore was no longer for sale (1975). A plot that needs a
   road gets one, and the next plots share it. What is never sold is still 1:1.
   lmPlan(W,B,o) reads a finished island (W the world, B the game's exports) and changes nothing in it; o.hab 0 to 1 overrides how inhabited the seed makes the island.
   Everything is in metres, y to the south, as in the game. Each thing carries the year it came, so that the order can be shown. */
const LM_ROAD={main:{w:6,n:'main road'},grus:{w:4,n:'gravel road'},infart:{w:3,n:'driveway'},traktor:{w:3,n:'tractor road'},stig:{w:1.5,n:'path'}};
/* the smallest plot by the sea (Magnus 29 Dec: a minimum size): metres of shore and square metres. What is smaller goes to a neighbour */
const LM_SEA={front:40,area:2000,own:70};
const LM_SHORE_END=1975,LM_KEEP={landing:110,point:70,harbour:95};
const lmHash=(a,b,c)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2147483647-6789);h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296;};
const lmRng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
/* how inhabited an island is: one in sixteen is deserted, one in seven has only its farm, most lie in the middle, one in twelve is dense */
function lmHab(seed){const r=lmHash(seed,11,351),q=lmHash(seed,12,351),v=lmHash(seed,13,351);return r<1/16?0:r<.205?.05+q*.05:r<.917?.18+(q+v)/2*.5:.75+q*.25;}
const lmHabName=h=>h<.03?'deserted':h<.12?'only the farm':h<.34?'sparse':h<.55?'summer island':h<.75?'well settled':'dense';

/* how the land was divided, after three real islands near Nämdö (Magnus 29 Dec): 'plots' like Orrön, the shore sold in plots and 1:1 left in the middle; 'shares' like Granholmen, a handful of large
   shares with a straight line from shore to shore between them; 'two' like Bullerön, two owners and one line. And whether there are cars: without them the plots are reached by paths */
function lmForm(seed,hab){const r=lmHash(seed,21,351);return hab<.12?(r<.5?'two':'one'):hab<.6&&r<.3?'shares':hab<.34&&r<.5?'two':'plots';}
const lmCars=(seed,hab)=>hab>.62||lmHash(seed,22,351)<.5;
const LM_FORM={plots:'sold in plots',shares:'large shares',two:'two owners',one:'one owner'};

function lmPlan(W,B,o){o=o||{};
  const seed=o.seed!=null?o.seed:B.G&&B.G.seed!=null?B.G.seed:W.seed,/* not W.V.seed: an island made on the second try has another one there */GW=B.GW,GH=B.GH,C=B.CELL,N=GW*GH,R=lmRng(seed*2654435761+351),hab=o.hab==null?lmHab(seed):o.hab,form=o.form||lmForm(seed,hab),cars=o.cars!=null?o.cars:lmCars(seed,hab),G0=W.baseGrid,mk=W.mark,PI=Math.PI;
  const at=(x,y)=>{const gx=Math.floor(x/C),gy=Math.floor(y/C);return gx<0||gy<0||gx>=GW||gy>=GH?-1:gy*GW+gx;},cx=i=>(i%GW+.5)*C,cy=i=>((i/GW|0)+.5)*C,H=(x,y)=>B.heightAt(x,y),D2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  /* ---- the ground: height, slope, forest, field ---- */
  const el=new Float32Array(N),sx=new Float32Array(N),sy=new Float32Array(N),land=new Uint8Array(N),forest=new Uint8Array(N),field=new Uint8Array(N),open=new Uint8Array(N);
  for(let i=0;i<N;i++)el[i]=H(cx(i),cy(i));
  for(let i=0;i<N;i++){const x=i%GW,y=i/GW|0;if(x<1||y<1||x>=GW-1||y>=GH-1)continue;sx[i]=(el[i+1]-el[i-1])/(2*C);sy[i]=(el[i+GW]-el[i-GW])/(2*C);
    if(G0[i]<2||el[i]<.35||W.isletMask[i])continue;land[i]=G0[i]===4?2:1;/* 2: a cliff */forest[i]=mk[i]===3?1:0;field[i]=mk[i]===4?1:0;open[i]=mk[i]===4||mk[i]===5?1:0;}
  const slope=i=>Math.hypot(sx[i],sy[i]);
  /* the closed coast is rock in the game's grid, so that nothing lands there, but most of it is granite one can build a house on: a plot asks the real slope, a road keeps to the grid */
  const firm=i=>i>=0&&(land[i]===1||land[i]===2&&slope(i)<.42);
  /* metres to the water, over the grid */
  const wet=new Float32Array(N).fill(1e9);{let q=[];for(let i=0;i<N;i++)if(!land[i]){wet[i]=0;q.push(i);}while(q.length){const n=[];for(const i of q){const x=i%GW,y=i/GW|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=GW||Y>=GH)continue;const j=Y*GW+X;if(wet[j]>wet[i]+C){wet[j]=wet[i]+C;n.push(j);}}}q=n;}}
  /* ---- the military ground: the plan keeps off it ---- */
  const keep=[{x:W.landing.x,y:W.landing.y,r:LM_KEEP.landing},...W.relays.map(r=>({x:r.x,y:r.y,r:LM_KEEP.point})),...(W.harbor?[{x:W.harbor.x,y:W.harbor.y,r:LM_KEEP.harbour}]:[]),...(W.barriers||[]).map(b=>({x:b.x,y:b.y,r:45})),...(W.decor&&W.decor.light&&!W.decor.light.islet?[{x:W.decor.light.x,y:W.decor.light.y,r:90}]:[])];
  const kept=(x,y,m)=>keep.some(k=>Math.hypot(k.x-x,k.y-y)<k.r+(m||0));
  /* ---- who owns the ground: 5 m squares, 0 is 1:1, -1 a road ---- */
  const S=5,OW=GW*C/S,OH=GH*C/S,own=new Int16Array(OW*OH),oi=(x,y)=>{const a=Math.floor(x/S),b=Math.floor(y/S);return a<0||b<0||a>=OW||b>=OH?-1:b*OW+a;},ownCell=i=>{const v=own[oi(cx(i)-2,cy(i)-2)],w=own[oi(cx(i)+2,cy(i)+2)];return v>0?v:w>0?w:0;};
  /* ================= roads: the cheapest way over the ground ================= */
  const roads=[],net=new Uint8Array(N),pnet=new Uint8Array(N),dnet=new Uint8Array(N),hcell=new Int16Array(N)/* the ground round a house, by whose it is */,RULE={main:{g:.16,c:.2,sg:.08,sc:.09},grus:{g:.19,c:.25,sg:.1,sc:.11},infart:{g:.24,c:.3,sg:.13,sc:.15},traktor:{g:.28,c:.32,sg:.16,sc:.15},stig:{g:.6,c:1,sg:.3,sc:.6}};
  const gScore=new Float32Array(N),from=new Int32Array(N),NB=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  /* from: a list of cells; goal(i): true where the way may end; opt: k the kind, mine: a plot it may cross, max: metres, wob: how much it winds, bad(i): cells it may not use */
  function way(starts,goal,opt){const F0=opt.loose||1,K=F0>1?{g:RULE[opt.k].g*F0,c:RULE[opt.k].c*F0,sg:RULE[opt.k].sg,sc:RULE[opt.k].sc}:RULE[opt.k],mx=opt.max||4000;gScore.fill(1e9);from.fill(-1);const heap=[],len=new Map();
    const push=(i,f)=>{let k=heap.length;heap.push([f,i]);while(k){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p;}};
    const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let k=0;for(;;){let m=2*k+1;if(m>=heap.length)break;if(m+1<heap.length&&heap[m+1][0]<heap[m][0])m++;if(heap[k][0]<=heap[m][0])break;[heap[k],heap[m]]=[heap[m],heap[k]];k=m;}}return t;};
    for(const i of starts){gScore[i]=0;len.set(i,0);push(i,0);}
    while(heap.length){const[f,i]=pop();if(f>gScore[i]+1e-4)continue;if(goal(i)){const out=[];for(let j=i;j>=0;j=from[j])out.push(j);return{cells:out.reverse(),cost:f,len:len.get(i)};}
      const x=i%GW,y=i/GW|0;for(const[a,b]of NB){const X=x+a,Y=y+b;if(X<1||Y<1||X>=GW-1||Y>=GH-1)continue;const j=Y*GW+X;if(land[j]!==1||el[j]<.3&&!goal(j)||opt.bad&&opt.bad(j))continue;
        if(hcell[j]&&hcell[j]!==opt.mine&&!net[j]&&!(dnet[j]&&opt.mine)&&F0<3)continue;const w=ownCell(j);let edge=1;
        /* a road to one house keeps to the boundaries, and with a servitut (easement) it may go over other people's land (Magnus 29 Dec): along the edge of it, never by their house, or shared with the driveway they have */
        if(w&&w!==opt.mine&&!goal(j)){if(!opt.mine||hcell[j]&&hcell[j]!==opt.mine)continue;if(dnet[j])edge=.55;else{if(ownCell(j-1)===w&&ownCell(j+1)===w&&ownCell(j-GW)===w&&ownCell(j+GW)===w)continue;edge=2;}}
        else if(!w&&opt.mine&&(ownCell(j-1)||ownCell(j+1)||ownCell(j-GW)||ownCell(j+GW)))edge=.7;else if(!w&&opt.k!=='traktor'&&share[j]&&(share[j+1]&&share[j+1]!==share[j]||share[j+GW]&&share[j+GW]!==share[j]))edge=.75;
const d=a&&b?C*1.4142:C,L=len.get(i)+d;if(w&&w===opt.mine)edge=.6;/* on its own ground as far as it can */if(L>mx)continue;
        const old=net[i]&&net[j],g=Math.abs(el[j]-el[i])/d,c=Math.abs((sx[j]*-b+sy[j]*a)/(a&&b?1.4142:1));if(!old&&(g>K.g||c>K.c))continue;
        let q=1+(g/K.sg)**2+(c/K.sc)**2;if(wet[j]<=20)q+=1.6;if(field[j])q+=opt.k==='traktor'?.8:1.4;q*=1+(opt.wob||.9)*wind(X,Y,opt.ws||0);q*=edge;if(old||opt.k==='stig'&&pnet[i]&&pnet[j])q=.3;
        const nf=f+d*q;if(nf<gScore[j]-1e-4){gScore[j]=nf;from[j]=i;len.set(j,L);push(j,nf);}}}
    return null;}
  /* a road winds a little even on level ground, or it follows the grid's straight lines */
  function wind(x,y,k){const f=(x+y*.4)/5.3,g=(y-x*.4)/5.3,a=Math.floor(f),b=Math.floor(g),u=f-a,v=g-b,s=seed+401+k,q=t=>t*t*(3-2*t),U=q(u),V=q(v);const n=(lmHash(a,b,s)*(1-U)+lmHash(a+1,b,s)*U)*(1-V)+(lmHash(a,b+1,s)*(1-U)+lmHash(a+1,b+1,s)*U)*V;return n*n*1.6;}
  /* a line through the cells, softened: a grid's corners are not a road's */
  function soften(p,n){p=p.map(q=>({...q}));for(let k=0;k<n;k++){const q=p.map(a=>({...a}));for(let i=1;i<p.length-1;i++){q[i].x=(p[i-1].x+2*p[i].x+p[i+1].x)/4;q[i].y=(p[i-1].y+2*p[i].y+p[i+1].y)/4;}p=q;}return p;}
  const b0=q=>({x:q.x,y:q.y}),track=new Uint8Array(OW*OH);/* where a road or path of any kind really runs */
  const lineLen=p=>{let l=0;for(let i=1;i<p.length;i++)l+=D2(p[i],p[i-1]);return l;};
  function addRoad(k,cells,year,ends,x,mids){let p=mids?[b0(ends[0]),...mids]:cells.map(i=>({x:cx(i),y:cy(i)}));if(ends&&ends[0])p[0]={x:ends[0].x,y:ends[0].y};if(ends&&ends[1])p.push({x:ends[1].x,y:ends[1].y});if(p.length<2)return null;{const p0=p;p=soften(p,k==='traktor'?8:7);/* cutting a corner must not take it over an inlet */if(p.some(q=>H(q.x,q.y)<.3))p=soften(p0,2);}
    const r=Object.assign({k,pts:p,year,len:lineLen(p)},x);roads.push(r);if(k!=='stig'&&k!=='infart')for(const i of cells){net[i]=1;if(k==='main')mainc[i]=1;}/* a driveway is private: no other road joins it */else for(const i of cells)(k==='stig'?pnet:dnet)[i]=1;
    for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.ceil(D2(a,b)/3);for(let t=0;t<=n;t++){const c=oi(a.x+(b.x-a.x)*t/n,a.y+(b.y-a.y)*t/n);if(c>=0)track[c]=1;}}
    const hw=LM_ROAD[k].w/2+1.5;if(k!=='stig')for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.ceil(D2(a,b)/2);for(let t=0;t<=n;t++){const X=a.x+(b.x-a.x)*t/n,Y=a.y+(b.y-a.y)*t/n;for(const[u,v]of[[0,0],[hw,0],[-hw,0],[0,hw],[0,-hw]]){const c=oi(X+u,Y+v);if(c>=0&&own[c]===0)own[c]=-1;}}}
    /* the stretches that lie on someone else's plot */{const me=r.to||r.by;let run=null;r.over=[];if(me)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],v=own[oi((a.x+b.x)/2,(a.y+b.y)/2)];if(v>0&&v!==me){if(!run||run.on!==v)r.over.push(run={on:v,p:[a]});run.p.push(b);}else run=null;}r.over=r.over.filter(q=>lineLen(q.p)>6);}
    return r;}
  const houseAt=(h,id)=>{for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const j=at(h.x+u*C,h.y+v*C);if(j>=0&&Math.hypot(cx(j)-h.x,cy(j)-h.y)<18)hcell[j]=id;}};
  /* whose land a way goes over, by servitut */
  const servitut=(w,id)=>{const m=new Map();for(const i of w.cells){const v=ownCell(i);if(v>0&&v!==id)m.set(v,(m.get(v)||0)+1);}return[...m.keys()];};
  /* only the part of a way that is new: where it follows a road that is there already, that road is the way */
  function lay(k,w,year,ends,x){const c=w.cells,out=[];let run=[];const flush=(a,b)=>{if(run.length>1){const r=addRoad(k,run,year,[a?ends&&ends[0]:null,b?ends&&ends[1]:null],x);if(r)out.push(r);}run=[];};let first=true;const was=c.map(i=>net[i]||k==='stig'&&pnet[i]||k==='infart'&&dnet[i]);
    for(let n=0;n<c.length;n++){if(was[n]&&(n+1>=c.length||was[n+1])){if(run.length)run.push(c[n]);flush(first,false);first=false;continue;}if(was[n]&&run.length){run.push(c[n]);flush(first,false);first=false;}run.push(c[n]);}flush(first,true);return out;}
  const near=(p,m)=>{let b=-1,bd=1e9;const n=Math.ceil((m||60)/C),i0=at(p.x,p.y),x0=i0%GW,y0=i0/GW|0;for(let v=-n;v<=n;v++)for(let u=-n;u<=n;u++){const X=x0+u,Y=y0+v;if(X<1||Y<1||X>=GW-1||Y>=GH-1)continue;const j=Y*GW+X,d=u*u+v*v;if(land[j]===1&&d<bd){bd=d;b=j;}}return b;};
  const isNet=i=>net[i]===1,isPath=i=>net[i]===1||pnet[i]===1&&!hcell[i];/* not at someone's door */

  /* ================= 1:1, the farm that owned it all ================= */
  const lands=[];/* every estate: {id, nr, kind, year, poly, house, ...} */
  const F=(W.farms||[]).filter(f=>!f.core).map(f=>{let s=0;const n=14,i0=at(f.x,f.y);for(let v=-n;v<=n;v++)for(let u=-n;u<=n;u++){const j=i0+v*GW+u;if(j>=0&&j<N&&u*u+v*v<=n*n&&land[j]===1)s+=field[j]*1+(open[j]&&!field[j]?.5:0);}return{x:f.x,y:f.y,a:f.a,soil:s};}).sort((a,b)=>b.soil-a.soil);
  if(!F.length){let b=null,bs=-1;for(let k=0;k<4000;k++){const i=Math.floor(R()*N);if(land[i]!==1||slope(i)>.1||wet[i]<60)continue;const s=1-slope(i)*4+(kept(cx(i),cy(i))?-2:0)+R()*.3;if(s>bs){bs=s;b=i;}}if(b!=null)F.push({x:cx(b),y:cy(b),a:0,soil:0});}
  const stam=F[0],Y0=1690+Math.floor(R()*90);if(!stam)return{seed,hab,habName:lmHabName(hab),lands:[],roads:[],things:[],cuts:[],stats:{}};
  /* ---- the island cut by straight lines, from shore to shore: into two, a few or a handful. The lines come from inheritance (Magnus 29 Dec): once a
     generation the largest share is divided between two or three heirs, the same year, by parallel lines that leave fair parts, each with shore of its own and best with a farm in each ---- */
  const share=new Uint8Array(N),cutsL=[];{const main=[];{const seen=new Uint8Array(N);let q=[near(stam)];if(q[0]>=0){seen[q[0]]=1;while(q.length){const n=[];for(const i of q){main.push(i);for(const[a,b]of NB){const j=i+b*GW+a;if(j>=0&&j<N&&land[j]&&!seen[j]){seen[j]=1;n.push(j);}}}q=n;}}}
    for(const i of main)share[i]=1;const want=form==='one'?1:form==='two'?2:form==='shares'?5+Math.round(hab*4+R()*2):1+Math.min(2,F.length-1,Math.round(hab*2+R()*.8)),parts=[null,main];
    let k=2,gen=0,yr=Y0+45+Math.floor(R()*50);while(k<=want){let big=1;for(let p=2;p<parts.length;p++)if(parts[p].length>parts[big].length)big=p;if(parts[big].length<500)break;const heirs=want-k>=1&&R()<.5?3:2;let dir=null,done=0;
      for(let h=heirs;h>1;h--){const P=parts[big],A=P.length;let mx=0,my=0;for(const i of P){mx+=cx(i)/A;my+=cy(i)/A;}const ext=Math.sqrt(A)*C;let best=null,bs=1e9;
        for(let t=0;t<16;t++){const a=dir?Math.atan2(dir.ny,dir.nx)+(t>7?PI:0):(t+R()*.6)/16*PI,nx=Math.cos(a),ny=Math.sin(a);if(dir&&t!==0&&t!==8)continue;for(let o1=-9;o1<=9;o1++){if(!dir&&o1%2)continue;const c=(mx*nx+my*ny)+o1*.07*ext;let l=0,sh0=0,sh1=0,n0=0;for(const i of P){const d=cx(i)*nx+cy(i)*ny-c;if(d<0){n0++;if(wet[i]<=10)sh0++;}else if(wet[i]<=10)sh1++;if(Math.abs(d)<C/2)l+=C;}
            /* the first heir's part is cut off, the rest is divided again */const bal=Math.min(Math.abs(n0/A-1/h),Math.abs(1-n0/A-1/h));if(bal>.2||Math.min(sh0,sh1)<12)continue;const fs=F.filter(f=>share[at(f.x,f.y)]===big).map(f=>f.x*nx+f.y*ny-c),split=fs.some(d=>d<-35)&&fs.some(d=>d>35),hit=fs.some(d=>Math.abs(d)<35);const v=bal*1.6+l/ext*.8+(split?0:.4)+(hit?.9:0)+R()*.1;if(v<bs){bs=v;best={nx,ny,c,small:n0/A<.5?-1:1};}}}
        if(!best)break;dir=best;const side=i=>Math.sign(cx(i)*best.nx+cy(i)*best.ny-best.c)||1,u=[],w=[];/* the part cut off is the small one, unless the first farm is on it */let off=best.small;if(share[at(stam.x,stam.y)]===big&&(Math.sign(stam.x*best.nx+stam.y*best.ny-best.c)||1)===off)off=-off;for(const i of P)(side(i)===off?w:u).push(i);
        /* the greater of the two is what the next heir's line divides, so with three heirs the first farm's part may be cut last */parts[big]=u;parts[k]=w;for(const i of w)share[i]=k;cutsL.push({nx:best.nx,ny:best.ny,c:best.c,a:big,b:k,year:yr,heirs,gen});k++;done++;if(h>2&&w.length>u.length)big=k-1;}
      if(!done)break;gen++;yr+=26+Math.floor(R()*22);if(yr>1935)yr=1905+Math.floor(R()*30);}}
  /* one farm in each share at the most; the other sites are outlying barns. On an island few live on, farms were given up */
  const farms=[],barns=[],stamShare=share[at(stam.x,stam.y)]||1,taken=new Set([stamShare]);
  for(const f of F.slice(1)){const k=share[at(f.x,f.y)];if(k&&!taken.has(k)&&f.soil>20&&(form!=='shares'||R()<.45)&&hab>=.03){taken.add(k);f.share=k;farms.push(f);}else barns.push(f);}
  lands.push({id:0,nr:'1:1',kind:'stam',year:Y0,house:{x:stam.x,y:stam.y,a:stam.a||0,t:'farm'},lived:hab>=.03});
  const inPoly=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c;}return c;};
  const raster=(P,f)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of P){x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x);y1=Math.max(y1,q.y);}for(let b=Math.floor(y0/S);b<=Math.floor(y1/S);b++)for(let a=Math.floor(x0/S);a<=Math.floor(x1/S);a++){const x=(a+.5)*S,y=(b+.5)*S;if(a>=0&&b>=0&&a<OW&&b<OH&&inPoly(P,x,y))f(b*OW+a,x,y);}};
  lands[0].share=stamShare;const born=k=>{const c=cutsL.find(q=>q.b===k)||cutsL.find(q=>q.a===k);return c?c.year:Y0+60;},heirsOf=k=>{const c=cutsL.find(q=>q.b===k)||cutsL.find(q=>q.a===k);return c?c.heirs:0;};
  {const area=k=>{let n=0;for(let i=0;i<N;i++)if(share[i]===k)n++;return n*C*C;};lands[0].area=area(stamShare);
    farms.forEach((f,n)=>{f.id=lands.length;f.year=born(f.share);lands.push({id:f.id,kind:'farm',year:f.year,share:f.share,area:area(f.share),house:{x:f.x,y:f.y,a:f.a||0,t:'farm'},lived:true});});
    /* a share without a farm gets one house, by its shore (below) */const all=1+cutsL.length;for(let k=1;k<=all;k++)if(!taken.has(k))lands.push({id:lands.length,kind:'share',year:born(k),share:k,area:area(k),lived:hab>=.03,front0:0});
    for(const l of lands)if(l.share)l.heirs=heirsOf(l.share);for(const c of cutsL){
      /* the line itself, where the two shares meet, and a little out over the water, as on the maps */const pts=[];let x0=c.nx*c.c,y0=c.ny*c.c,t0=1e9,t1=-1e9;for(let t=-3200;t<=3200;t+=5){const x=x0-c.ny*t,y=y0+c.nx*t,i=at(x,y);if(i<0)continue;let u=0,v=0;for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const j=i+b*GW+a;const s=share[j]||0;if(s===c.b)v=1;else if(s)u=1;}if(u&&v){t0=Math.min(t0,t);t1=Math.max(t1,t);}}/* out over the water where it ends at the shore, not where it meets another line */const out=t=>{const i=at(x0-c.ny*t,y0+c.nx*t);return i<0||!land[i];},a=t0-(out(t0-15)?15:0),b=t1+(out(t1+15)?15:0);c.p=t1>t0?[{x:x0-c.ny*a,y:y0+c.nx*a},{x:x0-c.ny*b,y:y0+c.nx*b}]:null;}}

  /* ================= the shore, as lines to walk along ================= */
  const chains=[];{const iso=.35,seg=new Map(),key=(a,b)=>a*4096+b,put=(p,q)=>{for(const[a,b]of[[p,q],[q,p]]){let l=seg.get(a.k);if(!l)seg.set(a.k,l=[]);l.push(b);}};
    for(let y=2;y<GH-3;y++)for(let x=2;x<GW-3;x++){const i=y*GW+x,v=[el[i],el[i+1],el[i+GW+1],el[i+GW]],b=v.map(e=>e>iso);if(b[0]===b[1]&&b[1]===b[2]&&b[2]===b[3])continue;
      const E=(n)=>{const t=[[0,1,x,y,1,0],[1,2,x+1,y,0,1],[3,2,x,y+1,1,0],[0,3,x,y,0,1]][n],f=(iso-v[t[0]])/(v[t[1]]-v[t[0]]);return{x:(t[2]+.5+t[4]*f)*C,y:(t[3]+.5+t[5]*f)*C,k:key(t[2]*2+t[4],t[3]*2+t[5])};},cut=[0,1,2,3].filter(n=>{const t=[[0,1],[1,2],[3,2],[0,3]][n];return b[t[0]]!==b[t[1]];});
      if(cut.length===2)put(E(cut[0]),E(cut[1]));else{put(E(0),E(1));put(E(2),E(3));}}
    const seen=new Set();for(const[k,l]of seg){if(seen.has(k))continue;const p=[];let q=l[0];seen.add(k);const st=seg.get(q.k).find(a=>a.k===k);if(st)p.push(st);while(q&&!seen.has(q.k)){seen.add(q.k);p.push(q);q=(seg.get(q.k)||[]).find(a=>!seen.has(a.k));}if(p.length>30)chains.push(p);}}
  /* even steps of 5 m, softened, with the way inland at each */
  const walk=(p,closed,soft)=>{const q=[];p=soften(p,soft);let d=0;for(let i=0;i<p.length-(closed?0:1);i++){const a=p[i],b=p[(i+1)%p.length],l=D2(a,b);while(d<l){q.push({x:a.x+(b.x-a.x)*d/l,y:a.y+(b.y-a.y)*d/l});d+=5;}d-=l;}return q;};
  const lines=[];/* {pts, nx, ny, sold, closed, shore, road} */
  const normals=(q,closed,span,side)=>{const n=q.length;return q.map((_,i)=>{const a=closed?q[(i-span+n)%n]:q[Math.max(0,i-span)],b=closed?q[(i+span)%n]:q[Math.min(n-1,i+span)],l=D2(a,b)||1;return{x:-(b.y-a.y)/l*side,y:(b.x-a.x)/l*side};});};
  for(const c of chains){const q=walk(c,true,3);if(q.length<60)continue;let n=normals(q,true,7,1),v=0;for(let i=0;i<q.length;i+=6)v+=H(q[i].x+n[i].x*12,q[i].y+n[i].y*12)-H(q[i].x-n[i].x*12,q[i].y-n[i].y*12);if(v<0)n=n.map(a=>({x:-a.x,y:-a.y}));
    let dry=0,all=0;for(let i=0;i<q.length;i+=5){all++;if(land[at(q[i].x+n[i].x*22,q[i].y+n[i].y*22)])dry++;}if(dry<all*.4)continue;/* a skerry */lines.push({pts:q,n,closed:true,shore:true,sold:new Int16Array(q.length),corner:[]});}

  /* ---- strandskydd, the shore protection (Magnus 29 Dec): 100 m on land and 100 m out from the waterline, 300 m where the nature is worth more. Since the first of July 1975 nothing new is built inside
     it: no house, road, dock or sauna. A house may take the place of one that stood there, with 25 m left free along the water, and ground cut off from the shore by a larger road is exempt.
     The army, the farms and the forestry are not bound by it ---- */
  const guard=lmHash(seed,23,351)<(hab<.34?.35:.12)?300:100,LM_PASS=25,sd=new Float32Array(N).fill(1e9),sp=new Array(N).fill(null);
  {const put=(j,q)=>{const d=Math.hypot(cx(j)-q.x,cy(j)-q.y);if(d<sd[j]){sd[j]=d;sp[j]=q;}};for(const L of lines)if(L.shore)for(const q of L.pts){const j=at(q.x,q.y);if(j>=0)put(j,q);}
    for(let r=0;r<2;r++){for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const j=y*GW+x;if(x&&sp[j-1])put(j,sp[j-1]);if(y&&sp[j-GW])put(j,sp[j-GW]);if(x&&y&&sp[j-GW-1])put(j,sp[j-GW-1]);if(y&&x<GW-1&&sp[j-GW+1])put(j,sp[j-GW+1]);}
      for(let y=GH-1;y>=0;y--)for(let x=GW-1;x>=0;x--){const j=y*GW+x;if(x<GW-1&&sp[j+1])put(j,sp[j+1]);if(y<GH-1&&sp[j+GW])put(j,sp[j+GW]);if(x<GW-1&&y<GH-1&&sp[j+GW+1])put(j,sp[j+GW+1]);if(x&&y<GH-1&&sp[j+GW-1])put(j,sp[j+GW-1]);}}}
  const shoreD=(x,y)=>{const j=at(x,y);return j<0||!sp[j]?1e9:Math.hypot(x-sp[j].x,y-sp[j].y);},mainc=new Uint8Array(N);
  /* no water within r of a house, small inlets and all: the lines hold only the great shore */
  const dryRound=(h,r)=>{if(shoreD(h.x,h.y)<r)return false;for(let d=4;d<=r;d+=4)for(let k=0;k<48;k++)if(H(h.x+Math.cos(k*PI/24)*d,h.y+Math.sin(k*PI/24)*d)<=0)return false;return true;};
  /* cut off from the shore by the island's main road */
  const cutOff=h=>{const j=at(h.x,h.y),q=j>=0&&sp[j];if(!q)return true;const d=D2(h,q),n=Math.ceil(d/4);for(let k=1;k<n;k++){const i=at(h.x+(q.x-h.x)*k/n,h.y+(q.y-h.y)*k/n);if(i>=0&&mainc[i])return true;}return false;};

  /* ================= the first roads ================= */
  const harbour=W.harborQ||W.harbor;let farmCell=near(stam);
  const home=farmCell>=0?[farmCell]:[];if(farmCell>=0)net[farmCell]=1;
  const reachFrom=(p,k,year,x)=>{const c=near(p);if(c<0)return null;if(isNet(c))return[];/* a point on a height gets its road even where the ground is steeper than one would like */const w=way([c],isNet,{k,max:3000})||way([c],isNet,{k,max:3500,loose:1.8})||x&&x.mil&&way([c],isNet,{k,max:4000,loose:4});return w?lay(k,w,year,[p,null],x):null;};
  if(harbour)reachFrom(harbour,'main',Y0+20);
  else{let b=null,bs=1e9;for(const L of lines)for(let i=0;i<L.pts.length;i+=8){const q=L.pts[i],d=D2(q,stam);if(d<bs&&H(q.x+L.n[i].x*20,q.y+L.n[i].y*20)<4){bs=d;b={x:q.x+L.n[i].x*10,y:q.y+L.n[i].y*10};}}if(b)reachFrom(b,'main',Y0+20);}
  reachFrom(W.landing,'main',Y0+45);/* the beach where Birka lands: an old landing place */
  for(const f of farms)reachFrom(f,'grus',f.year);
  /* the barns out on 1:1's fields */
  const things=[];/* {t, x, y, a, year, ...}: barns, tractors, towers, jetties */
  barns.forEach((f,n)=>{const old=R()<.45+.4*(1-hab),year=Y0+80+Math.floor(R()*90);const r=reachFrom(f,'traktor',year);things.push({t:'barn',x:f.x,y:f.y,a:f.a||0,year,state:old?(R()<.35?'fallen':'sagging'):'sound',cut:!r});});

  /* ================= the sales ================= */
  /* Magnus 29 Dec: the coast is first a hard edge, and the granite one sees is drawn outward from it, so on a high island the first 30 to 70 m from the waterline are slope. The house stands on the first
     level shelf above it, at the most 26 m up, and the dock lies down by the water. Metres from the waterline to the shelf, or 0 */
  const shelf=(L,i)=>{const M=L.shelf||(L.shelf=new Float32Array(L.pts.length).fill(-1));if(M[i]>=0)return M[i];const q=L.pts[i],n=L.n[i];let run=0;M[i]=0;for(let d=12;d<=100;d+=4){const c=at(q.x+n.x*d,q.y+n.y*d);if(c<0||d>30&&!land[c]||el[c]>26)break;if(firm(c)&&slope(c)<.24&&el[c]>.9)run++;else run=0;if(run>=5){M[i]=d-16;break;}}return M[i];};
  const cover=new Uint8Array(OW*OH);/* every square inside a sold plot, the strip a road takes of it too */
  let sale=0,nextId=lands.length;const houses=()=>lands.filter(l=>l.house&&l.kind!=='stam'),usableAt=(L,i)=>{const q=L.pts[i],n=L.n[i],no=why=>{if(o.why)o.why[why]=(o.why[why]||0)+1;return false;};
    if(L.shore){const f=shelf(L,i);if(!f)return no('shore no shelf');for(const d of[10,f,f+10,f+20]){const x=q.x+n.x*d,y=q.y+n.y*d;if(kept(x,y))return no('shore army');if(own[oi(x,y)]!==0)return no('shore taken');}return true;}
    for(const d of[8,20,34]){const x=q.x+n.x*d,y=q.y+n.y*d,c=at(x,y),T='road ';if(c<0||!land[c])return no(T+'water');if(!firm(c))return no(T+'cliff');if(slope(c)>(d<20?.5:.32))return no(T+'steep');if(kept(x,y))return no(T+'army');const w=own[oi(x,y)];if(w>0||w<0&&d>10)return no(T+'taken');if(field[c])return no(T+'field');}return true;};
  const sunny=n=>{/* the way to the water, and the evening sun: south and west */const wx=-n.x,wy=-n.y;return wy*.7-wx*.45;};
  const step=(L,i,d)=>{const n=L.pts.length;i+=d;return L.closed?(i+n)%n:i<0||i>=n?-1:i;};
  /* Lantmäteriet's own order, read off the maps of Orrön, Krokholmen and Granholmen (Magnus 29 Dec): plots are not cut one at a time. A survey lays out a row at once, with parallel sides, even widths,
     one straight line behind them all (or the road, where one runs there) and numbers in sequence. The next row starts at the corner where the last one ended, and nothing narrow is left between */
  const why=(L,w)=>{if(o.why){const k='carve '+(L.shore?'shore ':'road ')+w;o.why[k]=(o.why[k]||0)+1;}return null;},frontPt=(L,j)=>({x:L.pts[j].x+L.n[j].x*(L.shore?0:L.off),y:L.pts[j].y+L.n[j].y*(L.shore?0:L.off)});
  /* how far in from the front a side can go, along m: to a road behind, or to what cannot be sold */
  function reach(L,j,m,sf,max){const q=L.pts[j];let last=0;for(let d=L.shore?8:6;d<=max;d+=2){const x=q.x+m.x*d,y=q.y+m.y*d,c=at(x,y),v=own[oi(x,y)];if(v===-1&&d>(L.shore?sf+18:18))return{d:last+1,road:true};if(v>0||v===-2||kept(x,y))break;if(L.shore&&d<=sf+4){last=d;continue;}if(v===-1&&d<18){last=d;continue;}if(!firm(c)||slope(c)>.45||field[c]&&d>sf+30)break;last=d;}return{d:last,road:false};}
  /* a survey along the line from i: up to n plots about wid wide and D deep. Gives the plots that can be sold, in order */
  function survey(L,i,n,wid,D){const G=L.shore?10:7,RS=L.shore?62:30,idx=[i];
    /* from the corner of the row beside it, if that is near */for(let g=1;g<=G;g++){const p=step(L,i,-g);if(p<0||L.headOf&&L.headOf[p]&&!L.sold[p])break;if(L.sold[p]){for(let k=g-1;k>0;k--)idx.splice(idx.length-1,0,step(L,i,-k));break;}}
    const K=idx.length-1+Math.round(n*wid/5);while(idx.length<=K){const e=idx[idx.length-1];if(L.sold[e]||L.headOf&&L.headOf[e])break;const j=step(L,e,1);if(j<0||j===idx[0])break;idx.push(j);}
    /* and up to the next one's */{const e=idx[idx.length-1];if(!L.sold[e])for(let g=1;g<=G;g++){const p=step(L,e,g);if(p<0||L.headOf&&L.headOf[step(L,e,g-1)])break;if(L.sold[p]){for(let k=1;k<=g;k++)idx.push(step(L,e,k));break;}}}
    if(idx.length<6)return[];
    /* the row's direction. Where the shore bends too much for one straight line the row is shorter, and the next one takes over at its corner */
    let t,m,U;const dev=L.shore?26:12;for(;;){const a=L.pts[idx[0]],b=L.pts[idx[idx.length-1]],l=D2(a,b);if(l<18)return[];t={x:(b.x-a.x)/l,y:(b.y-a.y)/l};m={x:-t.y,y:t.x};let s=0;for(const j of idx)s+=L.n[j].x*m.x+L.n[j].y*m.y;if(s<0)m={x:-m.x,y:-m.y};let w=0;for(const j of idx)w=Math.max(w,Math.abs((L.pts[j].x-a.x)*m.x+(L.pts[j].y-a.y)*m.y));U=l;if(w<=dev&&l>idx.length*5*.62||idx.length<=Math.max(8,Math.round(wid/5*1.25)))break;idx.length=Math.max(8,idx.length-Math.max(3,Math.round(wid/5)));}
    const O=L.pts[idx[0]],pu=q=>(q.x-O.x)*t.x+(q.y-O.y)*t.y,pv=q=>(q.x-O.x)*m.x+(q.y-O.y)*m.y,N1=Math.max(1,Math.min(n+1,Math.round(U/wid),L.shore?Math.floor(U/(LM_SEA.front*1.1)):99)),ks=[0];
    for(let k=1;k<N1;k++){const u=U*(k+(R()-.5)*.14)/N1;let a=ks[k-1]+3;while(a<idx.length-1&&pu(L.pts[idx[a]])<u)a++;if(a>=idx.length-4)break;ks.push(a);}ks.push(idx.length-1);
    const mid=idx[idx.length>>1],sf=L.shore?Math.max(...ks.map(k=>shelf(L,idx[k])),shelf(L,mid)):0,side=ks.map(k=>{const j=idx[k],f=frontPt(L,j),c=L.corner[j];if(c)return{j,f,c};const s0=shelf0(L,j,sf),r=reach(L,j,m,s0,D+sf+RS),q=L.pts[j],need=L.shore?s0+24:28;return{j,f,need,v0:pv(q),v:pv(q)+r.d,road:r.road,ok:r.d>=need};});
    /* one straight line behind them all, as far in as every side can go. A side that ends at a road ends there */
    let V=D+sf+side.reduce((a,q)=>a+(q.v0||0),0)/side.length;for(const q of side)if(!q.c&&q.ok&&!q.road)V=Math.min(V,Math.max(q.v,q.v0+q.need+14));for(const q of side){if(q.c||!q.ok)continue;/* the line bends where a side must be deeper than the rest to reach level ground */const v=q.road&&q.v<V+RS?q.v:Math.min(Math.max(V,q.v0+q.need),q.v);q.atRoad=q.road&&v===q.v;const p=L.pts[q.j],d=v-q.v0;if(d<q.need-.5)continue;q.c={x:p.x+m.x*d,y:p.y+m.y*d};
      /* an old corner close by is used again */let best=null,bd=q.atRoad?6:15;for(const l of lands)if(l.poly&&D2(l.house,q.c)<220)for(const z of l.poly){const e=D2(z,q.c);if(e<bd){bd=e;best=z;}}if(best&&Math.abs(pu(best)-pu(q.c))<13)q.c={x:best.x,y:best.y};
      /* or a new one on a line that is there already */else if(!q.atRoad){let on=null,od=11;for(const l of lands)if(l.poly&&D2(l.house,q.c)<220)for(let k=0;k<l.poly.length;k++){const a=l.poly[k],b=l.poly[(k+1)%l.poly.length],l2=(b.x-a.x)**2+(b.y-a.y)**2;if(l2<100)continue;const f=((q.c.x-a.x)*(b.x-a.x)+(q.c.y-a.y)*(b.y-a.y))/l2;if(f<0||f>1)continue;const z={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f},e=D2(z,q.c);if(e<od){od=e;on=z;}}if(on)q.c=on;}}
    /* a side shared with a deeper neighbour stops where this row's own line meets it, or the plot would run out in a thin tail */for(const q of side)if(q.c&&q.v===undefined&&!q.road){const a=pv(q.f),b=pv(q.c);const L0=D2(q.f,q.c);if(b>V+14&&b>a+30){const f=Math.max(.3,(V-a)/(b-a));q.c={x:q.f.x+(q.c.x-q.f.x)*f,y:q.f.y+(q.c.y-q.f.y)*f};}
      /* and one shared with a shallower neighbour goes on along the same line, as far as the ground is free */else if(b<V-18&&b>a+12&&L0>12){const ux=(q.c.x-q.f.x)/L0,uy=(q.c.y-q.f.y)/L0,far=(V-b)/((b-a)/L0);let d=0;for(let e=3;e<=Math.min(far,90);e+=3){const X=q.c.x+ux*e,Y=q.c.y+uy*e,z=at(X,Y);if(own[oi(X,Y)]!==0||!firm(z)||slope(z)>.45||kept(X,Y)||field[z])break;d=e;}if(d>=9)q.c={x:q.c.x+ux*d,y:q.c.y+uy*d};}}
    const out=[];for(let k=0;k+1<side.length;k++){const a=side[k],b=side[k+1];if(!a.c||!b.c)  {why(L,'shallow');continue;}const ix=idx.slice(ks[k],ks[k+1]+1),P=ix.map(j=>frontPt(L,j)),back=[];
      /* between two corners by a road the line follows the road */if(a.atRoad&&b.atRoad)for(let q=2;q<ix.length-2;q+=2){const r=reach(L,ix[q],m,shelf0(L,ix[q],sf),D+sf+RS+10);if(r.road)back.push({x:L.pts[ix[q]].x+m.x*r.d,y:L.pts[ix[q]].y+m.y*r.d});}
      const c=plotOf(L,ix,P,[b.c,...back.reverse(),a.c],m,sf)||(back.length?plotOf(L,ix,P,[b.c,a.c],m,sf):null);if(c)out.push(c);}
    return out;}
  const shelf0=(L,j,sf)=>L.shore?shelf(L,j)||sf:0;
  function headPlot(h){const L=h.L,ix=[];for(let k=0;k<=h.w;k++){const j=step(L,h.i,k);if(L.sold[j]&&k<h.w)return null;ix.push(j);}const a=L.pts[ix[0]],b=L.pts[ix[h.w]],mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},q=L.pts[ix[h.w>>1]],l=D2(mid,q)||1;const c=plotOf(L,ix,ix.map(j=>L.pts[j]),[],{x:(mid.x-q.x)/l,y:(mid.y-q.y)/l},0,true);if(c)c.neck=mid;return c;}
  const unhead=h=>{for(let k=0;k<h.w;k++)h.L.headOf[step(h.L,h.i,k)]=0;};
  /* one plot: its front, its corners behind (from the far one back), and what stands on it. Null if the ground will not do */
  function plotOf(L,ix,front,back,m,sf,head){const nay=w=>why(L,w),P=[...front,...back],F0=front[0],F1=front[front.length-1],fl=D2(F0,F1);
    if(!head){const q1=back[0],q2=back[back.length-1],bl=D2(q1,q2);if(fl<16||bl<fl*.3||bl>fl*2.4)return nay('shape');if((q1.x-q2.x)*(F1.x-F0.x)+(q1.y-q2.y)*(F1.y-F0.y)<=0)return nay('shape');}
    let bad=0,all=0,over=0;const cells=[],of=new Map();raster(P,(c,x,y)=>{all++;const g=at(x,y);if(share[g])of.set(share[g],(of.get(share[g])||0)+1);if(own[c]>0||own[c]===-2||cover[c])over++;else if(L.shore?!land[g]:!firm(g))bad+=L.shore?.4:1;else if(own[c]===0)cells.push(c);});if(!all||over||all*S*S<650||bad>all*(head?.3:.14))return nay('ground');if(L.shore&&(!head&&fl<LM_SEA.front-1||cells.length*S*S<LM_SEA.area))return nay('too small');
    /* a plot is sold out of one share, so it does not cross the line between two */if(of.size>1){const v=[...of.values()];if(v.reduce((a,b)=>a+b,0)-Math.max(...v)>1)return nay('two owners');}
    /* the 5 m squares miss a thin wedge: the shapes themselves are compared too, every 2.5 m */
    {let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of P){x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x);y1=Math.max(y1,q.y);}const by=lands.filter(l=>l.poly&&l.poly.some(q=>q.x>x0-60&&q.x<x1+60&&q.y>y0-60&&q.y<y1+60));if(by.length){let hit=0;for(let y=y0+1;y<y1;y+=2.5)for(let x=x0+1;x<x1;x+=2.5)if(inPoly(P,x,y)&&by.some(l=>inPoly(l.poly,x,y)))if(++hit>2)return nay('ground');}}
    /* the house: level ground, the sea in front of it, clear of the sides */
    let best=null,bs=1e9;const edge=(x,y)=>{let e=1e9;for(let k=0;k<P.length;k++){const u=P[k],v=P[(k+1)%P.length],l2=(v.x-u.x)**2+(v.y-u.y)**2||1,t=Math.max(0,Math.min(1,((x-u.x)*(v.x-u.x)+(y-u.y)*(v.y-u.y))/l2));e=Math.min(e,Math.hypot(x-u.x-t*(v.x-u.x),y-u.y-t*(v.y-u.y)));}return e;};
    const q0=head?{x:(F0.x+F1.x)/2,y:(F0.y+F1.y)/2}:L.pts[ix[ix.length>>1]],want=head?-34:L.shore?Math.max(24,sf+9):17;for(const c of cells){const x=(c%OW+.5)*S,y=((c/OW|0)+.5)*S,e=edge(x,y);let on=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)on|=track[c+v*OW+u];if(e<8||on||own[c+1]===-1||own[c-1]===-1||own[c+OW]===-1||own[c-OW]===-1)continue;const h0=H(x,y);let lo=h0,hi=h0;for(let k=0;k<6;k++){const h=H(x+Math.cos(k*PI/3)*7,y+Math.sin(k*PI/3)*7);lo=Math.min(lo,h);hi=Math.max(hi,h);}if(hi-lo>2.4||lo<.8)continue;
      const d=(x-q0.x)*m.x+(y-q0.y)*m.y,v=(hi-lo)*8+Math.abs(d-want)*.6+(e<11?4:0);if(v<bs){bs=v;best={x,y};}}
    if(!best)return nay('no house site');return{L,ix,P,cells,sf,house:best,n:m,front:head?ix.length*5*.6:fl,area:cells.length*S*S,a:ix[0],b:ix[ix.length-1],ca:back[back.length-1],cb:back[0],head:!!head,again:()=>plotOf(L,ix,front,back,m,sf,head)};}
  /* sold: gets its access or the sale falls through */
  function sell(c,year,k,opt){/* the row was laid out at once: a neighbour's road may have come where this house was to stand */{const i=oi(c.house.x,c.house.y);let on=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)on|=track[i+v*OW+u];if(on){const q=c.again();if(!q)return null;q.neck=c.neck;c=q;}}const id=nextId,L=c.L;for(const q of c.cells)own[q]=id;const hc=near(c.house,25),undo=()=>{for(const q of c.cells)if(own[q]===id)own[q]=0;if(o.why)o.why['no access']=(o.why['no access']||0)+1;return null;};if(hc<0)return undo();
    let acc='boat',rd=[],w=null,serv=[];const front=L.road,foot=(mx)=>{const v=way([hc],isPath,{k:'stig',mine:id,max:mx});if(!v)return false;acc='path';serv=servitut(v,id);rd=lay('stig',v,year,[c.house,null],{to:id});return true;};
    if(front){acc='road';let b=null,bd=1e9;for(const p of L.src){const d=D2(p,c.house);if(d<bd){bd=d;b=p;}}if(L.path)acc='path';if(b){const h=c.house,l=D2(b,h),e=l>16?(lmHash(id,3,seed)-.5)*.34:0,m1={x:b.x+(h.x-b.x)*.5-(h.y-b.y)*e,y:b.y+(h.y-b.y)*.5+(h.x-b.x)*e};rd=[addRoad(L.path?'stig':'infart',[],year,[b,h],{to:id},[m1])].filter(Boolean);}}
    else{w=way([hc],isNet,{k:'infart',mine:id,max:170});if(w){acc='road';serv=servitut(w,id);rd=lay('infart',w,year,[c.house,null],{to:id});}
      else if(!cars&&foot(900)){}
      else{w=cars&&way([hc],isNet,{k:'grus',mine:id,max:hab>.6?520:420});if(w&&w.cost<1500){acc='road';serv=servitut(w,id);/* the last bit is the plot's own, the rest a road the next plots can share */let cut=0;while(cut<w.cells.length-1&&ownCell(w.cells[cut])===id)cut++;const own1=w.cells.slice(0,cut+1),rest=w.cells.slice(cut);if(rest.length>1)rd=lay('grus',{cells:rest},year,null,{by:id});if(own1.length>1)addRoad('infart',own1,year,[c.house,null],{to:id});}
        else if(!L.shore)return undo();
        else foot(700);}}
    if(acc!=='road'&&opt&&opt.road)return undo();
    nextId++;raster(c.P,q=>{cover[q]=1;});for(let q=0;q<c.ix.length-1;q++)L.sold[c.ix[q]]=id;if(c.neck){L.corner[c.a]=L.corner[c.b]=c.neck;}else{L.corner[c.a]=c.ca;L.corner[c.b]=c.cb;}const A=c.area,st=year<1915?(A>3500?(R()<.75?'klassisk':'rod'):'torp'):year<1945?(A>3000&&R()<.7?(R()<.55?'klassisk':'rod'):R()<.6?'torp':'ahus'):year<1975?(A>3500&&R()<.45?'rod':R()<.6?'sextio':'veranda'):A>2600&&R()<.6?(R()<.6?'modern':'svart'):R()<.5?'sextio':'veranda';
    const big=['klassisk','rod','modern','svart'].includes(st),l={id,kind:k,year,poly:c.P,area:c.area,...(c.head?{head:true}:{}),shore:!!L.shore,access:acc,front:c.front,...(c.sf>32?{steps:Math.round(c.sf)}:{}),...(L.shore?{line:L,ix:c.ix}:{}),house:{x:c.house.x,y:c.house.y,a:L.shore?Math.atan2(-c.n.y,-c.n.x):Math.atan2(c.n.y,c.n.x)+PI,t:st,big},lived:true};lands.push(l);
    if(serv.length)l.serv=serv;houseAt(l.house,id);
    /* a jetty where the water is deep enough; without a road there must be one */
    if(L.shore){const f=.3+R()*.4,j=c.ix[Math.round((c.ix.length-1)*f)],q=L.pts[j],m=L.n[j];let ok=true;for(let d=7;d<=16;d+=3)if(H(q.x-m.x*d,q.y-m.y*d)>-.3)ok=false;if(lane(q.x-m.x*22,q.y-m.y*22))ok=false;if(ok&&(acc!=='road'||R()<.75)){l.jetty={f,x:q.x,y:q.y,a:Math.atan2(-m.y,-m.x),len:11+R()*8};if(R()<.5)l.boathouse={x:q.x+m.x*7,y:q.y+m.y*7,a:Math.atan2(-m.y,-m.x)};}}
    /* the boundary: stone round the old and large, a hedge or a fence round the later, nothing towards the water */
    l.bound=year<1915?(R()<.6?'stone wall':'none'):year<1950?(R()<.5?'hedge':'stone wall'):R()<.4?'hedge':R()<.6?'fence':'none';return l;}
  /* the way in to each of the army's points is kept free: the points came last, but a plot sold across the only pass would shut one in */
  for(const r of W.relays){const c=near(r);if(c<0)continue;const w=way([c],isNet,{k:'grus',max:3500})||way([c],isNet,{k:'grus',max:4000,loose:4});if(w)for(const i of w.cells)for(const[u,v]of[[-2,-2],[2,-2],[-2,2],[2,2]]){const q=oi(cx(i)+u,cy(i)+v);if(own[q]===0)own[q]=-1;}}
  /* ---- common land (samfälligheter, s:1 and on): the harbour, the beach Birka lands on and the other beaches are nobody's plot (Magnus 29 Dec: plan for the dock and beach) ---- */
  const commons=[],comm=new Uint8Array(OW*OH),common=(t,year,x,y,cells,more)=>{const q={t,year,x,y,cells:[],nr:'s:'+(commons.length+1),...more};for(const c of cells)if(c>=0&&own[c]<=0&&!comm[c]){if(own[c]===0)own[c]=-2;comm[c]=1;q.cells.push(c);}commons.push(q);return q;};
  /* no dock where Birka goes: her way to the quay and in to the beach, with half her width and some to spare */
  const lane=(x,y,r)=>!!(W.nearPath&&W.nearPath(x,y,r||34)),seaDock=(q,m,len,deep)=>{for(let d=5;d<=len;d+=3)if(H(q.x-m.x*d,q.y-m.y*d)>(d<7?0:-(deep||.3)))return false;return!lane(q.x-m.x*len,q.y-m.y*len)&&!lane(q.x,q.y);};
  if(W.harbor){const h=W.harbor,KP=(li,lt)=>({x:h.x-h.nx*li+h.ny*lt,y:h.y-h.ny*li-h.nx*lt}),K=B.KAJ,cells=new Set();for(let lt=K.lt0-12;lt<=K.p1+12;lt+=3)for(let li=-2;li<=62;li+=3){const q=KP(li,lt),c=at(q.x,q.y);if(c>=0&&firm(c))cells.add(oi(q.x,q.y));}
    const m=KP(28,-15),q=common('harbour',Y0+20,m.x,m.y,cells);/* where the islanders leave their cars, behind the quay */if(cars&&hab>=.12)for(const lt of[-10,20,-40]){const u=KP(46,lt),c=at(u.x,u.y);if(c>=0&&firm(c)&&slope(c)<.12){q.parking={x:u.x,y:u.y,a:Math.atan2(h.nx,-h.ny),n:Math.round(6+hab*22)};break;}}}
  {const seen=new Uint8Array(N),groups=[];for(let i=0;i<N;i++)if(W.baseGrid[i]===2&&!seen[i]){const g=[i];seen[i]=1;for(let k=0;k<g.length;k++)for(const[a,b]of NB){const j=g[k]+b*GW+a;if(j>=0&&j<N&&!seen[j]&&W.baseGrid[j]===2){seen[j]=1;g.push(j);}}groups.push(g);}
    const near0=g=>Math.min(...g.map(i=>Math.hypot(cx(i)-W.landing.x,cy(i)-W.landing.y)));groups.sort((a,b)=>b.length-a.length);const lg=groups.slice().sort((a,b)=>near0(a)-near0(b))[0];let n=0;
    for(const g of groups){const land0=g===lg&&near0(g)<60;if(!land0&&(g.length<12||n>=3||hab<.12))continue;if(!land0)n++;const cells=new Set();let mx=0,my=0;for(const i of g){if(land0&&Math.hypot(cx(i)-W.landing.x,cy(i)-W.landing.y)>170)continue;for(const[u,v]of[[-2,-2],[2,-2],[-2,2],[2,2]])cells.add(oi(cx(i)+u,cy(i)+v));}for(const c of cells){mx+=(c%OW+.5)*S;my+=((c/OW|0)+.5)*S;}
      if(cells.size<(land0?1:30)||!land0&&[...cells].filter(c=>comm[c]).length>cells.size*.4)continue;const q=common(land0?'landing':'beach',land0?Y0+45:1935+Math.floor(R()*30),mx/cells.size,my/cells.size,cells);
      /* bathing: a small dock where the sand meets the water, on the landing beach at the end she does not use */
      if(hab>=.12){let best=null,bs=-1;for(const L of lines)if(L.shore)for(let i=0;i<L.pts.length;i+=2){const p=L.pts[i],m=L.n[i],c=oi(p.x+m.x*9,p.y+m.y*9);if(!cells.has(c)||!seaDock(p,m,12,.2))continue;const d=land0?Math.hypot(p.x-W.landing.x,p.y-W.landing.y):R()*40;if(land0&&d<55)continue;if(d>bs){bs=d;best={p,m};}}
        if(best)q.bath={x:best.p.x,y:best.p.y,a:Math.atan2(-best.m.y,-best.m.x),len:10+R()*4};}
      if(!land0){const i=near(q,60);if(i>=0){const w=way([i],isPath,{k:'stig',max:2500});if(w){lay('stig',w,q.year,[null,null],{common:q.nr});q.reached=true;}}}}}
  const shoreLines=lines.filter(l=>l.shore),usable=new Map();let coast=0;for(const L of shoreLines){const u=L.pts.map((_,i)=>usableAt(L,i));usable.set(L,u);coast+=u.filter(Boolean).length*5;}
  const centre=[stam,...farms];if(harbour)centre.push(harbour);
  const spots=[];
  /* ---- what a shore plot is worth (Magnus 29 Dec): sun and evening light, open water in front, the width of its shore, level ground, near the harbour. 0 to 1 within the island ---- */
  function worth(){const P=lands.filter(l=>l.shore&&l.house);for(const l of P){const a=l.house.a,ca=Math.cos(a),sa=Math.sin(a);let sea=0;for(let k=-3;k<=3;k++){const b=a+k*.22;let d=20;for(;d<=420;d+=20){const j=at(l.house.x+Math.cos(b)*d,l.house.y+Math.sin(b)*d);if(j<0){d=420;break;}if(d>70&&land[j]&&el[j]>H(l.house.x,l.house.y)-2)break;}sea+=Math.min(d,420)/420/7;}
      l.raw=sea*1.3+(sa*.7-ca*.45)*.55+Math.min(l.front,75)/75*.6+Math.min(l.area,8000)/8000*.35-(harbour?Math.min(D2(harbour,l.house),900)/900*.3:0)+R()*.25;}
    P.slice().sort((a,b)=>a.raw-b.raw).forEach((l,i)=>{l.worth=P.length>1?i/(P.length-1):.5;delete l.raw;});
    /* no new shore plots after 1975: what is renewed stands where a house stood. The most valued are torn down and rebuilt, some are extended instead, and some old cabins stay on the best ground */
    for(const l of P){const r=R(),p=l.worth*(.35+hab*.55);if(l.worth>.4&&r<p*.75&&dryRound(l.house,LM_PASS)){l.rebuilt=1996+Math.floor(R()*29);l.was=l.house.t;l.house.t=R()<.65?'modern':R()<.6?'svart':'klassisk';l.house.big=true;l.bound=R()<.5?'hedge':'none';}else if(r<p*1.15&&!l.house.big){l.extended=1985+Math.floor(R()*35);l.house.ext=true;}
      /* the boat goes with the house, the dock with both */
      const rich=l.house.big?(l.rebuilt?2:1):0;if(l.jetty){if(rich)l.jetty.len+=rich*4;l.boat=rich===2?(R()<.6?'large motor yacht':'large sailing boat'):rich?(R()<.5?'sailing boat':'cabin boat'):R()<.55?'rowing boat':'small motor boat';}
      const L=l.line,ix=l.ix,spot=(f,d)=>{const j=ix[Math.max(0,Math.min(ix.length-1,Math.round((ix.length-1)*f)))],q=L.pts[j],m=L.n[j];return{x:q.x+m.x*d,y:q.y+m.y*d,a:Math.atan2(-m.y,-m.x),m,q};};
      const side=l.jetty&&l.jetty.f>.5?.16:.84;if(R()<(rich===2?.75:rich?.5:.32)){const q=spot(side,6);l.sauna={x:q.x,y:q.y,a:q.a,year:Math.min(LM_SHORE_END,l.year+Math.floor(R()*40))};}
      /* a bathing dock beside the sauna, or the only dock where the water is too shallow for boats */
      if((l.sauna&&R()<.7)||(!l.jetty&&R()<.6)){const q=spot(side+(side>.5?-.14:.14),0);l.dock={x:q.x,y:q.y,a:q.a,len:4+R()*4,year:Math.min(LM_SHORE_END,l.year+Math.floor(R()*30))};}
      delete l.line;delete l.ix;}
    /* 1:1's and the farms' own: a shared dock here and there on the shore nobody bought */
    if(hab>=.12)for(const L of shoreLines){const u=usable.get(L);for(let i=0;i<L.pts.length;i+=34){const j=Math.min(L.pts.length-1,i+Math.floor(R()*30));if(!u[j]||L.sold[j]||R()>.1+hab*.22||things.some(t=>t.t==='dock'&&D2(t,L.pts[j])<120))continue;const q=L.pts[j],m=L.n[j];if(H(q.x-m.x*7,q.y-m.y*7)>-.3||lane(q.x-m.x*10,q.y-m.y*10)||own[oi(q.x+m.x*8,q.y+m.y*8)]===-2)continue;things.push({t:'dock',x:q.x,y:q.y,a:Math.atan2(-m.y,-m.x),len:5+R()*5,sauna:R()<.3,year:1930+Math.floor(R()*45)});}}}
  /* a share without a farm: one house where its shore is best, on ground of its own that is not a plot */
  for(const l of lands)if(l.kind==='share'&&l.lived){let best=null,bs=-1e9;for(const L of shoreLines){const u=usable.get(L);for(let i=0;i<L.pts.length;i+=3){if(!u[i]||L.sold[i])continue;const f=shelf(L,i)+9,x=L.pts[i].x+L.n[i].x*f,y=L.pts[i].y+L.n[i].y*f;if(share[at(x,y)]!==l.share||own[oi(x,y)]!==0||field[at(x,y)])continue;const s=sunny(L.n[i])+R()*.9-shelf(L,i)/90;if(s>bs){bs=s;best={L,i,x,y};}}}
    if(!best){l.lived=false;continue;}const{L,i}=best,big=R()<.6;l.house={x:best.x,y:best.y,a:Math.atan2(-L.n[i].y,-L.n[i].x),t:big?(R()<.5?'klassisk':'rod'):'torp',big};l.shore=true;l.front=70;l.access='path';for(let v=-3;v<=3;v++)for(let q=-3;q<=3;q++){const c=oi(best.x+q*S,best.y+v*S);if(own[c]===0)own[c]=l.id;}
    const hc=near(best,30);if(hc>=0){const w=way([hc],isPath,{k:cars?'grus':'stig',mine:l.id,max:900})||way([hc],isPath,{k:'stig',mine:l.id,max:1500});houseAt(best,l.id);if(w){const sv=servitut(w,l.id);if(sv.length)l.serv=sv;const k=cars&&w.len<700?'grus':'stig';l.access=k==='grus'?'road':'path';lay(k,w,l.year,[best,null],{by:l.id});}else l.access='boat';}
    let ok=true;const q=L.pts[i],m=L.n[i];for(let d=7;d<=16;d+=3)if(H(q.x-m.x*d,q.y-m.y*d)>-.3)ok=false;if(lane(q.x-m.x*22,q.y-m.y*22))ok=false;if(ok)l.jetty={f:.5,x:q.x,y:q.y,a:Math.atan2(-m.y,-m.x),len:12+R()*8};l.line=L;l.ix=[...Array(13)].map((_,k)=>step(L,i,k-6)).filter(j=>j>=0);spots.push(l.house);}
  /* the boats of those whose plots do not reach the water: a long shared dock on a strip of common shore by a road, kept before the plots are sold */
  if(form==='plots'&&hab>=.2){const want=hab>.65?2:1;for(let k=0;k<want;k++){let best=null,bs=1e9;for(const L of shoreLines){const u=usable.get(L);for(let i=0;i<L.pts.length;i+=2){if(!u[i]||L.sold[i]||shelf(L,i)>45)continue;const q=L.pts[i],m=L.n[i];if(!seaDock(q,m,30,.6))continue;const c=near({x:q.x+m.x*18,y:q.y+m.y*18});if(c<0)continue;let nr=1e9;for(let v=-14;v<=14;v++)for(let w=-14;w<=14;w++){const j=c+v*GW+w;if(j>=0&&j<N&&net[j])nr=Math.min(nr,Math.hypot(v,w)*C);}if(nr>150||commons.some(z=>z.t==='jetty'&&D2(z,q)<500))continue;const s=nr+shelf(L,i)*1.5+R()*50;if(s<bs){const w=way([c],isNet,{k:cars?'grus':'stig',max:500});if(w){bs=s;best={L,i,c,w};}}}}
    if(!best)break;const{L,i,c,w}=best,p=L.pts[i],m=L.n[i],cells=new Set();for(let d=2;d<=30;d+=3)for(let e=-14;e<=14;e+=3)cells.add(oi(p.x+m.x*d-m.y*e,p.y+m.y*d+m.x*e));const q=common('jetty',1948+Math.floor(R()*20),p.x+m.x*14,p.y+m.y*14,cells);q.dock={x:p.x,y:p.y,a:Math.atan2(-m.y,-m.x),len:30};for(let e=-3;e<=3;e++){const j=step(L,i,e);if(j>=0)L.sold[j]=-9;}
    lay(cars?'grus':'stig',w,q.year,[null,null],{common:q.nr});q.reached=true;}}
  const goalShore=hab<.12?0:coast*Math.min(.85,Math.pow(hab,1.15)*1.05)*(form==='shares'?.16:form==='two'?.12:1);let sold=0,fails=0,year=1885+Math.floor(R()*10),nShore=0;const nEarly=hab<.12?0:Math.round(1+hab*7);
  /* the points of land (uddar): a stretch of shore that comes back close to where it began. One buyer took the whole of it, with a straight line over the neck */
  const heads=[];for(const L of shoreLines){const n=L.pts.length,all=[];L.headOf=new Int16Array(n);if(n<60)continue;for(let i=0;i<n;i+=3)for(let w=22;w<=132&&w<n*.5;w+=4){const e=step(L,i,w);if(e<0)break;const a=L.pts[i],b=L.pts[e],c=D2(a,b);if(c<28||c>190||w*5<c*1.65)continue;let A=0,ok=true;for(let k=0;k<=w;k++){const p=L.pts[step(L,i,k)],q=k<w?L.pts[step(L,i,k+1)]:a;A+=p.x*q.y-q.x*p.y;}A=Math.abs(A)/2;if(A<2200||A>38000)continue;for(const f of[.15,.35,.5,.65,.85])if(H(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f)<.5)ok=false;/* the land is inside the bend, not outside */const m=step(L,i,w>>1),q=L.pts[m];if(!ok||(q.x-(a.x+b.x)/2)*L.n[m].x+(q.y-(a.y+b.y)/2)*L.n[m].y>0)continue;all.push({L,i,w,A,neck:c,s:Math.min(3.2,w*5/c)-c/260+Math.min(A,20000)/26000});}
    all.sort((a,b)=>b.s-a.s);for(const h of all){let free=true;for(let k=-4;k<=h.w+4;k++){const j=step(L,h.i,k);if(j<0||L.headOf[j])free=false;}if(!free)continue;if(lmHash(h.i,5,seed)>.85)continue;heads.push(h);for(let k=0;k<h.w;k++)L.headOf[step(L,h.i,k)]=heads.length;}}
  /* first the points and the large single plots, then row by row */
  const took=(c,y)=>{const l=sell(c,y,'plot');if(!l)return null;spots.push(l.house);nShore++;sold+=l.front;return l;},score0=(L,m)=>{const q=L.pts[m];let dn=1e9,dc=1e9;for(const z of spots)dn=Math.min(dn,D2(z,q));for(const c of centre)dc=Math.min(dc,D2(c,q));return{dn,dc};};
  const hq=heads.map((h,k)=>({h,s:lmHash(k,8,seed)-score0(h.L,step(h.L,h.i,h.w>>1)).dc/1500})).sort((a,b)=>b.s-a.s),wantH=hab<.12?0:Math.round(heads.length*Math.min(1,.25+hab*.9)*(form==='plots'?1:.5));{let n=0;for(const{h}of hq){if(n>=wantH||sold>=goalShore)break;const c=headPlot(h),l=c&&took(c,Math.min(LM_SHORE_END,year+Math.floor(R()*45)));if(l)n++;else unhead(h);}}
  while(sold<goalShore&&fails<40&&year<=LM_SHORE_END){const early=nShore<nEarly,n=early?1:Math.max(2,Math.min(8,Math.round(1.5+hab*3+R()*3.4))),wid=early?62+R()*34:44+R()*17,D=early?95+R()*50:78+R()*48,cand=[];
    for(const L of shoreLines){const u=usable.get(L),w=Math.round(wid/5);for(let i=(sale*3)%2;i<L.pts.length;i+=2){if(!u[i]||L.sold[i]||L.headOf[i])continue;let g=0;const lim=Math.round(Math.min(n,3)*w);for(let k=0;k<=lim;k++){const j=step(L,i,k);if(j<0||L.sold[j]||L.headOf[j])break;if(u[j])g++;}if(g<w*.85)continue;const m=step(L,i,Math.min(lim,w)>>1);if(m<0)continue;let by=0;for(let k=1;k<=10;k++){const a=step(L,i,-k);if(a>=0&&L.sold[a]){by=1;break;}}
        const{dn,dc}=score0(L,m);cand.push([sunny(L.n[m])*.55+g/lim*.9+(early?Math.min(dn,260)/110-Math.abs(dc-200)/420:by*1.7+(dn<160?.6:0)-dc/700)+lmHash(m,sale,seed+7)*(early?1.1:1.3),L,i]);}}
    if(!cand.length)break;cand.sort((a,b)=>b[0]-a[0]);let done=0;for(const[,L,i]of cand.slice(0,16)){const row=survey(L,i,n,wid,D);if(!row.length||!early&&row.length<Math.min(2,n)&&fails<14)continue;for(const c of row)if(took(c,year))done++;if(done)break;}
    sale++;if(!done){fails++;continue;}fails=Math.max(0,fails-1);const left=Math.max(1,(goalShore-sold)/(early?70:200));year+=Math.max(1,Math.round((LM_SHORE_END-year)/left*(.5+R())));year=Math.min(year,LM_SHORE_END);}
  /* what is left between two plots by the shore (Magnus 29 Dec: no wedges of unsold land): a plot of its own where one fits, or else one of the neighbours has it */
  function grow(l,L,a,b,left){const gap=[];for(let j=a,g=0;g<60;g++){gap.push(L.pts[j]);if(j===b)break;j=step(L,j,1);}const oc=L.corner[left?b:a],T=[],P0=l.poly;
    if(left){const e=L.pts[a],p=P0.findIndex(q=>D2(q,e)<.5);if(p<0)return false;for(const mid of[oc?[oc]:null,[]])if(mid)T.push([...P0.slice(0,p+1),...gap.slice(1),...mid,...P0.slice(p+1)]);}
    else{const e=L.pts[b];if(D2(P0[0],e)>.5)return false;for(const mid of[oc?[oc]:null,[]])if(mid)T.push([...gap.slice(0,-1),...P0,...mid]);}
    let best=null;for(const P of T){let ok=true,bad=0;const add=[];raster(P,(c,x,y)=>{if(own[c]===l.id)return;const g=at(x,y);if(own[c]>0||own[c]===-2||cover[c]&&!inPoly(P0,x,y))bad++;else if(share[g]&&share[at(l.house.x,l.house.y)]!==share[g])bad++;else if(own[c]===0)add.push(c);});if(bad>1||!inPoly(P,l.house.x,l.house.y))continue;
      const by=lands.filter(q=>q.poly&&q!==l&&D2(q.house,l.house)<320);let hit=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of P){x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x);y1=Math.max(y1,q.y);}for(let y=y0+1;y<y1&&ok;y+=2.5)for(let x=x0+1;x<x1;x+=2.5)if(inPoly(P,x,y)&&!inPoly(P0,x,y)&&by.some(q=>inPoly(q.poly,x,y))&&++hit>2){ok=false;break;}if(!ok)continue;if(!best||add.length>best.add.length)best={P,add};}
    if(!best||!best.add.length)return false;l.poly=best.P;for(const c of best.add)own[c]=l.id;raster(best.P,c=>{cover[c]=1;});l.area+=best.add.length*S*S;l.front+=gap.length*4;for(let j=a,g=0;j!==b&&g<60;g++){L.sold[j]=l.id;j=step(L,j,1);}if(l.ix){const more=[];for(let j=a,g=0;g<60;g++){more.push(j);if(j===b)break;j=step(L,j,1);}l.ix=left?[...l.ix,...more.slice(1)]:[...more.slice(0,-1),...l.ix];}return true;}
  if(form==='plots')for(const L of shoreLines)for(let i=0;i<L.pts.length;i++){const a=step(L,i,1);if(!(L.sold[i]>0)||a<0||L.sold[a])continue;let b=-1,k=2;for(;k<=32;k++){const j=step(L,i,k);if(j<0||L.sold[j]<0)break;if(L.sold[j]>0){b=j;break;}}if(b<0)continue;for(let g=1;g<k;g++)L.headOf[step(L,i,g)]=0;
    /* round a corner of the island the strip is long by the water and narrow behind it: that is a neighbour's */if((k-1)*5>=LM_SEA.own&&D2(L.pts[a],L.pts[b])>(k-1)*5*.8){const c=survey(L,a,1,(k-1)*5,75)[0];if(c&&c.a===a&&c.b===b&&took(c,Math.min(LM_SHORE_END,year)))continue;}
    const l1=lands.find(q=>q.id===L.sold[i]),l2=lands.find(q=>q.id===L.sold[b]);if(!l1||!l2)continue;if(l1.area<=l2.area?!grow(l1,L,a,b,true):true)if(!grow(l2,L,a,b,false))grow(l1,L,a,b,true);}
  /* behind the shore: along the roads that are there, near where people already live. Both sides of a road are lines like the shore */
  const sides=()=>{const out=[];for(const r of roads)if((r.k==='grus'||r.k==='main'||r.k==='stig'&&!cars&&r.len>70)&&r.len>45&&!r.lined){r.lined=true;const q=walk(r.pts,false,1);if(q.length<9)continue;for(const s of[1,-1])lines.push({pts:q,n:normals(q,false,6,s),closed:false,road:true,path:r.k==='stig',src:q,off:LM_ROAD[r.k].w/2+2.5,sold:new Int16Array(q.length),corner:[],ry:r.year});}for(const L of lines)if(L.road)out.push(L);return out;};
  const nBack=hab<.12?0:Math.round((nShore*.5+3)*(.3+hab*1.2)*(form==='plots'?1:.35));let nb=0;fails=0;year=1925;
  while(nb<nBack&&fails<30){const n=Math.min(nBack-nb+1,2+Math.floor(R()*4)),wid=36+R()*18,D=46+R()*30,cand=[],w=Math.round(wid/5);if(cars&&hab>.42&&form==='plots'&&(nb>=nBack*.3&&!sides.d1||nb>=nBack*.65&&!sides.d2)){sides[sides.d1?'d2':'d1']=1;estateRoad(Math.max(1955,year));}
    const SL=sides();for(const L of SL){const opp=SL.find(q=>q!==L&&q.src===L.src);for(let i=0;i<L.pts.length-w;i+=2){if(L.sold[i]||!usableAt(L,i))continue;let g=0;const lim=Math.min(n,3)*w;for(let k=0;k<=lim;k++){const j=i+k;if(j>=L.pts.length||L.sold[j])break;if(usableAt(L,j))g++;}if(g<w*.85)continue;const q=L.pts[i+(w>>1)];let dn=1e9;for(const z of spots)dn=Math.min(dn,D2(z,q));const dh=harbour?D2(harbour,q):400;let by=0;for(let k=1;k<=7;k++)if(i>=k&&L.sold[i-k]){by=1;break;}
        cand.push([by*1.3+(opp&&opp.sold[i]?1:0)+g/lim*.9-Math.min(dn,500)/140-Math.min(dh,600)/420+(L.plan?1.2:0)+lmHash(i,nb+fails*31,seed+9)*1.2,L,i]);}}
    if(!cand.length)break;cand.sort((a,b)=>b[0]-a[0]);let done=0;for(const[,L,i]of cand.slice(0,year>LM_SHORE_END?24:10)){for(const c of survey(L,i,n,wid,D)){const y1=Math.max(year,(L.ry||0)+1);let ex=false;if(y1>LM_SHORE_END&&(Math.min(...c.P.map(q=>shoreD(q.x,q.y)))<guard||!dryRound(c.house,guard))){if(!cutOff(c.house)){if(o.why)o.why.strandskydd=(o.why.strandskydd||0)+1;continue;}ex=true;}const l=sell(c,y1,'plot');if(!l)continue;if(ex)l.exempt=true;spots.push(l.house);done++;nb++;}if(done)break;}
    if(!done){fails++;continue;}year=Math.min(1998,year+Math.max(1,Math.round((1990-year)/Math.max(1,(nBack-nb)/3)*(.5+R()))));}
  /* a planned group from the sixties: a dead-end road into the forest behind the shore, plots on both sides */
  function estateRoad(y){let best=null,bs=1e9;for(let k=0;k<260;k++){const i=Math.floor(R()*N);if(land[i]!==1||!forest[i]||slope(i)>.12||wet[i]<60||ownCell(i)||kept(cx(i),cy(i),30))continue;let dn=1e9;for(const s of spots)dn=Math.min(dn,D2(s,{x:cx(i),y:cy(i)}));if(dn<70||dn>330)continue;let nr=1e9;for(let v=-9;v<=9;v++)for(let u=-9;u<=9;u++){const j=i+v*GW+u;if(j>=0&&j<N&&net[j])nr=Math.min(nr,Math.hypot(u,v)*C);}if(nr<80)continue;const s=slope(i)*900+dn*.4+R()*60;if(s<bs){bs=s;best=i;}}
    if(best==null)return;const w=way([best],isNet,{k:'grus',max:380,bad:y>LM_SHORE_END?j=>sd[j]<guard&&!net[j]:null});if(!w||w.len<110)return;const r=lay('grus',w,y,null,{plan:true});sides();for(const L of lines)if(L.road&&r.some(q=>q.plan&&q.year===L.ry))L.plan=true;}

  worth();
  /* ================= the army's points ================= */
  const service=[];for(const r of W.relays){const p={x:r.x,y:r.y},secret=r.type!=='radar';const x=reachFrom(p,secret?'traktor':'grus',1985,{mil:true,secret});service.push({type:r.type,x:r.x,y:r.y,secret,ok:!!x});}

  /* ================= the forest: tractor roads, clear-cuts ================= */
  const cuts=[];{const dist=new Float32Array(N);for(let k=0;k<16;k++){dist.fill(1e9);let q=[];for(let i=0;i<N;i++)if(net[i]){dist[i]=0;q.push(i);}while(q.length){const n=[];for(const i of q){const x=i%GW;for(const[a,b]of NB){const j=i+b*GW+a;if(j<0||j>=N||Math.abs(j%GW-x)>1||land[j]!==1)continue;const d=dist[i]+(a&&b?14.1:10);if(d<dist[j]-.1){dist[j]=d;n.push(j);}}}q=n;}
      let best=-1,bs=130;for(let i=0;i<N;i++){if(dist[i]>1e8||!forest[i]||slope(i)>.16||wet[i]<40||ownCell(i)||kept(cx(i),cy(i),25))continue;const s=Math.min(dist[i],330)+lmHash(i%GW>>1,i/GW>>1,seed+k*17)*90;if(dist[i]>120&&s>bs){bs=s;best=i;}}
      if(best<0)break;const w=way([best],isNet,{k:'traktor',max:900,wob:4,ws:k+1});if(!w||w.len<80){for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++)net[best]=net[best];forest[best]=2;dist[best]=0;fails++;if(++cuts.miss>12)break;cuts.miss=cuts.miss||1;for(let v=-4;v<=4;v++)for(let u=-4;u<=4;u++){const j=best+v*GW+u;if(j>=0&&j<N&&forest[j])forest[j]=0;}continue;}
      const y=1955+Math.floor(R()*40);lay('traktor',w,y,null,{});const c={x:cx(best),y:cy(best)};
      if(R()<.62){/* a clear-cut at its end: from fresh, with stumps and piles, to young spruce in rows */const r=26+R()*24,cells=[],ph=R()*9;for(let v=-7;v<=7;v++)for(let u=-7;u<=7;u++){const j=best+v*GW+u;if(j<0||j>=N||land[j]!==1||!forest[j]||ownCell(j)||slope(j)>.3)continue;const d=Math.hypot(u,v)*C,a=Math.atan2(v,u);if(d<r*(1+.28*Math.sin(a*2+ph)+.16*Math.sin(a*5+ph*2)))cells.push(j);}if(cells.length>9){cuts.push({x:c.x,y:c.y,cells,age:['fresh','overgrown','young spruce'][Math.floor(R()*3)],year:y+5});for(const j of cells){open[j]=1;forest[j]=0;}things.push({t:'logs',x:c.x+6,y:c.y+4,a:R()*PI,year:y+5});}}
      else things.push({t:'logs',x:c.x,y:c.y,a:R()*PI,year:y});}}
  delete cuts.miss;

  /* ================= hunting towers: over a clearing, back to the trees ================= */
  {const cand=[],hs=lands.map(l=>l.house).filter(Boolean),K=24;for(let i=0;i<N;i++){if(land[i]!==1||open[i]||!forest[i]||slope(i)>.22||ownCell(i)||net[i]||kept(cx(i),cy(i),20))continue;const x=i%GW,y=i/GW|0;let by=0;for(const[a,b]of NB){const j=(y+b)*GW+x+a;if(open[j]&&!ownCell(j))by++;}if(by<2||by>5)continue;
      const see=[],eye=el[i]+4.2;for(let k=0;k<K;k++){const a=k/K*PI*2,ca=Math.cos(a),sa=Math.sin(a);let s=0,top=-9;for(let d=10;d<=150;d+=10){const px=cx(i)+ca*d,py=cy(i)+sa*d,j=at(px,py);if(j<0||land[j]!==1)break;if(!open[j]&&d>10||ownCell(j))break;const g=(el[j]-eye)/d;if(g>=top-.004)s+=d;top=Math.max(top,g);}see.push(s);}
      let best=0,bk=0;for(let k=0;k<K;k++){let s=0;for(let u=-4;u<=4;u++)s+=see[(k+u+K)%K];if(s>best){best=s;bk=k;}}if(best<900)continue;const a=bk/K*PI*2,ca=Math.cos(a),sa=Math.sin(a),q=at(cx(i)-ca*14,cy(i)-sa*14);if(q<0||!forest[q])continue;
      if(hs.some(h=>{const dx=h.x-cx(i),dy=h.y-cy(i),d=Math.hypot(dx,dy);return d<70||d<200&&(dx*ca+dy*sa)/d>.5;}))continue;cand.push({x:cx(i),y:cy(i),a,s:best*PI/K/10*1,h:el[i],sc:best*(1+Math.min(.4,Math.max(0,el[i]-el[at(cx(i)+ca*40,cy(i)+sa*40)]||0)*.08))});}
    cand.sort((a,b)=>b.sc-a.sc);let n=0;for(const c of cand){if(n>=7)break;if(things.some(t=>t.t==='tower'&&D2(t,c)<210))continue;const r=R();things.push({t:'tower',x:c.x,y:c.y,a:c.a,kind:r<.4?'old cabin':r<.75?'pole cabin':'open',sees:Math.round(best0(c)),year:1960+Math.floor(R()*50)});n++;}
    function best0(c){let s=0;for(let k=-4;k<=4;k++){const a=c.a+k/K*PI*2;for(let d=10;d<=150;d+=10){const j=at(c.x+Math.cos(a)*d,c.y+Math.sin(a)*d);if(j<0||land[j]!==1||!open[j]&&d>10||ownCell(j))break;s+=d*10*PI*2/K;}}return s;}}
  /* tractors: a working one at each farm, a rusty one behind an old barn */
  for(const l of lands)if((l.kind==='farm'||l.kind==='stam')&&l.lived)things.push({t:'tractor',x:l.house.x+Math.cos(l.house.a)*16,y:l.house.y+Math.sin(l.house.a)*16,a:R()*6.3,state:'working',year:1955});
  for(const b of things.filter(t=>t.t==='barn'&&t.state!=='sound'))if(R()<.45)things.push({t:'tractor',x:b.x+9,y:b.y-8,a:R()*6.3,state:'rusty',year:1990});

  /* the numbers, in the order the land was carved off */
  /* a dock that grew with its boat may have come into Birka's way: made shorter, or gone, and the boat with it */
  {const clear=d=>{if(!d)return true;for(;d.len>=5;d.len-=3)if(!lane(d.x+Math.cos(d.a)*d.len,d.y+Math.sin(d.a)*d.len,27))return true;return false;};for(const l of lands){if(!clear(l.jetty)){delete l.jetty;delete l.boat;}if(!clear(l.dock))delete l.dock;}for(let i=things.length-1;i>=0;i--)if(things[i].t==='dock'&&!clear(things[i]))things.splice(i,1);
    /* who has a berth at the shared docks: the plots behind the shore */const inl=lands.filter(l=>l.kind==='plot'&&!l.shore),js=commons.filter(q=>q.t==='jetty');for(const q of js)q.boats=0;for(const l of inl){let b=null,bd=1500;for(const q of js){const d=D2(q,l.house);if(d<bd&&q.boats<14){bd=d;b=q;}}if(b&&lmHash(l.id,7,seed)<.75){b.boats++;l.berth=b.nr;}}for(const q of js)q.dock.len=Math.min(30,14+q.boats*1.6);}
  lands.slice(1).sort((a,b)=>a.year-b.year||a.id-b.id).forEach((l,n)=>{l.nr='1:'+(n+2);});
  /* what it does to the island. The lawn is the ground within 16 m of a house, inside its plot */
  let nForest=0,nLand=0,lawn=0,sales=0;for(let i=0;i<N;i++)if(land[i]){nLand++;if(mk[i]===3)nForest++;}
  for(const l of lands)if(l.kind==='plot'){sales+=l.area;}
  /* the home zone (hemfridszon): the lawn and what is private lies round the house, not over the whole plot. By the water a strip is left, 25 m where the house is new */
  for(const l of lands)if(l.house&&l.lived!==false&&(l.kind==='plot'||l.kind==='share')){const r=l.rebuilt?27:l.house.big?24:17,far=l.rebuilt?LM_PASS:6;l.home=[];for(let y=l.house.y-r;y<=l.house.y+r;y+=S)for(let x=l.house.x-r;x<=l.house.x+r;x+=S){const c=oi(x,y),g=at(x,y);if(c<0||own[c]!==l.id||Math.hypot(x-l.house.x,y-l.house.y)>r*(.86+.2*lmHash(c%OW,c/OW|0,seed))||shoreD(x,y)<far)continue;l.home.push(c);if(mk[g]===3)lawn+=S*S;}}
  const len=k=>Math.round(roads.filter(r=>r.k===k).reduce((a,r)=>a+r.len,0)),plots=lands.filter(l=>l.kind==='plot'||l.kind==='share'&&l.house);
  /* the stretches on someone else's plot once more, now that all are sold: a path that was there before the plot goes over it by servitut too */
  for(const r of roads){const me=r.to||r.by;r.over=[];if(!me)continue;let run=null;for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],x=(a.x+b.x)/2,y=(a.y+b.y)/2,l=lands.find(q=>q.poly&&q.id!==me&&D2(q.house,a)<250&&inPoly(q.poly,x,y));if(l){if(!run||run.on!==l.id)r.over.push(run={on:l.id,p:[a]});run.p.push(b);}else run=null;}r.over=r.over.filter(q=>lineLen(q.p)>6);const l=lands.find(q=>q.id===me);if(l&&l.kind==='plot')for(const q of r.over)if(!(l.serv||(l.serv=[])).includes(q.on))l.serv.push(q.on);}
  /* narrow strips of shore left between two plots: there should be none */let strips=0;for(const L of shoreLines)for(let i=0;i<L.pts.length;i++)if(L.sold[i]>0&&!L.sold[step(L,i,1)]){for(let k=2;k<=32;k++){const j=step(L,i,k);if(j<0)break;if(L.sold[j]>0){strips++;break;}if(L.sold[j])break;}}
  const stats={strips,heads:plots.filter(l=>l.head).length,ha:nLand/100,coast:Math.round(coast),plots:plots.length,shore:plots.filter(l=>l.shore).length,villas:plots.filter(l=>l.house.big).length,farms:1+farms.length,shares:1+cutsL.length,commons:commons.length,baths:commons.filter(q=>q.bath).length,shared:commons.filter(q=>q.t==='jetty').length,rebuilt:plots.filter(l=>l.rebuilt).length,extended:plots.filter(l=>l.extended).length,oldOnBest:plots.filter(l=>l.worth>.7&&!l.rebuilt&&!l.extended).length,saunas:plots.filter(l=>l.sauna).length+things.filter(t=>t.t==='dock'&&t.sauna).length,docks:plots.filter(l=>l.jetty).length+plots.filter(l=>l.dock).length+things.filter(t=>t.t==='dock').length,noRoad:plots.filter(l=>l.access!=='road').length,serv:plots.filter(l=>l.serv).length,late:plots.filter(l=>l.year>LM_SHORE_END).length,exempt:plots.filter(l=>l.exempt).length,sold:sales/1e4,lawn:lawn/(nForest*100||1),main:len('main'),grus:len('grus'),infart:len('infart'),traktor:len('traktor'),stig:len('stig'),towers:things.filter(t=>t.t==='tower').length,cuts:cuts.length,barns:barns.length,service};
  return{seed,hab,habName:lmHabName(hab),guard,sd,commons,form,formName:LM_FORM[form],cars,share,lines:cutsL.filter(c=>c.p).map(c=>({p:c.p,year:c.year})),lands,roads,things,cuts:cuts.map(c=>({x:c.x,y:c.y,cells:c.cells,age:c.age,year:c.year})),stats,own,OW,OH,S};}
if(typeof module!=='undefined'&&module.exports)module.exports={lmPlan,lmForm,lmCars,lmHab,lmHabName,lmHash,LM_ROAD,LM_KEEP,LM_SEA};

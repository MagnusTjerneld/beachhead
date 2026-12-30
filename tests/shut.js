// how many roads cannot be driven, before and after the land division; and how near the coastal battery stands to a house
process.env.BH_KUST='1';const L=require('./lib.js');L.seed();const B=L.game(),{GW,GH,CELL,LANDT,cellIdx}=B,[,,a,b,more]=process.argv;
const list=[];for(let s=+a;s<=+b;s++)list.push(s);for(const s of(more||'').split(',').filter(Boolean))list.push(+s);
const open=(g,i)=>g[i]!==4&&g[i]!==5,D=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
/* the way in metres from cell i to cell j by the vehicles' rule (no cutting between two corners), up to max */
const drive=(g,i,j,max)=>{const d=new Map([[i,0]]);let q=[[0,i]];while(q.length){q.sort((u,v)=>u[0]-v[0]);const[c,k]=q.shift();if(k===j)return c;if(c>d.get(k))continue;const x=k%GW,y=k/GW|0;
  for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const n=(y+v)*GW+x+u;if(!open(g,n)||u&&v&&(!open(g,y*GW+x+u)||!open(g,(y+v)*GW+x)))continue;const e=c+(u&&v?14.14:10);if(e<=max&&e<(d.get(n)??1e9)){d.set(n,e);q.push([e,n]);}}}return -1;};
const shut=(g,R)=>{const out=[];for(const r of R){let last=null,ld=0,len=0;const pts=[];for(let i=1;i<r.length;i++){const m=Math.max(1,Math.ceil(D(r[i-1],r[i])/2));for(let k=0;k<m;k++)pts.push({x:r[i-1].x+(r[i].x-r[i-1].x)*k/m,y:r[i-1].y+(r[i].y-r[i-1].y)*k/m});}
  let pp=null;for(const p of pts){if(pp)len+=D(p,pp);pp=p;const c=cellIdx(p.x,p.y);if(!open(g,c))continue;if(last!==null&&c!==last){const m=drive(g,last,c,len-ld+60);if(m<0)out.push(Math.round(p.x)+','+Math.round(p.y));}last=c;ld=len;}}return out;};
let PRE=null;LANDT.before=W=>{if(!PRE)PRE={g:W.grid.slice(),R:W.roads.map(r=>r.map(p=>({x:p.x,y:p.y})))};};
const sum={isles:0,before:0,mainAfter:0,laneAfter:0,islesMain:0,islesLane:0,bat:0,batNear:0};
for(const s of list){PRE=null;try{B.newGame(s);}catch(e){console.log('ERR',s,e.message);continue;}const W=B.W,g=W.baseGrid;const b0=shut(PRE.g,PRE.R),m=shut(g,W.roads),l=shut(g,W.lanes);
  sum.isles++;sum.before+=b0.length;sum.mainAfter+=m.length;sum.laneAfter+=l.length;if(m.length)sum.islesMain++;if(l.length)sum.islesLane++;
  const k=B.G.enemies.find(e=>e.kind==='kust');let kd=null;if(k){sum.bat++;kd=Math.min(...[...W.decor.villas,...W.decor.cabins,...W.decor.sheds].map(q=>D(q,k)));if(kd<35)sum.batNear++;}
  console.log('ISLE',s,'before',b0.length,'roads',m.length,m.join(' '),'lanes',l.length,l.join(' '),kd===null?'':'battery to house '+kd.toFixed(0)+' m');
  if(s===8042){for(const[n,q]of[['before',PRE.g],['after',g]]){console.log('GRID '+n);for(let y=112;y<126;y++){let t='';for(let x=126;x<146;x++)t+=q[y*GW+x];console.log('GRID '+y+' '+t);}}console.log('LABELS',JSON.stringify((W.labels||[]).filter(z=>D(z,{x:1345,y:1185})<120)));
    for(const r of PRE.R)for(const p of r)if(D(p,{x:1345,y:1185})<30){console.log('OLDROAD',Math.round(p.x),Math.round(p.y));}}}
console.log('SUM',JSON.stringify(sum));

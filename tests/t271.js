// Issue 354 (Magnus 29 Dec): the farms of a divided island in play. What stands on the yard gives cover from the air and stands in an aircraft's way, burns when it is hit and only once, a tractor burns with its shed,
// a fence is driven down by a vehicle and not by a man, the salvage buildings keep their worth and strength in their new shapes, and a machine is seated on a slope with every wheel on it.
const L=require('./lib.js');L.seed();const{ok,done}=L.head(),B=L.game(),{FARM,CELL,GW,cellIdx,heightAt,LANT}=B;LANT.on=1;
/* the first islands with a farm of each kind */
const isle=want=>{for(const s of[1234,2024,9052,1,2,3,4,5,6,7,8,9,10,11,12]){B.newGame(s);const W=B.W,F=(W.decor.farm)||[];if(!W.landWhy&&want(F,W))return{s,W,G:B.G,F};}return null;};
let I=isle((F,W)=>F.some(q=>q.k==='red')&&F.some(q=>q.k==='gard')&&W.structs.some(q=>q.form==='ladugard'));ok(!!I,'an island with a tractor, a fence and a salvage shed that is a cowshed'+(I?' ('+I.s+')':''));
if(I){const{W,G,F}=I,i=F.findIndex(q=>q.k==='red'),q=F[i];
  ok(B.coverAt(q.x,q.y)&&B.coverAt(q.x+CELL,q.y),'a tractor is cover, and so are the squares beside it');ok(B.canopyTop(...(z=>[z.x,z.y])(F.find(q=>q.k==='silo')||W.structs.find(q=>q.form==='ladugard')))>6,'aircraft fly over what is high');
  const n0=G.fires.length;B.decorHit(q.x,q.y,4);ok(B.fmGone(i)&&G.ddead.f[i]===G.time&&G.fires.slice(n0).some(f=>f.x===q.x&&f.y===q.y),'a tractor that is hit burns');const n1=G.fires.length;B.decorHit(q.x,q.y,4);ok(G.fires.length===n1,'and only once');
  const k=F.findIndex((q,i)=>q.k==='gard'&&!B.fmGone(i)),f=F[k],drive=u=>{const was=G.units;G.units=[u];for(const e of G.enemies)e._d=e.dead,e.dead=true;B.farmTick(.3);G.units=was;for(const e of G.enemies){e.dead=e._d;delete e._d;}};
  drive({kind:'mus',x:f.x,y:f.y});ok(!B.fmGone(k),'MUS goes past a fence');drive({kind:'drone',air:true,x:f.x,y:f.y});ok(!B.fmGone(k),'and an aircraft over it');drive({kind:'tank',x:f.x,y:f.y});ok(B.fmGone(k)&&G.ddead.f[k]<0,'VARG drives it down');
  const c=G.structs.find(s=>s.form==='ladugard'),v=B.STRUCT.shed;ok(c.kind==='shed'&&c.maxhp===v.hp&&c.value>0,'the cowshed that carries salvage is as strong as the barn it replaces, with its worth ('+c.value+')');const nf=G.fires.length;B.killStruct(c,null,'shot');ok(c.burnt===G.time&&G.fires[nf].k==='l','and burns like it');}
I=isle((F,W)=>F.some(q=>q.k==='grey'));ok(!!I,'an island with a tractor in a shed'+(I?' ('+I.s+')':''));
if(I){const{W,G,F}=I,i=F.findIndex(q=>q.k==='grey'),q=F[i];if(q.in[0]==='f')B.fmHit(+q.in.slice(1));else B.killStruct(G.structs.find(s=>s.id===q.in),null,'shot');ok(B.fmGone(i),'the tractor burns with its shed');}
/* seated on slopes of every direction: plane ground, so nothing may be off it at all */
{let worst=0;for(const k of['red','grey','trailer','bales','rake'])for(let n=0;n<24;n++){const a=n*.7,gx=.18*Math.cos(n),gy=.18*Math.sin(n*1.7),H=(x,y)=>3+x*gx+y*gy,q=B.fmSeat({k,x:40,y:60,a},H);worst=Math.max(worst,B.fmGap(q,H));}ok(worst<.02,'on a slope every wheel is on the ground (at most '+worst.toFixed(3)+' m off)');}
done();

// Code review 19 dec. Issue 262: the oil depot's office (16 x 8 m) and loading canopy (20 x 9 m) stood in 3D only: mkOilWorks chose the office's
// spot while drawing, the canopy 24 m beside it without any check, and the simulation knew of neither (vehicles drove through, trees and cabins
// stood inside). Now scenSetup chooses the spot (oilOffice) with both footprints on open land, shuts their cells like the pump house's and clears
// trees and cabins there. Strömmen och cisternerna (ö 3100).
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
const check=lbl=>{const G=B.G,W=B.WORLD,sit=G.scen&&G.scen.sites,o=sit&&sit.office;
  ok(!!o,lbl+': the depot has its office'+(o?' at '+Math.round(o.x)+','+Math.round(o.y):''));if(!o)return null;
  for(const k of[0,1]){const R=B.oilOfficeRect(o,k),nm=k?'the canopy':'the office',inR=(x,y,m)=>{const dx=x-R.x,dy=y-R.y;return Math.abs(dx*R.ux+dy*R.uy)<=R.hl+m&&Math.abs(-dx*R.uy+dy*R.ux)<=R.hd+m;};
    let lo=1e9,hi=-1e9,wet=0,open=0,n=0;
    for(let s=-R.hl;s<=R.hl+.01;s+=R.hl/8)for(let t=-R.hd;t<=R.hd+.01;t+=R.hd/4){const x=R.x+R.ux*s-R.uy*t,y=R.y+R.uy*s+R.ux*t,h=B.heightAt(x,y);n++;if(h<.2)wet++;lo=Math.min(lo,h);hi=Math.max(hi,h);
      if(B.passLand(B.cellIdx(x,y)))open++;}
    ok(wet===0,lbl+': '+nm+' stands on land at all '+n+' points under it');
    ok(hi-lo<=B.OIL_OFFICE.slope+.01,lbl+': '+nm+'\'s ground varies '+(hi-lo).toFixed(1)+' m, at most '+B.OIL_OFFICE.slope);
    ok(open===0,lbl+': no vehicle can drive into '+nm+' ('+open+' of '+n+' points on open cells)');
    const tr=(W.trees||[]).filter(t=>inR(t.x,t.y,1)).length,D=W.decor||{},hs=['cabins','sheds'].reduce((a,q)=>a+(D[q]||[]).filter(h=>inR(h.x,h.y,6)).length,0);
    ok(tr===0&&hs===0,lbl+': no tree and no cabin stands in '+nm+' ('+tr+' trees, '+hs+' houses)');}
  return o;};
B.newGame(1,'auto',{scen:'stroemmen'});const o1=check('first start');
B.newGame(1,'auto',{scen:'stroemmen'});const o2=check('started again on the same island');
ok(o1&&o2&&o1.x===o2.x&&o1.y===o2.y&&o1.a===o2.a,'the spot is the same both times');
/* issue 306: the chart draws both where the simulation has them (a filled office, the canopy as an outline); before, only the pipes and the jetty */
{const paths=[];let cur=[];const ctx=new Proxy({},{get:(t,p)=>p==='beginPath'?()=>{cur=[];}:p==='moveTo'||p==='lineTo'?(x,y)=>{cur.push({x,y});}:p==='fill'||p==='stroke'?()=>{paths.push({how:p,pts:cur.slice()});}
    :p==='measureText'?()=>({width:0}):p==='createLinearGradient'||p==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
  B.scenChart(ctx,1);
  for(const k of[0,1]){const R=B.oilOfficeRect(o2,k),hit=paths.find(q=>q.pts.length===4&&q.pts.every(p=>Math.abs(Math.hypot(p.x-R.x,p.y-R.y)-Math.hypot(R.hl,R.hd))<.01));
    ok(!!hit&&hit.how===(k?'stroke':'fill'),'the chart draws '+(k?'the canopy as an outline':'the office filled')+' where it stands'+(hit?' ('+hit.how+')':''));}}
done();

// Magnus 23 Dec (ö 5132): roads ran along the side of the cliff, since the closed coast is sloped to granite after the roads are laid. The ground
// under the roads and farm lanes now keeps its shelf (ROAD_KEEP), no road leans more than 8 degrees from left to right (levelRoads), and a ridge no longer leaves one lone high vertex standing as a spike.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),deg=t=>Math.atan(t)*180/Math.PI;
for(const s of[5132,1490,3250,4204]){B.newGame(s);const W=B.W,h=B.heightAt;let most=0,len=0,lean=0,hall=0;
  for(const r of[...W.roads,...W.lanes])for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],l=Math.hypot(b.x-a.x,b.y-a.y);if(l<.5)continue;const n=Math.max(1,Math.round(l/5)),ux=(b.x-a.x)/l,uy=(b.y-a.y)/l;
    for(let q=0;q<n;q++){const t=(q+.5)/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;if(h(x,y)<1)continue;/* the road's end down in the water on the landing beach */const A=deg(Math.abs(h(x-uy*4,y+ux*4)-h(x+uy*4,y-ux*4))/8);len+=l/n;if(A>8.5)lean+=l/n;most=Math.max(most,A);}}
  for(const v of W.hall)hall+=v;const nx=W.SX+1;let spikes=0;
  for(let j=1;j<W.SY;j++)for(let i=1;i<W.SX;i++){const k=j*nx+i;let m=-1e9;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)if(x||y)m=Math.max(m,W.ev[k+y*nx+x]);if(W.ev[k]-m>3.01)spikes++;}
  ok(lean<1&&len>2000,'ö '+s+': the roads lie level across ('+Math.round(lean)+' of '+Math.round(len)+' m above the beach lean over 8 degrees, at most '+most.toFixed(0)+')');
  ok(hall>300,'ö '+s+': the coast still slopes as granite ('+hall+' points)');ok(!spikes,'ö '+s+': no lone spikes ('+spikes+')');}
done();

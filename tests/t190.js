// Code review 19 dec. Issue 224: HÖK pick landing places HOKLAND.gap (10 m) apart, but the push that keeps flying HÖK HOK_SEP (14 m) apart
// took landed ones too, so two that set down 10 m apart slid 2 m each to the side without landWhy being asked again. Landed HÖK are not pushed.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),SEP=+L.source().match(/const HOK_SEP=([\d.]+)/)[1];
B.newGame(7341);const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.enemies=[];G.units=[];G.known.fill(1);G.knownV++;G.ctrl=null;
const x0=B.CARRIER.x,y0=B.CARRIER.y;
// a level open place on land
let P=null;for(let r=200;r<1500&&!P;r+=20)for(let a=0;a<6.28&&!P;a+=.2){const x=x0+Math.cos(a)*r,y=y0+Math.sin(a)*r;const h=B.makeUnit('drone',x,y);if(!B.landWhy(h,x,y)&&!B.landWhy(h,x+B.HOKLAND.gap,y))P={x,y};}
ok(!!P,'an open place for two HÖK '+B.HOKLAND.gap+' m apart');
const put=(x,y)=>{const u=B.makeUnit('drone',x,y);u.landed=true;u.landT=0;u.orders=[{type:'land',x,y,post:'def'}];u.alt=0;G.units.push(u);return u;};
const a=put(P.x,P.y),b=put(P.x+B.HOKLAND.gap,P.y);
for(let i=0;i<20;i++)B.step(.05);
const d=Math.hypot(a.x-b.x,a.y-b.y);
ok(a.landed&&b.landed,'both still down');
ok(Math.abs(d-B.HOKLAND.gap)<.01&&Math.hypot(a.x-P.x,a.y-P.y)<.01,'and where they set down, '+d.toFixed(2)+' m apart (the push to '+SEP+' m leaves them be)');
// flying ones are still kept apart
const c=B.makeUnit('drone',P.x,P.y+40),e=B.makeUnit('drone',P.x+5,P.y+40);c.alt=e.alt=40;G.units.push(c,e);B.step(.05);
ok(Math.hypot(c.x-e.x,c.y-e.y)>=SEP-.01,'two flying HÖK 5 m apart are pushed to '+SEP+' m ('+Math.hypot(c.x-e.x,c.y-e.y).toFixed(1)+')');
done();

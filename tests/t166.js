// Code review 19 dec. Issue 272: an order to a named unit, or to a group, does not reach a unit outside the net (issue 203). callIn took
// a named unit (who) without trying heard, callCands offered units outside the net, and setFollowMe gave the follow order to the whole
// group. The wheel's Observera, Hämta besättningen, Lämna lasten här and the × in the order list go through noContact too, but they live in
// the DOM part of the game and are not reached headless.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH;let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
B.newGame(1185);const G=B.G;G.running=true;G.netAll=false;G.mines=[];G.units=[];G.enemies=[];G.krokAuto=false;
const put=(k,x,y)=>{const u=B.makeUnit(k,x,y);G.units.push(u);return u;};
// a point on land in the net and one on land well outside it
let pin=null,pout=null;
for(let y=20;y<2200-20&&!(pin&&pout);y+=20)for(let x=20;x<2200-20;x+=20){if(!B.passLand(B.cellIdx(x,y)))continue;
  const n=B.inNet(x,y);if(n&&!pin&&B.inNet(x+40,y)&&B.inNet(x-40,y))pin={x,y};
  if(!n&&!pout&&!B.inNet(x+80,y)&&!B.inNet(x-80,y)&&!B.inNet(x,y+80)&&!B.inNet(x,y-80))pout={x,y};}
ok(!!pin&&!!pout,'found land in the net and outside it');
if(pin&&pout){
  const tp={world:{x:pin.x+30,y:pin.y}};
  const b1=put('eng',pin.x,pin.y),b2=put('eng',pout.x,pout.y);
  ok(B.inNet(b1.x,b1.y)&&!B.inNet(b2.x,b2.y),'one BÄVER in the net, one outside');
  const cs=B.callCands('eng',tp);ok(cs.includes(b1)&&!cs.includes(b2),'the wheel offers only the BÄVER in the net');
  const r=B.callIn('eng',tp,false,b2);
  ok(r===false&&!b2.orders.length,'callIn with the BÄVER outside the net named gives it no order');
  ok(!b1.orders.length,'and does not send the other one in its place');
  ok(G.log.some(l=>/Ingen radiokontakt med /.test(l.text)&&l.text.includes(b2.name)),'the log says there is no contact');
  ok(B.callIn('eng',tp,false,b1)===true&&b1.orders.length>0,'the one in the net named takes the order');

  // a named HÖK on its way home gives way to one that can go
  const h1=put('drone',pin.x,pin.y+20),h2=put('drone',pin.x+10,pin.y+20);h1.rtb=true;
  B.callIn('air',tp,false,h1);
  ok(!h1.orders.length&&h2.orders.length>0,'a named HÖK on its way home is not sent, another HÖK is');

  // G: the group follows the driven unit, but not the one outside the net
  const v1=put('tank',pin.x,pin.y+40),v2=put('tank',pout.x+10,pout.y),v3=put('tank',pin.x+10,pin.y+40);
  G.wings={};G.ctrlSel=[v1.id,v2.id,v3.id];G.ctrl=v1.id;
  B.setFollowMe(true);
  ok(v3.orders[0]&&v3.orders[0].type==='follow','the VARG in the net follows');
  ok(!v2.orders.length,'the VARG outside the net gets no follow order');
  B.setFollowMe(false);
  // a group all outside the net: no order, and no follow-me state left on
  G.ctrlSel=[v1.id,v2.id];G.followMe=false;B.setFollowMe(true);
  ok(!G.followMe&&!v2.orders.length,'with only units outside the net nothing follows');}
console.log(fail?'FAILED '+fail:'all passed');process.exit(fail?1:0);

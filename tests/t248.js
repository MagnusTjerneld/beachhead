// Issue 323 (21 Dec): GÄDDA chooses its firing spot at most range-10 m from the target and renews it every 4 s, but kept the old spot
// when the new one lay within 15 m of it. A target that drifted a little after the choice left the kept spot just out of reach: the
// boat lay "I skjutläge" 263 m from an anti-tank team and never fired. Now a spot out of reach is given up.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
B.newGame(2024);const G=B.G;G.running=true;G.netAll=true;G.mines=[];G.enemies=[];G.units=[];
const C=B.CARRIER,R=B.TYPES.gadda.range;
// a bunker on land near the shore that the boat can reach from the water, out of every other enemy's reach (there are none)
let T=null;for(let r=200;r<1100&&!T;r+=20)for(let a=0;a<6.28&&!T;a+=.2){const x=1100+Math.cos(a)*r,y=1100+Math.sin(a)*r;
  if(B.W.grid[B.cellIdx(x,y)]<B.BEACH||B.elevAt(x,y,B.W.seed,B.W.V)<2)continue;const sp=B.gaddaSpot({x:C.x,y:C.y,range:R},x,y);if(sp&&!sp.n&&Math.hypot(sp.x-x,sp.y-y)>R-40)T={x,y,sp};}
ok(!!T,'found a bunker on the shore within reach of the water');
(()=>{if(!T)return;const e=B.makeEnemy({id:'XA',kind:'turret',x:T.x,y:T.y});e.seen=true;e.hp=e.maxhp=1e6;G.enemies.push(e);
  // the boat lies on a spot kept from before, past the reach (the bunker drifted after the choice), the spot due for renewal
  //   (searched for: water just past the reach where the spot renewed from it lies within 15 m, so the old rule kept it)
  let P=null;for(let a=0;a<6.28&&!P;a+=.01)for(const D of[261,262,263,264,265]){const q={x:T.x+Math.cos(a)*D,y:T.y+Math.sin(a)*D};if(!B.seaPass(B.cellIdx(q.x,q.y)))continue;
    const s=B.gaddaSpot({x:q.x,y:q.y,range:R},T.x,T.y);if(s&&!s.n&&Math.hypot(s.x-q.x,s.y-q.y)<=15){P=q;break;}}
  ok(!!P,'found water past the reach where the renewed spot lies within 15 m');if(!P){done();return;}
  const u=B.makeUnit('gadda',P.x,P.y);u.heading=Math.atan2(T.y-P.y,T.x-P.x);u.lift=1;u.ammo=4;G.units.push(u);
  const g=B.makeUnit('scout',T.x,T.y);B.setHigh(g,true,true);G.units.push(g);/* a high GETING over it paints it */
  B.giveOrder(u,{type:'attack',enemy:e,post:'off'},false);const o=u.orders[0];o.fp={x:P.x,y:P.y};o.fpE={x:T.x,y:T.y};o.fpT=0;
  let fired=false;for(let t=0;t<30&&!fired;t+=.05){B.step(.05);if(u.ammo<4)fired=true;}
  ok(fired,'the boat fires within 30 s ('+Math.round(Math.hypot(e.x-u.x,e.y-u.y))+' m from the bunker, state "'+u.state+'")');})();
ok(/Math\.hypot\(o\.fp\.x-tx,o\.fp\.y-ty\)>u\.range-2/.test(src),'the spot renewal gives up a spot out of reach');
done();

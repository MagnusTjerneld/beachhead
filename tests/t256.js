// Issue 331 (Magnus 23 dec: "if we believe it is alive, we should be able to order an attack"): an enemy that died where none of ours saw it
// is alive to the player until the place is seen. It can be ordered attacked, at the place the chart has it, by every kind of unit and by a
// group; an attack order it had stands when it dies; and the order ends when the place is seen, also by the attacker itself out of contact.
// What a unit picks as a target by itself is unchanged, and nothing fires at it.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
const run=sec=>{const n=Math.round(sec/.05);for(let i=0;i<n;i++)B.step(.05);};
let G;
function fresh(){B.newGame(5756);G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.enemies=[];G.krokAuto=false;B.LOS.on=false;for(const r of G.relays)r.captured=false;}
const land=(x,y)=>B.passLand(B.cellIdx(x,y));
function spot(){for(let i=0;i<5000;i++){const x=600+Math.random()*1000,y=600+Math.random()*1000;if([0,60,200,300,400].every(d=>land(x-d,y))&&!G.relays.some(r=>Math.hypot(r.x-x,r.y-y)<200))return{x,y};}throw new Error('no place found');}
const foe=(id,kind,x,y,lx=x)=>{const e=B.makeEnemy({id,kind,x,y});G.enemies.push(e);e.seen=true;e.lx=lx;e.ly=y;e.lhp=e.hp;e.shown=false;return e;};
const unit=(kind,x,y,id)=>{const u=B.makeUnit(kind,x,y);u.id=id;G.units.push(u);return u;};
const att=(u,e)=>u.orders.some(o=>o.type==='attack'&&o.enemy===e);

// 1. the order stands when the target dies unseen, the place stays the chart's, and it ends when the attacker sees the place
fresh();
{const p=spot(),e=foe('T9','turret',p.x,p.y),v=unit('tank',p.x-400,p.y,'V1');
  B.giveOrder(v,{type:'attack',enemy:e,post:'off'},false);run(.5);ok(att(v,e),'(the VARG has its attack order)');
  B.killEnemy(e,null);run(1);ok(att(v,e)&&!B.foeDead(e),'the target dies unseen: the order stands');
  ok(v.state.includes('T9')||/Anfall|ställning/i.test(v.state),'and its card says so ('+v.state+')');
  let shots=0;for(let i=0;i<20*120&&!e.knownDead;i++){B.step(.05);if(v.target===e)shots++;}
  ok(e.knownDead,'it drives there and sees the place ('+Math.round(Math.hypot(v.x-p.x,v.y-p.y))+' m away)');
  run(.2);ok(!att(v,e)&&!shots,'then the order is over, and it never aimed at it');}

// 2. ordered after the death: each kind, alone
fresh();
{const p=spot(),e=foe('T7','turret',p.x,p.y);B.killEnemy(e,null);
  for(const k of['tank','drone','gadda']){const u=unit(k,p.x-400,p.y,k);G.units=[u];const o=B.defaultOrder(u,{enemy:e},'def');ok(o&&o.type==='attack'&&o.enemy===e,k+': a click on it is an attack order');}
  const s=unit('scout',p.x-400,p.y,'G1'),o=B.defaultOrder(s,{enemy:e},'def');ok(o&&o.type==='obs','GETING is sent to look at it');
  ok(B.pkLive({enemy:e}),"a wing's order on it is still one to take up");
  B.deadKnown(e);ok(B.foeDead(e)&&!B.pkLive({enemy:e})&&(B.defaultOrder(G.units[0],{enemy:e},'def')||{}).type!=='attack','known dead: no attack order');}

// 3. a group order, on one that moved after it was last seen: they go to the place the chart has, not to where it died
fresh();
{const p=spot(),e=foe('P3','light',p.x,p.y,p.x-200);B.killEnemy(e,null);ok(e.lx===p.x-200,'the place given is the last reported one');
  const a=unit('tank',p.x-400,p.y,'V1'),b=unit('tank',p.x-400,p.y+12,'V2');B.groupOrder({enemy:e,us:[a,b],force:true},false);ok(att(a,e)&&att(b,e),'both VARG take the order');
  B.deadKnown(e);ok(e.lx===p.x,'when the death is known the place is where it died');run(.2);ok(!att(a,e)&&!att(b,e),'and both orders end');}

// 4. the one that kills it out of contact knows by itself, though the chart does not
fresh();
{const p=spot(),e=foe('T5','turret',p.x,p.y),v=unit('tank',p.x-60,p.y,'V1');B.killEnemy(e,v);
  ok(!B.foeDead(e)&&B.tgtGone(v,e),'60 m away it sees that the target is gone');const w=unit('tank',p.x-400,p.y,'V2');ok(!B.tgtGone(w,e),'one 400 m away does not');}

// 5. never seen and dead unseen: nothing to attack
fresh();
{const p=spot(),e=foe('I6','inf',p.x,p.y);e.seen=false;B.killEnemy(e,null);ok(B.foeDead(e),'one never seen cannot be picked when it dies');}

// 6. the pick on the chart and in 3D (declared after the headless game stops, so read from the source) asks the same
ok(/for\(const e of G\.enemies\)\{if\(foeDead\(e\)\|\|!e\.seen\)continue;const d=near\(e\.lx,e\.ly/.test(src),'pick finds it at its mark');
ok(!/pk\.enemy\.dead|o\.enemy\.dead|spotFor\.dead/.test(src),'no order or label asks for the death itself');
done();

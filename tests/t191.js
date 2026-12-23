// Code review 19 dec. Issue 223: the ramps fold up before Birka leaves the beach, once nobody is on them. The check took flying units too, so a
// HÖK or GETING over the bow ramp held her; and one with an order standing still on the ramp held her for good without a word. Now what is
// aloft does not count, and after RAMP_SAY s the log says who stands on the ramp, once.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
const G=()=>B.G,run=s=>{for(let i=0;i<s*20;i++)B.step(.05);};
const until=(f,s)=>{for(let i=0;i<s*20;i++){if(f())return G().time;B.step(.05);}return f()?G().time:null;};
const pt=(lat,fwd)=>{const f={x:Math.cos(B.CARRIER.a),y:Math.sin(B.CARRIER.a)};return{x:B.CARRIER.x-f.y*lat+f.x*fwd,y:B.CARRIER.y+f.x*lat+f.y*fwd};};
B.newGame(9949);G().running=true;G().netAll=true;for(const e of G().enemies)e.dead=true;
ok(B.beachGo(true)&&until(()=>G().beach.st==='on'&&G().ramp.bow>=1&&G().ramp.side>=1,240)!=null,'Birka lies on the beach on ö 9949');
// a GETING hovering over the bow ramp, with an order
const s=B.makeUnit('scout',0,0);G().units.push(s);{const p=pt(0,-50);s.x=p.x;s.y=p.y;s.alt=30;s.speed=0;s.orders=[{type:'move',x:p.x+200,y:p.y,post:'def'}];}
B.beachGo(false);let t=until(()=>G().beach.ph==='run',15);
ok(t!=null,'a GETING flying over the ramp does not hold her ('+(t==null?'still '+G().beach.ph:'she leaves')+')');
until(()=>G().beach.st==='anchor',300);s.dead=true;
// a VARG with an order standing still on the ramp: she waits, and the log says who
ok(B.beachGo(true)&&until(()=>G().beach.st==='on'&&G().ramp.bow>=1&&G().ramp.side>=1,240)!=null,'back on the beach');
const m=B.makeUnit('tank',0,0);G().units.push(m);{const p=pt(0,-50);m.x=p.x;m.y=p.y;m.speed=0;m.orders=[{type:'move',x:p.x+300,y:p.y,post:'def'}];}
const n0=G().log.length;B.beachGo(false);run(12);
const said=G().log.slice(0,G().log.length-n0).filter(l=>/kan inte fälla upp ramperna/.test(l.text||''));
ok(G().beach.ph==='ramp','a VARG with an order on the ramp still holds her');
ok(said.length===1&&said[0].text.indexOf(m.name)>=0,'the log says once who stands there: '+(said[0]?said[0].text:'nothing'));
done();

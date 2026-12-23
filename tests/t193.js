// Code review 19 dec. Issue 234: fireAt and gaddaFire hold the next shot when what is already on its way to the target is enough, but they
// counted it without the directed armour (armorF, issue 190) that resolveShot applies. Against a tank from behind (x1.5) one shot too many
// went; from the front (x0.6) the next was held a flight time in vain. Now all three use hitDmg(f,t).
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
B.newGame(2024);const G=B.G;G.fx=[];
const e=B.makeEnemy({id:'XA',kind:'tank',x:1000,y:1000});e.hd=0;G.enemies.push(e);/* facing +x */
const boat=(x)=>{const u=B.makeUnit('gadda',x,1000);u.lift=1;u.cd=0;u.ammo=4;return u;};
const inflight=(a,dmg)=>{G.fx=[{k:'shot',done:false,side:'f',tg:e,ws:'gadda',w:'gadda',dmg,a,t:0,ttl:9}];};
const H=e.hp;
// from behind: a robot on its way that does H/1.2 before armour does 1.25 H with it, enough
{const u=boat(800);inflight(u,H/1.2);ok(B.armorF(e,u)>1,'from behind the tank\'s armour is x'+B.armorF(e,u));
  ok(B.gaddaFire(u,e)===false&&u.ammo===4,'from behind: the robot on its way is enough, no second one');}
// from the front: H*1.2 before armour is 0.72 H with it, not enough
{const u=boat(1200);inflight(u,H*1.2);ok(B.armorF(e,u)<1,'from the front x'+B.armorF(e,u));
  ok(B.gaddaFire(u,e)===true&&u.ammo===3,'from the front: the one on its way is not enough, the next goes');}
ok(/const hitDmg=\(f,t\)=>/.test(src)&&(src.match(/hitDmg\(f,/g)||[]).length>=3,'resolveShot, fireAt and gaddaFire share hitDmg');
done();

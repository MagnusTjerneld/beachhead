// Issue 324 (22 Dec): a cottage that has been hit burns down and shrinks to a stump, but its fire was given the house's height over the
// sea on top of the ground's, so it burned that far up in the air and the house seemed to sink through the ground for no reason. A
// fire's h is the height above the ground: villas, cottages and boathouses burn where they stand.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head();
const n={villas:0,cabins:0,sheds:0};let worst=0,high=0;
for(const s of[9822,3410,1234,2024,7313,5555,4711,2915]){/* the two islands the bug was seen on, and more only until a boathouse has been hit: not every island has one */if(s!==9822&&s!==3410&&n.sheds)break;B.newGame(s);const G=B.G,D=B.W.decor;
  for(const k in n)for(const h of D[k]||[]){const c=G.fires.length;B.decorHit(h.x,h.y,4);
    const f=G.fires.slice(c).find(q=>q.x===h.x&&q.y===h.y);if(!f)continue;n[k]++;worst=Math.max(worst,Math.abs(f.h));if(h.h>5)high++;}}
ok(n.villas&&n.cabins&&n.sheds,'villas, cottages and boathouses catch fire when hit ('+JSON.stringify(n)+')');
ok(high>0,'some of them stand more than 5 m over the sea ('+high+')');
ok(worst<3,'every fire burns at its house, at most 3 m above the ground ('+worst.toFixed(1)+' m)');
done();

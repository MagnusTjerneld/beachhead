// Issue 217: the first placing of the masts counted Birka, R1 and (as a fallback) the harbour as sources of the net, but the chain at the end
// of the plan (issue 162) counts Birka alone, so it moved, bridged or dropped what the placing had put out of its reach. Now netReach0 uses the
// chain's rule (Birka's net, and masts placed before that are reached that way); R1, the harbour and any mast are only the fallback for a zone
// where no spot is reached so. On the 45 islands of t123: moved 82 masts before, 52 after; bridged 27 and 28; dropped 11 and 8. A dropped
// mast that leaves its zone without one is noted in W.mastsBare.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
const a=src.indexOf('const netReach0=(p,wide)=>'),line=src.slice(a,src.indexOf('\n',src.indexOf('\n',a)+1));
ok(a>0&&/netHops\(\)/.test(line)&&/!!wide&&\(Math\.hypot\(p\.x-relays\[0\]\.x/.test(line),'netReach0 reaches from Birka and the reached masts, R1 only in the fallback');
let moved=0,bad=[];for(const s of[5080,696,2614,3573]){B.newGame(s);const W=B.WORLD;moved+=W.mastsMoved;if(!Array.isArray(W.mastsBare)&&W.mastsDropped)bad.push(s);}
ok(moved<=10,'on ö 5080, 696, 2614 and 3573 the chain moves '+moved+' masts (20 before)');
B.newGame(2547);ok(B.WORLD.mastsDropped>0&&Array.isArray(B.WORLD.mastsBare),'ö 2547 drops '+B.WORLD.mastsDropped+' and notes the zones left without one ('+(B.WORLD.mastsBare||[]).join(',')+')');
done();

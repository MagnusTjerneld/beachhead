// Code review 19 dec. Issue 263: buildStatic emptied R3.dyn but not R3.ropes, so after the 3D was rebuilt in the middle of a tow (a restored
// WebGL context, another doctrine on the same island) towRopes found the old line in its map, moved it and never put it back in the scene.
// Here the game's own towRopes draws a rope, buildStatic's clearing lines (cut from its source) empty the scene, and the next towRopes must
// put a line back in R3.dyn.
const THREE=require('three'),L=require('./lib.js');L.seed();const {ok,done}=L.head();
const M=L.models(THREE,'towRopes,newGame,getG:()=>G',{extra:['towRopes']});
const doc=global.document;delete global.document;M.newGame(2024);global.document=doc;
const G=M.getG(),u=G.units.find(v=>!v.dead);
G.wrecks.push({id:'W_t198',kind:'crate',x:u.x+12,y:u.y,rot:0,tow:u.id});
const R3={dyn:new THREE.Group(),units:new Map(),enemies:new Map(),wrecks:new Map(),relays:new Map(),fx:new Map(),kroks:new Map(),structs:new Map(),parts:[]};M.setR3(R3);
M.towRopes();const L1=R3.ropes&&R3.ropes.get('W_t198');
ok(L1&&L1.parent===R3.dyn,'towRopes draws the rope in R3.dyn');
// the clearing at the head of buildStatic, as it stands in the game
const src=L.source(),a=src.indexOf('\nfunction buildStatic('),b=src.indexOf('R3.route=null;',a),clr=src.slice(src.indexOf('for(const m of[R3.units',a),b);
ok(a>0&&b>a&&clr.length>40,'buildStatic\'s clearing lines are found');
new Function('R3',clr)(R3);
ok(R3.dyn.children.length===0,'the clearing empties R3.dyn');
M.towRopes();const L2=R3.ropes&&R3.ropes.get('W_t198');
ok(L2&&L2.parent===R3.dyn,'after the rebuild the next towRopes puts a rope back in the scene');
done();

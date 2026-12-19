// Code review 19 dec. Issue 260: a HÖK shot down falls as her burnt model (wreckFall), and the wreck's contact shadow, a dark disc about 9 x 7 m
// that mkWreckMesh puts in the wreck's group, turned and fell with it through the air. Now the disc is hidden while she falls and shown again
// when she lies on the ground. The wreck is built with the game's own model code (tests/lib.js), on ö 2024 in the air over land.
const THREE=require('three'),L=require('./lib.js');L.seed();const {ok,done}=L.head();
const M=L.models(THREE,'mkWreckMesh,wreckFall,newGame,getG:()=>G',{extra:['mkWreckMesh','wreckFall','charred']});
const doc=global.document;delete global.document;/* headless: no chart picture while the island is built */
global.CHAR_M=null;global.CHAR_M2=null;global.fP=()=>{};global.fxGroundHit=()=>{};/* the fire and the dust are not looked at here */
M.setR3({lampMat:new THREE.MeshLambertMaterial(),winMat:new THREE.MeshLambertMaterial()});
M.newGame(2024);global.document=doc;const G=M.getG(),u=G.units.find(q=>q.kind==='drone')||G.units[0],x=G.relays[0].x,y=G.relays[0].y;
G.time=100;const w={x,y,rot:.3,own:true,kind:'drone',fall:{x,y,h:60,vx:0,vy:0,T:3,t0:G.time,hd:0}};
const m=M.mkWreckMesh(w),B=m.userData.blob;
ok(B&&B.isMesh,'the wreck of a HÖK has its contact shadow (userData.blob)');
const seen=[];for(const t of[.2,1,2,2.9]){G.time=100+t;M.wreckFall(m,w,.05);seen.push(B.visible);}
ok(m.userData.falls&&seen.every(v=>v===false),'while she falls the shadow is hidden ('+seen.join(', ')+')');
G.time=104;M.wreckFall(m,w,.05);
ok(m.userData.down&&B.visible===true,'once she lies on the ground it is shown again');
done();

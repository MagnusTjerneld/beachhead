// Code review 19 dec. Issue 261: mkIslets kept every holm's meshes in o._pm and never emptied it, and buildStatic runs again on the same WORLD
// (the same island with another doctrine, a restored WebGL context), so mkFoamRings cut the foam rings of every build on top of each other.
// Here the islets of ö 2024 are built twice with the game's own model code (tests/lib.js): o._pm holds the last build's meshes only.
const THREE=require('three'),L=require('./lib.js');L.seed();const {ok,done}=L.head();
const M=L.models(THREE,'mkIslets,newGame,getW:()=>WORLD',{extra:['mkIslets','seasonMat']});
const doc=global.document;delete global.document;/* headless: no chart picture while the island is built */
M.newGame(2024);global.document=doc;M.setR3({lampMat:new THREE.MeshLambertMaterial(),winMat:new THREE.MeshLambertMaterial()});
const W=M.getW(),list=W.islets||[],parts=list.reduce((n,o)=>n+o.parts.length,0);
ok(list.length>0,'ö 2024 has '+list.length+' holms ('+parts+' parts)');
const st1=new THREE.Group();M.mkIslets(list,st1);const n1=list.reduce((n,o)=>n+(o._pm||[]).length,0);
const st2=new THREE.Group();M.mkIslets(list,st2);const n2=list.reduce((n,o)=>n+(o._pm||[]).length,0);
ok(n1===parts,'after one build the holms keep one mesh per part ('+n1+')');
ok(n2===parts,'after a second build still one per part, not '+2*parts+' ('+n2+')');
ok(list.every(o=>(o._pm||[]).every(m=>m.parent===st2)),'and they are the meshes of the last build');
done();

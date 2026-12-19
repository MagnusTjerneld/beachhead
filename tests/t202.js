// Code review 19 dec. Issue 265: BÄVER v2 (issue 92: a slate-blue cab, a crane and an orange band) was drawn as a plain BÄVER while it was
// printed in Birka's bay and as a wreck: printTick built the model from the build queue's kind alone, and the wreck had only the kind.
// Now the wreck keeps v2 and its model is built with it, and the bay's print carries b.v2, also in the key that says when to build anew.
const THREE=require('three'),L=require('./lib.js');L.seed();const {ok,done}=L.head();
const M=L.models(THREE,'mkWreckMesh,newGame,applyV2,killUnit,getG:()=>G',{extra:['mkWreckMesh','charred']});
const doc=global.document;delete global.document;M.newGame(2024);global.document=doc;
M.setR3({});global.CHAR_M=null;global.CHAR_M2=null;/* charred's shared materials are declared further down */
const G=M.getG(),u=G.units.find(v=>v.kind==='eng'&&!v.dead);
ok(!!u,'ö 2024 starts with a BÄVER');
if(u){M.applyV2(u,true);const n=G.wrecks.length;M.killUnit(u);const w=G.wrecks[n];
  ok(!!w&&w.kind==='eng'&&w.v2===true,'the wreck of a BÄVER v2 keeps v2');}
const cnt=o=>{let k=0;o.traverse(x=>{if(x.isMesh)k+=x.geometry.attributes.position.count;});return k;};/* vertices: the model's parts are merged per material */
const w1=M.mkWreckMesh({id:'w1',kind:'eng',own:true,rot:1,x:500,y:500}),w2=M.mkWreckMesh({id:'w2',kind:'eng',own:true,rot:1,x:500,y:500,v2:true});
ok(cnt(w2)>cnt(w1),'the wreck of a v2 is drawn with the crane and the band ('+cnt(w1)+' and '+cnt(w2)+' vertices)');
const src=L.source(),pt=src.slice(src.indexOf('\nfunction printTick('),src.indexOf('\nfunction ',src.indexOf('\nfunction printTick(')+5));
ok(/mkUnitMesh\(\{kind:b\.kind,v2:b\.v2,/.test(pt),'the print in the bay is built with b.v2');
ok(/,pk=b&&b\.kind\+\(b\.v2\?':v2':''\)/.test(pt)&&/R3\.printKind!==pk/.test(pt)&&/R3\.printKind=pk;/.test(pt),'and the key that says when to build it anew holds v2');
done();

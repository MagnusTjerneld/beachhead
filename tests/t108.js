// Shadow quality and baked jetties and wrecks (issue 100, Magnus 30 okt): (a) the shadow choice under Inställningar (Av / Låg / Mellan /
// Hög; Mellan is what the game always had) turns the sun's shadow off or changes its map size straight away, and is kept in
// localStorage; (b) the jetties are merged into four meshes each, and the wrecks built from loose pieces into one, with the same
// triangles and the same box, and the update that hides a destroyed jetty's deck and posts finds them by handles, not by shapes.
// The 3D code is cut out of g2.js by its text (the game script stops at "if(!hasDOM)return;" headless), as t99 does.
const fs=require('fs'),path=require('path');global.performance={now:()=>0};
const THREE=require('three');const {ok,done}=require('./lib.js').head();
const src=fs.readFileSync(path.join(__dirname,'g2.js'),'utf8').split('\r').join('');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a);if(i<0)throw new Error('missing '+a);const j=src.indexOf(b,i);if(j<0)throw new Error('missing '+b);return src.slice(i,j);};
global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true})})};

// (a) the shadow choice: the table, the storage key, the menu button and what applyShadow does to a light
{const tbl=/const SHAD=\{k:'hog'\},SHAD_N=\{av:0,lag:1024,mellan:2048,hog:4096\}/.test(src);ok(tbl,'the shadow levels are av 0, låg 1024, mellan 2048, hög 4096 (the default since 26 Dec)');
  ok(/id="bSkugg"/.test(html)&&/localStorage\.setItem\('bh\.skugg2'/.test(src)&&/localStorage\.getItem\('bh\.skugg2'\)/.test(src),'there is a menu button and the choice is kept in localStorage (read and written inside try)');
  ok(/sun\.castShadow=true;sun\.shadow\.mapSize\.set\(2048,2048\)/.test(src),'the start values are still the old ones: shadows on, 2048');
  ok(/skuggor \(av, låg, mellan eller hög/.test(html),'the help text describes the setting');
  const fnSrc=cut('function applyShadow(){','\nfunction setSkugg');
  const mk=(k,PHOTO)=>{const sun={castShadow:true,shadow:{mapSize:new THREE.Vector2(2048,2048),map:null}};const R3={sun};
    const SHAD={k},SHAD_N={av:0,lag:1024,mellan:2048,hog:4096};const f=new Function('R3','PHOTO','SHAD','SHAD_N',fnSrc+'\nreturn applyShadow;')(R3,PHOTO,SHAD,SHAD_N);return{sun,SHAD,f};};
  let t=mk('mellan',false);let disposed=0;t.sun.shadow.map={dispose(){disposed++;}};t.f();
  ok(t.sun.castShadow&&t.sun.shadow.mapSize.x===2048&&disposed===0&&t.sun.shadow.map,'mellan: shadows on, 2048, the map is left alone');
  t.SHAD.k='lag';t.f();ok(t.sun.castShadow&&t.sun.shadow.mapSize.x===1024&&t.sun.shadow.mapSize.y===1024&&disposed===1&&t.sun.shadow.map===null,'låg: 1024, the old map is disposed and dropped so three.js makes a new one');
  t.SHAD.k='hog';t.f();ok(t.sun.shadow.mapSize.x===4096&&t.sun.castShadow,'hög: 4096');
  t.SHAD.k='av';t.f();ok(!t.sun.castShadow,'av: the sun casts no shadow (the shadow pass is skipped)');
  t.SHAD.k='mellan';t.f();ok(t.sun.castShadow&&t.sun.shadow.mapSize.x===2048,'back to mellan: on again, 2048');
  t=mk('av',true);t.f();ok(t.sun.castShadow&&t.sun.shadow.mapSize.x===2048,'the photo mode keeps its own shadow map whatever the setting');}

// (b) the jetties: the game's own loop on a made-up shore, with the building kit's hsJetty (issue 349, 29 Dec; before that the loop laid the planks itself and merged them)
{const i=src.indexOf('  R3.jetM=[];R3.boatM=[];'),jEnd='g.rotation.y=-j.a;g.position.set(j.x,0,j.y);st.add(g);}',j=src.indexOf(jEnd,i)+jEnd.length;ok(i>0&&j>i,'the jetty loop is where this test looks for it');
  const M=require('./lib.js').models(THREE,'jet:(D,heightAt,st)=>{'+src.slice(i,j)+'\nreturn R3.jetM;}');delete global.document;
  const mk=()=>{M.setR3({lampMat:new THREE.MeshLambertMaterial(),winMat:new THREE.MeshLambertMaterial()});return M.jet({jetties:[{x:100,y:0,a:Math.PI,len:24},{x:300,y:50,a:1,len:12}]},(x,y)=>Math.max(0,3-Math.hypot(x-100,y)*.05),new THREE.Group());};
  const seen=g=>{let n=0,tri=0;g.updateMatrixWorld(true);const bb=new THREE.Box3();g.traverse(o=>{if(!o.isMesh)return;for(let p=o;p&&p!==g;p=p.parent)if(!p.visible)return;n++;tri+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;bb.union(new THREE.Box3().setFromObject(o));});return{n,tri,bb};};
  mk().forEach((g,k)=>{const len=[24,12][k],U=g.userData,a=seen(g);g.rotation.y=0;g.position.set(0,0,0);const b=seen(g);
    ok(a.n<=4,'jetty '+k+': '+a.n+' draw calls (limit 4: the deck, the posts that break, the rest)');ok(b.bb.max.x>=len+2&&b.bb.max.x<len+2.6&&seen(U.deck).bb.max.y<1.8,'jetty '+k+': '+len+' m out from 2 m off the shore ('+b.bb.max.x.toFixed(1)+')');
    ok(U.deck&&U.brk&&seen(U.brk).tri>0,'jetty '+k+': the deck and the breaking posts have handles');
    // hiding the deck and the breaking group leaves the gangway and the posts that stand
    U.deck.visible=false;U.brk.visible=false;const c=seen(g);ok(c.n>0&&c.tri>0&&c.tri<b.tri&&c.bb.min.x<=b.bb.min.x+.3,'jetty '+k+': destroyed leaves the gangway and the other posts ('+Math.round(c.tri)+' of '+Math.round(b.tri)+' triangles)');});
  ok(/U\.deck\)U\.deck\.visible=!dead;if\(U\.brk\)U\.brk\.visible=!dead/.test(src)&&!/geometry\.parameters\.radiusTop===\.14&&k%3===0\)c\.visible/.test(src),'the update hides the deck and the posts by their handles, no longer by their shapes');}

// (b) the wrecks built from loose pieces
{const body=cut('const MATS=new Map()','function cyl(')+src.slice(src.indexOf('function cyl('),src.indexOf('function mesh(')).trim()+'\n'+src.slice(src.indexOf('function mesh('),src.indexOf('\n',src.indexOf('function mesh(')))+'\n'
    +cut('const _bm=','/* ================= THE BUILDING KIT')+src.slice(src.indexOf('function hedgehog('),src.indexOf('/* old wrecks go to rust'))+src.slice(src.indexOf('function rusted('),src.indexOf('\n',src.indexOf('function rusted(')))+'\n'
    +src.slice(src.indexOf('function sh(g)'),src.indexOf('\n',src.indexOf('function sh(g)')))+'\n'+cut('function mkWreckMesh(w){','const FXM=new Map();')
    +'\nconst contactShadow=()=>{},WRECK_KINDS={own:new Set(),enemy:new Set()},mkUnitMesh=()=>new THREE.Group(),mkEnemyMesh=()=>new THREE.Group(),headOf=()=>null,charred=g=>g,krokDefault=0,groundY=()=>0,TAU=Math.PI*2,PI=Math.PI;\nreturn mkWreckMesh;';
  let mk;try{mk=new Function('THREE',body.replace(/^function sh\(g\)/m,'function sh(g)'))(THREE);}catch(e){ok(false,'building the wreck code: '+e.message);}
  if(mk){const count=g=>{let n=0,tri=0;g.traverse(o=>{if(o.isMesh){n++;tri+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;}});return{n,tri};};
    for(const kind of['rubble','crate','turret']){const w=mk({kind,rot:.37,id:kind,x:0,y:0,big:false}),c=count(w);ok(c.n===1,kind+' wreck: one mesh ('+c.n+'; limit 1)');
      let all=true;w.traverse(o=>{if(o.isMesh&&!(o.castShadow&&o.receiveShadow))all=false;});ok(all,kind+' wreck: the merged mesh casts and receives shadows');}
    let hed=null;for(let r=0;r<40&&!hed;r++){const w=mk({kind:'hulk',rot:r*.173,id:'h'+r,x:0,y:0}),c=count(w);if(c.n===1&&c.tri>=3*12*3)hed=c;}
    ok(!!hed,'a hedgehog wreck (hulk) is one mesh with all its girders'+(hed?' ('+hed.tri+' triangles)':''));}}

done('PASSED','FAILED');

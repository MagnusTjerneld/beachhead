// Issue 180 (21 Dec): the particles and the wake rings are instanced quads, not a Sprite or a Mesh with its own material each. The quad
// code is cut from the source and run with three: one draw for every particle, the additive ones marked by a negative size, sorted far to
// near for the camera that draws, the buffer filled in the scene's onBeforeRender; the rings and the foam one draw each.
const THREE=require('three');const L=require('./lib.js'),{ok,done}=L.head(),src=L.source();
const i0=src.indexOf('\nconst QUAD_V='),i1=src.indexOf('\n/* ---- effects: soft sprites');ok(i0>0&&i1>i0,'the quad code is where this test looks for it');
const f0=src.indexOf('\nfunction fP('),f1=src.indexOf('\n',src.indexOf('fade:o.fade||0',f0));ok(f0>0&&f1>f0,'fP is where this test looks for it');
const R3={scene:new THREE.Scene()},FX={parts:[]},cA=new THREE.Color();
const M=new Function('THREE','R3','FX','cA','filmTex','lerp',src.slice(i0,i1)+src.slice(f0,f1)+'\nreturn{quadMesh,quadFill,prtPack,prtMesh,fP};')(THREE,R3,FX,cA,()=>new THREE.Texture(),(a,b,t)=>a+(b-a)*t);
// three puffs: smoke far off, fire near, smoke nearest
M.fP(0,1,-100,{c:0x2e2a28,a:.7,s0:2.5});M.fP(0,1,-50,{c:0xff7a20,a:.9,s0:2,add:true});M.fP(0,1,-10,{c:0x2e2a28,a:.5,s0:1});
ok(FX.parts.length===3&&FX.parts.every(q=>!q.sp),'fP makes list entries, no Sprite');
ok(R3.scene.children.length===1&&R3.scene.children[0]===FX.mP,'one mesh in the scene holds them all');
ok(R3.scene.onBeforeRender===M.prtPack,'the buffer is filled in the scene\'s onBeforeRender');
const cam=new THREE.PerspectiveCamera(60,1,.1,1000);cam.position.set(0,1,0);cam.lookAt(0,1,-1);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
M.prtPack(null,R3.scene,cam);
const g=FX.mP.geometry,P=g.attributes.iP.array,C=g.attributes.iC.array;
ok(g.instanceCount===3&&FX.mP.visible,'three instances drawn in one mesh');
ok(P[2]===-100&&P[6]===-50&&P[10]===-10,'sorted far to near for the drawing camera, smoke and fire in one order');
ok(P[3]===2.5&&P[7]===-2&&P[11]===1,'the size is the sprite\'s, negative for an additive particle');
ok(Math.abs(C[3]-.7)<1e-6&&Math.abs(C[0]-0x2e/255)<1e-6,'colour and opacity as given');
// another camera on the far side gets the opposite order
const cam2=cam.clone();cam2.position.set(0,1,-120);cam2.lookAt(0,1,0);cam2.updateMatrixWorld();cam2.matrixWorldInverse.copy(cam2.matrixWorld).invert();
M.prtPack(null,R3.scene,cam2);ok(P[2]===-10&&P[10]===-100,'a view from the other side sorts the other way');
FX.parts.length=0;M.prtPack(null,R3.scene,cam);ok(g.instanceCount===0&&!FX.mP.visible,'with no particles the mesh is hidden, no empty draw');
// the blending: premultiplied, so a normal particle blends as before and an additive one adds
const mt=FX.mP.material;
ok(mt.blending===THREE.CustomBlending&&mt.blendSrc===THREE.OneFactor&&mt.blendDst===THREE.OneMinusSrcAlphaFactor&&!mt.depthWrite&&mt.transparent&&mt.fog,'premultiplied blending, no depth write, fog');
ok(/gl_FragColor\.rgb\*=gl_FragColor\.a;if\(vAdd>0\.5\)gl_FragColor\.a=0\.0;/.test(src)&&/#include <tonemapping_fragment>\s*#include <encodings_fragment>\s*#include <fog_fragment>/.test(src),'the shader tone maps, encodes and fogs as the sprite did, then premultiplies');
// the flat quad of the rings: width, depth and turn per instance
const ring=M.quadMesh(new THREE.Texture(),4,{flat:true,offset:true});
M.quadFill(ring,[1,2,3,4,5,6],(q,Pa,Ca,Ra,i)=>{Pa[i*4+3]=q;Ra[i*2+1]=q;});
ok(ring.geometry.instanceCount===4&&ring.material.defines.FLAT===''&&ring.material.polygonOffset,'a flat quad holds at most its pool, polygon offset as the old rings');
ok(ring.raycast()===undefined&&!ring.frustumCulled,'never picked by a ray and never culled by its quad at the origin');
// in the game
ok(/R3\.rings=quadMesh\(ringTex\(\),WRING\.pool,\{flat:true,offset:true\}\)/.test(src)&&/quadFill\(R3\.foam,LF,/.test(src),'the wake rings and the foam are one quad mesh each');
ok(!/new THREE\.Sprite\(new THREE\.SpriteMaterial\(\{map:filmTex\(\)/.test(src)&&!/q\.sp\.material/.test(src),'no Sprite per particle left');
// the enemy's target search tests the range before the line of sight (losClear was a tenth of a bot game's CPU)
ok(/\*\/if\(d>Math\.max\(lim,look\)\)continue;\/\* issue 180: the range first[^*]*\*\/if\(!sees\(e,u\)\)continue;/.test(src),'updateEnemy skips a unit past every limit before it asks for the line of sight');
ok(/if\(flying\(u\)\?!e\.canAir\|\|dist\(u,e\)>look\/\*[^*]*\*\/\|\|!elevOK\(e,u\)/.test(src),'an aircraft past the enemy\'s look is skipped before its elevation is worked out');
done();

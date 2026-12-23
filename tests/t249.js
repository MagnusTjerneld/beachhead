// Issue 173 (21 Dec): GPU memory. r3Sweep frees what the scene held at the last sweep and holds no longer: geometries and textures at
// every sweep, materials only at the island sweep (mats true), never what is still held, also when shared with what went. And the three
// places that made new resources all the time: enemy models kept hidden instead of built again, one route material, a unit debris box.
const THREE=require('three');const L=require('./lib.js'),{ok,done}=L.head(),src=L.source();
// the sweep's own lines, cut from the source between its markers and run against a scene of our own
const i0=src.indexOf('\nconst R3REG='),i1=src.indexOf('\nfunction r3SweepTick(');ok(i0>0&&i1>i0,'the sweep is where this test looks for it');
const scene=new THREE.Scene(),M=new Function('R3',src.slice(i0,i1)+'\nreturn{r3Sweep,R3REG};')({scene});
const freed=new Set(),tr=x=>{x.addEventListener('dispose',()=>freed.add(x));return x;};
const tA=tr(new THREE.Texture()),tB=tr(new THREE.Texture()),gA=tr(new THREE.BoxGeometry(1,1,1)),gS=tr(new THREE.BoxGeometry(2,2,2)),gB=tr(new THREE.BoxGeometry(3,3,3));
const mA=tr(new THREE.MeshLambertMaterial({map:tA})),mS=tr(new THREE.MeshLambertMaterial()),mB=tr(new THREE.ShaderMaterial({uniforms:{t:{value:tB}}}));
const a=new THREE.Mesh(gA,mA),s1=new THREE.Mesh(gS,mS),s2=new THREE.Mesh(gS,mS),b=new THREE.Mesh(gB,mB);
const grp=new THREE.Group();grp.add(a,s1);scene.add(grp,s2,b);
ok(M.r3Sweep(true)===0&&freed.size===0,'the first sweep only notes what the scene holds');
// a dead unit's model goes: its own geometry and texture are freed at the next sweep, its material only at the island sweep
scene.remove(grp);M.r3Sweep(false);
ok(freed.has(gA)&&freed.has(tA),'a sweep during play frees the geometry and texture nobody holds any longer');
ok(!freed.has(mA),'but not the material: freeing it during play would cost a shader compile the next time');
ok(!freed.has(gS)&&!freed.has(mS),'what the removed model shared with one still in the scene stays');
M.r3Sweep(true);ok(freed.has(mA),'the island sweep frees the material too');
ok(!freed.has(gB)&&!freed.has(mB)&&!freed.has(tB),'nothing still in the scene is freed, a shader uniform\'s texture included');
// a new island: all of the old goes
scene.remove(s2,b);M.r3Sweep(true);
ok([gS,mS,gB,mB,tB].every(x=>freed.has(x)),'when the island goes, all it held is freed (uniform textures included)');
ok(M.r3Sweep(true)===0,'and freed only once');
// the call and the three steady leaks
ok(/function sync3D\(dtr\)\{r3SweepTick\(\);/.test(src),'sync3D runs the sweep tick every frame');
ok(/if\(e&&!e\.dead\)\{m\.visible=false;continue;\}/.test(src),'a living enemy out of sight keeps its model, hidden');
ok(/R3\.routeM\|\|\(R3\.routeM=new THREE\.LineBasicMaterial/.test(src),'the route line keeps one material');
ok(/new THREE\.Mesh\(box\(1,1,1\),R\(\)<\.6\?CHAR_M:CHAR_M2\)/.test(src)&&!/box\(sx,sy,sz\)/.test(src),'debris uses one unit box, scaled');
// a second function of the same name replaces the first in the whole script without a word (21 Dec: the sweep's helper was called r3Held,
// as statBake's own, and every island build failed): every function name is declared once
{const n={};for(const m of src.matchAll(/\nfunction ([A-Za-z_$][\w$]*)\(/g))n[m[1]]=(n[m[1]]||0)+1;const d=Object.keys(n).filter(k=>n[k]>1);ok(!d.length,'no function name is declared twice at the top of the script'+(d.length?' ('+d.join(', ')+')':''));}
done();

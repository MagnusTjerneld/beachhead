// Issue 347 (Magnus 28 Dec): the fifteen painted models in the game. Every painted corner lies on its sheet; an enemy is a copy that shares its geometry with the others of its kind but
// has moving parts of its own; a rusting hulk is built loose and without the sheet; the anti-air gun's muzzles point the way it aims (issue 348); a season repaints ours, and the enemy
// only when the snow comes or goes; the print in the yard keeps the paint's shader.
const THREE=require('three'),L=require('./lib.js'),{ok,done}=L.head();global.performance={now:()=>0};
const M=L.models(THREE,'mkUnitMesh,mkEnemyMesh,PMK,FOES,UNIT_MODELS,vcMat,modelCopy,headOf',{consts:['HOVER_Y','headOf']});const lamp=new THREE.MeshLambertMaterial({color:0xe8e4d0});M.setR3({lampMat:lamp,season:{brown:0,snow:0}});
const meshes=g=>{const o=[];g.traverse(m=>{if(m.isMesh&&!m.userData.noShadow)o.push(m);});return o;},under=(g,o)=>{for(let p=o;p;p=p.parent)if(p===g)return true;return false;};
const painted=(g,L)=>{let n=0,bad=0;for(const m of meshes(g)){const U=m.geometry.attributes.lUv;if(!U)continue;for(let i=0;i<U.count;i++){n++;if(!(U.getX(i)>=0&&U.getX(i)<=1&&U.getY(i)>=0&&U.getY(i)<=1))bad++;}}return[n,bad,L.out||0];};
for(const k in M.UNIT_MODELS){const g=M.mkUnitMesh({kind:k,num:2,color:'#3aa0c8'}),S=M.PMK.L[k],[n,bad,out]=painted(g,S);ok(n>1000&&!bad&&!out,k+': '+n+' painted corners, all on the sheet');}
for(const k in M.FOES){const a=M.mkEnemyMesh({kind:k,id:'e1'}),b=M.mkEnemyMesh({kind:k,id:'e2'}),S=M.PMK.L[M.FOES[k][0]],[n,bad,out]=painted(a,S);ok(n>1000&&!bad&&!out,'enemy '+k+': '+n+' painted corners, all on the sheet');
  const A=meshes(a),B=meshes(b);ok(A.length===B.length&&A.every((m,i)=>m!==B[i]&&m.geometry===B[i].geometry),'enemy '+k+': two of them share their geometry');
  const H=a.userData.head,J=b.userData.head;if(H){ok(H!==J&&under(a,H)&&under(b,J),'enemy '+k+': each has a head of its own');H.rotation.y=1;ok(J.rotation.y===0&&M.mkEnemyMesh({kind:k,id:'e3'}).userData.head.rotation.y===0,'and turning one turns no other');}}
{const g=M.mkEnemyMesh({kind:'aa',id:'a'}),U=g.userData;ok(['barrels','outB','outL'].every(k=>U[k].length&&U[k].every(o=>under(g,o)))&&U.outB.every(b=>Math.abs(b.userData.z0)===1.3),'the anti-air truck\'s barrels and legs are its own, with where they stand');
  g.updateMatrixWorld(true);const b=U.barrels[0],v=b.localToWorld(new THREE.Vector3(0,1.8,0)).sub(b.localToWorld(new THREE.Vector3(0,-.6,0))).normalize();ok(v.x>.5&&v.y>.5&&Math.abs(v.z)<.01,'its muzzles point the way it aims, and up ('+v.toArray().map(q=>q.toFixed(2))+')');
  U.head.rotation.y=Math.PI;for(const q of U.barrels)q.rotation.z=Math.PI/2;g.updateMatrixWorld(true);const w=b.localToWorld(new THREE.Vector3(0,1.8,0)).sub(b.localToWorld(new THREE.Vector3(0,-.6,0))).normalize();ok(w.x<-.99,'packed, they lie flat facing aft');}
for(const k of['tank','light']){const g=M.mkEnemyMesh({kind:k,id:'hulk7'});ok(meshes(g).every(m=>!m.geometry.attributes.lUv)&&meshes(g).length>6&&!M.PMK.loose,'a hulk of the '+k+' is in '+meshes(g).length+' loose pieces without the sheet');}
const src=L.source();ok(/for\(const id in PMK\.L\)pkSeason\(PMK\.L\[id\]\);/.test(src),'a new season goes over the sheets');ok(/if\(L\.foe&&L\.key\.split\(':'\)\[1\]>\.5===k\.split\(':'\)\[1\]>\.5\)L\.key=k;/.test(src),'and leaves the enemy\'s when the snow is as before');
ok(/o\.material=q\.clone\(\);o\.material\.onBeforeCompile=q\.onBeforeCompile;/.test(src),'the print in the yard keeps the paint');
done();

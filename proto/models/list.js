/* ================= the list ================= */
const KBX={title:'Model bench',head:'The painted models',key:'kbModels',names:{a:'Before 28 Dec',b:'In the game now'},intro:'Each model as it was and as it is in the game since 28 Dec: finer shapes and paint, same size and same moving parts. An answer below is for something you want changed.',
  sides:[['us','Ours'],['them','The enemy\'s']],togs:[['camo','Camouflage'],['text','Markings and warning stripes'],['wear','Wear, dirt and mud'],['rel','Relief in the light'],['sheen','Satin sheen']],
  get:k=>PMK.opt[k]??true,set(k,v){PMK.opt[k]=v;if(k==='rel')LV.uLr.value=+v;else if(k==='sheen')LV.uLs.value=+v;else return true;},
  prep(q){const L=PMK.L[q.L];if(!L.A)pkLayout(L);pkPaint(L,R3.renderer);KBX.L=L;},info(){const L=KBX.L;return'The sheet is '+L.W+' by '+L.H+' pixels, '+(1000/L.px).toFixed(0)+' mm a pixel, drawn in '+Math.round(L.ms)+' ms. One sheet serves every one of the kind.';},
  line(){const L=KBX.L;return'sheet '+L.W+'x'+L.H+' '+L.px.toFixed(0)+' px/m '+Math.round(L.ms)+' ms outside '+(L.out||0);},sheet(){const L=KBX.L;return[L.C,L.Hc];}};
const KBC='#5fb6cc',kbU=(k,n,o)=>Object.assign({kind:k,num:n,color:KB.col||(KB.col=__BH.makeUnit('tank',0,0).color)},o);
const KBL=[
  {id:'bjorn',L:'bjorn',side:'us',name:'BJÖRN',a:()=>mkUnitOld(kbU('bjorn',1)),b:()=>mkUnitMesh(kbU('bjorn',1)),len:9.4,mid:1.3,top:4.2,move:{name:'Turret',min:-3.14,max:3.14,f:(g,v)=>{g.userData.tur.rotation.y=-v;}}},
  {id:'eng',L:'eng',side:'us',name:'BÄVER',a:()=>mkUnitOld(kbU('eng',1)),b:()=>mkUnitMesh(kbU('eng',1)),len:6.2,mid:1.35,top:4.2},
  {id:'eng2',L:'eng',side:'us',name:'BÄVER v2',a:()=>mkUnitOld(kbU('eng',2,{v2:true})),b:()=>mkUnitMesh(kbU('eng',2,{v2:true})),len:6.6,mid:1.5,top:4.6},
  {id:'gadda',L:'gadda',side:'us',name:'GÄDDA',a:()=>mkUnitOld(kbU('gadda',1)),b:()=>mkUnitMesh(kbU('gadda',1)),len:9.8,mid:.9,top:4,lift:.6,move:{name:'Launcher',min:0,max:1,f:(g,v)=>{g.userData.setLift(v);g.userData.setTrain(v*2.2);}}},
  {id:'scout',L:'scout',side:'us',name:'GETING',a:()=>mkUnitOld(kbU('scout',1)),b:()=>mkUnitMesh(kbU('scout',1)),len:2.5,mid:0,top:1,lift:.6},
  {id:'mus',L:'mus',side:'us',name:'MUS',a:()=>mkUnitOld(kbU('mus',1)),b:()=>mkUnitMesh(kbU('mus',1)),len:2.1,mid:.65,top:2.4},
  {id:'crew',L:'crew',side:'us',name:'The downed crew',a:()=>{const r=mkUnitOld(kbU('crew',1));return r;},b:()=>mkUnitMesh(kbU('crew',1)),len:3,mid:.8,top:2.4},
  {id:'etank',L:'etank',side:'them',name:'Stridsvagn',a:()=>mkEnemyOld({kind:'tank'}),b:()=>mkEnemyMesh({kind:'tank'}),len:9.4,mid:1.2,top:4,move:{name:'Turret',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'elight',L:'elight',side:'them',name:'Lätt pansar',a:()=>mkEnemyOld({kind:'light'}),b:()=>mkEnemyMesh({kind:'light'}),len:6.4,mid:1.1,top:3.4,move:{name:'Turret',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'eaa',L:'eaa',side:'them',name:'Luftvärn',a:()=>mkEnemyOld({kind:'aa'}),b:()=>mkEnemyMesh({kind:'aa'}),len:6.6,mid:1.4,top:4,move:{name:'Gun',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'ebunk',L:'ebunk',side:'them',name:'Bunker',a:()=>mkEnemyOld({kind:'turret'}),b:()=>mkEnemyMesh({kind:'turret'}),len:9.5,mid:1.8,top:5.4,move:{name:'Gun',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'ekust',L:'ekust',side:'them',name:'Kustartilleri',a:()=>mkEnemyOld({kind:'kust'}),b:()=>mkEnemyMesh({kind:'kust'}),len:25,mid:3,top:8,move:{name:'Turret',min:-1.6,max:1.6,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'erb',L:'eteam',side:'them',name:'Robotskytt',a:()=>mkEnemyOld({kind:'rb'}),b:()=>mkEnemyMesh({kind:'rb'}),len:3,mid:.8,top:2.4},
  {id:'einf',L:'eteam',side:'them',name:'Infanteri',a:()=>mkEnemyOld({kind:'inf'}),b:()=>mkEnemyMesh({kind:'inf'}),len:3.4,mid:.8,top:2.4},
  {id:'eat',L:'eteam',side:'them',name:'Pansarvärn',a:()=>mkEnemyOld({kind:'at'}),b:()=>mkEnemyMesh({kind:'at'}),len:3.2,mid:.8,top:2.4},
];

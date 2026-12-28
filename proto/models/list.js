/* ================= the list ================= */
const KBC='#5fb6cc',kbU=(k,n,o)=>Object.assign({kind:k,num:n,color:KB.col||(KB.col=__BH.makeUnit('tank',0,0).color)},o);
const KBL=[
  {id:'bjorn',L:'bjorn',side:'us',name:'BJÖRN',a:()=>mkUnitMesh(kbU('bjorn',1)),b:()=>mkBjorn2(kbU('bjorn',1)),len:9.4,mid:1.3,top:4.2,move:{name:'Turret',min:-3.14,max:3.14,f:(g,v)=>{g.userData.tur.rotation.y=-v;}}},
  {id:'eng',L:'eng',side:'us',name:'BÄVER',a:()=>mkUnitMesh(kbU('eng',1)),b:()=>mkEng2(kbU('eng',1)),len:6.2,mid:1.35,top:4.2},
  {id:'eng2',L:'eng',side:'us',name:'BÄVER v2',a:()=>mkUnitMesh(kbU('eng',2,{v2:true})),b:()=>mkEng2(kbU('eng',2,{v2:true})),len:6.6,mid:1.5,top:4.6},
  {id:'gadda',L:'gadda',side:'us',name:'GÄDDA',a:()=>mkUnitMesh(kbU('gadda',1)),b:()=>mkGadda2(kbU('gadda',1)),len:9.8,mid:.9,top:4,lift:.6,move:{name:'Launcher',min:0,max:1,f:(g,v)=>{g.userData.setLift(v);g.userData.setTrain(v*2.2);}}},
  {id:'scout',L:'scout',side:'us',name:'GETING',a:()=>mkUnitMesh(kbU('scout',1)),b:()=>mkScout2(kbU('scout',1)),len:2.5,mid:0,top:1,lift:.6},
  {id:'mus',L:'mus',side:'us',name:'MUS',a:()=>mkUnitMesh(kbU('mus',1)),b:()=>mkMus2(kbU('mus',1)),len:2.1,mid:.65,top:2.4},
  {id:'crew',L:'crew',side:'us',name:'The downed crew',a:()=>{const r=mkUnitMesh(kbU('crew',1));return r;},b:()=>mkCrew2(kbU('crew',1)),len:3,mid:.8,top:2.4},
  {id:'etank',L:'etank',side:'them',name:'Stridsvagn',a:()=>mkEnemyMesh({kind:'tank'}),b:()=>mkFoe2('tank'),len:9.4,mid:1.2,top:4,move:{name:'Turret',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'elight',L:'elight',side:'them',name:'Lätt pansar',a:()=>mkEnemyMesh({kind:'light'}),b:()=>mkFoe2('light'),len:6.4,mid:1.1,top:3.4,move:{name:'Turret',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'eaa',L:'eaa',side:'them',name:'Luftvärn',a:()=>mkEnemyMesh({kind:'aa'}),b:()=>mkFoe2('aa'),len:6.6,mid:1.4,top:4,move:{name:'Gun',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'ebunk',L:'ebunk',side:'them',name:'Bunker',a:()=>mkEnemyMesh({kind:'turret'}),b:()=>mkFoe2('turret'),len:9.5,mid:1.8,top:5.4,move:{name:'Gun',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'ekust',L:'ekust',side:'them',name:'Kustartilleri',a:()=>mkEnemyMesh({kind:'kust'}),b:()=>mkFoe2('kust'),len:25,mid:3,top:8,move:{name:'Turret',min:-1.6,max:1.6,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'erb',L:'eteam',side:'them',name:'Robotskytt',a:()=>mkEnemyMesh({kind:'rb'}),b:()=>mkFoe2('rb'),len:3,mid:.8,top:2.4},
  {id:'einf',L:'eteam',side:'them',name:'Infanteri',a:()=>mkEnemyMesh({kind:'inf'}),b:()=>mkFoe2('inf'),len:3.4,mid:.8,top:2.4},
  {id:'eat',L:'eteam',side:'them',name:'Pansarvärn',a:()=>mkEnemyMesh({kind:'at'}),b:()=>mkFoe2('at'),len:3.2,mid:.8,top:2.4},
];

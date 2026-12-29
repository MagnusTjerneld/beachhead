/* ================= the list ================= */
const KBX={title:'Model bench',head:'The painted models',key:'kbModels',names:{a:'2 m, for scale',b:'In the game'},intro:'Every unit in the game, ours and the enemy\'s, in the game\'s own light.',
  sides:[['us','Ours'],['them','The enemy\'s']],togs:[['camo','Camouflage'],['text','Markings and warning stripes'],['wear','Wear, dirt and mud'],['rel','Relief in the light'],['sheen','Satin sheen'],['pale','Pale underside (HÖK)']],
  get:k=>PMK.opt[k]??true,set(k,v){for(const S of[PMK,LV,VG,HG])S.opt[k]=v;if(k==='rel')LV.uLr.value=+v;else if(k==='sheen')LV.uLs.value=+v;else return true;},/* the relief and the sheen are one switch for every model */
  /* KROK, VARG and HÖK have sheets of their own (q.own), the rest the paint kit's */
  prep(q){if(q.own){const[f,s,px]=q.own;f(R3.renderer);KBX.L={W:s.N,H:s.N,px,ms:s.ms,C:s.C,Hc:s.H};return;}const L=PMK.L[q.L];if(!L.A)pkLayout(L);pkPaint(L,R3.renderer);KBX.L=L;},info(){const L=KBX.L;return'The sheet is '+L.W+' by '+L.H+' pixels, '+(1000/L.px).toFixed(0)+' mm a pixel, drawn in '+Math.round(L.ms)+' ms. One sheet serves every one of the kind.';},
  line(){const L=KBX.L;return'sheet '+L.W+'x'+L.H+' '+L.px.toFixed(0)+' px/m '+Math.round(L.ms)+' ms outside '+(L.out||0);},sheet(){const L=KBX.L;return[L.C,L.Hc];}};
const KBC='#5fb6cc',kbU=(k,n,o)=>Object.assign({kind:k,num:n,color:KB.col||(KB.col=__BH.makeUnit('tank',0,0).color)},o);
const KBL=[
  {id:'krok',own:[lvPaint,LV,128],side:'us',name:'KROK',b:()=>mkUnitMesh(kbU('krok',3,{color:'#e2b84a'})),len:14,mid:.6,top:5.4,lift:3.27,fly:16,move:{name:'Legs down',min:0,max:1,at:1,air:0,f:(g,v)=>krokLegs(g.userData,v)}},
  {id:'varg',own:[vgPaint,VG,160],side:'us',name:'VARG',b:()=>mkUnitMesh(kbU('tank',3,{heading:0,turret:0})),len:8.8,mid:1.5,top:4.4,lift:HOVER_Y,move:{name:'Turret',min:-3.14,max:3.14,at:.35,f:(g,v)=>{g.userData.tur.rotation.y=-v;}}},
  {id:'hok',own:[hkPaint,HG,197],side:'us',name:'HÖK',b:()=>mkUnitMesh(kbU('drone',3,{ammo:4,heading:0,color:KB.colH||(KB.colH=__BH.makeUnit('drone',0,0).color)})),len:7.8,mid:.15,top:2.2,lift:.73,foot:.42,fly:11,move:{name:'Ducts',min:-.44,max:.44,at:0,f:(g,v)=>{for(const d of g.userData.ducts)d.rotation.z=-v;for(const[l,a]of g.userData.legs)l.rotation.z=KB.air?a:0;}}},
  {id:'bjorn',L:'bjorn',side:'us',name:'BJÖRN',b:()=>mkUnitMesh(kbU('bjorn',1)),len:9.4,mid:1.3,top:4.2,move:{name:'Turret',min:-3.14,max:3.14,f:(g,v)=>{g.userData.tur.rotation.y=-v;}}},
  {id:'eng',L:'eng',side:'us',name:'BÄVER',b:()=>mkUnitMesh(kbU('eng',1)),len:6.2,mid:1.35,top:4.2},
  {id:'eng2',L:'eng',side:'us',name:'BÄVER v2',b:()=>mkUnitMesh(kbU('eng',2,{v2:true})),len:6.6,mid:1.5,top:4.6},
  {id:'gadda',L:'gadda',side:'us',name:'GÄDDA',b:()=>mkUnitMesh(kbU('gadda',1)),len:9.8,mid:.9,top:4,lift:.6,move:{name:'Launcher',min:0,max:1,f:(g,v)=>{g.userData.setLift(v);g.userData.setTrain(v*2.2);}}},
  {id:'scout',L:'scout',side:'us',name:'GETING',b:()=>mkUnitMesh(kbU('scout',1)),len:2.5,mid:0,top:1,lift:.6,fly:4},
  {id:'mus',L:'mus',side:'us',name:'MUS',b:()=>mkUnitMesh(kbU('mus',1)),len:2.1,mid:.65,top:2.4},
  {id:'crew',L:'crew',side:'us',name:'The downed crew',b:()=>mkUnitMesh(kbU('crew',1)),len:3,mid:.8,top:2.4},
  {id:'etank',L:'etank',side:'them',name:'Stridsvagn',b:()=>mkEnemyMesh({kind:'tank'}),len:9.4,mid:1.2,top:4,move:{name:'Turret',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'elight',L:'elight',side:'them',name:'Lätt pansar',b:()=>mkEnemyMesh({kind:'light'}),len:6.4,mid:1.1,top:3.4,move:{name:'Turret',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'eaa',L:'eaa',side:'them',name:'Luftvärn',b:()=>mkEnemyMesh({kind:'aa'}),len:6.6,mid:1.4,top:4,move:{name:'Gun',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'ebunk',L:'ebunk',side:'them',name:'Bunker',b:()=>mkEnemyMesh({kind:'turret'}),len:9.5,mid:1.8,top:5.4,move:{name:'Gun',min:-3.14,max:3.14,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'ekust',L:'ekust',side:'them',name:'Kustartilleri',b:()=>mkEnemyMesh({kind:'kust'}),len:25,mid:3,top:8,move:{name:'Turret',min:-1.6,max:1.6,f:(g,v)=>{g.userData.head.rotation.y=-v;}}},
  {id:'erb',L:'eteam',side:'them',name:'Robotskytt',b:()=>mkEnemyMesh({kind:'rb'}),len:3,mid:.8,top:2.4},
  {id:'einf',L:'eteam',side:'them',name:'Infanteri',b:()=>mkEnemyMesh({kind:'inf'}),len:3.4,mid:.8,top:2.4},
  {id:'eat',L:'eteam',side:'them',name:'Pansarvärn',b:()=>mkEnemyMesh({kind:'at'}),len:3.2,mid:.8,top:2.4},
];
/* the ones that fly are also seen in the air: the rotors turn, KROK's legs are up and HÖK's folded */
KBX.more={air:['In the air','07-10','10:30',40,{R:1.95,yaw:-1.5,pit:.1,air:1}],below:['In the air, from below','07-10','10:30',40,{R:1.95,yaw:-1.5,pit:-.42,air:1}]};

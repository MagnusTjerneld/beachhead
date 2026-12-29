/* ================= the list for the bench ================= */
const KBX={title:'Boat bench',head:'The boats',key:'kbBoats',names:{a:'2 m, for scale',b:'In the game'},intro:'Every boat and ship in the game, on the water in the game\'s own light.',
  sides:[['small','Small boats'],['sail','Under way'],['ship','Close to you'],['far','Out in the fairway']],togs:[['wear','Weathering, damp and moss'],['rel','Relief in the light'],['sheen','Sheen']],o:{wear:'uHw',rel:'uHr',sheen:'uHs'},
  get:k=>!!HS.U[KBX.o[k]].value,set(k,v){HS.U[KBX.o[k]].value=+v;},prep(){},info:()=>'The boats use the buildings\' own sixteen surfaces, so they take no more graphics memory.',line:()=>'',
  sheet(){return[document.createElement('canvas'),document.createElement('canvas')].map(c=>{c.width=c.height=16;return c;});},
  scenes:{ground:'On the water',winter:'Winter, tarps on'},
  /* boats ashore have their tarps on when the pleasure boats are gone from the water, from the middle of October to the middle of April (Magnus 29 Dec) */
  skin:()=>kbTarp()?'t':'',
  /* open water with the island behind it and the sun behind the camera */
  spot(){const L=WORLD.landing,cx=GW*CELL/2,cy=GH*CELL/2,sv=new THREE.Vector3();sunVec(doyOf(6,10),10,sv);const az=Math.atan2(sv.z,sv.x);let best=null;for(let i=0;i<48;i++){const a=i/48*TAU;for(let r=200;r<1400;r+=25){const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;let lo=-1e9;for(let k=0;k<12;k++)for(const q of[45,95])lo=Math.max(lo,heightAt(x+Math.cos(k/12*TAU)*q,y+Math.sin(k/12*TAU)*q));if(lo>-2.5||Math.hypot(x-CARRIER.x,y-CARRIER.y)<260)continue;
        const v=(1-Math.cos(a-az-.5))*2+r*.0012;if(!best||v<best.v)best={x,y,t:a+1.5,v};break;}}return best;},
  /* the boats rock as in the game, the traffic and Birka stay out of the picture, and the lights are lit in the dark */
  tick(){if(BS.uDeck)BS.uDeck.value=1.15*(R3.lit||0);const T=performance.now()/1000,live=!KB.still,q=kbM();for(const m of R3.movers||[]){m.g.visible=false;m.wake.mesh.visible=false;}R3.ship.visible=false;for(const w of[R3.birkaWake,R3.birkaWakeOld])if(w)w.wake.mesh.visible=false;
    for(const k in KB.m){const g=KB.m[k];if(!g.visible)continue;if(!q.land){const s=q.len>40?.05:q.len>20?.4:1;g.rotation.order='YXZ';if(live){g.position.y+=Math.sin(T*1.1)*.08*s;g.rotation.z=Math.sin(T*.9)*.03*s;g.rotation.x=Math.sin(T*.8)*.03*s;}if(q.heel)g.rotation.x+=q.heel;}
      const nv=g.userData.nav;if(!nv)continue;const L=R3.lit||0;if(!g.userData.navH)g.userData.navH=nv.map(n=>{const h=haloSprite(n.c);h.scale.setScalar(2.4);n.m.add(h);return h;});g.updateMatrixWorld();const lc=g.worldToLocal(new THREE.Vector3().copy(R3.cam.position)),b=Math.atan2(lc.z,lc.x);g.userData.navH.forEach(h=>{h.material.opacity=.9*L;});nv.forEach(n=>{n.m.visible=L>0&&navSeen(n.sec,b);if(n.m.visible)n.m.material.color.setHex(n.c).multiplyScalar(hdrK());});}}};
const kbTarp=()=>seasonAt(G.doy).boats<.1;
const kbNav=g=>navLights(g,g.userData.navL||[]),
  kbSm=(id,name,b,o)=>({id,side:'small',name,b,len:8.4,mid:.7,top:3.2,wet:.15,...o}),kbUp=(id,name,b,o)=>({id,side:'sail',name,b:()=>kbNav(b()),len:8.4,mid:.7,top:3.2,wet:.15,...o}),
  kbFar=(id,name,k,len,top)=>({id,side:'far',name,b:()=>mkBigShip(k),len,mid:len*.08,top,wet:0,solo:1});
const KBL=[kbSm('camp','Cabin boat',()=>bsCamp({v:0,moor:1})),kbSm('snipa','Wooden launch',()=>bsSnipa({v:0,moor:1})),kbSm('alu','Open aluminium boat',()=>bsAlu({v:0,moor:1})),
  kbSm('kryss','Sailing boat',()=>bsYacht({v:0,moor:1}),{len:10,mid:3.4,top:12.6}),kbSm('folk','Wooden sailing boat',()=>bsYacht({st:'folk',v:0,moor:1}),{len:9,mid:3.2,top:11.6}),
  kbSm('eka','Rowing boat',()=>bsEka({v:0}),{len:5,mid:.35,top:1.6}),kbSm('jolle','Dinghy with an engine',()=>bsEka({st:'jolle',v:0}),{len:5,mid:.35,top:1.6}),
  {id:'laid1',side:'small',name:'Ashore: cabin boat',b:()=>bsLaid('motor',kbTarp(),0),len:9,mid:1.6,top:4.6,land:1},{id:'laid5',side:'small',name:'Ashore: wooden launch',b:()=>bsLaid('motor',kbTarp(),1),len:9,mid:1.5,top:4.2,land:1},{id:'laid2',side:'small',name:'Ashore: sailing boat',b:()=>bsLaid('sail',kbTarp(),0),len:11,mid:3,top:13.6,land:1},{id:'laid3',side:'small',name:'Ashore: wooden sailing boat',b:()=>bsLaid('sail',kbTarp(),1),len:10,mid:2.6,top:12.4,land:1},{id:'laid4',side:'small',name:'Ashore: rowing boat',b:()=>bsLaid('eka',0,1),len:5.4,mid:.8,top:2.4,land:1},
  {id:'boj',side:'small',name:'Mooring buoy',b:()=>bsBuoy(0xe2401f),len:2.6,mid:.3,top:1.5,wet:0},
  kbUp('skryss','Sailing boat, sails set',()=>bsYacht({v:1,sails:1}),{len:10.5,mid:4.4,top:12.6,heel:.12}),kbUp('sfolk','Wooden sailing boat, sails set',()=>bsYacht({st:'folk',v:0,sails:1}),{len:9.5,mid:4,top:11.6,heel:.12}),kbUp('mcamp','Cabin boat under way',()=>bsCamp({v:1})),
  {id:'ang',side:'sail',name:'Archipelago steamer',b:()=>navLights(bsSteamer(),[[NAV_R,5.2,6.6,-2.3,'p'],[NAV_G,5.2,6.6,2.3,'s'],[NAV_W,9.1,11.15,0,'m'],[NAV_W,-12.1,9.8,0,'m'],[NAV_W,-14.3,2.4,0,'t']]),len:31,mid:4,top:13.5,wet:.2,solo:1},
  {id:'tank',side:'ship',name:'Tanker',b:()=>mkTanker(),len:152,mid:10,top:29,wet:0,solo:1},
  {id:'farja',side:'ship',name:'Car ferry',b:()=>mkFerry(),len:62,mid:5,top:18.5,wet:0,solo:1,move:{name:'Bow ramp',min:-.3,max:1.2,at:-.2,f:(g,v)=>{g.userData.ramp.rotation.z=v;}}},
  kbFar('ferry','Passenger ferry','ferry',142,36),kbFar('ftank','Tanker, far out','tanker',152,30),kbFar('box','Container ship','box',132,32),kbFar('cargo','Freighter','cargo',102,28)];

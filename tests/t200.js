// Code review 19 dec. Issue 270: fadeSet counted the ground's height twice for a flying unit: u.alt is already the height over the sea
// (unitY sets it to groundY plus the flight height), but the radius of the thinning was taken to groundY+u.alt. The game's own fadeSet is
// run on a stand-in camera: the radius is the camera's distance to the unit plus FADE.pad, over high ground and on the ground alike.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source(),a=src.indexOf('\nfunction fadeSet('),f=src.slice(a,src.slice(a+1).search(/\n\S/)+a+1);/* to the next line that is not indented */
const run=(u,cam,gy,o={})=>{const U={uFadeR:{value:-1},uFadeH:{value:0},uFadeCam:{value:{copy(){}}}},FADE={U,on:true,pad:3,max:80,half:.5};
  new Function('FADE','PHOTO','FILM','unitById','G','groundY','R3','TITLE','OP','BENCH',f+'\nfadeSet();')(FADE,false,{on:false},()=>u,{cam:u.id},()=>gy,{cam:{position:cam}},{on:!!o.title},{on:!!o.op},{v:o.bench||null});return U.uFadeR.value;};
// a HÖK 30 m over a hill 40 m high: u.alt 70, the camera 10 m behind at the same height as the unit's point (71.5)
const air=run({id:'d1',kind:'drone',air:true,x:100,y:200,alt:70},{x:90,y:71.5,z:200},40);
ok(Math.abs(air-13)<1e-6,'a flying unit over high ground: the radius is the distance 10 m plus pad 3 ('+air.toFixed(1)+')');
const gr=run({id:'u1',kind:'tank',x:100,y:200},{x:100,y:21.5,z:190},20);
ok(Math.abs(gr-13)<1e-6,'a unit on the ground: the same, counted from the ground ('+gr.toFixed(1)+')');
// only a camera behind the unit thins the forest (Magnus 26 Dec: the whole island was thinned in the title and the opening, radius 1 231 m)
const U1={id:'u1',kind:'tank',x:100,y:200},near={x:100,y:21.5,z:190};
ok(run(U1,near,20,{title:1})===0&&run(U1,near,20,{op:1})===0&&run(U1,near,20,{bench:{}})===0,'nothing is thinned in the title, the opening and the benchmark');
ok(run(U1,{x:100,y:21.5,z:127},20)===76&&run(U1,{x:100,y:21.5,z:-900},20)===0,'the wheel all the way out still thins, a camera far from the unit does not');
done();

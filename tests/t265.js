// VARG's turret stops at its own fans (issue 345, Magnus 28 Dec): the gun never points further aft than TURMAX, and goes round over the bow from one side to the other; a standing
// VARG turns its hull to fire at what lies astern, a driving one keeps its way and holds that fire, and takes another target it can reach; BJÖRN fires all the way round.
global.performance={now:()=>0};
require('./lib.js').game();const B=globalThis.__BH,{ok,done}=require('./lib.js').head(),PI=Math.PI,deg=v=>Math.round(v*180/PI)+'°',wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));let G;
const TURMAX=B.TURMAX,rel=u=>wrap(u.turret-u.heading);
/* an open field: flat land 120 m to each side along the x axis */
function field(){for(const seed of[1234,2024,9052,5555,1264]){B.newGame(seed);G=B.G;for(let k=0;k<4000;k++){const x=150+Math.random()*(B.GW*B.CELL-300),y=150+Math.random()*(B.GH*B.CELL-300);let good=true;for(let d=-130;d<=130&&good;d+=5)for(const s of[-15,0,15])if(!B.passLand(B.cellIdx(x+d,y+s))){good=false;break;}if(good)return{x,y,seed};}}return null;}
const F=field();ok(!!F,'an open field');
function setup(kind,foes){B.newGame(F.seed);G=B.G;G.running=true;G.netAll=true;G.mines=[];G.units=[];G.structs=[];G.enemies=[];G.krokAuto=false;B.LOS.on=false;G.known.fill(1);G.knownV++;const u=B.makeUnit(kind,F.x,F.y);u.id='U1';u.heading=u.turret=0;G.units=[u];
  const E=foes.map(([dx,dy],i)=>{const e=B.makeEnemy({id:'X'+i,kind:'light',x:F.x+dx,y:F.y+dy});Object.assign(e,{hp:1e9,maxhp:1e9,range:0,speed:0,mobile:false,visibleNow:true,seen:true,lx:e.x,ly:e.y});return e;});G.enemies=E;return{u,E};}
/* runs and reports the furthest the gun pointed from the bow and every shot */
function run(u,sec,each){let far=0;const shots=[];let cd=u.cd;for(let t=0;t<sec;t+=.05){const c0=u.cd;for(const e of G.enemies){e.visibleNow=true;e.seen=true;e.lx=e.x;e.ly=e.y;}B.step(.05);far=Math.max(far,Math.abs(rel(u)));if(u.cd>c0+.1)shots.push({t,h:u.heading,tr:u.turret,x:u.x,y:u.y});if(each)each(t);}return{far,shots};}
ok(TURMAX>2.2&&TURMAX<2.36,'the stop is '+deg(TURMAX)+' to each side');
{const{u,E}=setup('tank',[[-70,0]]);u.orders=[{type:'attack',enemy:E[0],post:'off'}];const x0=u.x,r=run(u,4);
  ok(r.shots.length>0&&r.shots[0].t<2.5,'standing with the enemy straight behind it: it turns its hull and fires after '+(r.shots[0]?r.shots[0].t.toFixed(1):'-')+' s');ok(r.far<=TURMAX+1e-6,'the gun never points further aft than the stop ('+deg(r.far)+')');
  ok(Math.abs(wrap(u.heading))>.7&&Math.abs(wrap(u.heading))<1.3,'the hull turns no more than it has to ('+deg(Math.abs(wrap(u.heading)))+')');}
{const{u,E}=setup('tank',[[-70,-4]]);u.turret=TURMAX;let crossed=false,min=9;u.orders=[];u.hitBy={X0:1e9};const a=wrap(-TURMAX);let through=[];for(let i=0;i<60;i++){B.turAim(u,-TURMAX,.125);through.push(rel(u));}
  ok(Math.abs(through[through.length-1]+TURMAX)<1e-6&&through.some(v=>Math.abs(v)<.13)&&through.every(v=>Math.abs(v)<=TURMAX+1e-9),'from one side of the stern to the other the gun goes round over the bow');}
{const{u,E}=setup('tank',[[-60,0]]);u.orders=[{type:'move',x:F.x+110,y:F.y,post:'off',retreat:true}];u.hitBy={X0:G.time};const r=run(u,4,()=>{u.hitBy.X0=G.time;});
  ok(u.x>F.x+15&&!r.shots.length,'withdrawing from it: it keeps its way ('+Math.round(u.x-F.x)+' m) and does not fire straight back');ok(Math.abs(wrap(u.heading))<.4,'and its hull stays on the way ('+deg(wrap(u.heading))+')');}
{const{u,E}=setup('tank',[[-40,0],[70,45]]);u.orders=[{type:'move',x:F.x+110,y:F.y,post:'off',retreat:true}];const r=run(u,2.5);
  ok(r.shots.length>0&&r.shots.every(s=>Math.abs(wrap(s.tr-Math.atan2(E[1].y-s.y,E[1].x-s.x)))<.2),'withdrawing with a nearer enemy astern it fires at the other one, which it can reach ('+r.shots.length+' shots)');}
{const{u,E}=setup('tank',[[-60,0]]);u.orders=[{type:'move',x:F.x+110,y:F.y,post:'off'}];const r=run(u,4);ok(r.shots.length>0&&u.x<F.x+25,'on a plain move order it stops, turns and fires, as it stopped to fight before ('+r.shots.length+' shots)');}
{const{u}=setup('tank',[]);u.turret=TURMAX;u.heading=0;let far=0;for(let i=0;i<80;i++){u.heading=wrap(u.heading-.1);B.turStop(u);far=Math.max(far,Math.abs(rel(u)));}ok(far<=TURMAX+1e-6&&Math.abs(rel(u)-TURMAX)<1e-6,'when the hull turns under the gun, the stop takes the gun along');}
{const{u}=setup('tank',[]);u.ty='bjorn';u.turret=0;B.turAim(u,PI,9);ok(Math.abs(Math.abs(rel(u))-PI)<1e-6,'BJÖRN\'s turret turns all the way round');}
done();

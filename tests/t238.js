// Issue 280: eleven copies of the settings button (setCap2, setTline, setPatrol, setRetake, setReserve, setSelCam, setFade, setEKapten, setKnow,
// setGlugg, setDynRes), each with localStorage, aria-pressed and text, and four ways of weighing the address against the saved value. Now one
// table (FLAGUI) and one function (setFlag). The settings code is DOM: its stretch of the source is run on stand-ins. When it was built the
// stretch gave the same flags, buttons, saved values and log lines as the old copies in 30 cases of saved values, address options and start values.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source();
const a=src.indexOf('setAutoPause(AUTOPAUSE.on);\n')+'setAutoPause(AUTOPAUSE.on);\n'.length,code=src.slice(a,src.indexOf('/* efterbehandling on or off'));
ok(/const FLAGUI=\{/.test(code)&&/function setFlag\(k,on,keep\)/.test(code)&&!/function set(Cap2|Tline|Patrol|Retake|Reserve|SelCam|Fade|EKapten|Know|Glugg|DynRes)\(/.test(code),'one table and one function, no copies');
ok((code.match(/localStorage\.setItem\(/g)||[]).length===1,'one place writes a setting to the browser');
const NAMES=['$','localStorage','BOOTQ','CAP2','TLINE','PATROL','RETAKE','RESERVE','SELCAM','FADE','CAP','setCap','KNOW','TURRET','ARMOR','DYNRES','applyRes','document','say'];
function run(store,addr,init){const btn={},mk=id=>btn[id]||(btn[id]={id,attr:{},text:'',ls:[],setAttribute(k,v){this.attr[k]=v;},addEventListener(t,f){this.ls.push(f);}});
  const ls={d:Object.assign({},store),w:[],getItem(k){return k in this.d?this.d[k]:null;},setItem(k,v){this.d[k]=v;this.w.push(k+'='+v);}};
  const F=()=>({on:init}),st={CAP2:F(),TLINE:F(),PATROL:F(),RETAKE:F(),RESERVE:F(),SELCAM:F(),FADE:F(),CAP:F(),KNOW:F(),TURRET:F(),ARMOR:F(),DYNRES:F()},said=[];
  new Function(...NAMES,code)(mk,ls,{has:k=>k in addr,get:k=>k in addr?addr[k]:null},st.CAP2,st.TLINE,st.PATROL,st.RETAKE,st.RESERVE,st.SELCAM,st.FADE,st.CAP,on=>{st.CAP.on=!!on;},st.KNOW,st.TURRET,st.ARMOR,st.DYNRES,()=>{},{body:{classList:{toggle(){}}}},(u,t)=>said.push(t));
  return{btn,ls,st,said};}
/* each button: the flag, the key it saves, and the option of the address that is read with it */
const ROWS=[['bCap2','CAP2','bh.cap2','cap2','q'],['bTidslinje','TLINE','bh.tidslinje',null,null],['bPatrol','PATROL','bh.patrol','patrol','q'],['bRetake','RETAKE','bh.retake','retake','q'],
  ['bReserve','RESERVE','bh.reserve','reserv','q'],['bSelCam','SELCAM','bh.selcam','selcam','v'],['bFade','FADE','bh.glesa','glesa','v'],['bEKapten','CAP','bh.ekapten','ekapten','q'],
  ['bKnow','KNOW','bh.know','know','know'],['bGlugg','TURRET','bh.glugg',null,'own'],['bDynRes','DYNRES','bh.dynres2',null,null]];
for(const[b,f,key,addr,rd]of ROWS){
  {const R=run({},{},false);const B=R.btn[b];ok(!!B&&B.ls.length===1,b+' has one click');if(!B)continue;B.ls[0]();ok(R.st[f].on===true&&R.ls.w.join()===key+'=1'&&B.attr['aria-pressed']==='true'&&R.said.length===1,b+': a click turns it on, saves '+key+'=1 and says so');
    B.ls[0]();ok(R.st[f].on===false&&R.ls.w[1]===key+'=0'&&B.attr['aria-pressed']==='false',b+': and off again, '+key+'=0');}
  const at=(store,ad,init)=>run(store,ad,init).st[f].on;
  if(rd==='q'){ok(at({[key]:'0'},{},true)===false&&at({[key]:'1'},{},false)===true&&at({},{},true)===true,b+': the saved value is read, a saved 0 respected');ok(at({[key]:'0'},{[addr]:'1'},true)===true,b+': ?'+addr+' wins over the saved one');}
  if(rd==='v'){ok(at({[key]:'1'},{},false)===true&&at({[key]:'0'},{},true)===false&&at({},{},true)===true&&at({},{},false)===false,b+': the saved value is the value, and with none the flag stays');ok(at({[key]:'1'},{[addr]:'0'},false)===false&&at({},{[addr]:'1'},false)===true,b+': ?'+addr+'=0 or =1 is the value');}
  if(rd==='know'){ok(at({[key]:'0'},{},true)===false&&at({[key]:'0'},{know:''},false)===true&&at({[key]:'1'},{know:'0'},true)===false,b+': saved, and ?know alone is on, ?know=0 off');}
  if(rd===null){ok(at({[key]:'1'},{},false)===false&&at({[key]:'0'},{},true)===true,b+': nothing saved is read at start');}}
done();

// Code review 19 dec. Issue 259: the chart's static picture (mapStatic) was kept per canvas under a key that held the number of destroyed
// villas, jetties and cottages, not which. A save loaded on the same island (WORLD reused) with as many destroyed villas as before but other
// ones showed the old houses until the view changed. Now the key holds the destroyed ones themselves. mapStatic is DOM: it is run on a
// stand-in canvas, counting how often the picture is drawn anew.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source(),a=src.indexOf('\nfunction mapStatic(');
const fn=src.slice(a,src.slice(a+1).search(/\n\S/)+a+1);ok(a>0,'mapStatic is there');
let draws=0;const T={a:1,b:0,c:0,d:1,e:0,f:0},ctx2=()=>({setTransform(){},clearRect(){},save(){},restore(){},drawImage(){}});
const cv={width:800,height:600,getContext:ctx2},ctx={canvas:cv,getTransform:()=>T,save(){},restore(){},setTransform(){},drawImage(){}};
const doc={createElement:()=>({width:0,height:0,getContext:ctx2})},WORLD={doc:'kust'};
const run=G=>new Function('ctx','G','WORLD','document','mapStaticDraw',fn+'\nmapStatic(ctx,800,600,1,0,0,1);')(ctx,G,WORLD,doc,()=>draws++);
run({ddead:{v:{3:1},j:{},c:{}}});const d1=draws;run({ddead:{v:{3:1},j:{},c:{}}});
ok(d1===1&&draws===1,'the same destroyed villa: the picture is kept');
run({ddead:{v:{5:1},j:{},c:{}}});ok(draws===2,'as many destroyed villas but another one (a save loaded on the same island): drawn anew');
run({ddead:{v:{5:1},j:{2:1},c:{}}});ok(draws===3,'a jetty more: drawn anew');
run({ddead:{v:{5:1},j:{2:1},c:{}}});ok(draws===3,'and kept again while nothing changes');
done();

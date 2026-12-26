// The sea chart's locked sectors are painted as one shape (issue 340, 26 Dec). Until then every locked cell was a fillRect of its own in destination-in, a mode
// that works on the whole canvas each time: 6 144 cells on island 1234 filled 13 GB of graphics memory in Edge, and the computer stood still for up to 10 s.
const fs=require('fs'),path=require('path');const L=require('./lib.js');const{ok,done}=L.head();const src=L.source();
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('not found: '+a);return src.slice(i,j)+'\n';};
function run(GW,GH,lock){const log=[];let P=[];const x={globalCompositeOperation:'source-over',clearRect(){log.push(['clear']);},save(){},restore(){},beginPath(){P=[];},rect(...r){P.push(r);},fill(){log.push(['fill',P,x.globalCompositeOperation]);},fillRect(...r){log.push(['fill',[r],x.globalCompositeOperation]);},stroke(){log.push(['stroke']);},moveTo(){},lineTo(){}};
  new Function('GW','GH','G','mkCanvas',cut('const lockC=','/* 3D markers over')+'buildLockC();')(GW,GH,{lock},()=>({getContext:()=>x}));return log;}

// (a) one fill, whatever the number of cells, covering the locked cells and nothing else, each once
const GW=40,GH=30,lock=new Uint8Array(GW*GH);let s=7;for(let i=0;i<lock.length;i++){s=(s*1103515245+12345)&0x7fffffff;lock[i]=(s>>16)%3?1:0;}
const log=run(GW,GH,lock),fills=log.filter(q=>q[0]==='fill');
ok(log[0][0]==='clear'&&fills.length===1,'the canvas is cleared and painted with one fill, not one per cell ('+fills.length+')');
const n=new Uint8Array(GW*GH);let odd=0;for(const[x,y,w,h]of fills[0][1]){if(x%4||y%4||w%4||h!==4)odd++;for(let k=0;k<w/4;k++)n[(y/4)*GW+x/4+k]++;}
ok(!odd&&n.every((v,i)=>v===lock[i]),'it covers the locked cells, each once, and no other');
ok(fills[0][1].length<lock.reduce((a,v)=>a+v,0),'cells beside each other are one rectangle');

// (b) the modes that work on the whole canvas are not used anywhere in the game: each call can cost a layer the size of the canvas
ok(!/globalCompositeOperation\s*=\s*'(source-in|source-out|destination-in|destination-atop|copy)'/.test(src),'no canvas uses a mode that works on the whole canvas at every call');
done();

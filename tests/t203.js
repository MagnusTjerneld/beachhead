// Code review 19 dec. Issue 268: GLSL leaves pow undefined for a negative base, and the road's shader took pow((d-tw)/.3,2.0), negative over
// the whole inside of the wheel tracks (a driver that computes exp2(y*log2(x)) gives NaN, black spots in the float buffer of the post
// processing, the trap of the lighthouse 15 nov). smoothstep is undefined when edge0 >= edge1, and the shaders had a dozen of those. Now the
// road squares by hand and every smoothstep has its edges rising, the falling ones written 1.0-smoothstep(b,a,x). The source is read; no GPU.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source();
ok(!/pow\(\(d-tw\)/.test(src)&&/float z=\(d-tw\)\/\.3,tr=exp\(-z\*z\);/.test(src),'the road\'s wheel tracks square (d-tw)/.3 by hand');
// every smoothstep in the file: the edges are either two numbers or an expression and the same expression less a number
const bad=[];let i=0;
for(;;){const j=src.indexOf('smoothstep(',i);if(j<0)break;let k=j+11,d=0,st=k;const a=[];
  for(;k<src.length;k++){const c=src[k];if(c==='(')d++;else if(c===')'){if(d===0)break;d--;}else if(c===','&&d===0){a.push(src.slice(st,k));st=k+1;}}
  a.push(src.slice(st,k));i=k+1;if(a.length!==3)continue;
  const A=+a[0],B=+a[1],m=/^(.+)-([\d.]+)$/.exec(a[1]);
  if(a[0].trim()!==''&&!isNaN(A)&&!isNaN(B)&&A>=B||m&&m[1]===a[0])bad.push('smoothstep('+a.join(',')+')');}
ok(!bad.length,'no smoothstep with its edges falling'+(bad.length?': '+bad.join(' '):''));
// the rewrite gives the same curve: 1-smoothstep(b,a,x) is the formula smoothstep(a,b,x) that the drivers compute with a>b
const ss=(e0,e1,x)=>{const t=Math.min(1,Math.max(0,(x-e0)/(e1-e0)));return t*t*(3-2*t);};
let md=0;for(let x=-.2;x<=1.2;x+=.01)md=Math.max(md,Math.abs(ss(.8,.2,x)-(1-ss(.2,.8,x))));
ok(md<1e-12,'1.0-smoothstep(b,a,x) draws what smoothstep(a,b,x) did ('+md.toExponential(1)+')');
done();

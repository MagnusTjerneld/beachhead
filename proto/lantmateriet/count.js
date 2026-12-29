// The division in numbers (issue 351): node proto/lantmateriet/count.js [seeds, comma list] [hab 0 to 1] [why]
const L=require('../../tests/lib.js'),P=require('./plan.js'),B=L.game(),[,,sd,hb,why]=process.argv;B.LANDT.hold=true;
for(const s of (sd||'1234,5132,2024,9052').split(',').map(Number)){B.newGame(s);const w={},D=B.W.decor,p=P.lmPlan(B.W,B,{...B.W._lmo,hab:hb&&hb!=='-'?+hb:null,why:w}),{service,...q}=p.stats;
  console.log(String(s).padEnd(5),p.habName.padEnd(14),p.hab.toFixed(2),'today '+D.villas.length+'v '+D.cabins.length+'c',Object.entries(q).map(([k,v])=>k+' '+(k==='lawn'?(v*100).toFixed(1)+'%':typeof v==='number'?+v.toFixed(1):v)).join(', '),service.every(x=>x.ok)?'':'A POINT WITHOUT A ROAD');if(why)console.log('   ',JSON.stringify(w));}

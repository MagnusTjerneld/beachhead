// Code review 19 dec. Issue 254: texts that did not follow the values. scenSitesF gives 'färjans väg' and 'väg till färjeläget', but SCEN_WHY had
// 'färjans väg in' and lacked the other, so Ny ö showed the general text; scenFit's catch turned an error in buildWorld into "får inte plats"
// without a word; and the crew mission's briefing said "Fienden inom 15 m" whatever MIS_CFG.crewTaken was.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
const keys=new Set();for(const m of src.matchAll(/fail\('([^']+)'\)/g))keys.add(m[1]);for(const m of src.matchAll(/_sitesWhy='([^']+)'/g))keys.add(m[1]);
const why=src.slice(src.indexOf('const SCEN_WHY={'),src.indexOf('};',src.indexOf('const SCEN_WHY={')));
const miss=[...keys].filter(k=>why.indexOf("'"+k+"':")<0&&why.indexOf(k+':')<0);
ok(keys.size>=8&&!miss.length,'every reason scenSites and scenSitesF give has a text in SCEN_WHY ('+keys.size+' reasons'+(miss.length?', missing '+miss.join(', '):'')+')');
ok(/catch\(e\)\{ok=false;why='';console\.warn\(/.test(src),'scenFit logs the error it catches');
// the briefing follows MIS_CFG.crewTaken
B.newGame(1888,null,{uppdrag:'crew'});const G=B.G;
if(G.mission==='crew'){const c0=B.MIS_CFG.crewTaken;B.MIS_CFG.crewTaken=23;const t=JSON.stringify(B.misBrief().rows);B.MIS_CFG.crewTaken=c0;
  ok(/Fienden inom 23 m/.test(t)&&!/inom 15 m/.test(t),'the crew briefing says the value of MIS_CFG.crewTaken');}
else ok(false,'ö 1888 can be played as the crew mission');
done();

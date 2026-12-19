// Code review 19 dec. Issue 269: the headlights and the engine sounds took every live unit as a vehicle: the crew on foot (issue 124) got a
// headlight 5.5 m up and KROK's rotor thump, a MUS stowed in VARG took one of the six lights, and a vehicle hanging under KROK had a light
// and an engine at full revs (its speed was KROK's). Now one predicate, hasEngine, says which have lights and an engine, and both use it.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
const he=B.hasEngine;ok(typeof he==='function','hasEngine is there');
if(he){
  ok(he({kind:'tank'})&&he({kind:'drone',air:true})&&he({kind:'krok'})&&he({kind:'mus'}),'a VARG, a HÖK, a KROK and a MUS on its own have them');
  ok(!he({kind:'crew'}),'the crew on foot has neither');
  ok(!he({kind:'mus',carried:'u3'}),'nor a MUS stowed in VARG');
  ok(!he({kind:'tank',carried:'K1'}),'nor a vehicle hanging under KROK');
  ok(!he({kind:'krok',dead:true})&&!he({kind:'tank',dead:true}),'nor a dead unit or a dead KROK');}
const sky=src.slice(src.indexOf('// headlights: nearest vehicles'),src.indexOf('// point lights:'));
ok(/const veh=d>\.05\?\[\.\.\.G\.units,\.\.\.G\.kroks\]\.filter\(hasEngine\):\[\]/.test(sky),'the headlights take their vehicles through hasEngine');
const aud=src.slice(src.indexOf('\nfunction updAudio('),src.indexOf('// one-shots from the event stream'));
ok(/for\(const u of \[\.\.\.G\.units,\.\.\.G\.kroks\]\)\{if\(!hasEngine\(u\)\)continue;/.test(aud),'the engine sounds too');
done();

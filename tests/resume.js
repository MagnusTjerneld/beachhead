// Resume of a recorded game (issue 194 point 2, Magnus 16 nov): reads a recording (Spela in testrunda, the format is described in the file's
// legend) and writes the game as a timeline: the player's taken points and losses beside what the enemy captain knew (seen, lost) and decided
// (alarm, counter, reinf, wait, noreserve, hear, mute, found, level, silent, gather, retake; any other raw), the trials and flags (issue 281), and the player's answers to questions (svar, issue 282). A new island (the event ö,
// issue 286) starts a new round with a line of its own, since the game's clock begins at 0 again. Usage: node tests/resume.js fil.json [--utan-vet] [--bara-beslut]
//   --utan-vet     leave out the captain's seen and lost lines (what he knew)
//   --bara-beslut  only the captain's decisions and the player's taken points
// The player's side comes from the log lines of the recording (the points "X tagen.", the units "Träffad. Signalen bruten." and the crew),
// the captain's from the events of the type kapten. Not DOM, not the game: it reads the file only (export: resume(rec, opt) -> lines).
const fs=require('fs');
const fmt=t=>{t=Math.max(0,Math.floor(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');};
const refTxt=refs=>(refs||[]).map(r=>r.u+(r.age!=null?' ('+Math.round(r.age)+' s sedan)':'')).join(', ');
const whyTxt=w=>w?Object.keys(w).map(k=>k+' '+w[k]).join(', '):'';
/* the trials and flags (issue 281): the head's flags, and the event flaggor when one is switched; the names are those of the game's FLAG_NAME */
const FLAG_NAME={cap:'Fiendens kapten',share:'delad syn',know:'Vad vi vet',cap2:'Tyst anfall',turret:'Glugg',armor:'Pansar',patrol:'Patruller',retake:'Återtagande',reserve:'Reserv och samling',
  kust:'Kustartilleri',selcam:'Kameran följer valet',fade:'Glesare skog runt kameran',tline:'Tidslinje',autopause:'Autopaus'};
const flagTxt=(f,keys)=>(keys||Object.keys(f||{})).map(k=>(FLAG_NAME[k]||k)+(f[k]?' på':' av')).join(', ');
function resume(rec,opt){
  opt=opt||{};const ev=(rec&&rec.events)||[],rounds=[{head:null,out:[]}];let out=rounds[0].out;
  for(const e of ev){
    /* issue 286: a new island (the event ö from newGame) starts a new round, whose clock begins at 0 again */
    if(e.type==='ö'){rounds.push({head:e,out:[]});out=rounds[rounds.length-1].out;continue;}
    if(e.type==='meddelande'&&e.text){
      let m;
      if(!/^Avlyssnat/.test(e.text)&&(m=/^(.+?) tagen\./.exec(e.text)))out.push({t:e.t,side:'du',p:0,txt:'tog '+m[1].replace(/^Radiomasten vid /,'radiomasten vid ')});
      else if(/Signalen bruten|^Besättningen föll/.test(e.text))out.push({t:e.t,side:'du',p:1,txt:e.who?'förlorade '+e.who:'förlorade besättningen'});
      else if(/^Avlyssnat/.test(e.text)&&!opt.bara)out.push({t:e.t,side:'hör',p:3,txt:e.text.replace(/^Avlyssnat: /,'')});}
    else if(e.type==='svar'&&!opt.bara)out.push({t:e.t,side:'du',p:2,txt:'svarade '+JSON.stringify(e.val)+(e.who?' till '+e.who:'')+(e.text?' på "'+String(e.text).slice(0,90)+'"':'')});/* issue 282 */
    else if(e.type==='flaggor'&&!opt.bara)out.push({t:e.t,side:'prov',p:2,txt:'slog om '+flagTxt(e.flags,e.changed)});
    else if(e.type==='kapten'){
      const z=e.p||(e.z!=null?'zon '+e.z:'');
      switch(e.d){
        case'seen':if(!opt.utanVet&&!opt.bara)out.push({t:e.t,side:'kapten vet',p:3,txt:'ser '+e.u+(e.by?' ('+e.by+' såg, '+Math.round(e.age||0)+' s gammalt)':'')+(e.x!=null?' vid '+e.x+','+e.y:'')});break;
        case'lost':if(!opt.utanVet&&!opt.bara)out.push({t:e.t,side:'kapten vet',p:3,txt:'tappar '+e.u+(e.dead?' (utslagen)':'')});break;
        case'alarm':out.push({t:e.t,side:'kapten',p:2,txt:'larm vid '+z+', '+e.n+' pjäser vrids'+(e.refs&&e.refs.length?' mot '+refTxt(e.refs):'')});break;
        case'counter':out.push({t:e.t,side:'kapten',p:1,txt:'motanfall mot '+z+' med '+e.n+' förband'+(e.refs&&e.refs.length?', byggt på '+refTxt(e.refs):', utan sedd styrka')+(e.why?' ['+whyTxt(e.why)+']':'')});break;
        case'reinf':out.push({t:e.t,side:'kapten',p:1,txt:'förstärker '+z+' med '+e.n+' förband'+(e.why?' ['+whyTxt(e.why)+']':'')});break;
        case'wait':out.push({t:e.t,side:'kapten',p:2,txt:'avvaktar vid '+z+' (för svag för motanfall)'+(e.why?' ['+whyTxt(e.why)+']':'')});break;
        case'noreserve':out.push({t:e.t,side:'kapten',p:2,txt:'ingen reserv ledig'+(e.for?' för '+e.for:'')+(z?' vid '+z:'')});break;
        case'hear':out.push({t:e.t,side:'kapten',p:2,txt:'hör skott och larmar vid '+z+(e.n?', '+e.n+' pjäser vrids':'')});break;
        case'mute':out.push({t:e.t,side:'kapten',p:2,txt:'en tyst post vid '+z+' ger larm'+(e.n?', '+e.n+' pjäser vrids':'')});break;
        case'found':out.push({t:e.t,side:'kapten',p:2,txt:'märker att '+z+' är tagen ('+(e.by==='roll'?'vid anropet':'av '+e.by)+')'});break;/* issue 242 */
        case'level':if(!opt.bara)out.push({t:e.t,side:'kapten',p:3,txt:'nivå '+(e.lvl==='alarm'?'larm':'lugnt')});break;
        case'gather':out.push({t:e.t,side:'kapten',p:1,txt:'samlar '+e.n+' förband'+(e.at?' vid '+e.at.x+','+e.at.y:'')+' före motanfall mot '+z+(e.why?' ['+whyTxt(e.why)+']':'')});break;/* issue 290 */
        case'retake':{const ph=e.why&&e.why.ph;out.push({t:e.t,side:'kapten',p:ph==='done'?0:1,txt:ph==='start'?'framme vid '+z+', räknar ned för att ta tillbaka den':ph==='break'?'nedräkningen vid '+z+' bryts':ph==='done'?'tar tillbaka '+z:'återtagande vid '+z+(e.why?' ['+whyTxt(e.why)+']':'')});break;}
        case'silent':out.push({t:e.t,side:'kapten',p:0,txt:'ledningen tystnar (ledningscentralen tagen)'});break;
        default:{const{t,type,d,...r}=e;out.push({t:e.t,side:'kapten',p:2,txt:'beslut '+d+' '+JSON.stringify(r)});}}}}/* an unknown decision is written raw, so that the next kind shows (issue 290) */
  const lines=[];for(const r of rounds){if(r.head)lines.push('-- Ny ö: Ö '+r.head.seed+(r.head.island?' '+r.head.island:'')+(r.head.doctrine?' · '+r.head.doctrine:'')+' --');
    r.out.sort((a,b)=>a.t-b.t);for(const o of r.out)lines.push(fmt(o.t)+'  '+o.side.padEnd(10)+' '+o.txt);}
  return lines;}
module.exports={resume,fmt,flagTxt,FLAG_NAME};
if(require.main===module){
  const f=process.argv[2];if(!f){console.log('node tests/resume.js inspelning.json [--utan-vet] [--bara-beslut]');process.exit(1);}
  const rec=JSON.parse(fs.readFileSync(f,'utf8'));
  const a=process.argv.slice(3),opt={utanVet:a.includes('--utan-vet'),bara:a.includes('--bara-beslut')};
  const last=(rec.events||[]).find(e=>e.type==='slut');
  console.log('Ö '+rec.seed+(rec.island?' '+rec.island:'')+(rec.doctrine?' · '+rec.doctrine:'')+(last?' · '+(last.won?'vunnet':'förlorat')+' vid '+fmt(last.t):''));
  if(rec.flags)console.log('Prov och flaggor: '+flagTxt(rec.flags));
  for(const l of resume(rec,opt))console.log(l);}

// Skapar en GitHub-issue per fynd ur granskarnas rapporter r1.md till r12.md.
// node mkissues.js          skriver bara ut vad som skulle skapas
// node mkissues.js --go     skapar dem med gh och skriver created.json
const fs=require('fs'),path=require('path'),cp=require('child_process');
const D=__dirname,GO=process.argv.includes('--go'),REPO='MagnusTjerneld/beachhead',TAG='granskning 19 dec';
const DEL={1:'rad 515 till 1309: rutnät, sökväg, höjd, ö-generatorns början',2:'rad 1310 till 2147: försvarsplanen, master, ö-bygget',3:'rad 2148 till 3143: spelstart, step, updateUnit',4:'rad 3144 till 4081: GÄDDA, eld, spaning',5:'rad 4082 till 5340: move, fiendens kapten, updateEnemy',6:'rad 5341 till 6814: uppdrag, scenarier, KROK, order',7:'rad 6815 till 8072: minor, sparning, sjökort',8:'rad 8073 till 9641: 3D-modellerna',9:'rad 9642 till 10848: scen, vatten, sync3D, kamera',10:'rad 10849 till 12236: HUD, inmatning, hjul, ljud',11:'rad 12237 till 13577: titel, trailer, inspelning, bildrutan',12:'tester, verktyg, CI, HTML och CSS'};
// Per fynd "rapport-nummer": skip, into (slås ihop med ett annat fynd), title, labels (utöver etiketten för granskningen), note (min kontroll).
const M=JSON.parse(fs.readFileSync(path.join(D,'map.json'),'utf8'));
const clean=s=>s.replace(/[\u2013\u2014]/g,'-');
const finds={};
for(let r=1;r<=12;r++){const f=path.join(D,'r'+r+'.md');if(!fs.existsSync(f)){console.log('SAKNAS r'+r);continue;}
  const t=clean(fs.readFileSync(f,'utf8')).replace(/\r/g,'');const re=/^### (\d+)\. (.*)$/gm;let m,hits=[];
  while((m=re.exec(t)))hits.push({n:+m[1],title:m[2].trim(),at:m.index,end:m.index+m[0].length});
  hits.forEach((h,i)=>{let stop=i+1<hits.length?hits[i+1].at:t.length;const nx=t.slice(h.end,stop).search(/^## /m);if(nx>=0)stop=h.end+nx;
    const body=t.slice(h.end,stop).trim();const sv=(body.slice(0,500).match(/\b(hög|medel|låg)\b/i)||['','?'])[1].toLowerCase();
    finds[r+'-'+h.n]={key:r+'-'+h.n,r,n:h.n,title:h.title,body,sev:sv};});}
const out=[];
for(const k of Object.keys(finds)){const f=finds[k],m=M[k]||{};if(m.skip||m.into)continue;
  const parts=[f,...Object.keys(M).filter(q=>M[q].into===k&&finds[q]).map(q=>finds[q])];
  let body='Källa: code review 19 dec 2026 av gren claude/27nov (765c708). Radnummer gäller den commiten och flyttar sig.\n\n';
  for(const p of parts){body+=(parts.length>1?'## '+p.title+'\n\n':'')+'Granskare '+p.r+' ('+DEL[p.r]+'), fynd '+p.n+'.\n\n'+p.body+'\n\n';}
  body+='---\n'+(m.note?'Kontroll av den som höll ihop granskningen: '+m.note+'\n\n':'Inte kontrollerat utöver granskarens egen läsning av koden. Inget är kört om det inte står "mätt".\n\n')+'Allvar enligt granskaren: '+f.sev+'.';
  const labels=[TAG,...(m.labels||['bug'])];
  out.push({key:k,title:(m.title||f.title).replace(/\.$/,''),sev:m.sev||f.sev,labels,body});}
const unknown=Object.keys(M).filter(k=>!finds[k]);if(unknown.length)console.log('I map.json men inte i rapporterna:',unknown.join(' '));
if(!GO){for(const o of out)console.log(o.key.padEnd(6),o.sev.padEnd(6),o.labels.slice(1).join(',').padEnd(20),o.title.slice(0,110));console.log(out.length,'issues');process.exit(0);}
const donef=path.join(D,'created.json');const done=fs.existsSync(donef)?JSON.parse(fs.readFileSync(donef,'utf8')):{};
for(const o of out){if(done[o.key])continue;const bf=path.join(D,'body.tmp.md');fs.writeFileSync(bf,o.body);
  const a=['issue','create','-R',REPO,'--title',o.title,'--body-file',bf];for(const l of o.labels)a.push('--label',l);
  const r=cp.spawnSync('gh',a,{encoding:'utf8'});if(r.status!==0){console.log('FEL',o.key,r.stderr);break;}
  const url=r.stdout.trim().split('\n').pop();done[o.key]={url,num:+url.split('/').pop(),title:o.title,sev:o.sev,labels:o.labels};fs.writeFileSync(donef,JSON.stringify(done,null,1));console.log(o.key,url);}

// The land division is the game's own (THE LAND DIVISION in index.html, issue 351). This reads it from there for the bench, count.js, check.js and shapes.js
const fs=require('fs'),path=require('path'),h=fs.readFileSync(path.join(__dirname,'..','..','index.html'),'utf8').replace(/\r/g,''),a=h.indexOf('/* ================= THE LAND DIVISION (issue 351'),b=h.indexOf('/* ================= end of the land division');
if(a<0||b<a)throw new Error('the land division was not found in index.html');const source=h.slice(a,b);
module.exports={source,...new Function(source+'\nreturn{lmPlan,lmForm,lmCars,lmHab,lmHabName,lmHash,LM_ROAD,LM_KEEP,LM_SEA,lmWhen};')()};

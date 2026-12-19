// Code review 19 dec. Issue 277: askOpen (the reminder every ASK_REMIND seconds) was a copy of the box's KROK test, "the same test as the
// banner", while the box since 27 nov shows the general questions too. Now one function, askBox, gives the box's question, KROK's set-down
// first and else the newest log line whose wait goes on, and both uiTick and askOpen use it. Whether the reminder should ring for every
// question is a decision left to Magnus on the issue: askOpen still answers only for KROK. Both are DOM; they are run on stand-ins.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source(),fn=n=>{const a=src.indexOf('\nfunction '+n+'(');return a<0?'':src.slice(a,src.slice(a+1).search(/\n\S/)+a+1);};
const ab=fn('askBox'),ao=fn('askOpen');ok(!!ab&&!!ao,'askBox and askOpen are there');
const mk=G=>new Function('G',ab+ao+'\nreturn{askBox,askOpen};')(G);
const cg={name:'VARG 1'},K={id:'K1',cargo:cg,waitDrop:{cg,ask:{},t:5}},line={who:'VARG 2',text:'Avvaktar.',acts:[{l:'Fortsätt'}],ask:()=>true};
let G={kroks:[K],log:[line]},M=ab&&mk(G);
if(M){ok(M.askBox().qk===K&&M.askOpen(),'KROK waiting with a load: the box shows it, and the reminder rings');
  G={kroks:[],log:[line]};M=mk(G);ok(M.askBox().LQ===line,'a unit that waits: the box shows its line');
  ok(!M.askOpen(),'and the reminder stays for KROK alone, as before (the question on the issue)');
  K.waitDrop.ask.quiet=1;G={kroks:[K],log:[]};M=mk(G);ok(!M.askBox()&&!M.askOpen(),'a KROK question put aside with Vänta: neither');}
const ui=src.slice(src.indexOf("{const el=$('mapAsk')"),src.indexOf("{const el=$('mapAsk')")+400);
ok(/askBox\(\)/.test(ui)&&!/G\.kroks\.find\(q=>!q\.dead&&q\.waitDrop/.test(ui),'uiTick takes the box\'s question from askBox, not a copy of the test');
done();

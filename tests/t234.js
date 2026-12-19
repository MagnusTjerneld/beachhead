// Issue 302: (1) openWheel tried only the first chosen unit against the command net, so the wheel stayed shut when that one was out and the
// others in, and opened with all of them out as long as the first was in; now it tries them all and shuts only when none is heard. (2) the log
// was drawn again only when something new was said, so a line whose question had stopped asking kept its buttons; now uiTick draws it again
// when the rows with buttons change (logBtns). The wheel and uiTick are DOM: their source is read, logBtns is run headless.
const L=require('./lib.js');L.seed();const B=L.game(),{ok,done}=L.head(),src=L.source();
{const a=src.indexOf('\nfunction openWheel('),f=src.slice(a,src.indexOf('let title=',a));
  ok(/selUnits\(\)/.test(f)&&/!all\.some\(heard\)/.test(f)&&/noContact\(all\)/.test(f)&&!/noContact\(\[su\]\)/.test(f),'openWheel shuts only when none of the chosen units is in the net');}
{const a=src.indexOf('\nfunction uiTick('),f=src.slice(a,src.indexOf('\nfunction ',a+5));ok(/if\(logBtns\(\)!==logBtnK\)renderLog\(\);/.test(f),'uiTick draws the log again when the rows with buttons change');
  const r=src.slice(src.indexOf('\nfunction renderLog('),src.indexOf('\n}\n',src.indexOf('\nfunction renderLog(')));ok(/logBtnK=logBtns\(\)/.test(r),'renderLog notes the rows it drew with buttons');}
B.newGame(5756);const G=B.G;G.running=true;G.log.length=0;G.time=100;
let asks=true;B.say(null,'En fråga',[{l:'Ja',f:()=>{}}],false,()=>asks);B.say(null,'Ett svar att välja',[{l:'Ok',f:()=>{}}]);
const k0=B.logBtns();ok(/En fråga/.test(k0)&&/Ett svar/.test(k0),'both new lines have their buttons');
G.time=200;const k1=B.logBtns();ok(/En fråga/.test(k1)&&!/Ett svar/.test(k1),'after 90 s the line that does not ask loses them, the question keeps them');
asks=false;const k2=B.logBtns();ok(!/En fråga/.test(k2)&&k2!==k1,'and when the question stops asking the key changes, so the log is drawn again');
done();

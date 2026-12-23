// Code review 19 dec. Issue 288: there was no listener on visibilitychange. With the tab in the background requestAnimationFrame stops and
// the game with it, but the engines kept their last level and the noise and the music played on, as if the game went on; and the trailer,
// whose clock is the sound's (FILM.clock 'audio'), jumped ahead. Now audVis suspends the sound when the tab is hidden and resumes it when
// it shows again, but only a context it suspended itself (not one the browser holds before the first click). DOM: run on stand-ins.
const L=require('./lib.js'),{ok,done}=L.head(),src=L.source(),a=src.indexOf('\nfunction audVis(');
const fn=a<0?'':src.slice(a,src.slice(a+1).search(/\n\S/)+a+1);ok(!!fn,'audVis is there');
ok(/document\.addEventListener\('visibilitychange',audVis\)/.test(src),'and listens to visibilitychange');
if(fn){const log=[],ctx={state:'running',suspend(){log.push('suspend');this.state='suspended';},resume(){log.push('resume');this.state='running';}},AUD={ctx},doc={hidden:false};
  const run=()=>new Function('AUD','document',fn+'\naudVis();')(AUD,doc);
  doc.hidden=true;run();ok(log.join()==='suspend'&&ctx.state==='suspended','the tab hidden: the sound is suspended');
  doc.hidden=false;run();ok(log.join()==='suspend,resume'&&ctx.state==='running','shown again: it goes on');
  // a context the browser holds before the player's first click is left alone
  const l2=[],c2={state:'suspended',suspend(){l2.push('s');},resume(){l2.push('r');}},A2={ctx:c2};
  new Function('AUD','document',fn+'\naudVis();')(A2,{hidden:true});new Function('AUD','document',fn+'\naudVis();')(A2,{hidden:false});
  ok(!l2.length,'a context that was not running is neither suspended nor resumed by the tab');
  new Function('AUD','document',fn+'\naudVis();')({ctx:null},{hidden:true});ok(true,'and with no sound yet nothing happens');}
done();

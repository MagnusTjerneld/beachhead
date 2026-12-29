/* the bench's worker: the game's own island generator (index.html's script, headless) and the division, so that any seed can be divided without starting the game */
self.onmessage=e=>{const{seed,hab,id,form,cars}=e.data,B=self.__BH;B.LANDT.hold=true;try{if(self.lmSeed!==seed){B.newGame(seed);self.lmSeed=seed;}const W=B.W,D=W.decor||{},N=B.GW*B.GH,el=new Float32Array(N);for(let i=0;i<N;i++)el[i]=B.heightAt((i%B.GW+.5)*B.CELL,((i/B.GW|0)+.5)*B.CELL);
    const xy=a=>(a||[]).map(q=>({x:q.x,y:q.y,a:q.a||0,len:q.len,k:q.kind||q.style||q.type})),line=a=>(a||[]).map(r=>r.map(q=>[q.x,q.y]));const t=new Float32Array(W.trees.length*2);W.trees.forEach((q,i)=>{t[i*2]=q.x;t[i*2+1]=q.y;});
    const plan=lmPlan(W,B,{...W._lmo,hab,seed,form:form||null,cars:cars==null?null:cars});delete plan.own;
    self.postMessage({id,seed,name:B.islandName(seed),GW:B.GW,GH:B.GH,C:B.CELL,el,grid:Uint8Array.from(W.baseGrid),mark:Uint8Array.from(W.mark),trees:t,plan,seedHab:lmHab(seed),
      today:{roads:line(W.roads),lanes:line(W.lanes),villas:xy(D.villas),cabins:xy(D.cabins),sheds:xy(D.sheds),jetties:xy(D.jetties),farms:xy((W.farms||[]).filter(f=>!f.core)),relays:xy(W.relays),harbour:W.harbor?{x:W.harbor.x,y:W.harbor.y}:null,landing:{x:W.landing.x,y:W.landing.y}}});}
  catch(err){self.postMessage({id,seed,error:String(err&&err.stack||err).slice(0,500)});}};
self.postMessage({ready:true});

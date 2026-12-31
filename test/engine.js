const E=require('../engine/omok-engine.js');
E({wasmBinary:require('fs').readFileSync(__dirname+'/../engine/omok-engine.wasm'),printErr:console.error}).then(m=>{
 const init=m.cwrap('om_init','number',[]),st=m.cwrap('om_state','string',['number','number','string']),go=m.cwrap('om_go','string',['number','number','string','number','number','number','number','number']);
 let t=Date.now();console.log('init',init(),Date.now()-t);
 const at=(s,n)=>`${n%s},${n/s|0}`;
 for(const [r,s,mv,nd,ms,d,k] of [[0,15,'7,7 8,8',0,2000,99,3],[2,15,'7,7 7,6',0,2000,99,3],[0,19,'9,9 10,10',0,1500,99,2],[0,15,'7,7',0,1000,99,1],[1,15,'',0,500,99,1],
   [0,15,'7,7 7,6 8,7 9,6 6,7 0,0',0,1000,99,2],[0,15,'7,7 7,6 8,7 9,6 6,7',0,1000,99,3],[2,15,'7,7 0,0 8,7 0,14 9,8 14,0 9,9 14,14',20000,0,99,2],[0,15,'7,7 0,0 8,7 0,1 6,7 0,2 5,7',20000,0,99,2]]){
  t=Date.now();const x=JSON.parse(go(r,s,mv,nd,ms,d,k,0));console.log(r,s,mv,'->',at(s,x.best),x.nodes,Date.now()-t+'ms',x.top.map(y=>at(s,y.m)+' '+y.w.toFixed(2)+' '+(y.mate??'')+' pv'+y.pv.length).join(' | '))}
 const q=JSON.parse(st(2,15,'7,7 0,0 8,7 0,14 9,8 14,0 9,9 14,14'));console.log('ban',q.ban.map(n=>at(15,n)));
 console.log(q.p.length);
});

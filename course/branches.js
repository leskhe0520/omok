// 주형마다 백의 넷째 수 셋을 골라 열한 수까지 이어 읽는다: node course/branches.js
const fs=require('fs'),D=__dirname+'/../',Z=15;const {wrapEngine}=new Function(fs.readFileSync(D+'web/brain.js','utf8')+';return{LEVELS,wrapEngine}')();
require(D+'engine/omok-engine.js')({wasmBinary:fs.readFileSync(D+'engine/omok-engine.wasm'),print(){},printErr(){}}).then(m=>{const g=wrapEngine(m),F=__dirname+'/openings.json',O=JSON.parse(fs.readFileSync(F));
  const th=(mv,ms,n=1)=>g.think({rule:2,size:Z,moves:mv},{ms,multi:n});
  for(const o of O){if(o.br)continue;o.br=[];o.bw=[];for(const[b]of o.b4.slice(0,3)){const pv=[b];let w=null;while(pv.length<11){const r=th([...o.m,...pv],pv.length==1?2500:900);if(r.best==null)break;if(w==null)w=r.top[0].w;pv.push(r.best);if(r.top[0].mate==1)break}o.br.push(pv);o.bw.push(+w.toFixed(2))}
    o.pv=o.br[0];console.log(o.n,o.bw.join(' '));fs.writeFileSync(F,JSON.stringify(O))}});

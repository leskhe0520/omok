// games.jsonl에서 해설할 판을 고르고, 이기는 길을 끝까지 이어 games.json으로 만든다: node course/pickgames.js games.jsonl
const fs=require('fs'),D=__dirname+'/../',Z=15,{solve}=require('./vcf.js');const {wrapEngine}=new Function(fs.readFileSync(D+'web/brain.js','utf8')+';return{LEVELS,wrapEngine}')();
require(D+'engine/omok-engine.js')({wasmBinary:fs.readFileSync(D+'engine/omok-engine.wasm'),print(){},printErr(){}}).then(m=>{const g=wrapEngine(m),think=(mv,o)=>g.think({rule:2,size:Z,moves:mv},o),banned=s=>g.state({rule:2,size:Z,moves:s}).ban;
  const near=(mv,i)=>mv.slice(0,i).some(n=>Math.max(Math.abs(n%Z-mv[i]%Z),Math.abs((n/Z|0)-(mv[i]/Z|0)))<=4);
  const line=mv=>{const r=think(mv,{ms:4000,fresh:1}),t=r.top[0];if(!(t.mate>0))return null;let pv=[...t.pv];while(pv.length<t.mate){const q=think([...mv,...pv],{nodes:400000});if(!q.top[0]?.mate)return null;pv.push(...(q.top[0].pv[0]==q.best?q.top[0].pv:[q.best]))}return pv.slice(0,t.mate)};
  const all=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(JSON.parse).filter(x=>x.m.every((n,i)=>i<3||near(x.m,i))&&x.m.length>=19&&x.k>=5&&x.t-x.k<=12&&x.mate<=21);
  all.sort((a,b)=>(b.k+b.m.length/3+b.d*10)-(a.k+a.m.length/3+a.d*10));console.log('후보',all.length);
  const out=[],o=new Set;for(const w of[0,1,0,1,0,1]){for(const x of all){if(x.w!=w||x.used||o.has(x.o))continue;x.used=1;let pv=null,t=x.t;
      // 너무 긴 길이면 이긴 쪽의 다음 차례로 옮겨 열한 수 안쪽이 되는 장면을 찾는다
      for(;t<x.m.length-4;t+=2){pv=line(x.m.slice(0,t));if(pv&&pv.length<=17)break;pv=null}if(!pv||pv.length<7)continue;o.add(x.o);
      const vcf=solve(x.m.slice(0,t),2,w,{banned,max:9});const O=JSON.parse(fs.readFileSync(__dirname+'/openings.json'))[x.o];
      x.t=t;x.pv=pv;x.title=`${O.n}, ${w?'백':'흑'}이 ${pv.length+1>>1}수를 읽어 이긴 판`;delete x.used;out.push(x);console.log(x.title,x.m.length,'k',x.k,'t',t,vcf?'연속4':'');break}}
  fs.writeFileSync(__dirname+'/games.json',JSON.stringify(out))});

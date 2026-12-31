// 모든 문제의 정답 수순을 규칙대로 놓아 본다: node test/problems.js
const fs=require('fs'),D=__dirname+'/../';const {wrapEngine}=new Function(fs.readFileSync(D+'web/brain.js','utf8')+';return{LEVELS,wrapEngine}')();const C=JSON.parse(fs.readFileSync(D+'course/course.json'));
require(D+'engine/omok-engine.js')({wasmBinary:fs.readFileSync(D+'engine/omok-engine.wasm'),print(){},printErr(){}}).then(m=>{const g=wrapEngine(m);let n=0,bad=0;
  const cells=(moves,rule)=>{const st=g.state({rule,size:15,moves}),o=[];for(let i=0,k=0;i<st.p.length;k++){if(st.p[i]=='.'){i++;continue}o[k]=[parseInt(st.p[i+8],16),parseInt(st.p[i+9],16)];i+=10}return{o,ban:st.ban}};
  const games=C.parts.flatMap(p=>p.L.flatMap(l=>l.s.filter(s=>s.pv).map(s=>[l.id,{k:'w',r:s.r||0,m:s.m,pv:s.pv}])));
  const seen=new Set;for(const[k,z]of[...Object.entries(C.P).flatMap(([k,a])=>a.map(z=>[k,z])),...games]){n++;const E=t=>{bad++;console.log(k,t,JSON.stringify(z).slice(0,160))};const key=z.r+z.k+z.m.join();if(seen.has(key))E('같은 문제');seen.add(key);
    if(!z.pv){for(const a of z.a){const s=cells(z.m,z.r);if(!s.o[a]||z.m.length%2==0&&s.ban.includes(a))E('둘 수 없는 답 '+a)}continue}
    const mv=[...z.m],c=mv.length%2;z.pv.forEach((u,i)=>{const s=cells(mv,z.r),t=mv.length%2;if(!s.o[u])return E('막힌 자리');if(!t&&s.ban.includes(u)&&t==c)E('금수 '+i);const five=s.o.findIndex((x,j)=>x?.[1-t]==13&&!(1-t==0&&s.ban.includes(j)));
      if(i==z.pv.length-1&&(s.o[u][t]!=13||t!=c)){const q=cells([...mv,u],z.r),f=[];q.o.forEach((x,j)=>x[1]==13&&f.push(j));if(!(z.r==2&&t==1&&t==c&&f.length&&f.every(j=>q.ban.includes(j))))E('마지막이 다섯이 아님')}if(t!=c&&five>=0&&s.o[u][c]!=13&&s.o[u][t]!=13)E('막지 않은 응수 '+i);mv.push(u)})}
  console.log(n,'문제 확인, 잘못',bad);process.exit(bad?1:0)});

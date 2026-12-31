// 빠른 대국에서 연속 4 문제와 수비 문제 후보를 뽑는다: node course/mine2.js <씨앗> <초> > 후보.jsonl
const fs=require('fs'),D=__dirname+'/../',{solve,Z}=require('./vcf.js');const {wrapEngine}=new Function(fs.readFileSync(D+'web/brain.js','utf8')+';return{LEVELS,wrapEngine}')();
let s0=+process.argv[2]||1;const rnd=()=>{s0=(s0+0x6D2B79F5)|0;let t=Math.imul(s0^s0>>>15,1|s0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};Math.random=rnd;
const end=Date.now()+1000*(+process.argv[3]||60);
require(D+'engine/omok-engine.js')({wasmBinary:fs.readFileSync(D+'engine/omok-engine.wasm'),print(){},printErr(){}}).then(m=>{const g=wrapEngine(m),banned=s=>g.state({rule:2,size:Z,moves:s}).ban;
  const cells=(moves,rule)=>{const st=g.state({rule,size:Z,moves}),o=[];for(let i=0,n=0;i<st.p.length;n++){if(st.p[i]=='.'){i++;continue}const h=[...st.p.slice(i,i+10)].map(x=>parseInt(x,16));o[n]=[{d:h.slice(0,4),k:h[8]},{d:h.slice(4,8),k:h[9]}];i+=10}return{o,ban:st.ban}};
  const lens=x=>x?x.n:0;let games=0;
  while(Date.now()<end){games++;const rule=rnd()<.4?0:2,mv=[112],b=[];b[112]=0;const put=n=>{b[n]=mv.length%2;mv.push(n)};for(let i=0;i<3+(rnd()*4|0);i++){let n;do n=(4+(rnd()*7|0))*Z+4+(rnd()*7|0);while(b[n]!=null);put(n)}
    const pick=()=>[3,4,4,5,5,6][rnd()*6|0],lv=[pick(),pick()],got={};
    while(mv.length<64){const c=mv.length%2,s=cells(mv,rule),five=k=>s.o.some((x,n)=>x[k].k==13&&!(k==0&&s.ban.includes(n)));
      if(mv.length>8){
        if(process.argv[4]!='rare'&&five(c)&&!got.f&&rnd()<.2){got.f=1;console.log(JSON.stringify({t:'five',rule,mv:[...mv]}))}
        else if(process.argv[4]!='rare'&&!five(c)&&five(1-c)&&!got.bl&&rnd()<.2){got.bl=1;console.log(JSON.stringify({t:'block',rule,mv:[...mv]}))}
        else if(!five(0)&&!five(1)){const me=solve(mv,rule,c,{banned,max:9,cap:30000});
          const rare=process.argv[4]=='rare';if(rare&&me&&!got['r'+me.n]&&(me.n==3||me.n>5||me.n==2)){const x=s.o[me.pv[0]][c].d,f=x.filter(v=>v>=12&&v<=14).length,t=x.filter(v=>v==10||v==11).length;if(me.n==2?f>1:me.n==3?f==1&&!t&&!x.includes(14):1){got['r'+me.n]=1;console.log(JSON.stringify({t:'vcf',rule,mv:[...mv],n:me.n,pv:me.pv}))}}
          else if(rare&&!me&&!got.d){const op=solve(mv,rule,1-c,{banned,max:7,cap:30000});if(op&&op.n>2&&!s.o.some(x=>x[1-c].k==12)){got.d=1;console.log(JSON.stringify({t:'def',rule,mv:[...mv],n:op.n,open:0}))}}
          else if(!rare&&me&&!got['w'+(me.n>4)]){got['w'+(me.n>4)]=1;console.log(JSON.stringify({t:'vcf',rule,mv:[...mv],n:me.n,pv:me.pv}))}
          else if(!rare&&!me&&!got.d){const op=solve(mv,rule,1-c,{banned,max:7,cap:30000});if(op){got.d=1;console.log(JSON.stringify({t:'def',rule,mv:[...mv],n:op.n,open:s.o.some(x=>x[1-c].k==12)?1:0}))}}}}
      const u=g.run({rule,size:Z,moves:mv,lv:lv[c]}).best;if(u==null||b[u]!=null||c==0&&rule==2&&s.ban.includes(u))break;const w=s.o[u][c].k==13;put(u);if(w)break}}
  console.error(games,'판')});

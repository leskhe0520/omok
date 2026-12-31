// 엔진끼리 둔 판에서 문제를 뽑는다: node course/mine.js <씨앗> <초> > 문제.jsonl
const fs=require('fs'),D=__dirname+'/../';const {LEVELS,wrapEngine}=new Function(fs.readFileSync(D+'web/brain.js','utf8')+';return{LEVELS,wrapEngine}')();
let seed=+process.argv[2]||1;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};Math.random=rnd;for(let i=0;i<20;i++)rnd();
const end=Date.now()+1000*(+process.argv[3]||60),Z=15;
function five(b,n,rule){const c=b[n],x=n%Z,y=n/Z|0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let k=1;for(const g of[1,-1])for(let i=1;;i++){const X=x+dx*i*g,Y=y+dy*i*g;if(X<0||Y<0||X>=Z||Y>=Z||b[Y*Z+X]!==c)break;k++}if(k==5||k>5&&(rule==0||rule==2&&c==1))return true}return false}
require(D+'engine/omok-engine.js')({wasmBinary:fs.readFileSync(D+'engine/omok-engine.wasm'),print(){},printErr(){}}).then(m=>{const g=wrapEngine(m);
  const cells=(moves,rule)=>{const st=g.state({rule,size:Z,moves}),o=[];for(let i=0,n=0;i<st.p.length;n++){if(st.p[i]=='.'){i++;continue}const h=[...st.p.slice(i,i+10)].map(x=>parseInt(x,16));o[n]=[{d:h.slice(0,4),k:h[8]},{d:h.slice(4,8),k:h[9]}];i+=10}return{o,ban:st.ban}};
  const kind=(x)=>{const c=f=>x.d.filter(f).length,n4=c(v=>v>=12&&v<=14),n3=c(v=>v==10||v==11);return x.k==13?'5':c(v=>v==14)?'o4':n4>1||x.d.includes(13)&&x.k==12?'44':n4&&n3?'43':n3>1?'33':n4?'4':n3?'3':'-'};
  const look=(moves,rule,nodes,multi)=>g.think({rule,size:Z,moves},{nodes,multi,fresh:0});
  while(Date.now()<end){const rule=process.argv[4]=='ban'||rnd()<.5?2:0,mv=[],b=[];const put=n=>{b[n]=mv.length%2;mv.push(n)};put(112);
    for(let i=0;i<3+(rnd()*3|0);i++){let n;do n=(7+(rnd()*5-2.5|0))*Z+7+(rnd()*5-2.5|0);while(b[n]!=null);put(n)}
    const lv=process.argv[4]=='ban'?[3,4,4,5,5,6]:process.argv[4]?[2,3,3,3,4,4]:[4,5,5,6,6,7],a=lv[rnd()*6|0],c=lv[rnd()*6|0];let got=0;
    while(mv.length<70){const side=mv.length%2,s=cells(mv,rule),has=(c,k)=>s.o.some((x,n)=>x[c].k==k&&!(c==0&&s.ban.includes(n)));
      if(process.argv[4]=='ban'){ // 백이 4를 두면 흑이 막을 자리가 금수인 장면
        if(rule==2&&side==1&&!has(1,13)&&got<1)s.o.forEach((x,n)=>{const f=x[1].d.filter(v=>v>=12).length;if(got||f!=1||x[1].d.includes(14)||x[1].d.includes(13))return;const q=[...mv,n],t=cells(q,2),five=[];t.o.forEach((y,k)=>y[1].k==13&&five.push(k));
          if(five.length&&five.every(k=>t.ban.includes(k))&&!t.o.some(y=>y[0].k==13)){got++;console.log(JSON.stringify({t:'win',rule,mv:[...mv],n:2,ks:['4','5'],ways:[n],pv:[n],ban:1}))}})}
      else if(mv.length>7&&got<3&&!has(side,13)){
        const r=look(mv,rule,30000,5),t=r.top||[];
        if(t[0]?.mate>=3){const r2=look(mv,rule,150000,6),w=r2.top.filter(x=>x.mate>0),x=r2.top[0];
          if(w.length<=2&&r2.top.length>w.length&&x.pv.length){ // 수순을 끝까지 잇는다
            let pv=[...x.pv],ok=true;while(pv.length<x.mate&&ok){const q=look([...mv,...pv],rule,60000,1);if(q.best==null||!q.top?.length||!q.top[0].mate){ok=false;break}pv.push(...(q.top[0].pv[0]==q.best?q.top[0].pv:[q.best]))}
            if(ok){const ks=[];let ban=0;const seq=[...mv];for(let i=0;i<pv.length;i++){const S=cells(seq,rule);if(S.o[pv[i]]==null){ok=false;break}if(i%2==0){ks.push(kind(S.o[pv[i]][side]));if(S.ban.includes(pv[i])&&side==0){ok=false;break}}else if(rule==2&&side==1){const f=[];S.o.forEach((q,n)=>q[1].k==13&&f.push(n));if(f.length&&f.every(n=>S.ban.includes(n)))ban=1}seq.push(pv[i])}
              if(ok&&ks.at(-1)=='5'){got++;const facing=s.o.some(x=>x[1-side].k==13)?5:has(1-side,12)?4:0;console.log(JSON.stringify({t:'win',rule,mv:[...mv],n:ks.length,ks,ways:w.map(x=>x.m),pv,ban,facing}))}}}}
        else if(t.length>1&&!(t[0].mate<0)&&t[0].w>.2&&t[1].mate<0&&!has(1-side,13)){
          const r2=look(mv,rule,300000,4);if(r2.top.length>1&&!(r2.top[0].mate<0)&&r2.top[0].w>.2&&r2.top[1].mate<0){got++;
            console.log(JSON.stringify({t:'def',rule,mv:[...mv],a:r2.top[0].m,w:+r2.top[0].w.toFixed(2),lose:-r2.top[1].mate,open:has(1-side,12)?1:0,ks:[kind(s.o[r2.top[0].m][side])]}))}}
      }
      const u=g.run({rule,size:Z,moves:mv,lv:side?a:c}).best;if(u==null||b[u]!=null||(side==0&&rule==2&&s.ban.includes(u)))break;put(u);if(five(b,u,rule))break}}
});

// course.txt + 뽑은 문제 → course.json. 글에 적힌 주장(확인, 금수, 막기, 이기기)을 모두 엔진으로 검사한다.
// node course/build_course.js [문제.jsonl …]   문제 파일을 주지 않으면 problems.json을 그대로 쓴다
const fs=require('fs'),D=__dirname+'/../',Z=15;const {wrapEngine}=new Function(fs.readFileSync(D+'web/brain.js','utf8')+';return{LEVELS,wrapEngine}')();
const at=s=>{const m=/^([A-O])(\d+)$/.exec(s);if(!m||+m[2]>15||+m[2]<1)throw Error('자리 '+s);return(Z-m[2])*Z+m[1].charCodeAt(0)-65},co=n=>String.fromCharCode(65+n%Z)+(Z-(n/Z|0)),jo=n=>/[013678]$/.test(co(n));
const {solve}=require('./vcf.js');const OUT=D+'course/';let bad=0;const err=(w,t)=>{bad++;console.log('✗',w,t)};
const order=(B,W,t)=>{const o=[],n=Math.max(t?B.length-1:B.length,W.length,0);for(let i=0;i<n;i++)o.push(B[i]??-1,W[i]??-1);if(t)o.push(B[n]??-1);if((t?B.length>n+1:B.length>n)||W.length>n)throw Error('돌 수');return o};
require(D+'engine/omok-engine.js')({wasmBinary:fs.readFileSync(D+'engine/omok-engine.wasm'),print(){},printErr(){}}).then(m=>{const g=wrapEngine(m);
  const S=(rule,moves)=>{const st=g.state({rule,size:Z,moves}),o=[];for(let i=0,n=0;i<st.p.length;n++){if(st.p[i]=='.'){i++;continue}const h=[...st.p.slice(i,i+10)].map(x=>parseInt(x,16));o[n]=[{d:h.slice(0,4),k:h[8]},{d:h.slice(4,8),k:h[9]}];i+=10}const b=[];moves.forEach((n,i)=>n>=0&&(b[n]=i%2));return{o,ban:st.ban,b}};
  const one=(s,n,c)=>{const x=s.o[n][c];if(!x.d.includes(14)||!s.b)return false;let run=0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let k=1;for(const g of[1,-1])for(let i=1;;i++){const X=n%Z+dx*i*g,Y=(n/Z|0)+dy*i*g;if(X<0||Y<0||X>=Z||Y>=Z||s.b[Y*Z+X]!==c)break;k++}run=Math.max(run,k)}return run<4};
  const name=(s,n,c)=>{const x=s.o[n]?.[c];if(!x)return'돌있음';if(!c&&s.ban.includes(n))return'금수';const f=q=>x.d.filter(q).length,n4=f(v=>v>=12&&v<=14),n3=f(v=>v==10||v==11);return x.k==13?'다섯':f(v=>v==14)&&!one(s,n,c)?'열린4':n4>1||one(s,n,c)?'사사':n4&&n3?'사삼':n3>1?'쌍삼':n4?'4':n3?'열린3':'-'};
  const think=(rule,moves,o)=>g.think({rule,size:Z,moves},{fresh:1,...o});
  const line=(rule,moves)=>{const r=think(rule,moves,{ms:4000,nodes:3e6}),t=r.top[0];if(!(t.mate>0))return null;let pv=[...t.pv];while(pv.length<t.mate){const q=think(rule,[...moves,...pv],{nodes:400000,fresh:0});if(!q.top[0]?.mate)return null;pv.push(...(q.top[0].pv[0]==q.best?q.top[0].pv:[q.best]))}return{pv:pv.slice(0,t.mate),n:(t.mate+1)/2}};
  // ── 문제 ──
  let P;const files=process.argv.slice(2).filter(f=>/^[^-].*jsonl$/.test(f));
  if(files.length){const all=files.flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l)));const C={사삼:[],'연속4-4':[],'연속4-5':[],'연속4-6':[],'연속3-4':[],'연속3-5':[],'연속3-긴':[],조용한수:[],막기:[],숨은위협:[],금수잡기:[]},seen=new Set;
    for(const p of all){const key=p.rule+[...p.mv].sort().join();if(seen.has(key))continue;seen.add(key);let k;
      if(p.t=='def')k=p.open?'막기':'숨은위협';else{const four=p.ks.every(x=>['4','44','43','o4','5'].includes(x));k=p.ban&&p.mv.length%2?'금수잡기':p.ks[0]=='-'?'조용한수':four?(p.n<=3?(p.ks[0]=='43'?'사삼':null):p.n==4?'연속4-4':p.n==5?'연속4-5':'연속4-6'):p.n<=5?'연속3-4':p.n<=7?'연속3-5':'연속3-긴'}
      if(k)C[k].push(p)}
    P={};for(const k in C){ // 같은 판에서 나온 비슷한 문제는 거르고, 깊이 다시 읽어 확인한다
      const out=[],base=new Set;C[k].sort((a,b)=>(a.n||a.lose)-(b.n||b.lose)||a.mv.length-b.mv.length);const pick=C[k].filter(p=>{const b=p.rule+p.mv.slice(0,7).join();if(base.has(b))return false;base.add(b);return true});
      const step=Math.max(1,pick.length/30);for(let i=0;i<pick.length&&out.length<24;i+=step){const p=pick[i|0];if(p.t=='win'){const l=line(p.rule,p.mv);if(!l||k=='사삼'&&l.n!=3||/^연속4/.test(k)&&l.n>p.n)continue;out.push({k:'w',r:p.rule,m:p.mv,n:l.n,pv:l.pv})}
        else{const r=think(p.rule,p.mv,{nodes:1500000,multi:5}),ok=r.top.filter(x=>!(x.mate<0)&&x.w>.12);if(!ok.length||ok.length>2||ok.length==r.top.length)continue;const no=r.top.find(x=>x.mate<0);out.push({k:'d',r:p.rule,m:p.mv,a:ok.map(x=>x.m),n:-no.mate})}}
      P[k]=out;console.log(k,C[k].length,'→',out.length)}
    fs.writeFileSync(OUT+'problems.json',JSON.stringify(P))}
  else P=JSON.parse(fs.readFileSync(OUT+'problems.json','utf8'));
  const add=process.argv.find(f=>/^--add=/.test(f));
  if(add){const T={다섯:30,'4막기':30,열린4:30,사사:24,사삼:36,'연속4-3':30,'연속4-4':36,'연속4-5':36,'연속4-6':36,'연속4-긴':24,쌍삼:8,'연속3-4':30,'연속3-5':36,'연속3-긴':36,조용한수:30,막기:40,숨은위협:36,금수잡기:24},seen=new Set,cand={};
    for(const k in T){P[k]??=[];P[k].forEach(z=>seen.add(z.m.slice(0,8).join()));cand[k]=[]}
    const all=add.slice(6).split(',').flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>{try{return JSON.parse(l)}catch{return null}}).filter(Boolean)),four=x=>['4','44','43','o4','5'].includes(x);
    for(const p of all){const c=p.mv.length%2,s=()=>S(p.rule,p.mv);let k=null;
      if(p.t=='five')k='다섯';else if(p.t=='block')k='4막기';else if(p.t=='def')k=p.open?(p.mv.length>14?'막기':null):'숨은위협';
      else if(p.t=='vcf'){const a=name(s(),p.pv[0],c);k=p.pv.length==1?'금수잡기':p.n==2?(a=='열린4'?'열린4':a=='사사'?'사사':null):p.n==3?(a=='사삼'?'사삼':'연속4-3'):p.n==4?'연속4-4':p.n==5?'연속4-5':p.n<8?'연속4-6':'연속4-긴'}
      else if(p.t=='win'){k=p.ban&&c?null:p.ks[0]=='33'&&p.n<=4?'쌍삼':p.ks[0]=='-'?'조용한수':p.ks.every(four)?null:p.ks[0]=='3'?(p.n<=5?'연속3-4':p.n<=7?'연속3-5':'연속3-긴'):null}
      if(k)cand[k].push(p)}
    for(const k in T){let a=cand[k].filter(p=>p.mv.length<48);a.sort((x,y)=>(x.n||0)-(y.n||0)||x.mv.length-y.mv.length);if(k=='금수잡기'||k=='막기'||k=='다섯'||k=='4막기'||k=='열린4'||k=='사사')a.sort((x,y)=>(x.mv.length*7919%97)-(y.mv.length*7919%97));
      const need=T[k]-P[k].length,step=Math.max(1,a.length/(need*2.5||1));let tried=0;
      for(let i=0;i<a.length&&P[k].length<T[k];i+=step){const p=a[i|0],c=p.mv.length%2,id=p.mv.slice(0,8).join();if(seen.has(id))continue;tried++;const s=S(p.rule,p.mv),cells=(o,f)=>{const q=[];s.o.forEach((x,n)=>!(o==0&&s.ban.includes(n))&&f(x[o],n)&&q.push(n));return q};let z=null;
        if(k=='다섯'){const q=cells(c,x=>x.k==13);if(q.length)z={k:'f',a:q}}
        else if(k=='4막기'){const q=cells(1-c,x=>x.k==13);if(q.length==1&&!s.ban.includes(q[0]))z={k:'f',a:q}}
        else if(k=='열린4'||k=='사사'){const q=cells(c,(x,n)=>['열린4','사사'].includes(name(s,n,c)));if(q.some(n=>name(s,n,c)==k)&&q.length<4)z={k:'f',a:q}}
        else if(k=='금수잡기'){const q=[];s.o.forEach((x,n)=>{if(!x[1].d.some(v=>v>=12))return;const t=S(2,[...p.mv,n]),f=[];t.o.forEach((y,j)=>y[1].k==13&&f.push(j));if(f.length&&(f.length>1||f.every(j=>t.ban.includes(j)))&&!t.o.some(y=>y[0].k==13))q.push(n)});if(q.includes(p.pv[0]))z={k:'b',a:[p.pv[0],...q.filter(n=>n!=p.pv[0])],n:1}}
        else if(p.t=='def'){const t=think(p.rule,p.mv,{nodes:700000,multi:5}),ok=t.top.filter(x=>!(x.mate<0)&&x.w>.12);const no=t.top.find(x=>x.mate<0);if(ok.length&&ok.length<3&&no)z={k:'d',a:ok.map(x=>x.m),n:-no.mate}}
        else if(p.t=='vcf'){const t=think(p.rule,p.mv,{nodes:250000,multi:6}),w=t.top.filter(x=>x.mate>0);if(w.length&&w.length<=(['연속4-3','연속4-4','연속4-5'].includes(k)?5:4)&&w.length<t.top.length&&w[0].mate>=2*p.n-1)z={k:'w',n:p.n,pv:p.pv};else if(k=='연속4-긴'&&w.length&&w[0].mate>=2*p.n-1)z={k:'w',n:p.n,pv:p.pv}}
        else{const l=line(p.rule,p.mv);if(l&&l.n>=3)z={k:'w',n:l.n,pv:l.pv}}
        if(!z)continue;seen.add(id);P[k].push({k:z.k,r:p.rule,m:p.mv,...z})}
      fs.writeFileSync(OUT+'problems.json',JSON.stringify(P));
      console.log(k,'후보',a.length,'→',P[k].length,'(시도',tried+')')}
    fs.writeFileSync(OUT+'problems.json',JSON.stringify(P))}
  const bf=process.argv.find(f=>/^--ban=/.test(f)); // 금수로 이기는 문제만 따로 넣는다
  if(bf){const out=[],seen=new Set,all=fs.readFileSync(bf.slice(6),'utf8').trim().split('\n').map(l=>JSON.parse(l)).sort((a,b)=>a.mv.length-b.mv.length),step=all.length/80;
    for(let i=0;i<all.length&&out.length<24;i+=Math.max(1,step)){const p=all[i|0],b=p.mv.slice(0,8).join();if(seen.has(b)||p.mv.length>45)continue;const r=think(2,p.mv,{nodes:400000,multi:1});if(!(r.top[0].mate>0))continue;seen.add(b);
      const s=S(2,p.mv),a=[];s.o.forEach((x,n)=>{if(!x[1].d.some(v=>v>=12))return;const t=S(2,[...p.mv,n]),f=[];t.o.forEach((y,k)=>y[1].k==13&&f.push(k));if(f.length&&(f.length>1||f.every(k=>t.ban.includes(k)))&&!t.o.some(y=>y[0].k==13))a.push(n)});
      if(!a.includes(p.pv[0]))continue;out.push({k:'b',r:2,m:p.mv,a:[p.pv[0],...a.filter(n=>n!=p.pv[0])],n:1})}
    P.금수잡기=out;fs.writeFileSync(OUT+'problems.json',JSON.stringify(P));console.log('금수잡기',out.length)}
  // ── 강의 ──
  const parts=[];let part,les,used={};const GM=fs.existsSync(OUT+'games.json')?JSON.parse(fs.readFileSync(OUT+'games.json','utf8')):[];const OP=OUT+'openings.json';let O=fs.existsSync(OP)?JSON.parse(fs.readFileSync(OP)):null;
  const take=(k,n)=>{if(!P[k])throw Error('갈래 '+k);used[k]??=0;const o=[];for(let i=0;i<n&&P[k].length;i++)o.push([k,used[k]++%P[k].length]);return o};
  function gameSteps(g){const W=g.w?'백':'흑',L=g.w?'흑':'백',m=g.m,o=O[g.o],pc=x=>Math.round(100*x),q=[...m.slice(0,g.t)];
    return[{m:[],r:2,t:[`엔진끼리 렌주룰로 둔 판입니다. 9단계와 6단계가 두었고, ${m.length}수 만에 ${W}이 이겼습니다. 처음 세 수는 ${o.d=='D'?'직접':'간접'} 주형 ${o.n}입니다.`],p:m.slice(0,3)},
      {m:m.slice(0,3),r:2,p:m.slice(3,g.k),t:[`초반과 중반입니다. 한 수마다 두 가지를 물어보세요. '이 돌은 무엇을 만들었나', '무엇을 끊었나'.`]},
      {m:m.slice(0,g.k),r:2,k:'g',a:[g.best],q:`${L} 차례입니다. 승부가 갈린 장면입니다. 어디에 두어야 할까요?`,e:`실전에서 ${L}은 ${co(m[g.k])}에 두었고, 이길 가능성이 약 ${pc(1-g.ev[g.k])}%에서 ${pc(1-g.ev[g.k+1])}%로 떨어졌습니다.`},
      {m:m.slice(0,g.k),r:2,p:m.slice(g.k,g.t),t:[`실전의 진행입니다. ${L}의 ${co(m[g.k])}부터 다시 보겠습니다.`]},
      {m:q,r:2,k:'w',pv:g.pv,n:g.pv.length+1>>1,q:`${W} 차례입니다. 이제 ${g.pv.length+1>>1}수 만에 이기는 길이 생겼습니다. 끝까지 읽고 두어 보세요.`,e:'정확히 읽었습니다. 이런 순간을 놓치지 않는 것이 실력입니다.'},
      {m:q,r:2,p:m.slice(g.t),t:['실전에서는 이렇게 끝났습니다.']},
      {sum:[`${L}의 ${co(m[g.k])}${jo(m[g.k])?'이':'가'} 승부를 갈랐다`,`더 좋은 자리는 ${co(g.best)}${jo(g.best)?'이었다':'였다'}`,`이길 길이 생기면 ${W}처럼 끝까지 몰아간다`]}]}
  for(const blk of fs.readFileSync(OUT+'course.txt','utf8').split(/\n\s*\n/)){let st=null;
    for(const raw of blk.trim().split('\n')){const l=raw.trim();if(!l)continue;let x;
      if(x=/^# (.+?) \| (.+)$/.exec(l)){parts.push(part={t:x[1],d:x[2],L:[]});continue}
      if(x=/^## (\S+) (.+)$/.exec(l)){part.L.push(les={id:x[1],t:x[2],s:[]});continue}
      if(x=/^시험 (\S+) (.+?) \| (.+)$/.exec(l)){part.L.push({id:x[1],t:x[2],s:[],x:x[3].split(', ').map(t=>{const i=t.lastIndexOf(' ');if(!P[t.slice(0,i)])throw Error('시험 '+t);return[t.slice(0,i),+t.slice(i+1)]})});continue}
      if(x=/^해설 (\d+)$/.exec(l)){const g=GM[x[1]-1];if(!g){err(les.id,'해설 없음');continue}les.s.push(...gameSteps(g));les.t+=': '+g.title;continue}
      st??=(les.s.push(st={}),st);const [w,...r]=l.split(' '),rest=r.join(' ');
      if(w=='규칙')st.r=2;
      else if(w=='판'){const[a,b,c]=rest.split('|').map(t=>t.trim());const q=t=>(t||'').replace(/^[흑백]\s*/,'').split(/\s+/).filter(Boolean).map(at),B=q(a),W=q(b);if(new Set([...B,...W]).size!=B.length+W.length)err(les.id,'돌 겹침 '+l);st.m=order(B,W,c?.startsWith('백')?1:0)}
      else if(w=='표')st.x=r.map(at);else if(w=='둠')st.p=r.map(at);
      else if(['확인','금수','가능'].includes(w))(st.chk??=[]).push([w,...r]);
      else if(['찾기','이기기','막기','고르기'].includes(w)){const[h,q,e]=l.slice(w.length).split('|').map(t=>t.trim());st.q=q;st.e=e;st.k={찾기:'f',이기기:'w',막기:'d',고르기:'c'}[w];if(st.k=='f')st.a=h.split(' ').map(at);if(st.k=='c'){const[o,n]=h.split(' = ');st.o=o.split(' / ');st.a=[n-1]}}
      else if(w=='예제')st.ex=take(r[0],1)[0];else if(w=='문제')st.set=r[0]=='섞어서'?Object.keys(P).filter(k=>k!='조용한수').flatMap(k=>take(k,1)).slice(0,+r[1]):take(r[0],+r[1]);
      else if(w=='핵심')st.sum=rest.split('/');else if(w=='주형'){const o=O.find(o=>o.n==r[0]&&(r[0]!='유성'||o.d=='D')),b=o.br[r[1]-1];st.m=o.m;st.r=2;st.p=b;(st.t??=[]).push(`백의 넷째 수가 ${co(b[0])}인 갈래입니다. 한 수씩 보며 까닭을 읽어 보세요.`)}
      else if(w=='대국')st.g=+r[0];else (st.t??=[]).push(l)}}
  for(const p of parts)for(const L of p.L){let m=[],r=0;L.s.forEach((s,i)=>{const W=`${L.id}#${i+1}`;if(s.ex){const e=P[s.ex[0]][s.ex[1]];if(!e)err(W,'예제 없음');return}
      if(s.m){m=s.m;r=s.r||0}const c=m.length%2,sc=S(r,m);
      for(const[w,a,b]of s.chk||[]){const n=name(sc,at(a),c);if(w=='확인'&&n!=b)err(W,`${a}는 ${b}가 아니라 ${n}`);if(w=='금수'&&!(c?S(r,[...m,-1]):sc).ban.includes(at(a)))err(W,a+' 금수 아님');if(w=='가능'&&sc.ban.includes(at(a)))err(W,a+' 금수임')}delete s.chk;
      if(s.p){let q=[...m];s.p.forEach((n,k)=>{const z=S(r,q);if(!z.o[n])err(W,'둠 자리에 돌 '+co(n));if(k%2==0)(s.nm??=[]).push(name(z,n,q.length%2));q.push(n)});m=q;if(s.nm.length<4)console.log(' ',W,'수순',s.p.map(co).join(' '),s.nm.join(' '));delete s.nm}
      if(s.k=='f'){const n0=name(sc,s.a[0],c),same=[];sc.o.forEach((x,n)=>name(sc,n,c)==n0&&n0!='-'&&same.push(n));if(!s.a.every(a=>sc.o[a]))err(W,'답 자리에 돌');console.log(' ',W,'찾기',s.a.map(co).join(' '),n0,'| 같은 모양:',same.map(co).join(' '));
        const r2=think(r,m,{nodes:600000,multi:4});console.log('      엔진:',r2.top.map(x=>co(x.m)+' '+(x.mate??x.w.toFixed(2))).join(', '))}
      if(s.k=='w'&&!s.pv){const l=line(r,m);if(!l)err(W,'이기는 길 없음');else{s.pv=l.pv;s.n=l.n;console.log(' ',W,'이기기',l.pv.map(co).join(' '))}}
      if(s.k=='d'){const q=think(r,m,{nodes:3000000,multi:12}),ok=q.top.filter(x=>!(x.mate<0)&&x.w>.05);s.a=ok.map(x=>x.m);console.log(' ',W,'막기',q.top.map(x=>co(x.m)+' '+(x.mate??x.w.toFixed(2))).join(', '));if(!ok.length)err(W,'막을 수 없음');if(ok.length==q.top.length)err(W,'아무 데나 둬도 됨')}
      s.r=r||undefined})}
  // ── 주형 ──
  if(!O){const V={B:'흑이 이기는 모양',b:'흑이 유리',c:'흑이 조금 유리',w:'백이 조금 유리',W:'백이 이기는 모양'};
    O=`I 장성 長星 J10 w|I 협월 峡月 J9 B|I 항성 恒星 J8 B|I 수월 水月 J7 B|I 유성 流星 J6 w|I 운월 雲月 I8 B|I 포월 浦月 I7 B|I 람월 嵐月 I6 B|I 은월 銀月 H7 b|I 명성 明星 H6 B|I 사월 斜月 G7 c|I 명월 名月 G6 b|I 혜성 彗星 F6 W|D 한성 寒星 H10 B|D 계월 渓月 I10 B|D 소성 疎星 J10 w|D 화월 花月 I9 B|D 잔월 残月 J9 b|D 우월 雨月 I8 B|D 금성 金星 J8 B|D 송월 松月 H7 c|D 구월 丘月 I7 c|D 신월 新月 J7 b|D 서성 瑞星 H6 c|D 산월 山月 I6 b|D 유성 遊星 J6 W`.split('|').map(t=>{const[d,n,h,c,v]=t.split(' '),m=['H8',d=='I'?'I9':'H9',c].map(at);
      const r=think(2,m,{ms:5000,multi:3}),pv=[r.top[0].m];while(pv.length<9){const q=think(2,[...m,...pv],{ms:1500});if(q.best==null)break;pv.push(q.best);const s=S(2,[...m,...pv.slice(0,-1)]);if(s.o[q.best][(m.length+pv.length-1)%2].k==13)break}
      const o={d,n,h,m,v:V[v],w:+(1-r.top[0].w).toFixed(2),mate:r.top[0].mate,b4:r.top.map(x=>[x.m,+(1-x.w).toFixed(2)]),pv};console.log(d,n,co(m[2]),V[v],'엔진 흑',o.w,o.mate??'',pv.map(co).join(' '));return o});fs.writeFileSync(OP,JSON.stringify(O))}
  fs.writeFileSync(OUT+'course.json',JSON.stringify({parts,P,O}));
  console.log(bad?`문제 ${bad}개`:'모두 확인됨',parts.reduce((a,p)=>a+p.L.length,0),'강',Object.values(P).reduce((a,p)=>a+p.length,0),'문제');process.exit(bad?1:0)});

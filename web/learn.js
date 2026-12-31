// ───────── 강의, 문제집, 주형 사전 ─────────
// 강의는 같은 판을 쓴다. G.mode가 'learn'인 동안 옆 칸에는 강의가 나오고, 두던 판은 held에 잠시 넣어 둔다.
const CO=JSON.parse($('course-data').textContent),LES=(CO.parts.forEach(p=>{p.t=tr(p.t);p.d=tr(p.d);p.L.forEach(l=>{l.t=tr(l.t);l.s.forEach(s=>{for(const k of['t','o','sum'])if(s[k])s[k]=s[k].map(tr);for(const k of['q','e'])if(s[k])s[k]=tr(s[k])})})}),CO.O.forEach(o=>{o.n=LX<0?o.n:$t(o.h);o.v=tr(o.v)}),CO.parts).flatMap((p,i)=>p.L.map(l=>({...l,part:i})));
const BOOKS=[['다섯','다섯','다섯이 되는 자리를 빠르게 찾습니다.','eyes'],['4막기','4 막기','상대의 4를 놓치지 않고 막습니다.','four'],['열린4','열린 4 만들기','막을 수 없는 4를 만듭니다.','open4'],['사사','사사','4 두 개를 한꺼번에 만듭니다.','d44'],['사삼','사삼','4와 열린 3을 함께 만듭니다.','d43'],['쌍삼','쌍삼','열린 3 두 개를 한꺼번에 만듭니다.','d33'],
  ['연속4-3','연속 4, 세 수','4를 이어 세 수 만에 이깁니다.','vcf1'],['연속4-4','연속 4, 네 수','4를 이어 네 수 만에 이깁니다.','back'],['연속4-5','연속 4, 다섯 수','4를 이어 다섯 수 만에 이깁니다.','vcf2'],['연속4-6','연속 4, 여섯 수 넘게','예닐곱 수를 읽습니다.','vcf3'],['연속4-긴','연속 4, 아주 길게','여덟 수가 넘습니다.','vcf9'],
  ['연속3-4','3을 섞어, 짧게','열린 3을 섞어 다섯 수 안에 이깁니다.','vct1'],['연속3-5','3을 섞어, 중간','열린 3을 섞어 예닐곱 수에 이깁니다.','mix34'],['연속3-긴','3을 섞어, 길게','여덟 수가 넘는 어려운 문제입니다.','vct2'],['조용한수','조용한 첫 수','위협하지 않는 첫 수로 이깁니다.','vct3'],
  ['막기','급한 수비','급한 위협을 지지 않게 막습니다.','side'],['숨은위협','숨은 위협 막기','보이지 않는 상대의 이기는 길을 끊습니다.','cut4'],['금수잡기','금수 잡기','백으로 흑의 금수를 이용해 이깁니다.','ban3']].filter(b=>CO.P[b[0]]?.length>4).map(b=>[b[0],tr(b[1]).replace(/^[a-z]/,c=>c.toUpperCase()),tr(b[2]),b[3]]);
const bookName=k=>BOOKS.find(b=>b[0]==k)?.[1]||k,EXS=LES.filter(l=>l.x),DAY=864e5,rnd=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// 문제 하나는 [갈래, 번호]로 부른다. 내 대국에서 나온 실수는 갈래가 '내실수'이고 번호 자리에 이름이 온다
const raw=p=>p[0]=='내실수'?prog.mine[p[1]]:CO.P[p[0]][p[1]];
// 셋째 값(1~7)이 있으면 판을 돌리거나 뒤집어 낸다. 자리를 외워서 맞히지 못하게 한다
const symN=(n,k,z)=>{if(n<0)return n;let x=n%z,y=n/z|0;if(k&1)x=z-1-x;if(k&2)y=z-1-y;if(k&4)[x,y]=[y,x];return y*z+x};
const item=p=>{const o=raw(p),k=p[2];if(!k||!o)return o;const z=o.z||15,f=n=>symN(n,k,z);return{...o,m:o.m.map(f),...(o.a?{a:o.a.map(f)}:{}),...(o.pv?{pv:o.pv.map(f)}:{}),...(o.bad!=null?{bad:f(o.bad)}:{})}},spin=a=>a.map(p=>[p[0],p[1],Math.random()*8|0]);
const pid=([k,i])=>k=='내실수'?'m/'+i:'p/'+k+'/'+CO.P[k][i].m.join('.');
let prog=Object.assign({done:{},wrong:{},exam:{},stat:{},mine:{},err:{},days:{},td:{},seal:{},cnt:{}},store.get('learn',{})),T=null,held=null,pbox=null;
const isDone=id=>!!prog.done[id],keepProg=()=>{store.set('learn',prog);if(pbox)chain=chain.then(()=>pbox.set(packItem(prog))).catch(()=>{})};
const beat=l=>(store.get('rec',{})[l]?.[0]||0)>0;
// 계정에 저장된 진도와 합친다
async function cloudLearn(db,id){try{const d=db.collection('data/users/'+id+'/lists/learn').doc('progress'),s=await d.get(),x=s.exists?s.data():null;if(x){for(const k in x.done||{})prog.done[k]??=x.done[k];for(const k in x.wrong||{})if(!prog.done[k]&&prog.wrong[k]==null)prog.wrong[k]=x.wrong[k];if(x.last&&!prog.last)prog.last=x.last;for(const k in x.exam||{})prog.exam[k]=Math.max(prog.exam[k]||0,x.exam[k]);for(const k in x.mine||{})prog.mine[k]??=x.mine[k];prog.rush=Math.max(prog.rush||0,x.rush||0);for(const f of['stat','err','days','td','seal','cnt'])for(const k in x[f]||{}){const a=x[f][k],b=prog[f][k];if(b==null||(Array.isArray(a)?a[1]>b[1]:a>b))prog[f][k]=a}}
  pbox=d;keepProg();if(PANE[scr]=='course')drawCourse();else if(scr=='home')drawHome()}catch(e){console.warn('learn',e)}}

// ── 복습 장부 ──
// 틀리면 다음 날, 맞히면 하루, 사흘, 이레, 열엿새, 서른닷새 뒤로 미룬다. 다섯 번 이어 맞히면 졸업한다
const today=()=>{const d=new Date;return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},GAP=[1,1,3,7,16,35];
function mark2(p,clean){if(T.noted==T.i||T.rush)return;T.noted=T.i;const id=pid(p),st=prog.stat[p[0]]??=[0,0];st[1]++;prog.days[today()]=(prog.days[today()]||0)+1;
  if(clean){st[0]++;const w=prog.wrong[id];if(w){const b=(w.b||0)+1;prog.wrong[id]={b,d:Date.now()+GAP[Math.min(b,5)]*DAY-36e5*4}}}else prog.wrong[id]={b:0,d:Date.now()+DAY-36e5*4};keepProg()}
const allP=()=>[...BOOKS.flatMap(([k])=>CO.P[k].map((_,i)=>[k,i])),...Object.keys(prog.mine).map(i=>['내실수',i])];
const dueP=()=>allP().filter(p=>{const w=prog.wrong[pid(p)];return w&&(w.b||0)<5&&(w.d||0)<=Date.now()}).sort((a,b)=>(a[0]!='내실수')-(b[0]!='내실수')||(prog.wrong[pid(a)].d||0)-(prog.wrong[pid(b)].d||0));
// 오늘의 연습 10문제: 다시 볼 문제가 먼저, 나머지는 아직 안 푼 쉬운 갈래부터 섞는다
function daily(){const o=dueP().slice(0,7),B=BOOKS.map(([k])=>CO.P[k].map((_,i)=>[k,i]).filter(p=>!isDone(pid(p))&&!prog.wrong[pid(p)])).filter(a=>a.length).slice(0,5);for(let r=0;o.length<10&&r<10;r++)for(const a of B)if(a[r]&&o.length<10)o.push(a[r]);return spin(o)}
// ── 3분 도전 ── 한눈에 보는 힘을 기른다. 한 수로 답하는 문제만, 쉬운 것부터 나온다
const RUSH=['다섯','4막기','열린4','사사','금수잡기'];
function rush(){const pool=RUSH.map(k=>rnd((CO.P[k]||[]).map((_,i)=>[k,i]))),s=[];for(let i=0;i<150;i++){const top=Math.min(RUSH.length,2+(i/6|0)),a=pool[Math.random()*top|0],p=a.shift();a.push(p);s.push(p)}
  hush();startLearn({id:'rush',t:$t('3분 도전'),rush:{end:performance.now()+18e4,ok:0,miss:0},s:[{set:spin(s)}]})}
setInterval(()=>{const r=T?.rush;if(!r||T.end)return;const s=Math.ceil((r.end-performance.now())/1000);if(s<=0||r.miss>2)return endRush();$('lcount').textContent=$t('{0}, {1}개',`${s/60|0}:${String(s%60).padStart(2,'0')}`,r.ok);$('lfill').style.width=100*s/180+'%'},200);
function endRush(){const r=T.rush;clearTimeout(T.tm);stop();r.best=Math.max(prog.rush||0,r.ok);r.rec=r.ok>(prog.rush||0);prog.rush=r.best;prog.days[today()]=(prog.days[today()]||0)+r.ok;keepProg();T.end=true;T.wait=false;T.seq=null;T.msg='';T.c={m:G.moves,t:[]};draw();checkSeals()}
const streak=()=>{let n=0;for(let t=Date.now();;t-=DAY){const d=new Date(t),k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(prog.days[k])n++;else if(n||t<Date.now()-DAY/2)return n}};
const grade=()=>{if(isDone('exf'))return $t('초단');const n=EXS.filter(e=>e.id!='exf'&&isDone(e.id)).length;return n?$t('{0}급',8-n):$t('입문')};
// 대국 복기에서 나온 실수를 문제로 바꾼다
const KIND={five:['다섯을 놓침','five'],block:['상대의 4를 못 봄','four'],open3:['상대의 열린 3을 둠','block3'],win:['이기는 길을 놓침','vcf1'],allow:['상대에게 이기는 길을 줌','def1'],shape:['형세가 나빠진 수','shape2']};
function kindOf(i){const c=turn(i-1),o=1-c,pre=S[i-1],post=S[i],u=G.moves[i-1],f=spots(pre,o,13);if(spots(pre,c,13).length)return'five';if(f.length&&!f.includes(u))return'block';if(spots(pre,o,12).length&&!shape(pre,u,c).n4&&spots(post,o,12).length)return'open3';return G.mt[i-1]>0?'win':G.mt[i]>0?'allow':'shape'}
function noteMistakes(){if(!solo()||G.noted)return;G.noted=1;let n=0;for(let i=1;i<=last();i++){if(!mine(i)||loss(i)<=.16||G.best[i-1]==null)continue;const k=kindOf(i),id=G.rule+'.'+G.size+'.'+G.moves.slice(0,i-1).join('.');prog.err[k]=(prog.err[k]||0)+1;if(prog.mine[id])continue;
    const w=G.mt[i-1]>0;prog.mine[id]={k:w?'w':'g',r:G.rule,z:G.size,m:G.moves.slice(0,i-1),a:[G.best[i-1]],...(w?{pv:G.pv[i-1],n:pn(G.mt[i-1])}:{}),bad:G.moves[i-1],kind:k,t:Date.now()};prog.wrong['m/'+id]={b:0,d:0};n++}
  const ks=Object.keys(prog.mine).sort((a,b)=>prog.mine[a].t-prog.mine[b].t);while(ks.length>80){const k=ks.shift();delete prog.mine[k];delete prog.wrong['m/'+k]}save();keepProg();return n}

// ── 첫 화면 ──
let tab='les';
const miniOp=o=>{const P=n=>[10+20*(n%15-3),10+20*((n/15|0)-3)];let h='';for(let i=0;i<9;i++)h+=`M0 ${10+20*i}H180M${10+20*i} 0V180`;return`<svg viewBox="0 0 180 180" aria-hidden="true"><rect width="180" height="180" fill="#e8bd72"/><path d="${h}" stroke="#7a5320" fill="none"/>${o.m.map((n,i)=>{const[x,y]=P(n);return`<circle cx="${x}" cy="${y}" r="9.2" fill="${i%2?'#faf8f0':'#1b1e23'}" stroke="${i==2?'#e8431c':'#0006'}" stroke-width="${i==2?2.4:.6}"/>`}).join('')}</svg>`};
function drawCourse(){const n=LES.filter(l=>isDone(l.id)).length,all=allP().filter(p=>p[0]!='내실수'),ok=all.filter(p=>isDone(pid(p))).length,du=dueP().length;
  $('ctitle').textContent=$t({les:'강의',opn:'강의',pra:'연습',me:'내 기록'}[tab]);$('ctabs').hidden=tab!='les'&&tab!='opn';$('open2').hidden=tab!='me';document.querySelectorAll('#ctabs button').forEach(b=>{b.classList.toggle('on',b.dataset.t==tab);b.setAttribute('aria-pressed',b.dataset.t==tab)});for(const t of['les','pra','opn','me'])$('t-'+t).hidden=t!=tab;
  if(tab=='les'){const nx=LES.find(l=>l.id==prog.last&&!isDone(l.id))||LES.find(l=>!isDone(l.id));
    $('cgo').textContent=nx?(n?$t('이어서 배우기: {0}',nx.t):$t('처음부터 배우기: {0}',nx.t)):$t('강의를 모두 마쳤습니다');$('cgo').disabled=!nx;$('cgo').dataset.l=nx?.id||'';$('cstat').textContent=$t('{0}강 가운데 {1}강을 마쳤습니다. 지금 급수는 {2}입니다.',LES.length,n,grade());$('cbar').style.width=100*n/LES.length+'%';
    let no=0;$('parts').innerHTML=CO.parts.map(p=>`<section><h2>${p.t}</h2><p>${p.d}</p><ol>${p.L.map(l=>{const e=l.x&&prog.exam[l.id];if(!l.x)no++;return`<li><button data-l="${l.id}" class="${l.x?'ex':''}"><span>${l.x?'':no+'. '}${l.t}</span><i>${l.x?(isDone(l.id)?$t('통과 {0}점',e):e!=null?$t('{0}점',e):$t('80점이면 통과')):isDone(l.id)?$t('마침'):''}</i></button></li>`}).join('')}</ol></section>`).join('')}
  else if(tab=='pra'){const dn=prog.days[today()]||0,m=Object.keys(prog.mine).length,md=dueP().filter(p=>p[0]=='내실수').length;
    $('today').innerHTML=`<h2>${$t('오늘의 연습')}</h2><p>${dn?sj([$t('오늘 {0}문제를 풀었습니다.',dn),streak()>1?$t('{0}일째 이어 가고 있습니다.',streak()):'']):$t('다시 볼 문제와 새 문제를 섞어 10문제를 냅니다.')}</p><button class="go" data-d="day">${$t('10문제 풀기')}</button><button data-d="rush">${prog.rush?$t('3분 도전 (최고 {0}개)',prog.rush):$t('3분 도전')}</button><button data-d="due" ${du?'':'disabled'}>${du?$t('다시 볼 문제 {0}개',du):$t('다시 볼 문제 없음')}</button><button data-d="mine" ${m?'':'disabled'}>${m?md?$t('내 대국의 실수 {0}개 (오늘 {1}개)',m,md):$t('내 대국의 실수 {0}개',m):$t('내 대국의 실수 없음')}</button>`;
    $('books').innerHTML=BOOKS.map(([k,t,d])=>{const c=CO.P[k].filter((_,i)=>isDone(pid([k,i]))).length,N=CO.P[k].length;return`<button data-b="${k}"><b>${t}</b><span>${d}</span><i style="--p:${100*c/N}%">${c}/${N}</i></button>`}).join('');$('pstat').textContent=sj([$t('모두 {0}문제 가운데 {1}문제를 풀었습니다.',all.length,ok),$t('엔진끼리 둔 판에서 뽑고 답을 엔진으로 확인했습니다. 알려진 답과 달라도 이기는 길이면 정답입니다.')])}
  else if(tab=='opn')$('ops').innerHTML=['D','I'].map(d=>`<h3>${d=='D'?$t('직접 주형 (백이 바로 옆에)'):$t('간접 주형 (백이 대각선에)')}</h3><div>${CO.O.map((o,i)=>o.d==d?`<button data-o="${i}">${miniOp(o)}<b>${LANG=='zh'||LANG=='ja'?o.n:o.n+' '+o.h}</b><span>${o.v}</span></button>`:'').join('')}</div>`).join('');
  else drawMe()}
function drawMe(){const bar=(t,v,x)=>`<div class="sb"><span>${t}</span><i><u style="width:${Math.round(100*v)}%"></u></i><b>${x}</b></div>`,rec=store.get('rec',{}),lv=Object.keys(rec).map(Number).sort((a,b)=>a-b),les=id=>{const l=LES.find(l=>l.id==id);return l?`<button data-l="${id}">${$t('추천 강의: {0}',l.t)}</button>`:''};
  const ex=EXS.map((e,i)=>`<li class="${isDone(e.id)?'ok':''}"><b>${e.id=='exf'?$t('종합'):$t('{0}부',i+1)}</b><span>${prog.exam[e.id]!=null?$t('{0}점',prog.exam[e.id]):$t('아직')}</span></li>`).join('');
  const st=BOOKS.filter(([k])=>prog.stat[k]).map(([k,t,,l])=>({k,t,l,v:prog.stat[k][0]/prog.stat[k][1],n:prog.stat[k][1]})),weak=st.filter(x=>x.n>=3).sort((a,b)=>a.v-b.v)[0];
  const er=Object.entries(prog.err).filter(([k])=>KIND[k]).sort((a,b)=>b[1]-a[1]);
  $('t-me').innerHTML=`<div class="gr"><strong>${grade()}</strong><p>${$t('부마다 시험을 통과하면 7급부터 한 급씩 오르고, 종합 시험을 통과하면 초단입니다. 이 게임 안에서 쓰는 급수입니다.')}</p></div><ol class="exl">${ex}</ol>${sealHtml()}${calHtml()}
  <h2>${$t('갈래별 정답률')}</h2>${st.length?st.map(x=>bar(x.t,x.v,`${Math.round(100*x.v)}%`)).join('')+(weak&&weak.v<.85?`<p>${$t('가장 약한 갈래는 {0}입니다.',weak.t)}</p>${les(weak.l)}<button data-b="${weak.k}">${$t('{0} 문제 풀기',weak.t)}</button>`:''):`<p>${$t('문제를 풀면 어디가 약한지 여기에 나옵니다. 힌트 없이 한 번에 맞힌 것만 셉니다.')}</p>`}
  <h2>${$t('대국에서 자주 하는 실수')}</h2>${er.length?er.map(([k,n])=>bar(tr(KIND[k][0]),n/er[0][1],$t('{0}번',n))).join('')+les(KIND[er[0][0]][1]):`<p>${$t('컴퓨터와 둔 판을 복기 분석하면 실수의 종류가 여기에 모이고, 그 장면이 연습 문제로 나옵니다.')}</p>`}
  <h2>${$t('단계별 전적')}</h2>${lv.length?lv.map(l=>{const[w,d,x]=rec[l];return bar($t('{0} ({1}단계)',FOE[l][0],l),w/(w+d+x||1),recText(l))}).join(''):`<p>${$t('아직 끝까지 둔 판이 없습니다.')}</p>`}`}

// ── 강의 진행 ──
// 문제 묶음(set)은 한 단계씩 펼친다
const flat=s=>s.flatMap(x=>x.set?x.set.map((p,i)=>({pz:p,of:[i+1,x.set.length]})):[x]);
const pzStep=(p,of)=>{const z=item(p),c=z.m.length%2,k=p[0],w=$t('{0} 차례입니다.',cname(c)),W=x=>sj([w,$t(x)]);return{...z,t:null,pz:p,of,q:k=='내실수'?sj([w,$t('전에 내가 둔 판에서 {0}에 두어 실수한 장면입니다.',coOf(z.bad,z.z||15)),z.k=='w'?$t('이번에는 이겨 보세요. {0}수 만에 이길 수 있습니다.',z.n):$t('이번에는 더 좋은 수를 찾아보세요.')]):k=='다섯'?W('다섯을 완성하세요.'):k=='4막기'?W('상대가 다음 수에 다섯을 만듭니다. 막으세요.'):k=='열린4'||k=='사사'?W('막을 수 없는 4를 만드세요.'):z.k=='b'?W('4를 만드세요. 흑이 막을 자리가 금수여야 합니다.'):z.k=='w'?sj([w,$t('{0}수 만에 이길 수 있습니다. 끝까지 몰아 보세요.',z.n)]):W('상대의 이기는 길을 막으세요.')}};
function startLearn(o){ // {id,t,s,i}
  if(!T)held=G;else{clearTimeout(T.tm);hush()}if(!T&&scr=='play')stop();document.body.classList.add('learn');
    if(scr!='lesson'){from=PANE[scr]=='main'?'les':scr;setScr('lesson')}else setScr('lesson','swap');
  T={...o,s:flat(o.s),i:-1,sc:[]};if(LES.some(l=>l.id==o.id)){prog.last=o.id;keepProg()}step(0);scrollTo(0,0)}
function leave(quiet){hush();clearTimeout(T?.tm);stop();T=null;document.body.classList.remove('learn');G=held;held=null;memo={};cur=tipMark=null;rebuild();if(!quiet)draw()}
function pos(m,r,z){G={mode:'learn',level:1,me:0,rule:r||0,size:z||15,moves:[...m],ev:[],top:[]};cur=tipMark=null;memo={};rebuild()}
// i단계의 판을 만든다. 판이 없는 단계는 앞 단계의 끝 장면을 잇는다
function baseOf(i){for(let k=i;k>=0;k--){const s=T.s[k];if(s.pz){const z=item(s.pz);return{m:z.m,r:z.r,z:z.z}}if(s.ex){const z=CO.P[s.ex[0]][s.ex[1]];return{m:k<i&&z.pv?[...z.m,...z.pv]:z.m,r:z.r}}if(s.m){return{m:[...s.m,...(k<i&&s.p?s.p:[])],r:s.r}}if(k<i&&s.p){const b=baseOf(k);return{m:[...b.m,...s.p],r:b.r}}}return{m:[],r:0}}
function step(i){hush();clearTimeout(T.tm);stop();T.i=i;const raw=T.s[i];if(!raw){finishLesson();return}
  const b=baseOf(i),s=raw.pz?pzStep(raw.pz,raw.of):raw;T.c={...s,m:b.m,r:b.r};T.wait=false;T.msg='';T.bad=false;T.solved=false;T.seq=null;T.k=0;T.tries=0;T.hinted=0;pos(b.m,b.r,b.z);T.at=b.m.length;
  if(raw.ex){const z=CO.P[raw.ex[0]][raw.ex[1]];if(z.k=='w'){T.seq=z.pv;T.c.t0=$t('{0가} {1}수 만에 이기는 실전 장면입니다.',cname(z.m.length%2),z.n)}else{T.c.x=z.a;T.c.t0=sj([$t('{0} 차례입니다.',cname(z.m.length%2)),$t('그냥 두면 상대가 {0}수 안에 이깁니다.',pn(z.n))])}}
  if(s.p)T.seq=s.p;if(s.k&&s.k!='c')T.wait=true;draw();narrate([T.c.t0,...(s.t||[]),s.q,...(s.sum?[$t('핵심 정리')+STOP,...s.sum.map(x=>x+STOP)]:[])].filter(Boolean).join(' '))}
// ── 소리로 듣기 ── 켜 두면 글을 읽고, 물음이 없는 장면은 저절로 넘어간다
let vrun=0,tts=null,ttsAsk=null;const KO={A:'에이',B:'비',C:'씨',D:'디',E:'이',F:'에프',G:'지',H:'에이치',I:'아이',J:'제이',K:'케이',L:'엘',M:'엠',N:'엔',O:'오'},STOP=SP?'.':'。',spoken=t=>LX>=0?t:t.replace(/\b([A-O])(1[0-5]|[1-9])(?!\d)/g,(_,a,b)=>KO[a]+' '+b),nap=ms=>new Promise(r=>setTimeout(r,ms));
function hush(){vrun++;if(HOSTAPP)HOSTAPP.hush();try{tts?.stop?.()?.catch?.(()=>{})}catch{}try{speechSynthesis.cancel()}catch{}}
async function voice(t){const k=vrun;t=spoken(t);if(HOSTAPP){await Promise.race([new Promise(r=>{window.__ttsDone=r;HOSTAPP.speak(t,1)}),nap(t.length*350+4000)]);return}ttsAsk??=window.claude?.use?Promise.race([claude.use('tts').catch(()=>null),nap(4000).then(()=>null)]).then(x=>tts=x):Promise.resolve(null);await ttsAsk;if(k!=vrun)return;
  if(tts)try{await tts.speak(t,{language:LANG});return}catch(e){if(k!=vrun)return;if(e?.code=='not_granted')tts=null;else if(e?.code=='viewer_stopped'||e?.code=='stopped'){vrun++;return}}
  try{const u=new SpeechSynthesisUtterance(t);u.lang=LCODE[LANG];let on=0;await Promise.race([new Promise(r=>{u.onstart=()=>on=1;u.onend=u.onerror=r;speechSynthesis.speak(u)}),nap(2500).then(()=>on?new Promise(()=>{}):0),nap(t.length*350+4000)]);if(!on&&k==vrun)await nap(t.length*110)}catch{await nap(t.length*110)}}
async function narrate(t){if(!opt.voice||T.x||T.rush)return;const me=T,i=T.i,k=vrun,same=()=>T==me&&T.i==i&&vrun==k;await voice(t);if(!same())return;const s=me.c;
  if(!s.k)while(me.seq&&me.k<me.seq.length){advance(1);await voice(me.msg);if(!same())return;await nap(250);if(!same())return}
  if(!s.k&&!s.g&&s.opg==null&&!me.end&&i<me.s.length-1){await nap(500);if(same())step(i+1)}}
function speak(t){if(opt.voice&&t&&!T.x&&!T.rush){hush();voice(t)}}
function addStone(n){G.moves.push(n);S.push(scene([...G.moves]));view=last();judge();clack()}
// 백의 4를 흑이 막을 수 없는가: 막을 자리가 모두 금수이고 흑에게 다섯이 없다
const trap=s=>{if(G.rule!=2||s.moves.length%2||s.win)return null;const f=spots(s,1,13);return f.length&&f.every(n=>s.ban.includes(n))&&!spots(s,0,13).length?f[0]:null},trapT=n=>$t('흑은 {0}에 막아야 하지만 {1} 금수라서 둘 수 없습니다.',co(n),banWhy(n));
// 둔 수를 한 줄로 설명한다
function caption(i){const n=G.moves[i],c=turn(i),pre=S[i],f=spots(pre,1-c,13),a=shape(pre,n,c);const hd=$t('{0} {1}.',cname(c),co(n));if(a.five)return sj([hd,$t('다섯입니다.')]);const tp=i==last()-1?trap(S[i+1]):null;if(tp!=null)return sj([hd,$t('4입니다.'),trapT(tp),$t('백이 이겼습니다.')]);
  if(f.includes(n))return sj([hd,f.length>1?$t('두 곳 가운데 하나만 막을 수 있습니다.'):$t('4라서 여기 막을 수밖에 없습니다.'),a.name?$t('막으면서 {0가} 됩니다.',tr(a.name)):'']);
  const w=reasons(pre,n,c,S[i+1]);return sj([hd,w[0]||(a.name?$t('{0가} 됩니다.',tr(a.name)):$t('다음 수를 준비합니다.'))])}
function advance(quiet){ // 수순 한 수
  if(!T.seq||T.k>=T.seq.length)return;addStone(T.seq[T.k++]);T.msg=caption(last()-1);draw();if(!quiet)speak(T.msg)}
function autoplay(){const t=T;clearTimeout(t.tm);if(!t.seq||t.k>=t.seq.length)return;advance(1);t.tm=setTimeout(()=>T==t&&autoplay(),1500)}
function good(msg){T.wait=false;T.solved=true;T.bad=false;T.msg=msg;const s=T.s[T.i];if(T.rush){T.rush.ok++;T.msg='';draw();const me=T,i=T.i;T.tm=setTimeout(()=>T==me&&T.i==i&&!T.end&&step(i+1),320);return}if(T.x)T.sc[T.i]??=1;if(T.id=='today')T.day=dayNo();if(s.pz){mark2(s.pz,!T.hinted&&!T.tries);if(!T.showed)prog.done[pid(s.pz)]=1;keepProg()}draw();speak(sj([$t('정답입니다.'),msg]))}
function wrong(msg,more=''){const base=msg;if(more)msg=sj([msg,$t(more)]);T.tries++;T.bad=true;T.wait=false;T.msg=msg;const s=T.s[T.i];if(T.rush){T.rush.miss++;tipMark={m:T.c.a.find(n=>S[last()].b[n]==null)??null,c:'#1257c4'};if(tipMark.m==null)tipMark=null;T.msg=$t('기회가 {0}번 남았습니다. 답은 파란 자리입니다.',3-T.rush.miss);draw();const me=T,i=T.i;T.tm=setTimeout(()=>T==me&&T.i==i&&!T.end&&step(i+1),1600);return}if(s.pz)mark2(s.pz,false);if(T.x){T.sc[T.i]=0;T.solved=true;T.msg=base}draw();speak(T.msg)}
const ALT='다른 자리를 찾아보세요.',after=(c,n,nm,other)=>nm?$t('{0가} {1}에 두면 {2가} 됩니다.',cname(c),co(n),tr(nm)):$t(other,cname(c),co(n));
async function learnPut(n){const s=T.c,c=turn(last());
  if(s.k=='b'){const ok=s.a.includes(n);addStone(n);const f=spots(S[last()],1,13);if(ok&&f.length>1)return good($t('{0} 두 곳을 다 막을 수는 없습니다.',list(f.map(co))));if(ok)return good(trapT(f[0]));return wrong(f.length?$t('흑이 {0}에 막을 수 있습니다. 흑의 두 줄이 만나는 곳을 찾아보세요.',co(f[0])):$t('4가 되는 자리가 아닙니다.'))}
  if(s.k=='g'){const m0=[...G.moves],a=s.a[0];addStone(n);if(n==a)return good(s.e||reasons(S[last()-1],n,c,S[last()])[0]||$t('가장 좋은 자리입니다.'));if(n==s.bad)return wrong($t('지난번에 두었던 그 자리입니다.'),ALT);
    T.wait=false;T.msg=$t('그 수를 읽어 보겠습니다…');draw();const t=tok,x=await brain.ask(q(m0,{ms:900})),y=t==tok&&await brain.ask(q(G.moves,{ms:900}));if(t!=tok)return;const v=x?.top?.[0]?.w,w=y?.top?.[0]?1-y.top[0].w:0;
    if(v!=null&&v-w<.07)return good(sj([$t('{0}도 좋은 수입니다. 엔진이 고른 자리는 {1}입니다.',co(n),co(a)),s.e]));if(y?.best!=null){const sh=shape(S[last()],y.best,1-c);addStone(y.best);return wrong(after(1-c,y.best,sh.name,'{0가} {1}에 두면 더 어려워집니다.'),ALT)}return wrong($t('더 좋은 자리가 있습니다.'),ALT)}
  if(s.k=='f'||s.k=='d'){const ok=s.a.includes(n),pre=S[last()],why=reasons(pre,n,c,walk(last(),[n]).S[1]);addStone(n);
    if(ok)return good(sj([s.e||why[0],s.k=='d'&&s.a.length>1?$t('정답은 {0}입니다.',list(s.a.map(co))):'']));
    if(s.k=='d'){T.wait=false;T.msg=$t('상대의 다음 수를 보겠습니다…');draw();const t=tok,r=await brain.ask(q(G.moves,{ms:900}));if(t!=tok)return;if(r?.best!=null&&!S[last()].win){const x=shape(S[last()],r.best,1-c);addStone(r.best);return wrong(after(1-c,r.best,x.name,'{0가} {1}에 두면 막을 수 없는 공격이 시작됩니다.'),ALT)}}
    return wrong($t('그 자리는 아닙니다. 네 방향을 다시 살펴보세요.'))}
  // 이기기: 알려진 수순이면 그대로, 아니면 엔진이 이기는 길인지 확인한다
  const k=last()-T.at,known=s.pv&&s.pv.slice(0,k).every((x,i)=>G.moves[T.at+i]==x)&&s.pv[k]==n;addStone(n);
  if(S[last()].win)return good(s.e||$t('{0}수 만에 이겼습니다.',Math.ceil((last()-T.at)/2)));
  if(trap(S[last()])!=null)return good(sj([trapT(trap(S[last()])),$t('다음 수에 다섯이 됩니다.')]));
  T.wait=false;let rep=known?s.pv[k+1]:null;
  if(rep==null){T.msg=$t('상대가 생각하고 있습니다…');draw();const t=tok,r=await brain.ask(q(G.moves,{ms:1600}));if(t!=tok)return;const x=r?.top?.[0];rep=r?.best;if(!x||rep==null)return wrong($t('엔진이 답하지 못했습니다.'),'다시 두어 보세요.');
    if(!(x.mate<0)){const sh=shape(S[last()],rep,1-c),mk=shape(S[last()],rep,c);addStone(rep);return wrong($t(sh.five?'{0가} {1}에 먼저 두어 다섯을 만듭니다.':mk.five||mk.o4?'{0가} {1}에 막으면 더 이어지지 않습니다.':sh.n4?'{0가} {1}에 4로 되받아 공격이 끊깁니다.':'{0가} {1}에 두면 이기는 길이 사라집니다.',cname(1-c),co(rep)),'다시 생각해 보세요.')}}
  const t=tok;draw();T.tm=setTimeout(()=>{if(t!=tok||!T)return;addStone(rep);if(S[last()].win)return wrong($t('{0가} 먼저 다섯을 만들었습니다.',cname(1-c)));
    T.wait=true;T.msg=$t('좋습니다. {0가} {1}에 받았습니다. 계속 몰아 보세요.',cname(1-c),co(rep));draw()},480)}
function retry(){const s=T.c;clearTimeout(T.tm);stop();G.moves.length-=(G.moves.length-T.at)%2?1:2;rebuild();T.wait=true;T.bad=false;T.msg=G.moves.length>T.at?$t('틀리기 바로 앞에서 다시 둡니다.'):'';draw()}
function hintL(){const s=T.c,c=turn(last());T.hinted++;let a=s.a?.[0];if(s.k=='w'){const k=last()-T.at;a=s.pv&&s.pv.slice(0,k).every((x,i)=>G.moves[T.at+i]==x)?s.pv[k]:null}
  if(a==null){T.msg=$t('처음 길과 다르지만 이길 수 있습니다. 4가 되는 자리부터 하나씩 읽어 보세요.');return draw()}
  if(T.hinted%2){const x=shape(S[last()],a,c);T.msg=s.k=='d'?$t('상대가 두면 가장 좋은 자리가 어디인지 거꾸로 찾아보세요.'):x.name?$t('{0을} 만드는 자리를 찾아보세요.',tr(x.name)):$t('바로 위협하지 않는 자리입니다. 두 줄이 만나는 점을 보세요.')}else{tipMark={m:a,c:'#1257c4'};T.msg=$t('{0}입니다. 까닭을 생각하며 두어 보세요.',co(a))}draw()}
function answer(){const s=T.c;clearTimeout(T.tm);stop();T.showed=1;T.hinted++;hush();G.moves.length=T.at;rebuild();T.wait=false;T.bad=false;T.solved=true;if(s.k=='w'&&s.pv){T.seq=s.pv;T.k=0;T.msg='';if(T.s[T.i].pz)mark2(T.s[T.i].pz,false);autoplay()}
  else{addStone(s.a[0]);T.msg=s.e||caption(last()-1);if(T.s[T.i].pz)mark2(T.s[T.i].pz,false);draw()}}
function finishLesson(){const id=T.id;hush();let ok=true;if(T.x){const n=T.s.filter(x=>x.pz).length,g=T.sc.filter(Boolean).length;T.pt=Math.round(100*g/n);ok=T.pt>=80;prog.exam[id]=Math.max(prog.exam[id]||0,T.pt)}if(ok&&LES.some(l=>l.id==id))prog.done[id]=1;if(id=='today'&&T.day)prog.td[T.day]=1;keepProg();checkSeals();T.pass=ok;T.end=true;T.wait=false;T.seq=null;T.msg='';T.c={m:G.moves,t:[]};draw()}
const xy=t=>esc(t).replace(/\b([A-O](?:1[0-5]|[1-9]))(?!\d)/g,'<b>$1</b>');
function drawLesson(){const s=T.c,N=T.s.length,p=[];$('ltitle').textContent=T.t;if(!T.rush||T.end)$('lcount').textContent=T.end?'':`${T.i+1}/${N}`;if(!T.rush||T.end)$('lfill').style.width=100*(T.end?1:T.i/N)+'%';
  const btn=(id,t,go)=>`<button data-a="${id}" class="${go?'go':''}">${t}</button>`;let b='';
  if(T.end){const i=LES.findIndex(l=>l.id==T.id),nx=i>=0?LES[i+1]:null;if(T.rush){const r=T.rush;p.push($t('{0}문제를 맞혔습니다.',r.ok),r.rec?$t('새 기록입니다!'):$t('최고 기록은 {0}문제입니다.',r.best),r.ok<12?$t('천천히 보아도 좋습니다. 새 돌이 아니라 판 전체에서 셋과 넷을 먼저 찾아보세요.'):r.ok<25?$t('좋은 눈입니다. 대각선과 띈 모양에서 시간을 줄여 보세요.'):$t('아주 빠릅니다. 이제 연속 4 문제로 읽는 힘을 길러 보세요.'));b+=btn('rush',$t('한 번 더'),1)}
    else if(T.x){p.push($t('{0}점입니다. {1}문제 가운데 {2}문제를 맞혔습니다.',T.pt,T.s.filter(x=>x.pz).length,T.sc.filter(Boolean).length),T.pass?$t('통과했습니다! 지금 급수는 {0}입니다.',grade()):$t('80점이면 통과입니다. 틀린 문제는 오늘의 연습에 다시 나옵니다. 다시 볼 때는 다른 문제가 나옵니다.'))}else p.push(i>=0?$t('이 강의를 마쳤습니다.'):T.id=='today'?(T.day?sj([$t('오늘의 한 수를 풀었습니다.'),streakTd()>1?$t('{0}일째 이어 가고 있습니다.',streakTd()):'',$t('내일 새 문제가 나옵니다.')]):$t('오늘의 문제를 아직 풀지 못했습니다. 오늘 안에 다시 풀어 보세요.')):$t('묶음을 모두 풀었습니다.'));
    b+=(T.x&&!T.pass?btn('again',$t('시험 다시 보기'),1):'')+(nx?btn('nextl',$t('다음: {0}',nx.t),!T.x||T.pass):'')+btn('home',$t({home:'홈으로',pra:'연습 목록',me:'내 기록'}[from]||'강의 목록'))}
  else{if(s.of)p.push($t(T.x?'시험 문제 {0}, {1}':'연습 문제 {0}, {1}',s.of.join('/'),RULES[G.rule][0]));else if(G.rule==2&&!s.sum)p.push($t('렌주룰 장면입니다.'));if(s.t0)p.push(s.t0);p.push(...(s.t||[]));if(s.q)p.push(s.q);
    if(s.g)p.push(beat(s.g)?$t('{0}단계 {1을} 이긴 적이 있습니다. 다시 두어도 좋습니다.',s.g,FOE[s.g][0]):$t('실전 과제: {0}단계 {1을} 이겨 보세요. 지금 건너뛰고 나중에 해도 됩니다.',s.g,FOE[s.g][0]));
    if(T.rush)b+=btn('stop',$t('그만하기'));
    const ask=s.k&&!T.solved&&!T.rush,more=T.seq&&T.k<T.seq.length;
    if(s.k=='c'&&ask)b+=s.o.map((o,i)=>btn('c'+i,o)).join('');
    if(!T.x&&!T.rush&&T.bad&&s.k!='c')b+=btn('retry',$t('다시 두기'),1);if(ask&&!T.x&&s.k!='c'){if(T.wait)b+=btn('hint',$t('힌트'));b+=btn('answer',$t('정답 보기'))}
    if(s.k=='w'&&T.solved&&!T.x&&s.pv&&!more)b+=btn('why',$t('풀이 보기'));if(more)b+=btn('adv',$t('한 수 보기'),1)+btn('auto',$t('이어서 재생'));if(s.opg!=null)b+=btn('op0',$t('흑으로 두기'),1)+btn('op1',$t('백으로 두기'));if(s.g)b+=btn('game',$t('대국 시작'),!beat(s.g));
    if(!T.rush)b+=`<span class="mv">${T.i&&!T.x?btn('prev',$t('이전')):''}${btn('next',$t(ask?(T.x?'모르겠습니다':'건너뛰기'):T.i==N-1?'마치기':'다음'),!ask&&!more&&!(s.g&&!beat(s.g)))}</span>`}
  $('lsnd').textContent=opt.voice?$t('소리 끄기'):$t('소리로 듣기');$('lsnd').hidden=!!(T.x||T.rush);
  if(s.sum)p.unshift($t('핵심 정리'));
  $('ltext').innerHTML=p.map((t,i)=>`<p class="${t==s.q?'q':''}">${xy(t)}</p>`).join('')+(s.sum?`<ul>${s.sum.map(t=>`<li>${xy(t)}</li>`).join('')}</ul>`:'');const m=$('lmsg');m.hidden=!T.msg;m.className=T.bad?'no':T.solved&&s.k?'ok':'';m.innerHTML=(T.solved&&s.k&&!T.seq&&!T.bad?`<strong>${$t('정답입니다.')}</strong>${SP}`:T.bad?`<strong>${$t('아쉽습니다.')}</strong>${SP}`:'')+xy(T.msg);$('lbtn').innerHTML=b;
  // 글이 길어 넘어간 화면에서도 새로 나온 말이 보이게 한다
  const box=$('side'),end=T.msg?m.offsetTop+m.offsetHeight+$('lbtn').offsetHeight+16-box.clientHeight:0;if(T.shown!=T.i){T.shown=T.i;box.scrollTop=0}if(T.msg&&end>box.scrollTop)box.scrollTop=end}
$('lbtn').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a||!T)return;hush();const s=T.c;
  if(a=='next'){if(T.x&&s.k&&!T.solved){T.sc[T.i]=0;const z=T.s[T.i];if(z.pz)mark2(z.pz,false)}step(T.i+1)}else if(a=='again')openLesson(T.id);else if(a=='rush')rush();else if(a=='stop')endRush();else if(a=='why'){clearTimeout(T.tm);stop();G.moves.length=T.at;rebuild();T.seq=s.pv;T.k=0;T.msg='';autoplay()}else if(a=='prev')step(T.i-1);else if(a=='adv'){clearTimeout(T.tm);advance()}else if(a=='auto')autoplay();else if(a=='retry')retry();else if(a=='hint')hintL();else if(a=='answer')answer();
  else if(a=='home')go(from);else if(a=='nextl')openLesson(LES[LES.findIndex(l=>l.id==T.id)+1].id);
  else if(a=='game'){const lv=s.g;leave(true);cfg={...cfg,mode:'ai',level:lv,rule:lv>6?'2':cfg.rule};cfg.auto=false;store.set('cfg',cfg);enterPlay();begin()}
  else if(a=='op0'||a=='op1'){const o=CO.O[s.opg];leave(true);G={v:1,mode:'ai',level:cfg.level,me:+a[2],rule:2,size:15,moves:[...o.m],ev:[],top:[]};memo={};rebuild();save();enterPlay();draw();next()}
  else if(a[0]=='c'){const i=+a.slice(1);if(i==s.a[0])good(s.e);else{T.tries++;T.bad=true;T.msg=$t('다시 한번 생각해 보세요.');draw()}}};
$('lexit').onclick=()=>go(from);
const openLesson=id=>{const l=LES.find(l=>l.id==id);if(!l.x)return startLearn({id,t:l.t,s:l.s});
  // 시험은 볼 때마다 문제가 바뀐다. 갈래마다 뒤쪽 문제를 우선 고른다
  const set=l.x.flatMap(([k,n])=>{const a=CO.P[k].map((_,i)=>[k,i]);return rnd(a.slice(Math.max(0,Math.min(a.length-n*3,a.length>>2)))).slice(0,n)});startLearn({id,t:l.t,x:1,s:[{t:[$t('{0}문제입니다. 힌트가 없고 한 번에 맞혀야 합니다. 80점이면 통과합니다.',set.length),$t('돌을 놓기 전에 끝까지 읽으세요. 시간 제한은 없습니다.')]},{set:spin(set)}]})};
function openSet(t,a){if(a.length)startLearn({id:'book',t,s:[{set:a}]})}
function openBook(k){const a=CO.P[k].map((_,i)=>[k,i]),i=a.findIndex(p=>!isDone(pid(p)));openSet(bookName(k),a);if(i>0)step(i)}
function openOp(i){const o=CO.O[i],b=o.b4[0],W=o.mate;startLearn({id:'op',t:LANG=='zh'||LANG=='ja'?o.n:`${o.n} (${o.h})`,op:i,s:[{m:o.m,r:2,t:[$t(o.d=='D'?'직접 주형 {0}입니다. 흑의 셋째 수는 {1}입니다.':'간접 주형 {0}입니다. 흑의 셋째 수는 {1}입니다.',o.n,co15(o.m[2])),$t("알려진 평가는 '{0}'입니다. 엔진이 계산한 흑의 승률은 약 {1}%입니다.",o.v,Math.round(100*o.w)),$t('백의 넷째 수로는 {0} 순으로 좋다고 봅니다.',list(o.b4.map(x=>co15(x[0]))))]},...o.br.map((b,j)=>({m:o.m,r:2,p:b,t:[sj([$t('백이 넷째 수를 {0}에 두는 갈래입니다.',co15(b[0])),o.br.length>1?$t('갈래 {0}.',(j+1)+'/'+o.br.length):'',$t('한 수씩 보며 까닭을 읽어 보세요.')])]})),{opg:i,m:o.m,r:2,t:[$t('이 주형에서 바로 컴퓨터와 두어 볼 수 있습니다. 단계는 새 대국 창에서 고른 것을 씁니다.')]}]})}
const co15=n=>coOf(n,15);
$('course').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(b.id=='open2')return;if(d.t)go(d.t);else if(d.l)openLesson(d.l);else if(d.b)openBook(d.b);else if(d.o)openOp(+d.o);else if(d.d=='day')openSet($t('오늘의 연습'),daily());else if(d.d=='rush')rush();else if(d.d=='due')openSet($t('다시 볼 문제'),spin(dueP().slice(0,20)));else if(d.d=='mine')openSet($t('내 대국의 실수'),Object.keys(prog.mine).sort((a,b)=>prog.mine[b].t-prog.mine[a].t).map(i=>['내실수',i]))};
$('lsnd').onclick=()=>{opt.voice=!opt.voice;store.set('opt',opt);$('o-voice').checked=opt.voice;hush();if(!opt.voice)return drawLesson();if(T.end||T.seq&&T.k){drawLesson();return}step(T.i)};
$('open2').onclick=()=>$('open').onclick();
window.__pz=()=>T?.s[T.i]?.pz&&item(T.s[T.i].pz); // 화면 시험용: 지금 문제의 이름

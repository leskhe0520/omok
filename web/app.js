{
const $=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg';
let frozen=false;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('omok.'+k))??d}catch{return d}},set(k,v){if(frozen)return;try{localStorage.setItem('omok.'+k,JSON.stringify(v))}catch{}}};
/*I18N*/
/*BRAIN*/
/*FACES*/
// ───────── 엔진 연결 ─────────
// 금수와 모양 판정은 화면 쪽 인스턴스가 바로 하고, 수읽기는 별도 워커가 맡는다.
async function bytes(){const b=Uint8Array.from(atob($('wasm').textContent.trim()),c=>c.charCodeAt(0));
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
class Thinker{
  constructor(bin,local){this.bin=bin;this.local=local;this.wait=new Map;this.n=0;
    this.url=URL.createObjectURL(new Blob([$('engine').textContent,`\nconst LEVELS=${JSON.stringify(LEVELS)},OWN=${JSON.stringify(OWN)},OPP=${JSON.stringify(OPP)};\n${wrapEngine}\n${choose}
let ready;onmessage=e=>{const d=e.data;if(d.bin){ready=OmokEngine({wasmBinary:d.bin,print(){},printErr(){}}).then(wrapEngine);return}ready.then(g=>postMessage(g.run(d)))}`],{type:'text/javascript'}));
    this.spawn()}
  spawn(){try{this.w=new Worker(this.url);this.w.onmessage=e=>{const r=this.wait.get(e.data.id);this.wait.delete(e.data.id);r?.(e.data)};
      this.w.onerror=()=>{this.w=null;const old=[...this.wait.values()];this.wait.clear();old.forEach(r=>r(null))};this.w.postMessage({bin:this.bin})}catch{this.w=null}}
  ask(q){q={...q,id:++this.n};if(!this.w)return new Promise(r=>setTimeout(()=>r(this.local.run(q)),60));
    return new Promise(r=>{this.wait.set(q.id,r);this.w.postMessage(q)})}
  cancel(){if(!this.wait.size)return;this.w?.terminate();const old=[...this.wait.values()];this.wait.clear();old.forEach(r=>r(null));this.spawn()}
}

// ───────── 상태 ─────────
// 수는 칸 번호(위에서부터 줄×크기+칸)로 적고, 0번째 수가 흑이다. 색: 0 흑, 1 백
const RN={2:'렌주룰',0:'자유룰',1:'표준룰'},RULES={2:[tr(RN[2]),$t('흑만 쌍삼, 사사, 여섯 개 이상을 둘 수 없습니다. 먼저 두는 흑의 유리함을 줄인 공식 대회 방식입니다.')],0:[tr(RN[0]),$t('금수가 없고 여섯 개 이상 이어도 이깁니다. 먼저 두는 흑이 많이 유리합니다.')],1:[tr(RN[1]),$t('금수가 없지만 정확히 다섯 개를 이어야 이깁니다. 여섯 개는 무효입니다.')]};
let rules,brain,G=null,S=[],view=0,cur=null,scr='',from='home',busy='',tok=0,ended=null,note='',tipMark=null,line=null,memo={},coach=null;
const coarse=matchMedia('(pointer:coarse)').matches;
const opt=Object.assign({arrows:false,warn:true,nums:false,twice:coarse,bar:true,sound:true,voice:false,coach:true,haptic:true,big:false,skin:'wood'},store.get('opt',{}));
let cfg=Object.assign({mode:'ai',level:3,side:'0',rule:'2',size:'15',auto:false,clock:''},store.get('cfg',{}));
const save=()=>{if(G.mode!='learn')store.set('game',G)};
const last=()=>S.length-1,live=()=>view==last(),solo=()=>G.mode=='ai',turn=i=>i%2;
const myTurn=()=>(!T||T.wait)&&!ended&&live()&&!line&&(!solo()||turn(last())==G.me);
const cname=c=>c?$t('백'):$t('흑');
const coOf=(n,z)=>'ABCDEFGHIJKLMNOPQRS'[n%z]+(z-(n/z|0)),co=n=>coOf(n,G.size);
const bwin=(r,c)=>{const w=r?.top?.[0]?.w;return w==null?null:c?1-w:w};              // 흑 기준 0…1
const q=(moves,o)=>({rule:G.rule,size:G.size,moves,...o});

// 다섯이 됐으면 그 칸들을 돌려준다
function five(b,n,rule,z){const c=b[n],x=n%z,y=n/z|0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const k=[n];
    for(const g of[1,-1])for(let i=1;;i++){const X=x+dx*i*g,Y=y+dy*i*g;if(X<0||Y<0||X>=z||Y>=z||b[Y*z+X]!==c)break;k.push(Y*z+X)}
    if(k.length==5||k.length>5&&(rule==0||rule==2&&c==1))return k.sort((a,b)=>a-b)}return null}
// 한 장면: 돌, 금수, 칸마다의 모양
function scene(moves){const b=[];moves.forEach((n,i)=>{if(n>=0)b[n]=i%2});const st=rules.state(q(moves)),cell=[];
  for(let i=0,n=0;i<st.p.length;n++){if(st.p[i]=='.'){i++;continue}const h=[...st.p.slice(i,i+10)].map(x=>parseInt(x,16));cell[n]=[{d:h.slice(0,4),k:h[8]},{d:h.slice(4,8),k:h[9]}];i+=10}
  return{moves,b,cell,ban:st.ban,win:moves.length&&moves.at(-1)>=0?five(b,moves.at(-1),G.rule,G.size):null}}
function rebuild(){S=[];for(let i=0;i<=G.moves.length;i++)S.push(scene(G.moves.slice(0,i)));view=last();judge()}
function judge(){const s=S[last()];ended=null;
  if(s.win)ended={r:turn(last()-1)?-1:1,why:$t('{0가} 다섯을 이었습니다.',cname(turn(last()-1)))};
  else if(G.flag!=null)ended={r:G.flag?1:-1,why:$t('{0의} 시간이 다 됐습니다.',cname(G.flag))};
  else if(G.resign!=null)ended={r:G.resign?1:-1,why:$t('{0가} 기권했습니다.',cname(G.resign))};
  else if(G.moves.length>=G.size**2)ended={r:0,why:$t('판이 가득 찼습니다.')};
  else if(G.mode=='learn')ended=null;
  else if(G.mode=='view')ended={r:G.r||0,why:G.res?$t("기록된 결과는 '{0}'입니다.",said(G.res)):$t('결과가 적혀 있지 않은 기보입니다.')}}
const wipe=n=>{delete G.best;delete G.pv;delete G.mt;G.ev.length=Math.min(G.ev.length,n+1);(G.top??=[]).length=Math.min(G.top.length,n+1);memo={}};
const shown=()=>line?line.S[line.k]:S[view];

// ───────── 모양 ─────────
// 엔진이 알려 준, c가 그 칸에 두면 생기는 모양을 센다
const none={k:0,d:[0,0,0,0]};
function run(b,n,c){let m=0;const z=G.size;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let k=1;for(const g of[1,-1])for(let i=1;;i++){const X=n%z+dx*i*g,Y=(n/z|0)+dy*i*g;if(X<0||Y<0||X>=z||Y>=z||b[Y*z+X]!==c)break;k++}m=Math.max(m,k)}return m}
function shape(s,n,c){const x=s.cell[n]?.[c]||none,cnt=f=>x.d.filter(f).length,r={ban:!c&&s.ban.includes(n),five:x.k==13,o4:cnt(v=>v==14),n4:cnt(v=>v>=12&&v<=14),n3:cnt(v=>v==10||v==11),b3:cnt(v=>v==8||v==9),n2:cnt(v=>v>=5&&v<=7)};
  // 한 줄에 띄엄띄엄 놓여 다섯 자리가 둘인 모양은 열린 4가 아니라 한 줄 사사다
  r.one=r.o4&&run(s.b,n,c)<4;if(r.one){r.o4=0;r.n4=2}
  r.name=r.ban?'':r.five?'다섯':r.o4?'열린 4':r.n4>1?'사사':r.n4&&r.n3?'사삼':r.n3>1?'쌍삼':r.n4?'4':r.n3?'열린 3':'';return r}
const spots=(s,c,k)=>{const o=[];s.cell.forEach((x,n)=>{if(x[c].k==k&&!(c==0&&s.ban.includes(n)))o.push(n)});return o};
function banWhy(n){const x=S[last()].cell[n][0],b=[...S[last()].b];b[n]=0;const z=G.size;
  for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let k=1;for(const g of[1,-1])for(let i=1;;i++){const X=n%z+dx*i*g,Y=(n/z|0)+dy*i*g;if(X<0||Y<0||X>=z||Y>=z||b[Y*z+X]!==0)break;k++}if(k>5)return $t('장목(여섯 개 이상)')}
  return x.d.filter(v=>v>=12).length>1||x.d.includes(14)?$t('사사'):$t('쌍삼')}

// ───────── 판 그리기 ─────────
const M=84,cell=()=>(1000-2*M)/(G.size-1),X=n=>M+cell()*(n%G.size),Y=n=>M+cell()*(n/G.size|0);
let ART=null,bgKey='',nodes=new Map;
function blobs(o){for(const k in o)if(typeof o[k]=='object')blobs(o[k]);else{const b=atob(o[k].split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);o[k]=URL.createObjectURL(new Blob([u],{type:'image/webp'}))}return o}
const stoneArt=(c,n,sk=opt.skin)=>{const a=ART[sk][c?'w':'b'];return a[(n*7+(n/5|0))%a.length]};
function initBoard(){const J0=JSON.parse($('art').textContent),al=[];for(const k in J0)for(const q of'bw')if(typeof J0[k][q]=='string'){al.push([k,q,J0[k][q]]);delete J0[k][q]}ART=blobs(J0);for(const[k,q,v]of al)ART[k][q]=ART[v][q];$('board').innerHTML='<image id="bg" width="1000" height="1034"/><g id="grid"></g><g id="un"></g><g id="st"></g><g id="ov"></g><g id="gh"></g>'}
const inkOf=sk=>({wood:['#3b2409','#ffe2a4','#5b3710'],celadon:['#22332a','#d6e4d4','#1d2e25'],granite:['#23292b','#dfe3e0','#1c2224']})[sk];
const gridPath=z=>{const w=(1000-2*M)/(z-1),e=1000-M;let p='';for(let i=0;i<z;i++)p+=`M${M} ${M+w*i}H${e}M${M+w*i} ${M}V${e}`;return p};
function drawGrid(){const key=opt.skin+G.size;if(key==bgKey)return;bgKey=key;nodes.forEach(e=>e.remove());nodes.clear();$('bg').setAttribute('href',ART[opt.skin].board);$('grid').innerHTML=gridSvg(G.size,opt.skin)}
function gridSvg(z,sk){const w=(1000-2*M)/(z-1),e=1000-M,[ink,lit,let_]=inkOf(sk),p=gridPath(z),X=n=>M+w*(n%z),Y=n=>M+w*(n/z|0);
  const star=z==19?[3,9,15].flatMap(a=>[3,9,15].map(b=>a*z+b)):[3,z-4].flatMap(a=>[3,z-4].map(b=>a*z+b)).concat((z*z-1)/2);
  return`<path d="${p}" stroke="${lit}" stroke-width="1.4" opacity=".55" transform="translate(1.2 1.4)"/><path d="${p}" stroke="${ink}" stroke-width="1.5" opacity=".88"/><rect x="${M}" y="${M}" width="${e-M}" height="${e-M}" fill="none" stroke="${ink}" stroke-width="3"/>`+
    star.map(n=>`<circle cx="${X(n)}" cy="${Y(n)}" r="${z==19?5:6}" fill="${ink}"/>`).join('')+
    `<g font-size="17" font-weight="600" text-anchor="middle" fill="${let_}">`+Array.from({length:z},(_,i)=>`<text x="${M+w*i}" y="51">${'ABCDEFGHIJKLMNOPQRS'[i]}</text><text x="44" y="${M+w*i+6}">${z-i}</text>`).join('')+'</g>'}
function setStones(s){const want=new Map(s.moves.map((n,i)=>[n+'/'+i%2,n]).filter(x=>x[1]>=0));
  for(const[k,e]of nodes)if(!want.has(k)){e.remove();nodes.delete(k)}
  const add=[...want.keys()].filter(k=>!nodes.has(k)),R=cell()*.485/82;
  for(const k of add){const n=want.get(k),e=document.createElementNS(NS,'image'),w=208*R;
    for(const[a,v]of Object.entries({href:stoneArt(+k.split('/')[1],n),x:X(n)-100*R,y:Y(n)-100*R,width:w,height:w}))e.setAttribute(a,v);
    if(add.length==1)e.setAttribute('class','new');$('st').append(e);nodes.set(k,e)}}
const txt=(n,t,fill,size)=>`<text x="${X(n)}" y="${Y(n)+size*.35}" font-size="${size}" font-weight="600" text-anchor="middle" fill="${fill}">${t}</text>`;
function drawBoard(){
  drawGrid();const s=shown(),w=cell(),m=s.moves,c=turn(m.length),L=m.length-1;let h='';setStones(s);
  // 돌 위의 표시
  if(T){for(const n of T.c.x||[])h+=`<circle cx="${X(n)}" cy="${Y(n)}" r="${w*.36}" fill="#1257c4" fill-opacity="${s.b[n]==null?.22:0}" stroke="#1257c4" stroke-width="5"/>`;for(let i=T.at;i<m.length;i++)h+=txt(m[i],i-T.at+1,s.b[m[i]]?'#1c1f24':'#fff',w*.44)}
  if(s.win){const a=s.win[0],b=s.win.at(-1);h+=`<path id="five" d="M${X(a)} ${Y(a)}L${X(b)} ${Y(b)}" stroke="#e8431c" stroke-width="${w*.16}" stroke-linecap="round" opacity=".9"/>`}
  if(line)for(let k=0;k<line.k;k++){const n=line.m[k];h+=txt(n,k+1,s.b[n]?'#1c1f24':'#fff',w*.44)}
  if(T);else if(opt.nums&&!line)m.forEach((n,i)=>{h+=txt(n,i+1,i==L?'#ff6a45':i%2?'#1c1f24':'#fff',w*(i>98?.33:.4))});
  else if(L>=0&&!s.win&&!line)h+=`<circle cx="${X(m[L])}" cy="${Y(m[L])}" r="${w*.13}" fill="#e8431c" stroke="#fff" stroke-width="1.6"/>`;
  if(coach?.rep!=null&&live()&&!line)h+=`<circle cx="${X(coach.rep)}" cy="${Y(coach.rep)}" r="${w*.36}" fill="#e8431c" fill-opacity=".18" stroke="#e8431c" stroke-width="5"/>`;
  const open=!s.win&&!line&&(!ended||!live());
  if(open&&G.rule==2&&!c&&!(T?.c.k=='c'&&!T.solved))for(const n of s.ban){const r=w*.17;h+=`<path d="M${X(n)-r} ${Y(n)-r}l${2*r} ${2*r}m0 ${-2*r}l${-2*r} ${2*r}" stroke="#d92b12" stroke-width="5" stroke-linecap="round"/>`}
  if(open&&!T&&opt.warn&&myTurn()){const f=spots(s,1-c,13),t=f.length?f:spots(s,c,13).length?[]:spots(s,1-c,12);
    for(const n of t)h+=`<circle cx="${X(n)}" cy="${Y(n)}" r="${w*.3}" fill="#e8431c" fill-opacity=".16" stroke="#e8431c" stroke-width="4" stroke-dasharray="${f.length?'0':'7 5'}"/>`}
  const pick=(n,i,col)=>`<g data-t="${i}"><circle cx="${X(n)}" cy="${Y(n)}" r="${w*.4}" fill="${col}" stroke="#fff" stroke-width="3"/>${txt(n,i+1,'#fff',w*.46)}</g>`;
  if(!line){if(tipMark)h+=`<circle cx="${X(tipMark.m)}" cy="${Y(tipMark.m)}" r="${w*.4}" fill="${tipMark.c}" stroke="#fff" stroke-width="3"/><path d="M${X(tipMark.m)-w*.17} ${Y(tipMark.m)}l${w*.12} ${w*.13}l${w*.22} ${-w*.25}" fill="none" stroke="#fff" stroke-width="5"/>`;
    else tops().forEach((x,i)=>{h+=pick(x.m,i,['#1257c4','#3f7bd6','#7199d8'][i])})}
  $('ov').innerHTML=h;drawGhost()}
function drawGhost(){const el=$('gh');if(cur==null||!myTurn()||busy||S[view].b[cur]!=null){el.innerHTML='';return}
  const c=turn(last()),w=cell(),R=w*.485/82;if(!c&&S[view].ban.includes(cur)){el.innerHTML='';return}
  el.innerHTML=`<image href="${stoneArt(c,cur)}" x="${X(cur)-100*R}" y="${Y(cur)-100*R}" width="${208*R}" height="${208*R}" opacity="${opt.twice?.72:.5}" pointer-events="none"/>`+(opt.twice?`<circle cx="${X(cur)}" cy="${Y(cur)}" r="${w*.56}" fill="none" stroke="#1257c4" stroke-width="4" pointer-events="none"/>`:'')}
// 지금 판에 보여 줄 추천 수
function tops(){if(!opt.arrows||line||tipMark||busy=='ai'||busy=='review'||(live()&&G.mode!='view'&&!myTurn())||S[view].win)return[];const t=G.top?.[view]||[];return t.filter((x,i)=>!i||t[0].w-x.w<=.25)}

// ───────── 화면 글자 ─────────
function strip(el,c){const s=shown(),me=!solo()||G.me==c,nm=said(G.names?.[c]),on=(line||!ended||G.mode=='view'&&!live())&&!s.win&&turn(s.moves.length)==c;
  el.className='who'+(on?' on':'');el.innerHTML=`${me?'':FACE[G.level]}<img src="${ART[opt.skin][c?'w':'b'][0]}" alt=""><b></b><i></i><span class="c"></span><span class="t"></span>`;if(G.clk&&!T)el.querySelector('.c').textContent=clkText(c);
  el.querySelector('b').textContent=!solo()?(nm?$t('{0} ({1})',nm,cname(c)):cname(c)):$t('{0} ({1})',me?$t('나'):FOE[G.level][0],cname(c));
  el.querySelector('i').textContent=me?'':$t('{0}단계 {1}',G.level,LN(G.level));el.querySelector('.t').textContent=solo()&&!me&&busy=='ai'?$t('생각 중'):busy=='coach'||coach?$t('기다리는 중'):$t('둘 차례')}
function draw(){
  const low=solo()?G.me:0;drawBoard();strip($('bot'),low);strip($('top'),1-low);if(T){$('bar').hidden=true;return drawLesson()}
  const e=S[view].win?(turn(view-1)?0:1):G.ev?.[view];$('bar').hidden=!opt.bar;$('bar').className=low?'flip':'';if(e!=null)$('bar').style.setProperty('--e',Math.round(3+94*e)+'%');
  const n=last(),t=myTurn()&&!busy;
  $('undo').disabled=!undoTo().ok||busy=='review';$('hint').disabled=!t;$('resign').disabled=!!ended||!n||busy=='review';
  $('review').disabled=n<4||busy!=''||!ended&&!(solo()?turn(n)==G.me:true);$('review').textContent=busy=='review'?$t('분석 중 {0}',G.done+'/'+(n+1)):G.best?$t('다시 분석'):$t('복기 분석');
  $('fork').hidden=busy!=''||(live()&&G.mode!='view')||!!S[view].win;$('fork').textContent=G.mode=='view'?$t('이 장면부터 컴퓨터와 두기'):$t('이 장면부터 다시 두기');
  $('co').hidden=!coach;if(coach)$('coText').innerHTML=coach.out.map(x=>`<p>${x}</p>`).join('');
  $('back').hidden=G.mode!='view'||!store.get('resume',null);
  document.querySelectorAll('#nav button').forEach(b=>b.disabled=/first|prev/.test(b.dataset.n)?!view:live());
  drawLog();drawGraph();say();drawWhy()}
function drawLog(){let h='';for(let i=1;i<=last();i++){if(i%2)h+=`<span>${i}</span>`;const m=mark(i),sh=tr(shape(S[i-1],G.moves[i-1],turn(i-1)).name);
    h+=`<button data-i="${i}" class="${i==view?'cur':''}">${co(G.moves[i-1])}${m?`<em>${tr(m)}</em>`:sh?` <small>${sh}</small>`:''}</button>`}
  $('log').innerHTML=h||'<p style="grid-column:1/4;margin:6px;color:var(--soft)">'+$t('둔 수가 여기에 차례로 적힙니다.')+'</p>';
  const c=$('log').querySelector('.cur');if(c)$('log').scrollTop=c.offsetTop-90}
const loss=i=>!G.best||G.ev[i]==null||G.ev[i-1]==null||G.best[i-1]==G.moves[i-1]?0:(G.ev[i-1]-G.ev[i])*(turn(i-1)?-1:1);
function mark(i){const d=loss(i);return d>.3?'큰 실수':d>.16?'실수':d>.08?'아쉬운 수':''}
const mine=i=>!solo()||turn(i-1)==G.me;
function drawGraph(){const el=$('graph');el.toggleAttribute('hidden',!G.best);if(!G.best)return;const w=el.clientWidth||340,n=last()||1,x=i=>6+(w-12)*i/n,y=v=>90-84*v;
  const p=S.map((_,i)=>G.ev[i]==null?'':`${x(i).toFixed(1)} ${y(G.ev[i]).toFixed(1)}`).filter(Boolean).join('L');
  el.setAttribute('viewBox',`0 0 ${w} 96`);
  el.innerHTML=`<path d="M0 48H${w}" stroke="#5478ab"/><path d="M${p}" fill="none" stroke="#f4f1e4" stroke-width="2.5" stroke-linejoin="round"/>`+S.map((_,i)=>loss(i)>.16?`<circle cx="${x(i)}" cy="${y(G.ev[i])}" r="4.5" fill="#ff7a59"/>`:'').join('')+`<path d="M${x(view)} 0V96" stroke="#fff"/><g fill="#c9d8ec" font-size="13"><text x="6" y="15">${$t('흑 유리')}</text><text x="6" y="91">${$t('백 유리')}</text></g>`}
const won=()=>(ended.r<0)==!!G.me;
const result=()=>G.mode=='view'?$t('기보의 마지막 장면입니다.'):!ended.r?$t('무승부입니다.'):!solo()?$t('{0} 승리!',cname(ended.r<0)):(ended.r<0)==!!G.me?$t('이겼습니다!'):$t('졌습니다.');
function say(){let m;const s=S[view];
  if(line)m=line.k?$t('{0} {1}: {2} {3}',line.title,line.k+'/'+line.m.length,cname(turn(line.at+line.k-1)),co(line.m[line.k-1])):line.title;
  else if(note)m=note;
  else if(coach)m=$t('잠깐! 이 수는 다시 생각해 보세요.');
  else if(busy=='coach')m=$t('코치가 방금 둔 수를 살펴보고 있습니다…');
  else if(busy=='review')m=$t('처음부터 한 수씩 다시 읽고 있습니다.');
  else if(!live()||(ended&&G.best)){const bad=view&&mark(view);m=view?$t('{0}수째 {1} {2}.',view,cname(turn(view-1)),co(G.moves[view-1])):$t('시작 장면입니다.');
    if(bad)m=sj([m,$t({'큰 실수':'큰 실수입니다.','실수':'실수입니다.','아쉬운 수':'아쉬운 수입니다.'}[bad])]);else if(G.best&&view)m=sj([m,s.win||G.best[view-1]==G.moves[view-1]?$t('가장 좋은 수입니다.'):$t('괜찮은 수입니다.')]);if(ended&&live())m=sj([result(),ended.why])}
  else if(ended)m=sj([result(),ended.why]);
  else if(busy=='ai')m=$t('{0가} 생각하고 있습니다…',FOE[G.level][0]);
  else if(busy=='hint')m=$t('좋은 수를 찾고 있습니다…');
  else{m=!solo()?$t('{0} 차례입니다.',cname(turn(last()))):last()?$t('내 차례입니다.'):$t('내 차례입니다. 첫 수는 보통 가운데에 둡니다.');
    if(opt.warn&&last()){const c=turn(last()),f=spots(s,1-c,13),my=spots(s,c,13);
      if(my.length)m=sj([m,$t('{0}에 두면 다섯입니다!',co(my[0]))]);
      else if(f.length>1)m=$t('{0가} {1} 어느 쪽에 둬도 다섯이 됩니다.',pl(1-c),list(f.map(co).slice(0,3)));
      else if(f.length)m=sj([m,$t('{0을} 막지 않으면 집니다.',co(f[0]))]);
      else if(spots(s,1-c,12).length)m=sj([m,$t('{0가} 다음 수에 막을 수 없는 4를 만들 수 있습니다.',pl(1-c))])}}
  $('say').textContent=m}

// ───────── 왜 실수인가 ─────────
// 엔진이 읽은 수순과 모양 판정으로 확인되는 사실만 문장으로 만든다.
const pl=c=>({me:solo()&&G.me==c,name:!solo()?cname(c):G.me==c?$t('나'):FOE[G.level][0]});        // 문장에 넣을 '누가'
const pn=m=>Math.ceil(m/2);                                                         // 수순 길이 → 이기는 쪽이 두는 수
function walk(i,mv){const base=G.moves.slice(0,i),out=[S[i]],m=[];for(const n of mv){const p=out.at(-1);if(p.win||p.b[n]!=null)break;m.push(n);out.push(scene([...base,...m]))}return{at:i,S:out,m}}
// s 장면에서 c가 n에 두는 이유
function reasons(s,n,c,s1){
  const o=1-c,a=shape(s,n,c),d=shape(s,n,o),out=[];
  if(a.five)return[$t('다섯을 이어 이깁니다.')];
  if(d.five)out.push($t('{0가} 여기 두면 다섯이 됩니다. 반드시 막아야 하는 자리입니다.',pl(o)));
  if(a.o4)out.push($t('양쪽이 빈 열린 4를 만듭니다. 한쪽을 막아도 반대쪽에서 다섯이 됩니다.'));
  else if(a.n4>1)out.push($t('4를 두 개 한꺼번에 만듭니다(사사). 둘 다 막을 수는 없습니다.'));
  else if(a.n4&&a.n3)out.push($t('4와 열린 3을 함께 만듭니다(사삼). 4를 막는 사이에 3이 열린 4로 자랍니다.'));
  else if(a.n4)out.push($t('4를 만들어 상대가 막을 수밖에 없게 합니다.'));
  else if(a.n3>1)out.push($t('열린 3을 두 개 한꺼번에 만듭니다(쌍삼). 하나를 막아도 다른 하나가 남습니다.'));
  else if(a.n3)out.push($t('열린 3을 만듭니다. 그냥 두면 다음 수에 열린 4가 됩니다.'));
  if(!d.five){
    if(d.ban&&s.cell[n])out.push('');
    else if(d.o4)out.push($t('{0의} 열린 3을 막습니다.',pl(o)));
    else if(d.name&&d.n4+d.n3>1)out.push($t('{0가} 여기 두면 {1가} 됩니다. 그 자리를 먼저 차지합니다.',pl(o),tr(d.name)));
    else if(s1&&spots(s,o,12).length&&!spots(s1,o,12).length&&!a.n4)out.push($t('{0가} 막을 수 없는 4를 만들려던 길을 미리 끊습니다.',pl(o)));
    else if(d.n3)out.push($t('{0가} 열린 3을 만들 수 있는 자리를 먼저 차지합니다.',pl(o)))}
  if(out.filter(Boolean).length<2){
    if(!a.name&&a.n2>1)out.push($t('열린 2를 여러 방향으로 만들어 쌍삼이나 사삼으로 이어질 발판을 놓습니다.'));
    else if(!a.name&&a.b3&&a.n2)out.push($t('한쪽이 막힌 3과 열린 2를 함께 만들어 다음 공격을 준비합니다.'));
    else if(!a.name&&a.n2)out.push($t('돌을 이어 열린 2를 만들고 다음에 열린 3을 노립니다.'));
    if(d.n2>1)out.push($t('{0의} 돌이 여러 방향으로 이어지는 길목을 끊습니다.',pl(o)))}
  const z=G.size,r=n=>Math.max(Math.abs(n%z-(z-1)/2),Math.abs((n/z|0)-(z-1)/2));
  if(!out.filter(Boolean).length&&r(n)<=3)out.push($t('가운데에 가까워 여러 방향으로 뻗기 좋은 자리입니다.'));
  return out.filter(Boolean)}
function explain(i){
  if(memo[i])return memo[i];const c=turn(i-1),o=1-c,pre=S[i-1],post=S[i],u=G.moves[i-1],b=G.best[i-1],out=[],flawed=(loss(i)>.08||G.force)&&!post.win;
  const pct=v=>Math.round(100*(c?1-v:v)),bad=post.win?null:walk(i,G.pv[i]||[]),good=b!=null?walk(i-1,G.pv[i-1]||[]):null,rep=bad?.m[0];
  if(flawed){
    if(loss(i)>.08)out.push($t('{0가} 이길 가능성이 약 {1}%에서 {2}%로 떨어졌습니다.',pl(c),pct(G.ev[i-1]),pct(G.ev[i])));
    const mk=shape(pre,u,c),f=spots(pre,o,13),t=spots(pre,o,12),own=spots(pre,c,13),om=G.mt[i],gm=G.mt[i-1];
    if(own.length)out.push($t('{0}에 두면 바로 다섯이었는데 놓쳤습니다.',co(own[0])));
    else if(f.length&&!f.includes(u))out.push($t('{0가} {1}에 두면 다섯이 되는데 막지 않았습니다.',pl(o),co(f[0])));
    else if(t.length&&!mk.n4&&spots(post,o,12).length)out.push($t('{0의} 열린 3을 막지 않았습니다. 다음 수에 막을 수 없는 4가 됩니다.',pl(o)));
    else if(gm>0)out.push($t('{0}수 만에 이길 수 있는 수순이 있었는데 놓쳤습니다.',pn(gm)));
    if(om>0&&rep!=null&&!f.length)out.push($t('이제 {0가} {1}부터 두면 {2}수 만에 이길 수 있습니다.',pl(o),co(rep),pn(om)));
    else if(rep!=null&&!own.length&&!f.length){const r=shape(post,rep,o);out.push(r.name?$t('{0가} {1}에 두면 {2가} 됩니다.',pl(o),co(rep),tr(r.name)):$t('{0가} {1}에 두면 먼저 공격할 기회를 잡습니다.',pl(o),co(rep)))}
  }
  if(b!=null&&!G.force&&(flawed||b==u)&&good?.m.length){
    const why=reasons(pre,b,c,good.S[1]),gm=G.mt[i-1];
    out.push(sj([b==u?'':$t('대신 {0가} 더 좋았습니다.',co(b)),...(why.length?why:[$t('당장 위협하는 수는 아니고, 다음 공격과 수비에 두루 쓰이는 자리입니다.')])]));
    if(gm>1&&b==u&&!good.S[1].win)out.push($t('여기서부터 {0}수 만에 이길 수 있습니다.',pn(gm)));
    if(b!=u&&b==rep)out.push($t('서로에게 가장 급한 자리였는데 상대에게 넘겨줬습니다.'))}
  return memo[i]={out,bad:flawed&&bad?.m.length?bad:null,good:b!=null&&b!=u&&good?.m.length?good:null}}

// ───────── 추천 수 설명 카드 ─────────
let tip=null,tipT=0;const vars=new Map;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const leaveTip=()=>{if(tip&&!tip.pin&&!tipT)tipT=setTimeout(closeTip,900)};
function closeTip(){clearTimeout(tipT);tipT=0;tip=null;$('tip').hidden=true}
function hoverHint(n){const i=tops().findIndex(x=>x.m==n);if(i<0)return leaveTip();clearTimeout(tipT);tipT=0;if(tip?.at==view&&tip.m==n)return;openTip(i)}
function openTip(i,pin){const x=tops()[i];if(!x)return;tip={at:view,i,m:x.m,x,pin,v:0};drawTip();loadVars(tip)}
const LN=l=>tr(LEVELS[l].n);
async function loadVars(t){const mv=[...G.moves.slice(0,t.at),t.m],key=G.rule+'/'+G.size+'/'+mv;if(vars.has(key)){t.vars=vars.get(key);return drawTip()}
  if(scene(mv).win){t.vars=[];return drawTip()}
  const r=await brain.ask(q(mv,{multi:3,ms:700}));
  if(!r){t.vars=[];if(tip==t)drawTip();return}
  const top=r.top.map(y=>({pv:y.pv,w:1-y.w,mate:y.mate})),v=top.filter((y,n)=>!n||y.w-top[0].w<=.6);     // w는 추천 수를 둔 쪽 기준
  for(const y of v)y.pv=await extend(mv,y.pv,4,20000);
  vars.set(key,v);if(vars.size>200)vars.delete(vars.keys().next().value);t.vars=v;if(tip==t)drawTip()}
const feel=(w,c)=>$t(w>.95?'그 뒤 {0가} 이긴 것과 다름없습니다.':w>.7?'그 뒤 {0가} 크게 유리합니다.':w>.56?'그 뒤 {0가} 조금 유리합니다.':w>=.44?'그 뒤 형세는 팽팽합니다.':w>=.3?'그 뒤 {0가} 조금 불리합니다.':'그 뒤 {0가} 불리하지만 버틸 수 있습니다.',pl(c));
function story(w,c,v){const o=1-c,[,rep,ans]=w.m;if(rep==null)return feel(v.w,c);
  const rs=shape(w.S[1],rep,o),blk=shape(w.S[1],rep,c),out=[];let a;const r=co(rep),cut=blk.five||blk.o4,mk=!cut&&rs.name&&rs.name!='4';
  if(ans==null)out.push($t('{0가} {1}에 두면 그 자리에서 승부가 갈립니다.',pl(o),r));
  else{const as=shape(w.S[2],ans,c),ab=shape(w.S[2],ans,o),x=co(ans);out.push((cut?$t('{0가} {1}에 막으면,',pl(o),r):mk?$t('{0가} {1}에 둬서 {2을} 만들면,',pl(o),r,tr(rs.name)):$t('{0가} {1}에 두면,',pl(o),r))+SP+
    (as.five?$t('{0가} {1}에 둬서 다섯을 완성합니다.',pl(c),x):ab.five?(as.name?$t('{0가} {1}에 막으면서 {2을} 만듭니다.',pl(c),x,tr(as.name)):$t('{0가} {1}에 막습니다.',pl(c),x)):as.name?$t('{0가} {1}에 둬서 {2을} 만듭니다.',pl(c),x,tr(as.name)):ab.o4?$t('{0가} {1}에 둬서 열린 3을 막습니다.',pl(c),x):$t('{0가} {1}에 이어 갑니다.',pl(c),x)))}
  out.push(v.mate<0?$t('이 길은 {0가} {1}수 안에 이깁니다.',pl(c),pn(-v.mate)):feel(v.w,c));return sj(out)}
function mini(w,k){const s=w.S[k],n=w.m[k-1],z=G.size,F=11,cl=v=>Math.max(0,Math.min(z-F,v-5)),near=[...w.m.slice(0,4),...w.S[0].moves.slice(-5)],xs=near.map(n=>n%z),ys=near.map(n=>n/z|0),mid=a=>Math.round((Math.min(...a)+Math.max(...a))/2),x0=cl(mid(xs)),y0=cl(mid(ys));
  let h='';for(let i=0;i<F;i++)h+=`M${x0?0:10} ${10+20*i}H${x0+F<z?220:210}M${10+20*i} ${y0?0:10}V${y0+F<z?220:210}`;let o=`<path d="${h}" stroke="#7a5320" fill="none"/>`;
  s.b.forEach((c,m)=>{const x=m%z-x0,y=(m/z|0)-y0;if(x<0||y<0||x>=F||y>=F)return;const j=w.m.slice(0,k).indexOf(m);
    o+=`<circle cx="${10+20*x}" cy="${10+20*y}" r="9.2" fill="${c?'#faf8f0':'#1b1e23'}" stroke="${m==n?'#e8431c':c?'#a59a80':'#000'}" stroke-width="${m==n?2:.6}"/>`+(j>=0?`<text x="${10+20*x}" y="${14.2+20*y}" font-size="12" font-weight="600" text-anchor="middle" fill="${c?'#1b1e23':'#fff'}">${j+1}</text>`:'')});
  return`<button class="fr" data-k="${k}"><svg viewBox="0 0 220 220" aria-hidden="true"><rect width="220" height="220" fill="#e8bd72"/>${o}</svg>${k}. ${cname(turn(w.at+k-1))} ${co(n)}</button>`}
function drawTip(){const p=tip;if(!p)return;const el=$('tip'),c=turn(p.at),s=S[p.at],v=p.vars?.[p.v],w=walk(p.at,v?[p.m,...v.pv]:p.x.pv.length?p.x.pv:[p.m]);p.w=w;
  const rs=reasons(s,p.m,c,w.S[1]),pct=Math.round(100*p.x.w),fr=Math.min(4,w.m.length);
  el.innerHTML=`<div class="tabs">${tops().map((x,i)=>`<button data-i="${i}" class="${x.m==p.m?'on':''}">${i+1}. ${co(x.m)}</button>`).join('')}<button data-x aria-label="${$t('설명 닫기')}">${$t('닫기')}</button></div>
  <h2>${$t('{0가} {1}',pl(c),co(p.m))}</h2><p class="pc">${p.x.mate>0?$t('{0}수 안에 이기는 길이 있습니다',pn(p.x.mate)):p.x.mate<0?$t('지는 길이지만 가장 오래 버팁니다'):$t('이길 가능성 약 {0}%',pct)}</p>
  <ul>${(rs.length?rs:[$t('당장 위협하는 수는 아니고, 다음 공격과 수비에 두루 쓰이는 자리입니다.')]).map(x=>`<li>${x}</li>`).join('')}</ul>
  ${w.S[1].win?'':`<h3>${$t('다음에 벌어질 일')}</h3><div class="film">${Array.from({length:fr},(_,k)=>mini(w,k+1)).join('')}</div><button data-p class="go">${$t('판에서 이 수순 재생')}</button><h3>${$t('상대가 어떻게 받느냐에 따라')}</h3>`+(p.vars?p.vars.map((v,i)=>`<button class="var ${i==p.v?'on':''}" data-v="${i}"><b>${i?(v.w-p.vars[0].w>.1?$t('상대가 실수하면'):$t('다르게 받으면')):$t('상대의 가장 좋은 응수')}</b>${story(walk(p.at,[p.m,...v.pv]),c,v)}</button>`).join(''):`<p>${$t('상대의 응수를 읽고 있습니다…')}</p>`)}`;
  el.hidden=false}
$('tip').onclick=e=>{if(!tip)return;const b=e.target.closest('button');tip.pin=true;clearTimeout(tipT);tipT=0;if(!b)return;const d=b.dataset;
  if('x'in d)closeTip();else if(d.i)openTip(+d.i,true);else if(d.v){tip.v=+d.v;drawTip()}
  else{const w=tip.w,k=+d.k;closeTip();if(k){endLine();line={...w,k,title:$t('추천 수순')};draw()}else playLine(w,$t('추천 수순'))}};
$('tip').onpointerenter=()=>{clearTimeout(tipT);tipT=0};$('tip').onpointerleave=e=>{if(e.pointerType=='mouse')leaveTip()};

const nextBad=()=>S.findIndex((_,i)=>i>view&&mark(i)&&mine(i));
function drawWhy(){const el=$('why'),on=(G.best||line)&&busy!='review';el.hidden=!on;if(!on)return;
  const e=G.best&&view?explain(view):null,nb=G.best?nextBad():-1,c=[0,0,0];if(G.best)for(let i=1;i<=last();i++)if(mine(i)){const k=['아쉬운 수','실수','큰 실수'].indexOf(mark(i));if(k>=0)c[k]++}
  if(G.best)$('whyText').innerHTML=(e?.out.length?e.out:[view?'':$t(solo()?'내 수 가운데 큰 실수 {0}번, 실수 {1}번, 아쉬운 수 {2}번이 있었습니다.':'이 판에는 큰 실수 {0}번, 실수 {1}번, 아쉬운 수 {2}번이 있었습니다.',c[2],c[1],c[0])]).filter(Boolean).map(x=>`<p>${x}</p>`).join('');else $('whyText').textContent=$t('앞으로 벌어질 수순을 미리 보는 중입니다.');
  $('seeBad').hidden=!e?.bad;$('seeGood').hidden=!e?.good;$('nextBad').disabled=nb<0;$('nextBad').hidden=!G.best;$('nextBad').textContent=nb<0?$t('남은 실수 없음'):$t('다음 실수');$('lineBack').hidden=!line}
let lt=0;
function playLine(w,title){clearTimeout(lt);closeTip();const l=line={...w,k:0,title};cur=null;draw();
  const step=()=>{if(line!=l||l.k>=l.m.length)return;l.k++;clack();draw();lt=setTimeout(step,900)};lt=setTimeout(step,450)}
const endLine=()=>{clearTimeout(lt);line=null};

// ───────── 소리 ─────────
let ac;
function clack(){if(opt.haptic&&coarse&&navigator.userActivation?.hasBeenActive)try{navigator.vibrate?.(12)}catch{}if(!opt.sound)return;try{ac??=new AudioContext;if(ac.state=='suspended')ac.resume();const t=ac.currentTime,v=.92+Math.random()*.16;
  const n=ac.createBufferSource(),b=ac.createBuffer(1,1800,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<1800;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/130);n.buffer=b;
  const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=3200*v;f.Q.value=1.6;const g=ac.createGain();g.gain.value=1.1;n.connect(f).connect(g).connect(ac.destination);n.start(t);
  for(const[hz,a,l]of[[1150,.16,.045],[410,.30,.09],[190,.26,.13]]){const o=ac.createOscillator(),k=ac.createGain();o.frequency.value=hz*v;k.gain.setValueAtTime(a,t);k.gain.exponentialRampToValueAtTime(.0008,t+l);o.connect(k).connect(ac.destination);o.start(t);o.stop(t+l+.01)}}catch{}}
function shout(x){const e=$('toast');e.textContent=x;e.classList.remove('show');void e.offsetWidth;e.classList.add('show');
  if(opt.sound&&HOSTAPP)HOSTAPP.speak(x,0);else if(opt.sound)try{const u=new SpeechSynthesisUtterance(x);u.lang=LCODE[LANG];speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}

// ───────── 대국 진행 ─────────
function play(n,human){endLine();wipe(G.moves.length);G.moves.push(n);S.push(scene([...G.moves]));view=last();cur=tipMark=null;note='';closeTip();judge();save();clack();clkMove();if(ended)finish();draw();if(!ended){if(human&&solo()&&opt.coach)coachCheck();else next()}}
// ── 코치 ── 방금 둔 수가 큰 실수면 컴퓨터가 두기 전에 멈추고 까닭을 알려 준다
async function coachCheck(){busy='coach';draw();const tk=tok,i=last(),D={best:[],ev:[...G.ev],pv:[],mt:[]};
  const read=async(k,nodes)=>{const r=await brain.ask(q(G.moves.slice(0,k),{nodes}));if(tk!=tok||!r?.top?.[0])return false;const x=r.top[0];D.ev[k]=bwin(r,turn(k));D.best[k]=r.best;D.pv[k]=x.pv[0]==r.best?x.pv:[r.best];D.mt[k]=x.mate??null;return true};
  const drop=()=>D.best[i-1]==G.moves[i-1]?0:(D.ev[i-1]-D.ev[i])*(turn(i-1)?-1:1);
  // 크게 나빠졌거나, 버틸 수 있던 판에서 상대에게 이기는 길을 내준 수
  // 이미 어려운 판이라도 바로 지는 수는 알려 준다
  const now=()=>D.best[i-1]!=G.moves[i-1]&&D.mt[i]>0&&D.mt[i]<=5&&!(D.mt[i-1]<0&&D.mt[i-1]>=-7);
  const big=x=>drop()>x||now()||drop()>.1&&(D.mt[i]>0&&!(D.mt[i-1]<0)||D.mt[i-1]>0&&!(D.mt[i]<0));
  let bad=await read(i-1,50000)&&await read(i,50000)&&big(.22);if(tk!=tok)return;
  if(bad)bad=await read(i-1,300000)&&await read(i,300000)&&big(.28);if(tk!=tok)return;busy='';
  if(!bad)return next();
  const g=G;G={...G,...D,force:1};memo={};const out=explain(i).out;G=g;memo={};      // 더 좋은 자리는 스스로 찾게 남겨 둔다
  coach={out,rep:D.best[i]};draw()}
$('coBack').onclick=()=>{coach=null;G.help=(G.help||0)+1;cut(last()-1)};$('coGo').onclick=()=>{coach=null;draw();next()};
// ── 시계 ── 한 수에 30초이거나 각자 정해진 시간. 창이 가려지거나 강의를 보는 동안은 멈춘다
const CLK={m30:['한 수 30초',30e3,1],t5:['각자 5분',300e3],t10:['각자 10분',600e3]};
const clkInit=k=>CLK[k]?{k,left:[CLK[k][1],CLK[k][1]]}:null;
const clkText=c=>{const s=Math.max(0,Math.ceil(G.clk.left[c]/1000));return(s/60|0)+':'+String(s%60).padStart(2,'0')};
function clkMove(){if(G.clk&&CLK[G.clk.k][2])G.clk.left=[CLK[G.clk.k][1],CLK[G.clk.k][1]]}
let ct=performance.now();setInterval(()=>{const now=performance.now(),dt=Math.min(1000,now-ct);ct=now;
  if(!G?.clk||T||ended||coach||!G.moves.length||/review|coach|hint/.test(busy)||document.hidden||scr!='play'||document.querySelector('dialog[open]')||G.mode!='ai'&&G.mode!='duo')return;
  const c=turn(last());G.clk.left[c]-=dt;const el=$(c==(solo()?G.me:0)?'bot':'top').querySelector('.c');if(el){el.textContent=clkText(c);el.classList.toggle('hurry',G.clk.left[c]<10e3)}
  if(G.clk.left[c]<=0){stop();G.flag=c;view=last();cur=tipMark=null;judge();save();finish();draw()}},200);
function finish(){if(S[last()].win)shout($t('오목!'));
  if(solo()&&!G.scored){G.scored=1;save();const r=store.get('rec',{}),k=r[G.level]??=[0,0,0];const won=!ended.r?1:(ended.r<0)==!!G.me?0:2;k[won]++;store.set('rec',r);const n=prog.cnt;n.games=(n.games||0)+1;if(!won){if(G.me)n.white=(n.white||0)+1;if(!G.help)n.clean=(n.clean||0)+1}keepProg();
    // 맞춤 난이도: 이기면 올리고 지면 내린다. 무르기나 훈수를 여러 번 쓴 승리는 절반만 센다
    if(G.auto){const a=store.get('auto',G.level),b=Math.max(1,Math.min(10,a+(won==0?((G.help||0)>2?.35:.7):won==2?-.5:0)));store.set('auto',b);G.nextLv=Math.round(b)}}
  const my=G,tk=tok;setTimeout(()=>{if(G==my&&tok==tk&&ended)showEnd()},S[last()].win?1500:300)}
const recText=l=>{const r=store.get('rec',{})[l];return r?r[1]?$t('{0}승 {1}무 {2}패',...r):$t('{0}승 {1}패',r[0],r[2]):''};
function showEnd(){if(solo()&&G.scored==1){G.scored=2;save();checkSeals()}const eh=$('end').querySelector('.ef');eh.innerHTML=solo()?FACE[G.level]+`<span>${ended.r?FOE[G.level][won()?2:3]:$t('비겼군요. 다시 겨뤄 볼까요?')}</span>`:'';$('end').querySelector('em').hidden=!(solo()&&ended.r&&won());$('end').querySelector('h2').textContent=result();$('end').querySelector('p').textContent=sj([ended.why,solo()&&recText(G.level)?$t('{0}단계 전적은 {1}입니다.',G.level,recText(G.level)):'',G.auto&&G.nextLv!=G.level?$t('다음 상대는 {0}({1}단계)입니다.',FOE[G.nextLv][0],G.nextLv):'']);const w=S[last()].win,z=G.size,mid=w?(w.reduce((a,n)=>a+(n/z|0),0)/w.length)/(z-1):.8;$('end').className=mid<.5?'low':'high';$('end').hidden=false}
async function next(){
  if(solo()&&turn(last())!=G.me){busy='ai';draw();const tk=tok,t0=performance.now(),r=await brain.ask(q(G.moves,{lv:G.level}));
    await new Promise(z=>setTimeout(z,Math.max(0,520-(performance.now()-t0))));
    if(tk!=tok)return;busy='';const s=S[last()],bad=n=>n==null||s.b[n]!=null||(!turn(last())&&s.ban.includes(n));
    let n=r?.best;if(bad(n))n=s.cell.findIndex((x,i)=>x&&!bad(i));             // 렌주에서 흑이 둘 곳이 금수뿐인 드문 경우
    if(n<0){G.resign=turn(last());judge();save();finish();return draw()}
    return play(n)}
  look()}
// 보고 있는 장면을 분석한다: 형세 막대, 그리고 켜져 있으면 추천 수
let lk=0;
function look(){clearTimeout(lk);lk=setTimeout(async()=>{
  if(!G||T||busy||line)return;const t=tok,i=view,arr=opt.arrows;G.top??=[];
  if(S[i].win||(live()&&ended&&G.mode!='view')||(live()&&!ended&&!myTurn()))return;
  if(arr?G.top[i]?.[0]?.pv:!opt.bar||G.ev[i]!=null)return;
  const r=await brain.ask(q(G.moves.slice(0,i),arr?{multi:3,ms:900}:{nodes:40000}));
  if(t!=tok||!r?.top||G.moves.length<i)return;
  if(G.ev[i]==null)G.ev[i]=bwin(r,turn(i));if(arr)G.top[i]=r.top.slice(0,3);
  save();if(view==i&&!busy)draw();else if(!busy)look()},view==last()?0:200)}
function stop(){tok++;coach=null;endLine();closeTip();busy='';note='';brain.cancel();$('end').hidden=true}
function undoTo(){let n=G.moves.length;if(!n||G.mode=='view')return{ok:false};if(G.resign!=null)return{ok:true,n};if(!solo())return{ok:true,n:n-1};
  do n--;while(n>0&&turn(n)!=G.me);return{ok:turn(n)==G.me,n}}
function cut(n){stop();G.moves.length=n;wipe(n);delete G.resign;delete G.flag;if(G.clk){clkMove();G.clk.left=G.clk.left.map(x=>Math.max(x,10e3))}S.length=n+1;view=n;cur=tipMark=null;judge();save();draw();if(!ended)next()}
async function hint(){G.help=(G.help||0)+1;busy='hint';const tk=tok;draw();const r=await brain.ask(q(G.moves,{ms:1300}));if(tk!=tok)return;busy='';
  if(r?.best!=null){const n=r.best,c=turn(last());tipMark={m:n,c:'#1257c4'};G.ev[last()]=bwin(r,c);const w=reasons(S[last()],n,c,walk(last(),[n]).S[1]);note=sj([$t('훈수: {0}.',co(n)),w[0]||$t('공격과 수비에 두루 쓰이는 자리입니다.')])}draw()}
async function extend(moves,pv,len,nodes){pv=[...pv];while(pv.length<len){const m=[...moves,...pv],s=scene(m);if(s.win||m.length>=G.size**2)break;const r=await brain.ask(q(m,{nodes}));if(!r?.top?.[0])break;
    const x=r.top[0].pv,b=x[0]==r.best?x:[r.best];if(r.best==null||s.b[r.best]!=null)break;pv.push(...b);if(!r.top[0].mate&&pv.length>=5)break}return pv.slice(0,Math.max(len,5))}
async function review(){stop();busy='review';const tk=tok,n=last(),best=[],ev=[],pv=[],mt=[];G.done=0;wipe(n);tipMark=null;draw();
  const read=async(i,o)=>{if(S[i].win){ev[i]=turn(i-1)?0:1;return true}if(i>=G.size**2){ev[i]=.5;return true}
    const r=await brain.ask(q(G.moves.slice(0,i),o));if(tk!=tok)return false;
    if(r?.top?.[0]){const x=r.top[0];ev[i]=bwin(r,turn(i));best[i]=r.best;pv[i]=x.pv[0]==r.best?x.pv:[r.best];mt[i]=x.mate??null}return true};
  for(let i=0;i<=n;i++){if(!await read(i,{nodes:60000}))return;G.done=i+1;$('review').textContent=$t('분석 중 {0}',(i+1)+'/'+(n+1))}
  // 실수로 보이는 곳은 더 깊이 읽어 확인한다
  const sus=[];for(let i=1;i<=n;i++)if(best[i-1]!=G.moves[i-1]&&(ev[i-1]-ev[i])*(turn(i-1)?-1:1)>.06)sus.push(i);
  let c=0;for(const i of sus){$('review').textContent=$t('실수 확인 중 {0}',++c+'/'+sus.length);for(const k of[i,i-1])if(!await read(k,{nodes:400000}))return}
  const old=G;for(let i=1;i<=n;i++){const d=(ev[i-1]-ev[i])*(turn(i-1)?-1:1);if(best[i-1]==G.moves[i-1]||d<=.08)continue;$('review').textContent=$t('수순 정리 중…');
    for(const k of[i,i-1])if(pv[k])pv[k]=await extend(G.moves.slice(0,k),pv[k],mt[k]>0?Math.min(15,mt[k]):7,60000);if(tk!=tok||G!=old)return}
  Object.assign(G,{ev,best,pv,mt});memo={};busy='';save();if(solo()){prog.cnt.review=(prog.cnt.review||0)+1;keepProg();checkSeals()}noteMistakes();if(G.item)putItem({...lib.find(x=>x.id==G.item),an:{ev,best,pv,mt}});view=0;const bad=nextBad();view=last();
  if(bad>0)show(bad);else{note=$t('뚜렷한 실수가 없습니다.');draw()}}
function show(i){i=Math.max(0,Math.min(last(),i));const fwd=!line&&i==view+1;endLine();view=i;cur=null;note='';tipMark=i&&mark(i)&&G.best[i-1]!=null?{m:G.best[i-1],c:'#1257c4'}:null;if(tipMark&&S[i].b[tipMark.m]!=null)tipMark=null;
  closeTip();$('end').hidden=true;if(fwd)clack();draw();look()}
function begin(side){stop();const c=cfg,me=c.mode=='duo'?0:side??(c.side=='rand'?Math.random()*2|0:+c.side);
  G={v:1,mode:c.mode,level:c.auto?Math.round(store.get('auto',c.level)):c.level,auto:!!c.auto,clk:clkInit(c.clock),me,rule:+c.rule,size:+c.size,moves:[],ev:[],top:[]};memo={};cur=tipMark=null;rebuild();save();draw();next()}

// ───────── 조작 ─────────
function hit(e){const b=$('board').getBoundingClientRect(),w=cell(),x=Math.round(((e.clientX-b.left)/b.width*1000-M)/w),y=Math.round(((e.clientY-b.top)/b.height*1034-M)/w);return x<0||y<0||x>=G.size||y>=G.size?null:y*G.size+x}
function put(n){if(busy||!myTurn()||n==null||S[view].b[n]!=null)return;note='';
  if(!turn(last())&&S[last()].ban.includes(n)){note=$t('{0}에는 흑이 둘 수 없습니다. {1} 금수입니다.',co(n),banWhy(n));cur=null;if(T)T.msg=note;return draw()}
  if(T)return learnPut(n);play(n,1)}
const board=$('board');
board.addEventListener('pointermove',e=>{if(!G||e.pointerType!='mouse')return;const n=hit(e);if(opt.arrows)hoverHint(n);if(opt.twice)return;if(n!=cur){cur=n;drawGhost()}});
board.addEventListener('pointerleave',e=>{if(e.pointerType!='mouse')return;leaveTip();if(!opt.twice&&cur!=null){cur=null;drawGhost()}});
board.addEventListener('click',e=>{if(!G)return;const n=hit(e);if(line)return show(view);const i=tops().findIndex(x=>x.m==n);if(i>=0&&e.pointerType!='mouse')openTip(i);
  if(!myTurn()||busy)return;if(!opt.twice||n==cur||(!turn(last())&&S[last()].ban.includes(n)))return put(n);
  cur=n;note=n!=null&&S[view].b[n]==null?$t('{0}. 한 번 더 누르면 둡니다.',co(n)):'';if(T){T.msg=note;drawLesson()}else say();drawGhost()});
board.addEventListener('pointerdown',()=>board.classList.add('ptr'));
board.addEventListener('keydown',e=>{board.classList.remove('ptr');const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!G||!myTurn()||busy)return;const z=G.size;
  if(d){e.preventDefault();e.stopPropagation();const c=cur??(z*z-1)/2,x=cur==null?c%z:Math.max(0,Math.min(z-1,c%z+d[0])),y=cur==null?c/z|0:Math.max(0,Math.min(z-1,(c/z|0)+d[1]));cur=y*z+x;note=S[view].b[cur]!=null?$t('{0} {1}돌',co(cur),cname(S[view].b[cur])):$t('{0} 빈자리',co(cur));if(T){T.msg=note;drawLesson()}else say();
    drawGhost();if(!opt.twice)$('gh').insertAdjacentHTML('beforeend',`<circle cx="${X(cur)}" cy="${Y(cur)}" r="${cell()*.56}" fill="none" stroke="#1257c4" stroke-width="4"/>`)}
  else if((e.key=='Enter'||e.key==' ')&&cur!=null){e.preventDefault();put(cur)}});
$('undo').onclick=()=>{const u=undoTo();if(u.ok){G.help=(G.help||0)+1;cut(u.n)}};$('hint').onclick=hint;
let sure=0;$('resign').onclick=()=>{if(!sure){sure=setTimeout(()=>{sure=0;$('resign').textContent=$t('기권')},3000);$('resign').textContent=$t('정말요?');return}
  clearTimeout(sure);sure=0;$('resign').textContent=$t('기권');stop();G.resign=solo()?G.me:turn(last());view=last();cur=tipMark=null;judge();save();finish();draw()};
$('review').onclick=review;$('nextBad').onclick=()=>show(nextBad());$('lineBack').onclick=()=>show(view);
$('seeBad').onclick=()=>playLine(explain(view).bad,$t('실수한 뒤의 수순'));$('seeGood').onclick=()=>playLine(explain(view).good,$t('좋은 수를 뒀을 때'));
$('fork').onclick=()=>{const n=view;if(G.mode!='view')return cut(n);stop();G={v:1,mode:'ai',level:cfg.level,me:turn(n),rule:G.rule,size:G.size,moves:G.moves.slice(0,n),ev:[],top:[]};memo={};cur=tipMark=null;store.set('resume',null);rebuild();save();draw();if(!ended)next()};
$('back').onclick=()=>{const g=store.get('resume',null);if(!g)return;stop();G=g;store.set('resume',null);memo={};cur=tipMark=null;rebuild();save();draw();if(!ended)next()};
$('log').onclick=e=>{const b=e.target.closest('[data-i]');if(b&&busy!='review')show(+b.dataset.i)};
$('graph').onclick=e=>{const b=$('graph').getBoundingClientRect();show(Math.round((e.clientX-b.left-6)/(b.width-12)*last()))};
$('nav').onclick=e=>{const n=e.target.dataset.n;if(n&&busy!='review')show({first:0,prev:view-1,next:view+1,last:last()}[n])};
addEventListener('keydown',e=>{if(T||scr!='play'||document.querySelector('dialog[open]')||!G||busy=='review'||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if(e.key=='ArrowLeft'&&view){show(view-1);e.preventDefault()}if(e.key=='ArrowRight'&&!live()){show(view+1);e.preventDefault()}if(e.key=='Escape'){cur=null;note='';closeTip();if(line)show(view);else draw()}});
$('endNew').onclick=()=>openDlg();$('endAgain').onclick=()=>begin(solo()?1-G.me:0);$('endClose').onclick=()=>{$('end').hidden=true};$('endReview').onclick=()=>{$('end').hidden=true;review()};

// 새 대국 창
const SEG={mode:[['ai',$t('컴퓨터와')],['duo',$t('둘이서')]],side:[['0',$t('흑 (먼저)')],['1',$t('백 (나중)')],['rand',$t('무작위')]],rule:[2,0,1].map(k=>[String(k),RULES[k][0]]),size:[['15',$t('15줄 (오목판)')],['19',$t('19줄 (바둑판)')]]};
document.querySelectorAll('[data-k]').forEach(el=>{const k=el.dataset.k;el.innerHTML=SEG[k].map(([v,t],i)=>`<label><input type="radio" name="${k}" id="${k}-${i}" value="${v}">${t}</label>`).join('')});
const form=$('form');
function sync(){const l=+form.level.value;document.querySelectorAll('.ai').forEach(e=>e.hidden=form.mode.value!='ai');$('lvout').textContent=$t('{0}, {1}단계 {2}',FOE[l][0],l,LN(l));$('lvrec').textContent=sj([FOE[l][1],recText(l)?$t('전적은 {0}입니다.',recText(l)):'']);$('rulex').textContent=RULES[form.rule.value][1];
  const au=$('auto').checked,al=Math.round(store.get('auto',cfg.level));$('level').classList.toggle('off',au);form.querySelectorAll('[name=level]').forEach(e=>e.disabled=au);if(au){$('lvout').textContent=$t('지금은 {0}, {1}단계 {2}',FOE[al][0],al,LN(al));$('lvrec').textContent=$t('이기면 더 센 상대가, 지면 더 약한 상대가 나옵니다.')}}
form.oninput=sync;
function openDlg(lv){for(const k in SEG)form[k].value=cfg[k];form.level.value=lv||cfg.level;if(lv)form.mode.value='ai';$('more').open=cfg.rule!='2'||cfg.size!='15'||!!cfg.clock||cfg.mode=='duo';$('auto').checked=cfg.auto&&!lv;$('clock').value=cfg.clock;sync();$('dlg').showModal()}
$('level').innerHTML=FACE.map((f,l)=>f?`<label title="${$t('{0}단계 {1}',l,LN(l))}"><input type="radio" name="level" value="${l}" aria-label="${$t('{0}단계 {1}',l,FOE[l][0])}">${f}<span>${FOE[l][0]}</span></label>`:'').join('');
$('level').onclick=e=>{const v=e.target.closest('label')?.querySelector('input').value;if(v&&$('auto').checked){$('auto').checked=false;form.querySelectorAll('[name=level]').forEach(x=>x.disabled=false);form.level.value=v;sync()}};
$('new').onclick=()=>G&&openDlg();$('cancel').onclick=()=>$('dlg').close();
form.onsubmit=()=>{for(const k in SEG)cfg[k]=form[k].value;cfg.auto=$('auto').checked;cfg.clock=$('clock').value;if(!cfg.auto){cfg.level=+form.level.value;store.set('auto',cfg.level)}store.set('cfg',cfg);if(T)leave(true);enterPlay();begin()};
const gro=new ResizeObserver(()=>G&&drawGraph());gro.observe($('graph'));

/*LIB*/
/*LEARN*/
/*SHELL*/
// ───────── 앱으로 설치 ───────── (GitHub Pages에서 열었을 때만)
if(/github\.io$/.test(location.hostname)||window.__pwa)try{const l=document.createElement('link');l.rel='manifest';l.href=LX<0?'manifest.json':`manifest.${LANG}.json`;document.head.append(l);navigator.serviceWorker?.register('sw.js').catch(()=>{});
  let ask=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('inst').hidden=false});$('inst').onclick=async()=>{ask?.prompt();await ask?.userChoice;$('inst').hidden=true;ask=null}}catch{}
// ───────── 시작 ─────────
const hot=window.claude?.hot;
async function boot(d){
  initBoard();
  try{const bin=await bytes();rules=wrapEngine(await OmokEngine({wasmBinary:bin,print(){},printErr(){}}));brain=new Thinker(bin,rules)}
  catch(e){console.error(e);$('splash').querySelector('p').textContent=$t('엔진을 불러오지 못했습니다. 최신 크롬이나 엣지에서 다시 열어 주세요.');return}
  G=d?.G??store.get('game',null);
  try{if(!G?.moves||!G.size)throw 0;G.ev??=[];G.top??=[];if(!G.pv)delete G.best;rebuild()}catch{G={v:1,mode:'ai',level:nowLv(),me:cfg.side=='1'?1:0,rule:+cfg.rule,size:+cfg.size,clk:clkInit(cfg.clock),auto:!!cfg.auto,moves:[],ev:[],top:[]};rebuild()}
  const h=d?.s||location.hash.slice(1);setScr(PANE[h]&&h!='lesson'?h:'home','swap');paint();if(h=='day')playDay();else if(h=='new')openDlg();checkSeals(!prog.seal.first&&!!store.get('rec',null)||!Object.keys(prog.seal).length);if(scr=='home')firstRun();
  hot?.snapshot?.(()=>({G:held||G,s:scr=='lesson'?from:scr}));cloud()}
hot?.ready?hot.ready(boot):boot(hot?.data);
}

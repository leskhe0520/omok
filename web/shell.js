// ───────── 첫 화면, 기록, 설정, 화면 옮기기 ─────────
const VER='2.1.0',NAME=tr('쪽빛 오목'),HOSTAPP=window.OmokApp||null;                    // OmokApp: 안드로이드 앱이 넣어 주는 다리
// ── 화면 옮기기 ── 주소의 # 뒤에 화면 이름을 두어 뒤로 가기가 통하게 한다
const PANE={home:'home',les:'course',opn:'course',pra:'course',me:'course',set:'set',play:'main',lesson:'main'};
function setScr(s,how){scr=s;for(const i of['home','course','set','main'])$(i).hidden=PANE[s]!=i;document.body.dataset.s=s;$('splash').hidden=true;
  document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.g==(s=='opn'?'les':s)?'page':'false'));
  if(how!='pop')try{history[how=='swap'?'replaceState':'pushState']({s},'','#'+s)}catch{}scrollTo(0,0)}
function go(s,how){if(!G||s==scr&&!T)return;if(T)leave(true);else if(scr=='play'){stop();draw()}setScr(s,how);paint()}
function paint(){if(scr=='home')drawHome();else if(scr=='set')drawSet();else if(PANE[scr]=='course'){tab=scr;drawCourse()}else if(scr=='play'){draw();if(!ended&&G.mode!='view')next();else look()}}
const enterPlay=()=>{if(scr!='play')setScr('play',scr=='lesson'?'swap':0)};
addEventListener('popstate',e=>{const d=document.querySelector('dialog[open]');if(d){d.close();try{history.pushState({s:scr},'','#'+scr)}catch{}return}
  let s=e.state?.s||'home';if(!PANE[s]||s=='lesson')s=from;go(s,'pop')});
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.g)};
$('homeBtn').onclick=()=>go('home');

// ── 판 그림 ── 문제나 기보의 한 장면을 실제 판과 돌로 그린다. box는 [왼쪽, 위, 너비, 높이](1000×1034 단위)
const at1=(v,z)=>M+(1000-2*M)/(z-1)*v;
function pic(m,z,box,o={}){const w=(1000-2*M)/(z-1),R=w*.485/82,sk=o.skin||opt.skin;
  return`<svg viewBox="${(box||[0,0,1000,1034]).join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${box?`<image href="${ART[sk].board}" x="-600" y="-600" width="2200" height="2275" preserveAspectRatio="none"/>`:''}<image href="${ART[sk].board}" width="1000" height="1034"/>${gridSvg(z,sk)}${m.map((n,i)=>n<0?'':`<image href="${stoneArt(i%2,n,sk)}" x="${at1(n%z,z)-100*R}" y="${at1(n/z|0,z)-100*R}" width="${208*R}" height="${208*R}"/>`).join('')}${o.last&&m.length?`<circle cx="${at1(m.at(-1)%z,z)}" cy="${at1(m.at(-1)/z|0,z)}" r="${w*.13}" fill="#e8431c" stroke="#fff" stroke-width="1.6"/>`:''}</svg>`}
const span=(m,z)=>{const x=m.map(n=>n%z),y=m.map(n=>n/z|0);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]};
// 돌이 모두 들어오면서 놓일 칸의 비율에 맞는 틀
function frame(m,z,ratio){const w=(1000-2*M)/(z-1),[a,b,c,d]=span(m,z);let W=(c-a+2.6)*w,H=(d-b+2.6)*w;if(W/H<ratio)W=H*ratio;else H=W/ratio;const x=at1((a+c)/2,z)-W/2,y=at1((b+d)/2,z)-H/2,fit=(p,L,T)=>L>=T?(T-L)/2:Math.max(0,Math.min(T-L,p));
  return[fit(x,W,1000),fit(y,H,1000),W,H].map(v=>+v.toFixed(1))}

// ── 오늘의 한 수 ── 날짜로 정해지므로 누구에게나 같은 문제가 나온다. 월요일이 가장 쉽고 일요일이 가장 어렵다
const DAYS=[['연속3-5','연속4-6'],['다섯','열린4'],['사사','4막기'],['사삼','금수잡기'],['연속4-3','연속4-4'],['연속4-4','막기'],['연속4-5','연속3-4']];
const dayNo=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/DAY);
function dayPz(n=dayNo()){const a=DAYS[(n+4)%7].flatMap(k=>CO.P[k].map((_,i)=>[k,i])).filter(p=>{const o=raw(p),[a,b,c,d]=span(o.m,o.z||15);return c-a<11&&d-b<10});return a[(n*2654435761>>>0)%a.length]}
const playDay=()=>startLearn({id:'today',t:$t('오늘의 한 수'),s:[{set:[dayPz()]}]});

// ── 첫 화면 ──
const beatFoe=l=>(store.get('rec',{})[l]?.[0]||0)>0,nowLv=()=>cfg.auto?Math.round(store.get('auto',cfg.level)):cfg.level;
function drawHome(){const p=dayPz(),o=raw(p),done=prog.td[dayNo()],el=$('hpic'),lv=nowLv(),on=G.moves.length&&!ended&&(G.mode=='ai'||G.mode=='duo'),fl=on&&G.mode=='ai'?G.level:lv;
  $('hday').classList.toggle('done',!!done);const r=el.getBoundingClientRect(),z=o.z||15;el.innerHTML=pic(o.m,z,frame(o.m,z,r.width/r.height||1.3),{last:1});
  const n=streakTd();$('hcap').innerHTML=`<b>${$t('오늘의 한 수')}</b><span>${done?sj([$t('풀었습니다.'),n>1?$t('{0}일째 이어 가고 있습니다.',n):$t('내일 새 문제가 나옵니다.')]):pzStep(p).q}</span>`;
  $('hgrade').textContent=grade();
  $('hplay').innerHTML=(on&&G.mode=='duo'?`<img class="face" src="${stoneArt(0,0)}" alt="">`:FACE[fl])+`<div><h2>${on?(G.mode=='duo'?$t('둘이서 두던 판'):$t('{0과} 두던 판',FOE[fl][0])):$t('{0과} 대국',FOE[fl][0])}</h2><p>${on?sj([$t('{0}수까지 두었습니다.',G.moves.length),solo()?(turn(last())==G.me?$t('내 차례입니다.'):$t('상대 차례입니다.')):$t('{0} 차례입니다.',cname(turn(last())))]):sj([$t('{0}단계 {1}.',fl,LN(fl)),FOE[fl][1]])}</p></div><div class="hb">${on?'<button class="go" data-h="play">'+$t('이어서 두기')+'</button><button data-h="new">'+$t('새 대국')+'</button>':'<button class="go" data-h="start">'+$t('대국 시작')+'</button><button data-h="new">'+$t('상대와 규칙 고르기')+'</button>'}</div>`;
  $('hfoes').innerHTML=FACE.map((f,l)=>f?`<button data-foe="${l}" class="${l==lv?'on':''}" aria-label="${$t(beatFoe(l)?'{0}단계 {1}, 이긴 상대':'{0}단계 {1}',l,FOE[l][0])}">${f}${beatFoe(l)?`<em class="seal">${tr('승')}</em>`:''}<span>${FOE[l][0]}</span></button>`:'').join('');
  const nx=LES.find(l=>l.id==prog.last&&!isDone(l.id))||LES.find(l=>!isDone(l.id)),k=LES.filter(l=>isDone(l.id)).length,du=dueP().length,td=prog.days[today()]||0;
  $('hrows').innerHTML=(nx?`<button data-l="${nx.id}"><b>${k?$t('이어서 배우기'):$t('강의 첫걸음')}</b><span>${nx.t}</span><i style="--p:${100*k/LES.length}%">${k}/${LES.length}</i></button>`:'')+`<button data-h="day10"><b>${$t('오늘의 연습')}</b><span>${td?$t('오늘 {0}문제를 풀었습니다.',td):du?$t('다시 볼 문제 {0}개를 섞어 10문제',Math.min(du,7)):$t('새 문제 10개')}</span></button><button data-h="rush"><b>${$t('3분 도전')}</b><span>${prog.rush?$t('최고 기록 {0}문제',prog.rush):$t('빠르게 몇 문제나 맞힐까요?')}</span></button>`}
const streakTd=()=>{let n=0,d=dayNo();if(!prog.td[d])d--;while(prog.td[d--])n++;return n};
$('home').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id=='hday')playDay();else if(b.id=='hgrade')go('me');else if(d.foe)openDlg(+d.foe);else if(d.l)openLesson(d.l);
  else if(d.h=='play')go('play');else if(d.h=='new')openDlg();else if(d.h=='start'){enterPlay();begin()}else if(d.h=='day10')openSet($t('오늘의 연습'),daily());else if(d.h=='rush')rush()};
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(scr=='home'&&G)drawHome()},150)});

// ── 낙관 ── 해낸 일마다 하나씩 받는 붉은 도장
const solved=()=>Object.keys(prog.done).filter(k=>k.startsWith('p/')).length,foes=()=>FOE.filter((f,l)=>f&&beatFoe(l)).length;
const bestRun=()=>{const a=Object.keys(prog.days).filter(k=>prog.days[k]).map(k=>{const[y,m,d]=k.split('-');return Date.UTC(y,m-1,d)/DAY}).sort((a,b)=>a-b);let b=0,n=0,p;for(const x of a){n=x==p+1?n+1:1;b=Math.max(b,n);p=x}return b};
const SEAL=[['first','첫승','첫 승리','컴퓨터를 처음 이기기',()=>foes(),1],['white','백승','백으로 승리','나중에 두고도 이기기',()=>prog.cnt.white,1],['clean','독력','혼자 힘으로','무르기와 훈수 없이 이기기',()=>prog.cnt.clean,1],
  ['half','다섯벗','다섯 상대','서로 다른 상대 다섯을 이기기',foes,5],['all','천하제일','모든 상대','열 상대를 모두 이기기',foes,10],['g50','오십국','쉰 판','컴퓨터와 쉰 판 두기',()=>prog.cnt.games,50],
  ['rev','복기','첫 복기','둔 판을 복기 분석하기',()=>prog.cnt.review,1],['lib','기보','기보 수집','기보함에 열 판 모으기',()=>lib.length,10],['day','일수','오늘의 한 수','오늘의 한 수를 일곱 번 풀기',()=>Object.keys(prog.td).length,7],
  ['p50','오십제','쉰 문제','문제 50개 풀기',solved,50],['p200','이백제','이백 문제','문제 200개 풀기',solved,200],['pall','만제','문제집 완성','문제집을 모두 풀기',solved,()=>allP().filter(p=>p[0]!='내실수').length],
  ['r3','사흘','사흘 연속','사흘 이어서 연습하기',bestRun,3],['r7','이레','이레 연속','이레 이어서 연습하기',bestRun,7],['r30','서른날','서른 날 연속','서른 날 이어서 연습하기',bestRun,30],
  ['rush','속결','빠른 눈','3분 도전에서 25문제 맞히기',()=>prog.rush||0,25],['ex','급제','첫 시험 통과','강의 시험 하나 통과하기',()=>EXS.filter(e=>isDone(e.id)).length,1],['dan','초단','초단','종합 시험 통과하기',()=>+isDone('exf'),1]].map(s=>[s[0],tr(s[1]),tr(s[2]),tr(s[3]),s[4],s[5]]);
let sealT=0;const sealQ=[];
function checkSeals(quiet){let ch=0;for(const[id,,n,,f,g]of SEAL){const need=typeof g=='function'?g():g;if(!prog.seal[id]&&(f()||0)>=need){prog.seal[id]=Date.now();ch=1;if(!quiet)sealQ.push(id)}}if(ch)keepProg();nextSeal()}
function nextSeal(){if(sealT||!sealQ.length)return;const id=sealQ.shift(),s=SEAL.find(x=>x[0]==id);$('news').innerHTML=`<em class="seal big">${s[1]}</em><span><b>${$t('도장을 받았습니다')}</b>${$t('{0}: {1}',s[2],s[3])}</span>`;$('news').hidden=false;sealT=setTimeout(()=>{$('news').hidden=true;sealT=0;setTimeout(nextSeal,250)},3600)}
$('news').onclick=()=>{clearTimeout(sealT);sealT=0;$('news').hidden=true;nextSeal()};
function sealHtml(){return`<h2>${$t('받은 도장')} <small>${SEAL.filter(s=>prog.seal[s[0]]).length}/${SEAL.length}</small></h2><ul class="seals">${SEAL.map(([id,t,n,d,f,g])=>{const need=typeof g=='function'?g():g,v=Math.min(need,f()||0),on=prog.seal[id];return`<li class="${on?'on':''}"><em class="seal big">${t}</em><b>${n}</b><span>${d}${!on&&need>1?` (${v}/${need})`:''}</span></li>`}).join('')}</ul>`}
// 다섯 주 달력: 연습한 날에 돌을 놓는다
function calHtml(){const d=new Date,off=d.getDay(),cells=[];for(let i=28+off;i>=0;i--){const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()-i),k=t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate(),n=prog.days[k]||0;cells.push(`<i class="${n?'on':''}${i?'':' now'}" title="${$t('{0}: {1}문제',t.toLocaleDateString(LCODE[LANG],{month:'long',day:'numeric'}),n)}">${t.getDate()}</i>`)}
  return`<h2>${$t('연습한 날')}</h2><div class="cal" role="img" aria-label="${$t('지난 다섯 주 가운데 {0}일 연습함',cells.filter(c=>c.includes('"on')).length)}">${tr('일 월 화 수 목 금 토').split(' ').map(x=>`<b>${x}</b>`).join('')}${cells.join('')}</div>`}

// ── 설정 ──
const chk=(k,T,D,t=tr(T),d=tr(D))=>`<label class="sw"><span><b>${t}</b>${d?`<small>${d}</small>`:''}</span><input type="checkbox" id="o-${k}" ${opt[k]?'checked':''}></label>`;
$('opts').innerHTML=[['arrows','추천 수 보기'],['warn','위협 알려 주기'],['nums','수순 번호'],['bar','형세 막대']].map(([k,t])=>`<label class="chk"><input type="checkbox" id="o-${k}" ${opt[k]?'checked':''}>${tr(t)}</label>`).join('');
$('setA').innerHTML=chk('coach','실수하면 알려 주기','큰 실수를 하면 상대가 두기 전에 멈추고 까닭을 알려 줍니다.')+chk('twice','두 번 눌러 두기','한 번 눌러 자리를 보고, 한 번 더 눌러 둡니다. 작은 화면에서 잘못 두는 일을 막습니다.');
$('setB').innerHTML=chk('sound','소리','돌 놓는 소리와 승리 소리')+chk('voice','강의 읽어 주기','강의 글을 소리로 읽고 장면을 저절로 넘깁니다.')+(navigator.vibrate&&coarse?chk('haptic','진동','돌을 놓을 때 짧게 울립니다. 진동이 되는 휴대폰에서만 통합니다.'):'')+chk('big','큰 글씨','글과 단추를 크게 봅니다.');
const SKIN={wood:$t('비자나무'),celadon:$t('청자 상감'),granite:$t('화강암')};
$('lang').innerHTML=Object.entries(LANGS).map(([k,n])=>`<label lang="${k=='zh'?'zh-Hans':k}"><input type="radio" name="lang" value="${k}" ${k==LANG?'checked':''}>${n}</label>`).join('');
// 문장 자료를 처음부터 다시 읽도록 새로 연다. 두던 판과 진도는 그대로 이어진다
$('lang').onchange=e=>{store.set('lang',e.target.value);save();reload('set')};
HOSTAPP?.lang?.(LCODE[LANG]);
function drawSet(){$('skins').innerHTML=Object.entries(SKIN).map(([k,t])=>`<label>${pic([112,113,98,126,84],15,[330,330,340,340],{skin:k})}<input type="radio" name="skin" id="o-skin-${k}" value="${k}" ${opt.skin==k?'checked':''}><span>${t}</span></label>`).join('');$('ver').textContent=`${NAME} ${VER}`}
const look2=()=>document.body.classList.toggle('big',!!opt.big);look2();
addEventListener('change',e=>{const id=e.target.id||'';if(!/^o-/.test(id))return;if(e.target.name=='skin')opt.skin=e.target.value;else opt[id.slice(2)]=e.target.checked;look2();if(id=='o-sound'&&opt.sound)clack();
  closeTip();cur=null;store.set('opt',opt);if(!G||scr!='play'&&scr!='lesson')return;draw();look()});

// ── 파일로 내보내기 ── 앱, Claude, 브라우저 가운데 되는 길로 저장한다
async function saveAs(name,data,type){const blob=data instanceof Blob?data:new Blob([data],{type});
  if(HOSTAPP){const b=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));HOSTAPP.save(name,btoa(s),type);return'app'}
  const d=window.claude?.use?await claude.use('downloads'):null;if(d){await d.save({filename:name,data});return'ok'}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e4);return'ok'}
const stampD=()=>today().replace(/-(\d)(?!\d)/g,'-0$1'),oops=e=>e?.code=='declined'?$t('저장을 취소했습니다.'):$t('여기서는 파일로 저장할 수 없습니다.');
const KEYS=['lang','opt','cfg','game','resume','rec','auto','lib','learn'];
$('bakSave').onclick=async()=>{const data={};for(const k of KEYS){const v=store.get(k,null);if(v!=null)data[k]=v}try{await saveAs($t('쪽빛오목_백업_{0}',stampD())+'.json',JSON.stringify({app:'omok',v:1,at:new Date().toISOString(),data}),'application/json');$('setmsg').textContent=$t('백업 파일을 만들었습니다. 새 기기의 설정에서 이 파일을 불러오면 됩니다.')}catch(e){$('setmsg').textContent=oops(e)}};
$('bakLoad').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let j;try{j=JSON.parse((await f.text()).replace(/[<>]/g,''));if(j.app!='omok'||typeof j.data!='object')throw 0}catch{$('setmsg').textContent=$t('쪽빛 오목의 백업 파일이 아닙니다.');return}
  ask2($t('백업을 불러올까요?'),$t('{0}에 만든 백업입니다. 지금 기기에 있는 기록은 백업의 내용으로 바뀝니다.',String(j.at||'').slice(0,10)),$t('불러오기'),()=>{for(const k of KEYS)if(k in j.data)store.set(k,j.data[k]);store.set('seen',1);reload()})};
$('wipeAll').onclick=()=>ask2($t('기록을 모두 지울까요?'),$t('기보, 강의 진도, 전적, 도장이 모두 사라지고 되돌릴 수 없습니다. 필요하면 먼저 백업을 저장하세요.'),$t('모두 지우기'),async()=>{lib.slice().forEach(x=>dropItem(x.id));prog={done:{},wrong:{},exam:{},stat:{},mine:{},err:{},days:{},td:{},seal:{},cnt:{}};keepProg();await Promise.race([chain,nap(4000)]);for(const k of[...KEYS.filter(k=>k!='lang'),'seen'])try{localStorage.removeItem('omok.'+k)}catch{}reload()});
const reload=(h='home')=>{frozen=true;location.hash=h;location.reload()};
function ask2(t,d,ok,fn){$('askT').textContent=t;$('askD').textContent=d;$('askOk').textContent=ok;$('askOk').onclick=()=>{$('ask').close();fn()};$('ask').showModal()}
$('askNo').onclick=()=>$('ask').close();

// ── 결과 그림 ── 끝난 판을 그림 한 장으로 만들어 나눈다
const img=src=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=src});
async function card(){const HF=getComputedStyle(document.documentElement).getPropertyValue('--head'),BF=getComputedStyle(document.body).fontFamily;const W=1080,H=1400,c=document.createElement('canvas'),z=G.size,s=S[last()],w=(1000-2*M)/(z-1),R=w*.485/82;c.width=W;c.height=H;const g=c.getContext('2d');await document.fonts.ready;
  g.fillStyle='#27508a';g.fillRect(0,0,W,H);g.fillStyle='#ffffff09';for(let y=0;y<H;y+=6)g.fillRect(0,y,W,2);
  const bg=await img(ART[opt.skin].board);g.save();g.translate(40,250);g.shadowColor='#0a1d3a99';g.shadowBlur=30;g.shadowOffsetY=14;g.drawImage(bg,0,0,1000,1034);g.shadowColor='#0000';
  const [ink]=inkOf(opt.skin);g.strokeStyle=ink;g.lineWidth=1.6;g.stroke(new Path2D(gridPath(z)));g.lineWidth=3;g.strokeRect(M,M,1000-2*M,1000-2*M);
  const seen=new Map;g.textAlign='center';for(let i=0;i<s.moves.length;i++){const n=s.moves[i],u=stoneArt(i%2,n);if(!seen.has(u))seen.set(u,await img(u));const x=at1(n%z,z),y=at1(n/z|0,z);g.drawImage(seen.get(u),x-100*R,y-100*R,208*R,208*R);}
if(s.win){const a=s.win[0],b=s.win.at(-1);g.strokeStyle='#e8431c';g.lineWidth=w*.2;g.lineCap='round';g.beginPath();g.moveTo(at1(a%z,z),at1(a/z|0,z));g.lineTo(at1(b%z,z),at1(b/z|0,z));g.stroke()}
  for(let i=0;i<s.moves.length;i++){const n=s.moves[i];g.fillStyle=i%2?'#1c1f24':'#fff';g.font=`600 ${w*(i>98?.33:.4)}px ${BF}`;g.fillText(i+1,at1(n%z,z),at1(n/z|0,z)+w*.14)}
g.restore();
  let tx=60;if(solo()){const f=await img('data:image/svg+xml,'+encodeURIComponent(FACE[G.level].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" ')));g.save();g.beginPath();g.arc(130,135,80,0,7);g.clip();g.drawImage(f,50,55,160,160);g.restore();tx=240}
  g.textAlign='left';g.fillStyle='#fbfaf4';const head=solo()?$t(!ended.r?'{0}에게 비겼습니다':won()?'{0}에게 이겼습니다':'{0}에게 졌습니다',FOE[G.level][0]):result().replace(/[.!。！]$/,'');
  g.fillStyle='#c9d8ec';const sub=facts([solo()?$t('{0}단계 {1}',G.level,LN(G.level)):'',RULES[G.rule][0],$t('{0}수',last()),stampD()].filter(Boolean)),fit=(t,z,w,f,y)=>{g.font=`${w} ${z}px ${f}`;const k=Math.min(1,(W-tx-(solo()&&won()&&ended.r?150:50))/g.measureText(t).width);g.font=`${w} ${z*k}px ${f}`;g.fillText(t,tx,y)};g.fillStyle='#fbfaf4';fit(head,62,800,HF,132);g.fillStyle='#c9d8ec';fit(sub,34,400,BF,192);if(solo()&&ended.r&&won()){g.save();g.translate(955,130);g.rotate(-.12);g.fillStyle='#c8371d';g.beginPath();g.roundRect(-56,-56,112,112,14);g.fill();g.strokeStyle='#fff5ea66';g.lineWidth=3;g.beginPath();g.roundRect(-49,-49,98,98,9);g.stroke();g.fillStyle='#fff5ea';const wn=tr('승');g.font=`800 ${wn.length>1?44:72}px ${HF}`;g.textAlign='center';g.fillText(wn,0,wn.length>1?16:26);g.restore()}
  g.font=`800 34px ${HF}`;g.fillStyle='#fbfaf4';g.fillText(NAME,60,1352);
  return new Promise(r=>c.toBlob(r,'image/png'))}
$('endPic').onclick=async()=>{const b=$('endPic');b.disabled=true;try{const blob=await card(),name=$t('쪽빛오목_{0}',stampD())+'.png',f=new File([blob],name,{type:'image/png'});if(!HOSTAPP&&!window.claude&&coarse&&navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else await saveAs(name,blob,'image/png')}catch(e){if(e?.name!='AbortError')$('end').querySelector('p').textContent=oops(e)}b.disabled=false};

// ── 처음 온 사람 ──
$('hello').onclick=e=>{const v=e.target.closest('button')?.dataset.v;if(!v)return;store.set('seen',1);const l={a:1,b:3,c:6}[v];if(l){cfg.level=l;cfg.auto=true;store.set('auto',l);store.set('cfg',cfg)}$('hello').close();drawHome();if(v=='a')openLesson(LES[0].id)};
$('hello').oncancel=()=>store.set('seen',1);
const firstRun=()=>{if(store.get('seen',0)||store.get('learn',null)||store.get('rec',null)||G.moves.length)return;$('helloF').innerHTML=[1,3,6].map(l=>FACE[l]).join('');$('hello').showModal()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>$(b.dataset.open).showModal());

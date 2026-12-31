// ───────── 여러 언어 ─────────
// 원문은 한국어이고, 번역은 lang/<언어>.json에 '한국어 문장 → 번역'으로 둔다. 문장은 조각내지 않고 통째로 옮긴다.
// 자리표: {0} 값, {0가} {0을} {0은} {0과} {0로} {0의} 한국어 조사, {0?a|b} 나이거나 1이면 a 아니면 b, {0.} 문장 가운데의 you, {0's} {0'S} 소유격, {0a} 관사
const LANGS={ko:'한국어',en:'English',ja:'日本語',zh:'简体中文'},LCODE={ko:'ko-KR',en:'en-US',ja:'ja-JP',zh:'zh-CN'};
// 고른 적이 없으면 기기의 언어 차례에서 처음으로 맞는 것, 하나도 없으면 영어
const sysLang=()=>{for(const l of navigator.languages?.length?navigator.languages:[navigator.language||'']){const k=l.slice(0,2).toLowerCase();if(LANGS[k])return k}return'en'};
const LANG=LANGS[store.get('lang','')]?store.get('lang',''):sysLang(),LX=['en','ja','zh'].indexOf(LANG),DICT=JSON.parse($('i18n').textContent),miss=new Set;
const SP=LANG=='ja'||LANG=='zh'?'':' ',sj=a=>a.filter(Boolean).join(SP);                // 문장 사이
const tr=k=>{if(LX<0||!k)return k;const v=DICT[k]?.[LX];if(v==null&&/[가-힣]/.test(k)&&!miss.has(k)){miss.add(k);console.warn('번역 없음:',k)}return v??k};
const bat=w=>{const c=w.at(-1);return/\d/.test(c)?[17,8,0,16,0,0,1,8,8,0][c]:(c.charCodeAt(0)-44032)%28},JOSA={가:['이','가'],을:['을','를'],은:['은','는'],과:['과','와']};
function $t(k,...a){return tr(k).replace(/\{(\d)([^{}]*)\}/g,(_,i,f)=>{const x=a[i],me=!!x?.me,n=x?.name??String(x);if(!f)return n;
  if(f[0]=='?'){const[p,q]=f.slice(1).split('|');return me||x===1?p:q}
  if(f=='.')return me?n.toLowerCase():n;if(f=="'s")return me?'your':n+"'s";if(f=="'S")return me?'Your':n+"'s";
  if(f=='a')return(/^[aeiou]/i.test(n)?'an ':'a ')+n;if(f=='의')return me?'내':n+'의';if(me&&f=='가')return'내가';if(me&&f=='은')return'나는';
  if(f=='로')return n+(bat(n)&&bat(n)!=8?'으로':'로');return n+JOSA[f][bat(n)?0:1]})}
const facts=a=>a.join(LANG=='zh'?'，':LANG=='ja'?'、':', ');
const list=a=>a.join(LANG=='ja'||LANG=='zh'?'、':', ');
// 기록은 한국어 그대로 저장하고 보여 줄 때만 옮긴다. 다른 언어로 내보낸 기보도 읽을 수 있게 거꾸로도 찾는다
const FIELD=['대회','날짜','흑','백','규칙','판','결과','렌주룰','자유룰','표준룰','흑 승','백 승','무승부','두는 중','내 대국','나','미상','친선','붙여넣은 기보'],BACKTR={};
for(const k of FIELD)for(const v of DICT[k]||[])BACKTR[v.toLowerCase()]=k;
const back=v=>BACKTR[String(v||'').trim().toLowerCase()]||v;
const said=v=>{const m=/^(\S+) (\d+)단계$/.exec(v||'');return m?$t('{0} {1}단계',tr(m[1]),m[2]):FIELD.includes(v)?tr(v):v||''};
document.documentElement.lang=LANG=='zh'?'zh-Hans':LANG;document.title=tr('쪽빛 오목');
if(LX>=0){const has=s=>/[가-힣]/.test(s||'');
  document.querySelectorAll('.doc li,.doc p').forEach(e=>{if(has(e.innerHTML)&&DICT[e.innerHTML.trim()])e.innerHTML=tr(e.innerHTML.trim())});
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,n=>/SCRIPT|STYLE/.test(n.parentNode.tagName)||n.parentNode.closest('[lang]:not(html)')?2:1);for(let n;n=w.nextNode();)if(has(n.data))n.data=n.data.replace(n.data.trim(),()=>tr(n.data.trim()));
  document.querySelectorAll('[aria-label],[title],[placeholder]').forEach(e=>{for(const a of['aria-label','title','placeholder'])if(has(e.getAttribute(a)))e.setAttribute(a,tr(e.getAttribute(a)))})}

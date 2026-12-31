// ───────── 기보 읽기 ─────────
// 이 게임의 글 기보, "h8i9h10" 같은 좌표 글, 스마트게임(.sgf), 피스크보르크(.psq)를 읽는다.
async function readText(file){const b=new Uint8Array(await file.arrayBuffer());
  if(b[0]==0xff&&b[1]==0xfe)return new TextDecoder('utf-16le').decode(b);
  try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{return new TextDecoder('euc-kr').decode(b)}}
function scan(text){ // 글 → [{h:머리말, m:[[칸,줄(위에서 0)]…] 또는 [칸,줄(아래에서 1)], z}]
  if(/Piskv/i.test(text)){const z=+(/(\d+)\s*x\s*\d+/.exec(text)?.[1]||15),m=[];for(const l of text.split(/\r?\n/).slice(1)){const x=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*-?\d+/.exec(l);if(!x)break;m.push([x[1]-1,x[2]-1])}return m.length?[{h:{},m,z}]:[]}
  if(/;\s*[BW]\s*\[/.test(text))return text.split(/\(\s*;(?=[^()]*(?:GM|SZ|FF|PB|PW)\s*\[)/).filter(t=>/[BW]\s*\[/.test(t)).map(t=>{const h={},g=k=>new RegExp('(?:^|[^A-Z])'+k+'\\s*\\[([^\\]]*)\\]').exec(t)?.[1]||'',z=+g('SZ')||15,m=[];
    const main=t.replace(/\)\s*\([\s\S]*$/,'');                                            // 갈래 수순은 첫 갈래만
    for(const x of main.matchAll(/;\s*[BW]\s*\[([a-s])([a-s])\]/g))m.push([x[1].charCodeAt(0)-97,x[2].charCodeAt(0)-97]);
    h.흑=g('PB');h.백=g('PW');h.날짜=g('DT');h.대회=g('EV')||g('GN');const r=g('RE');h.결과=/^B/i.test(r)?'흑 승':/^W/i.test(r)?'백 승':/^(0|draw)/i.test(r)?'무승부':'';return{h,m,z}}).filter(g=>g.m.length);
  const games=[];let g=null;const fresh=()=>games.push(g={h:{},m:[],z:0});
  for(const x of text.matchAll(/\[\s*([^\]"\n]+?)\s*"([^"\n]*)"\s*\]|(?<![a-z])([a-s])(1\d|[1-9])(?!\d)/gi)){
    if(x[1]!=null){if(!g||g.m.length)fresh();g.h[back(x[1])]=back(x[2])}else{if(!g)fresh();g.m.push([x[3].toUpperCase().charCodeAt(0)-65,+x[4]])}}
  return games.filter(g=>g.m.length).map(g=>{const z=+g.h.판||(g.m.some(m=>m[0]>14||m[1]>15)?19:15);return{h:g.h,z,m:g.m.map(([a,b])=>[a,z-b])}})}
function toItem(g,file){const h=g.h,z=g.z;if(z!=15&&z!=19)return null;const rule=+(Object.keys(RULES).find(k=>RN[k]==h.규칙)??(h.규칙=='일반룰'?1:0)),b=[],mv=[];
  for(const[x,y]of g.m){const n=y*z+x;if(x<0||y<0||x>=z||y>=z||b[n]!=null)break;b[n]=mv.length%2;mv.push(n);if(five(b,n,rule,z))break}
  if(!mv.length)return null;const clean=v=>v&&v!='미상'?v:'',res=clean(h.결과)||(five(b,mv.at(-1),rule,z)?(mv.length%2?'흑 승':'백 승'):'');
  return{id:crypto.randomUUID?.()??String(Math.random()).slice(2),b:clean(h.흑),w:clean(h.백),res,r:/^흑/.test(res)?1:/^백/.test(res)?-1:0,event:clean(h.대회),date:clean(h.날짜),file,rule,size:z,moves:mv,lost:g.m.length-mv.length,at:Date.now()}}
function toText(it){const tag=(k,v)=>`[${tr(k)} "${said(String(v||'미상')).replace(/"/g,"'")}"]`,m=it.moves.map((n,i)=>`${i+1}. ${coOf(n,it.size)}`),o=[tag('대회',it.event||'친선'),tag('날짜',it.date),tag('흑',it.b),tag('백',it.w),tag('규칙',RN[it.rule]),tag('판',it.size),tag('결과',it.res),''];
  for(let i=0;i<m.length;i+=10)o.push(m.slice(i,i+10).join(' '));return o.join('\r\n')+'\r\n'}

// ───────── 기보함: 이 브라우저에 저장하고, Claude에서 열면 계정에도 함께 저장한다 ─────────
let lib=store.get('lib',[]),box=null,libMsg='',full=false;
const packItem=x=>JSON.parse(JSON.stringify(x));
function keep(){try{localStorage.setItem('omok.lib',JSON.stringify(lib));full=false;return true}catch{full=true;libMsg=$t('이 브라우저의 저장 공간이 가득 찼습니다. 필요 없는 기보를 지워 주세요.');return false}}
let chain=Promise.resolve();
const push=x=>{if(box)chain=chain.then(()=>box.doc(x.id).set(packItem({...x,cloud:1}))).then(()=>{const y=lib.find(z=>z.id==x.id);if(y&&!y.cloud){y.cloud=1;keep()}}).catch(()=>{})};
function putItem(x){if(!x?.id)return;const i=lib.findIndex(y=>y.id==x.id);if(i<0)lib.unshift(x);else lib[i]=x;keep();push(x)}
function dropItem(id){const x=lib.find(y=>y.id==id);lib=lib.filter(y=>y.id!=id);keep();if(box)chain=chain.then(()=>box.doc(id).delete()).catch(()=>{});return x}
async function cloud(){try{navigator.storage?.persist?.();if(!window.claude?.use)return;
  const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const col=db.collection('data/users/'+id);
  const snap=await col.get();box=col;const have=new Map(snap.docs.map(d=>[d.id,d.data()]));
  if(!snap.metadata?.fromCache)lib=lib.filter(x=>!x.cloud||have.has(x.id));            // 다른 기기에서 지운 기보
  for(const[k,d]of have)if(!lib.some(x=>x.id==k)&&Array.isArray(d.moves))lib.push(packItem(d));
  lib.sort((a,b)=>b.at-a.at);keep();lib.filter(x=>!x.cloud).forEach(push);if($('lib').open)drawLib();cloudLearn(db,id)}catch(e){console.warn('cloud',e)}}
const title=x=>x.b||x.w?$t('{0} 대 {1}',said(x.b||'흑'),said(x.w||'백')):said(x.event)||said(x.file)||$t('이름 없는 기보');
async function importTexts(list){let ok=0,bad=0,part=0,dup=0,lastIt=null;
  for(const[text,file]of list){const gs=scan(text);if(!gs.length)bad++;
    for(let i=0;i<gs.length;i++){if(i%4==0){libMsg=$t('읽는 중… {0}판',ok);drawLib();await new Promise(z=>setTimeout(z))}
      const it=toItem(gs[i],file);if(!it){bad++;continue}
      const same=lib.find(x=>x.size==it.size&&x.moves.join()==it.moves.join()&&x.b==it.b);if(same){dup++;lastIt=same;continue}
      if(it.lost)part++;lib.unshift(it);lastIt=it;ok++}}
  const fresh=lib.slice(0,ok);if(!keep()){lib=lib.slice(ok);keep();return drawLib()}fresh.forEach(push);
  libMsg=sj([ok?$t('{0}판을 기보함에 넣었습니다.',ok):'',dup?$t('{0}판은 이미 있습니다.',dup):'',part?$t('{0}판은 규칙에 맞지 않는 수가 있어 그 앞까지만 읽었습니다.',part):'',bad?$t('읽지 못한 기보가 {0}개 있습니다.',bad):''])||$t('기보를 찾지 못했습니다.');
  if(ok+dup==1&&!bad){openItem(lastIt.id);return}drawLib()}
function openItem(id){const x=lib.find(y=>y.id==id);if(!x)return;$('lib').close();if(T)leave(true);
  if(G.mode!='view'&&G.moves.length&&!ended)store.set('resume',G);stop();
  G={v:1,mode:'view',level:cfg.level,me:0,rule:x.rule,size:x.size,moves:[...x.moves],ev:[],top:[],item:x.id,names:[x.b,x.w],res:x.res,r:x.r,...(x.an?packItem(x.an):{})};memo={};cur=tipMark=null;
  rebuild();view=0;save();enterPlay();draw();look()}
function drawLib(){const q=$('libq').value.trim().toLowerCase(),l=lib.filter(x=>!q||(title(x)+said(x.event)+x.file+said(x.res)).toLowerCase().includes(q));
  $('libmsg').textContent=libMsg;$('libq').hidden=lib.length<6;$('libn').textContent=$t('{0}판',lib.length);$('keepCur').disabled=$('saveCur').disabled=!G?.moves.length;$('keepCur').hidden=G?.mode=='view';
  $('liblist').innerHTML=l.slice(0,200).map(x=>`<li><button data-o="${esc(x.id)}"><b>${esc(title(x))}</b><span>${esc(facts([said(x.res),$t('{0}수',x.moves.length),x.an?$t('분석함'):'',said(x.event),said(x.file)].filter(Boolean)))}</span></button><button data-d="${esc(x.id)}">${$t('삭제')}</button></li>`).join('')||`<li class="none">${lib.length?$t('찾는 기보가 없습니다.'):$t('아직 기보가 없습니다. 파일을 불러오거나 지금 판을 보관해 보세요.')}</li>`}
const curItem=()=>{const it=lib.find(x=>x.id==G.item);if(it)return it;const lv=`${FOEK[G.level]} ${G.level}단계`,d=new Date;return{id:crypto.randomUUID?.()??String(Math.random()).slice(2),b:solo()?(G.me?lv:'나'):'흑',w:solo()?(G.me?'나':lv):'백',res:ended?(ended.r>0?'흑 승':ended.r<0?'백 승':'무승부'):'두는 중',r:ended?.r||0,event:'내 대국',
  date:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,file:'',rule:G.rule,size:G.size,moves:[...G.moves],at:Date.now(),...(G.best?{an:packItem({ev:G.ev,best:G.best,pv:G.pv,mt:G.mt})}:{})}};
$('open').onclick=()=>{if(!G)return;libMsg='';drawLib();$('lib').showModal()};$('libx').onclick=()=>$('lib').close();$('libq').oninput=drawLib;
$('file').onchange=async e=>{const fs=[...e.target.files];e.target.value='';importTexts(await Promise.all(fs.map(async f=>[await readText(f),f.name])))};
$('pasteGo').onclick=()=>{const t=$('paste').value;if(t.trim()){$('paste').value='';importTexts([[t,'붙여넣은 기보']])}};
$('keepCur').onclick=()=>{const x=curItem();x.date+='';putItem(x);checkSeals();if(!full)libMsg=$t('지금 판을 기보함에 넣었습니다.');drawLib()};
$('saveCur').onclick=async()=>{const it=curItem(),data=toText(it),nm=`${$t('오목')}_${title(it)}`.replace(/[^\p{L}\p{N}_ .-]/gu,'').slice(0,60);
  try{await saveAs(nm+'.txt','\ufeff'+data,'text/plain');libMsg=$t('기보 파일을 만들었습니다.')}catch(e){libMsg=oops(e)}drawLib()};
let delId=null;
$('liblist').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.o)return openItem(b.dataset.o);
  if(delId!=b.dataset.d){delId=b.dataset.d;b.textContent=$t('정말요?');setTimeout(()=>{if(b.isConnected)b.textContent=$t('삭제');delId=null},3000);return}
  delId=null;if(G.item==b.dataset.d)delete G.item;dropItem(b.dataset.d);libMsg=$t('기보를 지웠습니다.');drawLib()};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',async e=>{e.preventDefault();const fs=[...e.dataTransfer.files];if(!fs.length||!G)return;$('dlg').close();if(!$('lib').open)$('lib').showModal();importTexts(await Promise.all(fs.map(async f=>[await readText(f),f.name])))});

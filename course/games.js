// 해설할 만한 실전 한 판을 엔진끼리 두어 고른다: node course/games.js <씨앗> <초> > games.jsonl
// 진 쪽의 결정적 실수(가장 크게 떨어진 수)와, 이긴 쪽이 끝까지 몰아 이기기 시작한 장면을 함께 적는다
const fs=require('fs'),D=__dirname+'/../';const {LEVELS,wrapEngine}=new Function(fs.readFileSync(D+'web/brain.js','utf8')+';return{LEVELS,wrapEngine}')();
let seed=+process.argv[2]||1;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};Math.random=rnd;for(let i=0;i<30;i++)rnd();
const end=Date.now()+1000*(+process.argv[3]||60),Z=15,O=JSON.parse(fs.readFileSync(__dirname+'/openings.json'));
function five(b,n){const c=b[n],x=n%Z,y=n/Z|0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let k=1;for(const g of[1,-1])for(let i=1;;i++){const X=x+dx*i*g,Y=y+dy*i*g;if(X<0||Y<0||X>=Z||Y>=Z||b[Y*Z+X]!==c)break;k++}if(k==5||k>5&&c==1)return true}return false}
require(D+'engine/omok-engine.js')({wasmBinary:fs.readFileSync(D+'engine/omok-engine.wasm'),print(){},printErr(){}}).then(m=>{const g=wrapEngine(m);
  while(Date.now()<end){const o=O[rnd()*O.length|0],mv=[...o.m],b=[];mv.forEach((n,i)=>b[n]=i%2);const strong=rnd()<.5?0:1,lv=[6,6];lv[strong]=9;let w=null;
    while(mv.length<60){const c=mv.length%2,r=c==strong?g.think({rule:2,size:Z,moves:mv},{nodes:200000}):g.run({rule:2,size:Z,moves:mv,lv:6}),u=r.best;if(u==null||b[u]!=null||!c&&g.state({rule:2,size:Z,moves:mv}).ban.includes(u))break;b[u]=c;mv.push(u);if(five(b,u)){w=c;break}}
    if(w==null||mv.length<17||mv.length>43)continue;
    const ev=[],R=[];for(let i=3;i<mv.length;i++){const r=g.think({rule:2,size:Z,moves:mv.slice(0,i)},{nodes:300000}),t=r.top[0];if(!t){ev[i]=null;continue}R[i]=r;ev[i]=i%2==w?t.w:1-t.w}
    let t=-1;for(let i=3;i<mv.length;i++)if(i%2==w&&R[i]?.top[0]?.mate>0){t=i;break}
    let k=-1,d=0;for(let i=3;i<mv.length-1;i++)if(i%2!=w&&i<t&&ev[i]!=null&&ev[i+1]!=null&&ev[i+1]-ev[i]>d&&R[i].best!=mv[i]){d=ev[i+1]-ev[i];k=i}
    if(t<0||k<0||d<.15||R[t].top[0].mate<9)continue;
    console.log(JSON.stringify({o:O.indexOf(o),m:mv,w,k,d:+d.toFixed(2),best:R[k].best,t,mate:R[t].top[0].mate,ev:ev.map(x=>x==null?null:+x.toFixed(2))}))}
});

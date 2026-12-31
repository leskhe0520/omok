// ───────── 엔진 다루기 (화면과 워커, 시험 코드가 함께 쓴다) ─────────
// 난이도: 1~3단계는 수읽기 없이 모양만 보고 두고, 4단계부터 엔진이 읽는다.
// miss 상대의 위협을 못 보고 지나칠 확률, shake 고르는 수의 흔들림(1~3단계는 모양 점수, 4단계부터는 승률 단위)
const LEVELS=[null,
  {n:'입문',shape:1,shake:5,miss:.38},{n:'초보',shape:1,shake:3,miss:.18},{n:'초급',shape:1,shake:1.2,miss:.05},
  {n:'초중급',depth:2,multi:10,shake:.12,miss:.03},{n:'중급',depth:4,multi:7,shake:.06,miss:0},{n:'중상급',depth:6,multi:5,shake:.028,miss:0},
  {n:'상급',depth:8,nodes:20000,multi:4,shake:.016,miss:0},{n:'고수',nodes:40000,multi:3,shake:.008,miss:0},{n:'최고수',nodes:500000,ms:2500,multi:1,shake:0,miss:0},{n:'오목왕',ms:5000,multi:1,shake:0,miss:0}];
// 칸의 종합 모양(0~13)에 매긴 값: 내가 둘 때, 상대가 둘 자리를 막을 때
const OWN=[0,-99,2,1.5,4,3,7,8,14,6,7.5,30,60,999],OPP=[0,0,1.5,1,3,2,5,6,11,3,4,22,45,500];
function wrapEngine(m){
  const init=m.cwrap('om_init','number',[]),st=m.cwrap('om_state','string',['number','number','string']),
    go=m.cwrap('om_go','string',['number','number','string','number','number','number','number','number']);
  if(!init())throw Error('engine init');
  const mv=(q)=>q.moves.map(n=>n<0?'-1,-1':n%q.size+','+(n/q.size|0)).join(' ');
  const state=q=>JSON.parse(st(q.rule,q.size,mv(q)));
  const think=(q,o)=>{const r=JSON.parse(go(q.rule,q.size,mv(q),o.nodes||0,o.ms||0,o.depth||99,o.multi||1,o.fresh?1:0));
    // 엔진은 렌주룰에서 둘 곳이 없을 때 아무 빈칸이나 돌려주기도 한다
    if(!r.top?.length&&r.best!=null)r.top=[{m:r.best,w:.5,pv:[r.best]}];return r};
  const run=q=>q.lv?{...choose(q,LEVELS[q.lv],think,state),id:q.id}:{...think(q,q),id:q.id};
  return{state,think,run};
}
// 사람처럼 두기: 약한 단계일수록 읽는 양이 적고, 고르는 수가 흔들리고, 상대의 위협을 가끔 놓친다
function choose(q,L,think,state,rnd=Math.random){
  const me=q.moves.length%2,s=state(q),ban=new Set(me?[]:s.ban),cell=[];
  for(let i=0,n=0;i<s.p.length;n++){if(s.p[i]=='.'){i++;continue}cell.push({n,own:parseInt(s.p[i+8+me],16),opp:parseInt(s.p[i+9-me],16)});i+=10}
  const five=cell.find(c=>c.own==13);if(five)return{best:five.n};
  // 가운데에 첫 수를 두면 여덟 이웃 가운데 하나로 받는다(직접 또는 간접 주형)
  const Z=q.size,mid=(Z*Z-1)/2;if(q.moves.length==1&&q.moves[0]==mid){const d=[1,-1,Z,-Z,Z+1,Z-1,-Z+1,-Z-1];return{best:mid+d[rnd()*8|0]}}
  // 센 단계도 처음 몇 수는 비슷하게 좋은 수 가운데 고른다. 그러지 않으면 판마다 같은 초반이 나온다
  if(!L.shape&&!L.shake&&q.moves.length>0&&q.moves.length<5)L={n:L.n,nodes:120000,multi:5,shake:.025,miss:0};
  if(L.miss){
    const must=cell.filter(c=>c.opp==13&&!ban.has(c.n)),hot=cell.filter(c=>c.opp==12&&!ban.has(c.n));
    // 상대의 4는 웬만하면 막고, 열린 3은 단계에 따라 놓친다. 놓칠 때는 자기 모양만 키운다
    if(rnd()<(must.length?L.miss*.12:hot.length?L.miss:0)){
      const mine=cell.filter(c=>c.opp<12&&!ban.has(c.n)).sort((a,b)=>b.own-a.own),best=mine.filter(c=>c.own==mine[0]?.own);
      if(best.length&&best[0].own>1)return{best:best[rnd()*best.length|0].n}}
  }
  if(L.shape){
    const S=q.size,near=c=>{let d=9;for(const n of q.moves)d=Math.min(d,Math.max(Math.abs(n%S-c.n%S),Math.abs((n/S|0)-(c.n/S|0))));return d};
    if(!q.moves.length)return{best:(S*S-1)/2};
    let b=null,bv=-1e9;for(const c of cell){if(ban.has(c.n))continue;const d=near(c);if(d>2)continue;
      const x=OWN[c.own]+OPP[c.opp]+(d==1?1:0)-L.shake*Math.log(1/Math.max(1e-9,rnd()));if(x>bv){bv=x;b=c.n}}
    return{best:b??cell.find(c=>!ban.has(c.n))?.n}}
  const r=think(q,{...L,fresh:!!L.shake});if(!L.shake)return r;
  const v=t=>t.mate>0?1+1/t.mate:t.mate<0?-.5+.5*(1-1/-t.mate):t.w,top=v(r.top[0]);
  let b=null,bv=-9;for(const t of r.top){const x=v(t)-L.shake*Math.log(1/Math.max(1e-9,rnd()))*1.0*(top>1?.15:1);if(x>bv){bv=x;b=t.m}}
  return{...r,best:b};
}

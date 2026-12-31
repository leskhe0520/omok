// 4만으로 이기는 가장 짧은 길을 찾는다. solve(moves, rule, side, {max, banned}) → {pv, n, first:[첫 수들]} 또는 null
const Z=15,DIR=[[1,0],[0,1],[1,1],[1,-1]],W=[];
for(let y=0;y<Z;y++)for(let x=0;x<Z;x++)for(const[dx,dy]of DIR){const ex=x+4*dx,ey=y+4*dy;if(ex<0||ey<0||ex>=Z||ey>=Z)continue;const c=[0,1,2,3,4].map(i=>(y+i*dy)*Z+x+i*dx),out=(a,b)=>a<0||b<0||a>=Z||b>=Z?-1:b*Z+a;W.push({c,l:out(x-dx,y-dy),r:out(x+5*dx,y+5*dy)})}
const BY=Array.from({length:Z*Z},()=>[]);W.forEach(w=>w.c.forEach(n=>BY[n].push(w)));
function solve(moves,rule,side,{max=9,banned=null,cap=150000}={}){
  const b=new Int8Array(Z*Z).fill(-1);moves.forEach((n,i)=>{if(n>=0)b[n]=i%2});const o=1-side,seq=[...moves];if(seq.length%2!=side)seq.push(-1);
  const exact=c=>rule==1||rule==2&&c==0,okw=(w,c)=>!exact(c)||!(w.l>=0&&b[w.l]==c||w.r>=0&&b[w.r]==c);
  const gaps=(n,c)=>{const g=new Set;for(const w of BY[n]){let k=0,e=-1;for(const m of w.c)if(b[m]==c)k++;else if(b[m]==-1)e=m;else k=-9;if(k==4&&okw(w,c))g.add(e)}return[...g]};
  const fiveAt=c=>{for(const w of W){let k=0,e=-1;for(const m of w.c)if(b[m]==c)k++;else if(b[m]==-1)e=m;else k=-9;if(k==4&&okw(w,c))return e}return-1};
  if(fiveAt(side)>=0||fiveAt(o)>=0)return null;let nodes=0;const memo=new Map;
  const ban=n=>banned&&rule==2&&banned(seq).includes(n);
  // must: 상대가 방금 막으며 4를 만들었으면 그 자리를 두어야 한다
  function go(d,must){if(++nodes>cap)return null;const key=must+':'+seq.slice(moves.length).map((n,i)=>i%2?-n-2:n).sort((x,y)=>x-y).join();if((memo.get(key)??-1)>=d)return null;
    const mv=new Set;for(const w of W){let k=0;const e=[];for(const m of w.c)if(b[m]==side)k++;else if(b[m]==-1)e.push(m);else k=-9;if(k==3){if(must<0||must==e[0])mv.add(e[0]);if(must<0||must==e[1])mv.add(e[1])}}
    for(const n of mv){b[n]=side;const g=gaps(n,side);if(!g.length){b[n]=-1;continue}if(side==0&&ban(n)){b[n]=-1;continue}
      if(g.length>1){const bl=g[0];b[n]=-1;return[n,bl,g[1]]}
      const bl=g[0];seq.push(n);if(side==1&&rule==2&&ban(bl)){seq.pop();b[n]=-1;return[n]}
      if(d>1){b[bl]=o;const og=gaps(bl,o);if(og.length<2){seq.push(bl);const r=go(d-1,og.length?og[0]:-1);seq.pop();if(r){b[bl]=-1;b[n]=-1;seq.pop();return[n,bl,...r]}}b[bl]=-1}
      seq.pop();b[n]=-1}
    memo.set(key,d);return null}
  for(let d=1;d<=max;d++){memo.clear();const r=go(d,-1);if(nodes>cap)return null;if(r)return{pv:r,n:Math.ceil(r.length/2)}}return null}
module.exports={solve,Z};

// 단계끼리 맞붙여 난이도가 차례대로 세지는지 확인한다: node test/levels.js [판 수] [단계 목록]
const fs=require('fs'),D=__dirname+'/../';
const {LEVELS,wrapEngine}=new Function(fs.readFileSync(D+'web/brain.js','utf8')+';return{LEVELS,wrapEngine}')();
const N=+process.argv[2]||20,only=process.argv[3]?.split(',').map(Number);
function won(b,s,n,rule){const c=b[n],x=n%s,y=n/s|0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let k=1;for(const g of[1,-1])for(let i=1;;i++){const X=x+dx*i*g,Y=y+dy*i*g;if(X<0||Y<0||X>=s||Y>=s||b[Y*s+X]!==c)break;k++}
  if(k==5||k>5&&(rule==0||rule==2&&c==1))return true}return false}
require(D+'engine/omok-engine.js')({wasmBinary:fs.readFileSync(D+'engine/omok-engine.wasm')}).then(m=>{const g=wrapEngine(m);
  for(let hi=2;hi<=9;hi++){if(only&&!only.includes(hi))continue;const lo=hi-1;let w=0,l=0,d=0,len=0,bad=0;const t=Date.now();
    for(let k=0;k<N;k++){const rule=[2,0,1][k%3],hc=(k>>0)%2,mv=[],b={};let r=null;
      while(mv.length<225){const c=mv.length%2,q={rule,size:15,moves:mv,lv:c==hc?hi:lo},ban=rule==2&&!c?g.state(q).ban:[],u=g.run(q).best;
        if(b[u]!=null||u==null){bad++;break}b[u]=c;mv.push(u);if(won(b,15,u,rule)){r=c;break}if(ban.includes(u)){r=1-c;break}}
      len+=mv.length;r==null?d++:r==hc?w++:l++}
    console.log(`${hi} 대 ${lo}: ${w}승 ${l}패 ${d}무, 평균 ${(len/N).toFixed(0)}수, 잘못된 수 ${bad}, ${((Date.now()-t)/1000).toFixed(0)}초`)}});

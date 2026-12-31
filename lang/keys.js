// 번역해야 할 문장을 코드에서 모두 뽑는다: node lang/keys.js [빠진 것만: --miss]   (npm i acorn acorn-walk 필요)
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'..'),ac=require('acorn'),wk=require('acorn-walk'),K=new Set,H=/[가-힣]/;
// 화면에 나오지 않는 안쪽 이름
const INNER=new Set(['4막기','열린4','연속4-3','연속4-4','연속4-5','연속4-6','연속4-긴','연속3-4','연속3-5','연속3-긴','조용한수','숨은위협','금수잡기','막기','내실수','일반룰','번역 없음:','한국어','단계','가','을','를','은','는','과','와','의','내','내가','나는','로','으로',...'에이 비 씨 디 이 에프 지 에이치 아이 제이 케이 엘 엠 엔 오'.split(' ')]);
const code=fs.readFileSync(D+'/web/app.js','utf8').replace(/\/\*(I18N|BRAIN|FACES|LIB|LEARN|SHELL)\*\//g,(_,k)=>fs.readFileSync(D+'/web/'+{I18N:'i18n',BRAIN:'brain',FACES:'faces',LIB:'gibo',LEARN:'learn',SHELL:'shell'}[k]+'.js','utf8'));
const raw=[];wk.simple(ac.parse(code,{ecmaVersion:'latest'}),{Literal(n){if(typeof n.value=='string'&&H.test(n.value)&&!INNER.has(n.value))K.add(n.value)},TemplateElement(n){if(H.test(n.value.cooked))raw.push(n.value.cooked)}});
const C=JSON.parse(fs.readFileSync(D+'/course/course.json','utf8')),add=x=>{if(H.test(x||''))K.add(x)};
C.parts.forEach(p=>{add(p.t);add(p.d);p.L.forEach(l=>{add(l.t);l.s.forEach(s=>{for(const k of['t','o','sum'])(s[k]||[]).forEach(add);add(s.q);add(s.e)})})});C.O.forEach(o=>{K.add(o.h);add(o.v)});K.add('4');K.add('{0} ({1})');K.add('{0} {1}: {2} {3}');
const page=fs.readFileSync(D+'/web/page.html','utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g,'').replace(/<!--[\s\S]*?-->/g,'').replace(/<(title|meta)[^>]*>([^<]*<\/title>)?/g,'');
let rest=page.replace(/<dialog[^>]*class="doc"[\s\S]*?<\/dialog>/g,d=>d.replace(/<(li|p)>([\s\S]*?)<\/\1>/g,(_,a,b)=>{add(b.trim());return''}));
for(const m of rest.matchAll(/(?:aria-label|title|placeholder|data-done)="([^"]*)"/g))add(m[1]);for(const m of rest.replace(/<[^>]*>/g,'\n').split('\n'))add(m.trim());
module.exports=[...K];
if(require.main===module){const T=JSON.parse(fs.readFileSync(__dirname+'/lang.json','utf8')),miss=[...K].filter(k=>!T[k]||T[k].length!=3||T[k].some(x=>!x)),old=Object.keys(T).filter(k=>!K.has(k));
  if(raw.filter(x=>x!='단계').length)console.log('조각으로 남은 문장',raw);if(process.argv.includes('--all'))console.log([...K].join('\n'));else console.log('문장',K.size,'빠짐',miss.length,miss,'안 쓰임',old.length,old);process.exitCode=raw.filter(x=>x!='단계').length||miss.length?1:0}

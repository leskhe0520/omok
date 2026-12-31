"""네 언어 시험: 기기 언어 따라가기, 바꾸기, 남은 한국어, 넘치는 글, 모든 강의와 문제 갈래를 넘겨 본다: python3 test/lang.py [그림 폴더] [en,ja,zh]"""
from kit import *
import sys,json
from playwright.sync_api import sync_playwright
O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp');bad=[]
SEEN1="try{localStorage['omok.seen']??='1'}catch{}"
# 보이는 글 가운데 한글이 남았는지, 단추 글이 잘리거나 화면을 넘는지
LOOK="""()=>{const o=[],vis=e=>e.checkVisibility?.()&&e.getClientRects().length;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const p=n.parentElement;if(/SCRIPT|STYLE/.test(p.tagName)||!vis(p))continue;if(/[가-힣]/.test(n.data)&&!p.closest('#lang')&&document.documentElement.lang!='ko')o.push('한글:'+n.data.trim().slice(0,60));if(/undefined|NaN|\\{\\d|\\[object/.test(n.data))o.push('깨짐:'+n.data.trim().slice(0,60))}
 for(const e of document.querySelectorAll('[aria-label],[title]'))if(vis(e)&&document.documentElement.lang!='ko')for(const a of['aria-label','title'])if(/[가-힣]/.test(e.getAttribute(a)||''))o.push('한글 이름:'+e.getAttribute(a));
 for(const e of document.querySelectorAll('button,.seg label,.who b,h1,h2,.seal'))if(vis(e)&&(e.scrollWidth>e.clientWidth+1&&e.clientWidth))o.push('잘림:'+e.textContent.trim().slice(0,50)+' '+e.scrollWidth+'>'+e.clientWidth);
 if(document.documentElement.scrollWidth>innerWidth)o.push('가로 넘침 '+(document.documentElement.scrollWidth-innerWidth));return o}"""
def look(pg,w):
    for x in pg.evaluate(LOOK): bad.append((w,x))
SIZE={'p':(360,740),'l':(780,360),'pc':(1280,800)}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for loc,want in (('ko-KR','ko'),('en-GB','en'),('ja-JP','ja'),('zh-CN','zh-Hans'),('zh-TW','zh-Hans'),('fr-FR','en')):
        c=b.new_context(locale=loc);pg=c.new_page();pg.goto(U);pg.wait_for_selector('#hello[open]');got=pg.evaluate('document.documentElement.lang');sel=pg.evaluate("document.querySelector('#lang :checked').value");print(loc,'→',got,sel,pg.title());assert got==want and want.startswith(sel);c.close()
    for L in (sys.argv[2].split(',') if len(sys.argv)>2 else ('en','ja','zh')):
        for sz,(w,h) in SIZE.items():
            c=b.new_context(locale=L,viewport={'width':w,'height':h},has_touch=sz!='pc',is_mobile=sz!='pc');pg=c.new_page()
            pg.on('pageerror',lambda e:bad.append((L,'오류',str(e))));pg.on('console',lambda m:bad.append((L,m.text)) if '번역 없음' in m.text else None)
            pg.goto(U);pg.wait_for_selector('#hello[open]');pg.wait_for_timeout(200);look(pg,(L,sz,'hello'));pg.screenshot(path=O/f'{L}-{sz}-hello.png');pg.click('#hello [data-v=c]');opt(pg,'sound',False);opt(pg,'twice',False)
            for s in ('home','les','opn','pra','me','set'):
                go(pg,s);pg.wait_for_timeout(120);look(pg,(L,sz,s));pg.screenshot(path=O/f'{L}-{sz}-{s}.png',full_page=s in('me','set') and sz=='p')
            for d in ('rules','priv','lic'): pg.click(f'[data-open={d}]');look(pg,(L,sz,d));pg.click(f'#{d} [data-close]')
            go(pg,'home');pg.click('#hplay [data-h=new]');pg.locator('#more').evaluate('e=>e.open=true')
            for r in '012': pg.evaluate(f"document.querySelector('input[name=rule][value=\"{r}\"]').click()");look(pg,(L,sz,'new'+r))
            pg.screenshot(path=O/f'{L}-{sz}-new.png');pg.evaluate("document.getElementById('auto').checked=false;document.getElementById('form').oninput()")
            pg.evaluate("document.querySelector('input[name=level][value=\"1\"]').click()");pg.evaluate("document.querySelector('input[name=rule][value=\"2\"]').click()");pg.click('#start')
            for i in range(4):
                pg.wait_for_function("document.querySelector('#bot.on')||!document.getElementById('co').hidden||!document.getElementById('end').hidden",timeout=20000)
                look(pg,(L,sz,'play'))
                if pg.locator('#coGo').is_visible(): pg.screenshot(path=O/f'{L}-{sz}-coach.png');pg.click('#coGo');continue
                pg.click('#hint');pg.wait_for_function("!document.getElementById('hint').disabled",timeout=9000);look(pg,(L,sz,'hint'))
                n=pg.evaluate("()=>{const e=[...document.querySelectorAll('#ov circle')].at(-1);return[+e.getAttribute('cx'),+e.getAttribute('cy')]}");bb=pg.locator('#board').bounding_box();pg.mouse.click(bb['x']+n[0]/1000*bb['width'],bb['y']+n[1]/1034*bb['height']);pg.wait_for_timeout(700)
            pg.screenshot(path=O/f'{L}-{sz}-play.png');c.close()
        # 모든 강의, 문제 갈래, 주형을 끝까지 넘긴다
        c=b.new_context(locale=L,viewport={'width':1280,'height':800});c.add_init_script(SEEN1);pg=c.new_page();pg.on('pageerror',lambda e:bad.append((L,'오류',str(e))));pg.on('console',lambda m:bad.append((L,m.text)) if '번역 없음' in m.text else None);pg.goto(U);pg.wait_for_selector('#home:not([hidden])');opt(pg,'sound',False)
        go(pg,'les');ids=pg.evaluate("[...document.querySelectorAll('#parts button')].map(b=>b.dataset.l)");n=0
        for id in ids:
            pg.evaluate("i=>document.querySelector('#parts [data-l=\"'+i+'\"]').click()",id)
            for _ in range(60):
                look(pg,(L,id));n+=1
                k=pg.evaluate("()=>{const q=a=>document.querySelector('#lbtn [data-a='+a+']');for(let i=0;i<40&&q('adv');i++)q('adv').click();const m=document.getElementById('lmsg').textContent;return[!!q('home'),!!q('c0'),m]}");look(pg,(L,id,'수순'))
                if k[0]: break
                if k[1]:
                    for i in range(3):
                        if pg.locator(f'#lbtn [data-a=c{i}]').count(): pg.click(f'#lbtn [data-a=c{i}]');look(pg,(L,id,'고르기'))
                pg.evaluate("document.querySelector('#lbtn [data-a=next]').click()")
            pg.evaluate("document.getElementById('lexit').click()")
        go(pg,'pra');bk=pg.evaluate("[...document.querySelectorAll('#books button')].map(b=>b.dataset.b)")
        for k in bk:
            pg.click(f'#books [data-b="{k}"]');look(pg,(L,k));pg.click('#lbtn [data-a=hint]');look(pg,(L,k,'힌트'));pg.click('#lbtn [data-a=answer]');pg.wait_for_timeout(250);look(pg,(L,k,'답'));pg.click('#lexit');go(pg,'pra')
        go(pg,'opn')
        for i in (0,13,25):
            pg.click(f'#ops [data-o="{i}"]')
            for _ in range(5):
                look(pg,(L,'주형',i));pg.evaluate("document.querySelector('#lbtn [data-a=next]').click()")
                if pg.locator('#lbtn [data-a=home]').count(): break
            pg.click('#lexit');go(pg,'opn')
        print(L,'강의',len(ids),'장면',n,'문제 갈래',len(bk))
        # 끝난 판의 복기와 도장, 결과 그림, 기보함, 다른 언어로 바꾸기
        G=dict(v=1,mode='ai',level=6,me=0,rule=2,size=15,moves=[112,97,113,98,114,99,111],ev=[],top=[]);G['moves']=[112,97,98,113,84,126,96,128,100,82];
        pg.evaluate("g=>localStorage['omok.game']=JSON.stringify(g)",G);pg.goto(U+'#play');pg.reload();pg.wait_for_function("document.querySelector('#bot.on')",timeout=20000);pg.click('#resign');look(pg,(L,'정말'));pg.click('#resign');pg.wait_for_selector('#end:not([hidden])');look(pg,(L,'끝'));pg.screenshot(path=O/f'{L}-end.png')
        with pg.expect_download() as d: pg.click('#endPic')
        (O/f'{L}-card.png').write_bytes(pathlib.Path(d.value.path()).read_bytes());fn=d.value.suggested_filename
        pg.click('#endReview');pg.wait_for_function("!document.getElementById('graph').hasAttribute('hidden')&&!document.getElementById('review').disabled",timeout=60000)
        for i in range(11): look(pg,(L,'복기',i));pg.evaluate(f"document.querySelector('#log [data-i=\"{min(i+1,10)}\"]').click()");pg.wait_for_timeout(60)
        T=pg.inner_text('#why');opt(pg,'arrows',True);pg.wait_for_timeout(200);pg.evaluate("document.querySelector('#nav [data-n=first]').click();for(let i=0;i<2;i++)document.querySelector('#nav [data-n=next]').click()");pg.wait_for_selector('#ov [data-t]',state='attached',timeout=15000);bb=pg.locator('#ov [data-t="0"]').bounding_box();pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2);pg.wait_for_selector('#tip .var',timeout=15000);look(pg,(L,'추천'));pg.screenshot(path=O/f'{L}-tip.png')
        pg.keyboard.press('Escape');pg.click('#open');pg.click('#keepCur');look(pg,(L,'기보함'));it=pg.inner_text('#liblist')
        with pg.expect_download() as d: pg.click('#saveCur')
        txt=pathlib.Path(d.value.path()).read_text('utf-8-sig');print(fn,'|',d.value.suggested_filename,'|',txt.split('\n')[0],'|',it.replace('\n',' / '));pg.set_input_files('#file',{'name':'다시.txt','mimeType':'text/plain','buffer':txt.replace('H8','G8',1).encode()});pg.wait_for_timeout(400)
        X=pg.evaluate("JSON.parse(localStorage['omok.lib'])[0]");assert X['rule']==2 and X['r']==-1 and X['res']=='백 승',X
        print('복기:',T[:300].replace('\n',' '))
        go(pg,'set');pg.evaluate("document.querySelector('#lang [value=ko]').click()");pg.wait_for_function("document.documentElement.lang=='ko'&&document.body.dataset.s=='set'",timeout=9000);assert pg.inner_text('#set h1')=='설정';print('한국어로 바꾸기 ok');c.close()
    b.close()
seen=set()
for x in bad:
    k=str(x[1:]) if len(x)>2 else str(x[-1])
    if k not in seen: seen.add(k);print('!!',x)
print('문제',len(seen))

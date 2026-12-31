"""강의 시험: 모든 단계를 넘겨 보고, 문제 갈래마다 정답과 오답을 실제로 눌러 본다. python3 test/learn.py [그림 폴더]"""
from kit import *
import sys,pathlib,json
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).parent.parent;O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp');C=json.loads((R/'course/course.json').read_text());errs=[]
def tap(pg,n):
    b=pg.locator('#board').bounding_box();w=832/14;pg.mouse.click(b['x']+(84+w*(n%15))/1000*b['width'],b['y']+(84+w*(n//15))/1034*b['height'])
A=lambda a:f'#lbtn [data-a="{a}"]'
def ready(pg): pg.wait_for_function("!/생각하고|보겠습니다/.test(document.getElementById('lmsg').textContent)",timeout=15000)
def solve(pg,p):
    if p['k']!='w': tap(pg,p['a'][0]); pg.wait_for_selector('#lmsg.ok',timeout=8000); return
    for n in p['pv'][::2]: tap(pg,n); pg.wait_for_timeout(620)
    pg.wait_for_selector('#lmsg.ok',timeout=8000)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page(viewport={'width':1280,'height':860});pg.add_init_script(SEEN);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U+'#play');pg.wait_for_function("/내 차례/.test(document.getElementById('say').textContent)");tap(pg,112);pg.wait_for_function("document.querySelectorAll('#log button').length==2")
    opt(pg,'sound',False);opt(pg,'coach',False);go(pg,'les');pg.wait_for_timeout(300);pg.screenshot(path=O/'course.png',full_page=True)
    tab=lambda t:go(pg,t)
    def bad_text(i,t):
        if not t.strip() or any(w in t for w in('undefined','NaN','null','[object')): errs.append((i,t[:200]))
    L=[l for q in C['parts'] for l in q['L']];n=0
    for l in L: # 모든 강의의 모든 단계 (시험은 따로 본다)
        if l.get('x'): continue
        pg.click(f'#parts [data-l="{l["id"]}"]')
        while pg.locator(A('home')).count()==0:
            bad_text(l['id'],pg.inner_text('#ltext')+pg.inner_text('#lmsg'));n+=1
            for _ in range(60):
                if pg.locator(A('adv')).count()==0:break
                pg.click(A('adv'));bad_text(l['id'],pg.inner_text('#lmsg'))
            pg.click(A('next'))
        pg.click(A('home'))
    print('단계',n,pg.inner_text('#cstat'))
    tab('pra');cats=pg.eval_on_selector_all('#books [data-b]','e=>e.map(x=>x.dataset.b)')
    for k in cats:
        pg.click(f'#books [data-b="{k}"]');q=C['P'][k][0];pg.wait_for_timeout(60)
        bad=next(x for x in range(0,225) if x not in q['m'] and x not in q.get('a',q.get('pv',[])));tap(pg,bad);pg.wait_for_selector('#lmsg.no',timeout=15000);m=pg.inner_text('#lmsg')
        pg.click(A('retry'));pg.click(A('hint'));solve(pg,q);print(k,'| 오답:',m[7:70],'| 정답:',pg.inner_text('#lmsg')[8:70]);bad_text(k,m)
        if q['k']=='w': pg.click(A('why'));pg.wait_for_timeout(200)
        pg.click(A('next'));pg.click(A('answer'));pg.wait_for_timeout(200);pg.click('#lexit')
    # 시험: 다 맞히면 통과, 건너뛰면 탈락
    P=lambda:pg.evaluate("(()=>window.__pz())()")
    for eid,right in(('ex1',True),('ex2',False),('exf',True)):
        tab('les');pg.click(f'#parts [data-l="{eid}"]');pg.click(A('next'))
        while pg.locator(A('home')).count()==0:
            assert pg.locator(A('hint')).count()==0
            if right: solve(pg,P())
            pg.click(A('next'))
        print(eid,pg.inner_text('#ltext').replace('\n',' '));pg.screenshot(path=O/f'{eid}.png');pg.click(A('home'))
    # 대국 → 복기 → 내 실수 문제
    go(pg,'play');pg.click('#new');pg.check('input[name=mode][value=ai]',force=True);pg.check('input[name=side][value="0"]',force=True);pg.locator('#more').evaluate('e=>e.open=true');pg.check('input[name=size][value="15"]',force=True);pg.check('input[name=level][value="5"]',force=True);pg.click('#start')
    for c in (112,16,20,24,28,200,204,208,212,30,45,60):
        pg.wait_for_function("/내 차례|둬도|졌습|이겼/.test(document.getElementById('say').textContent)",timeout=15000)
        if '졌' in pg.inner_text('#say'): break
        tap(pg,c);pg.wait_for_timeout(650)
    pg.wait_for_timeout(1800)
    if pg.locator('#endClose').is_visible(): pg.click('#endClose')
    pg.click('#review');pg.wait_for_function("document.getElementById('review').textContent=='다시 분석'",timeout=90000);tab('pra');pg.wait_for_timeout(100);pg.screenshot(path=O/'pra.png');print('연습',pg.inner_text('#today').replace('\n',' | '))
    pg.click('#today [data-d=mine]');print('내 실수:',pg.inner_text('#ltext').replace('\n',' '));pg.click(A('answer'));pg.wait_for_timeout(300);pg.screenshot(path=O/'mine.png');pg.click('#lexit')
    pg.click('#today [data-d=day]');bad_text('오늘',pg.inner_text('#ltext'));print('오늘:',pg.inner_text('#lcount'));pg.click('#lexit')
    tab('me');pg.wait_for_timeout(100);pg.screenshot(path=O/'me.png',full_page=True);bad_text('실력',pg.inner_text('#t-me'))
    tab('opn');pg.click('#ops [data-o="16"]');pg.screenshot(path=O/'op.png');N=int(pg.inner_text('#lcount').split('/')[1])
    for _ in range(N-1): pg.click(A('next'))
    pg.click(A('op1'));pg.wait_for_function("document.querySelectorAll('#log button').length>=3");print('주형 대국 ok')
    go(pg,'les');pg.wait_for_timeout(100);s0=pg.evaluate("localStorage['omok.learn'].length");pg.reload();pg.wait_for_timeout(1500);print('진도 유지',pg.inner_text('#cstat'),s0,'글자')
    # 소리로 듣기: 저절로 넘어가다가 물음에서 멈춘다
    pg.click('#parts [data-l=five]');pg.click('#lsnd');pg.wait_for_function("document.getElementById('lcount').textContent.startsWith('3/')",timeout=60000);pg.wait_for_timeout(1500);print('저절로 넘김 ok',pg.inner_text('#lcount'));pg.click('#lsnd');pg.click('#lexit')
    m=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2).new_page();m.add_init_script(SEEN);m.on('pageerror',lambda e:errs.append(str(e)));m.goto(U+'#play');m.wait_for_function("/내 차례/.test(document.getElementById('say').textContent)")
    go(m,'les');m.wait_for_timeout(200);m.screenshot(path=O/'mc.png');m.click('#parts [data-l=d43]');m.click(A('next'));m.click(A('adv'));m.click(A('adv'));m.wait_for_timeout(300);m.screenshot(path=O/'ml.png');print('넘침',m.evaluate('document.documentElement.scrollWidth-innerWidth'));b.close()
print('오류',errs)

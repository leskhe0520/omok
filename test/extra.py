"""코치, 시계, 맞춤 난이도, 3분 도전, 앱 설치(인터넷 없이 열기) 시험: python3 test/extra.py [그림 폴더]"""
from kit import *
import sys,pathlib,json,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).parent.parent;O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp');errs=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(R/'docs')));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/#play'
def tap(pg,n):
    b=pg.locator('#board').bounding_box();w=832/14;pg.mouse.click(b['x']+(84+w*(n%15))/1000*b['width'],b['y']+(84+w*(n//15))/1034*b['height'])
say=lambda pg:pg.inner_text('#say')
ready=lambda pg:pg.wait_for_function("/내 차례|둬도|졌습|이겼|잠깐/.test(document.getElementById('say').textContent)",timeout=20000)
def game(pg,moves,**k):
    G=dict(v=1,mode='ai',level=4,me=0,rule=2,size=15,moves=moves,ev=[],top=[]);G.update(k);pg.evaluate("g=>localStorage['omok.game']=JSON.stringify(g)",G);pg.reload();ready(pg)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);cx=b.new_context(viewport={'width':1280,'height':860});cx.add_init_script('window.__pwa=1;'+SEEN);pg=cx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U);ready(pg);opt(pg,'sound',False)
    # 코치: 백의 열린 3을 두고 엉뚱한 곳에 두면 멈춘다
    at=lambda s:(15-int(s[1:]))*15+ord(s[0])-65;mv=[at(x) for x in 'H8 H9 F6 I9 E11 J9'.split()]
    game(pg,mv);tap(pg,at('B2'));pg.wait_for_selector('#co:not([hidden])',timeout=15000);print('코치:',pg.inner_text('#coText').replace('\n',' '));pg.screenshot(path=O/'coach.png')
    pg.click('#coBack');ready(pg);assert pg.locator('#log button').count()==6;tap(pg,at('G9'));pg.wait_for_function("document.querySelectorAll('#log button').length>=8",timeout=20000);assert pg.locator('#co').is_hidden();print('좋은 수는 그냥 지나감 ok')
    game(pg,mv);tap(pg,at('B2'));pg.wait_for_selector('#co:not([hidden])',timeout=15000);pg.click('#coGo');pg.wait_for_function("document.querySelectorAll('#log button').length>=8",timeout=20000);print('그대로 두기 ok')
    # 시계
    game(pg,mv[:2],clk={'k':'t5','left':[2500,300000]});pg.wait_for_timeout(900);print('시계',pg.inner_text('#bot .c'),pg.inner_text('#top .c'));pg.click('#new');pg.wait_for_timeout(2500);pg.screenshot(path=O/'dlg2.png');pg.click('#cancel');assert '시간' not in say(pg);pg.wait_for_function("/시간이 다/.test(document.getElementById('say').textContent)",timeout=6000);pg.wait_for_timeout(500);print(pg.inner_text('#end').replace('\n',' '))
    # 맞춤 난이도 + 한 판 더
    pg.click('#endNew');pg.check('#auto');pg.wait_for_timeout(100);print('맞춤',pg.inner_text('#lvout'),pg.inner_text('#lvrec'));pg.locator('#more').evaluate('e=>e.open=true');pg.select_option('#clock','m30');pg.click('#start');ready(pg);tap(pg,112);pg.wait_for_function("document.querySelectorAll('#log button').length==2");pg.click('#resign');pg.click('#resign');pg.wait_for_timeout(600);print(pg.inner_text('#end p'),pg.evaluate("localStorage['omok.auto']"))
    pg.click('#endAgain');pg.wait_for_timeout(1200);assert pg.locator('#log button').count()==1;print('한 판 더: 색 바꿈 ok')
    # 센 단계의 초반이 판마다 다른지
    seen=set()
    for _ in range(6): game(pg,[],level=10);tap(pg,112);pg.wait_for_function("document.querySelectorAll('#log button').length==2",timeout=20000);seen.add(pg.locator('#log button').nth(1).inner_text().split()[0])
    print('10단계 둘째 수',seen)
    # 3분 도전
    go(pg,'pra');pg.click('#today [data-d=rush]');pg.wait_for_timeout(300)
    for i in range(20):
        a=pg.evaluate('window.__pz()')['a'][0];c0=pg.inner_text('#lcount');tap(pg,a);pg.wait_for_function("k=>window.__pz()&&JSON.stringify(window.__pz())!=k",arg=pg.evaluate('JSON.stringify(window.__pz())'),timeout=5000)
    print('3분 도전',pg.inner_text('#lcount'))
    for i in range(3):
        z=pg.evaluate('window.__pz()');bad=next(x for x in range(225) if x not in z['m'] and x not in z['a']);tap(pg,bad);pg.wait_for_timeout(400)
        if i==0: pg.screenshot(path=O/'rush.png')
        pg.wait_for_timeout(1500)
    pg.wait_for_selector('#lbtn [data-a=rush]');print(pg.inner_text('#ltext').replace('\n',' '));pg.click('#lbtn [data-a=home]')
    # 인터넷 없이
    go(pg,'home');pg.click('#hplay [data-h=new]');pg.click('#start');ready(pg);pg.evaluate('navigator.serviceWorker.ready.then(()=>1)');pg.reload();pg.wait_for_timeout(800);cx.set_offline(True);pg.reload();ready(pg);print('인터넷 없이 열기 ok',pg.evaluate("fetch('manifest.json').then(r=>r.json()).then(j=>j.name)"));b.close()
print('오류',errs)

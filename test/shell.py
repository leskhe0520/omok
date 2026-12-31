"""첫 화면, 첫 안내, 오늘의 한 수, 도장, 백업, 결과 그림, 뒤로 가기, 큰 글씨 시험: python3 test/shell.py [그림 폴더]"""
from kit import *
import sys,json
from playwright.sync_api import sync_playwright
O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp');errs=[]
scr=lambda pg:pg.evaluate('document.body.dataset.s')
def tap(pg,n,z=15):
    b=pg.locator('#board').bounding_box();w=832/(z-1);pg.mouse.click(b['x']+(84+w*(n%z))/1000*b['width'],b['y']+(84+w*(n//z))/1034*b['height'])
def solve(pg):
    p=pg.evaluate('window.__pz()')
    for n in (p['pv'][::2] if p['k']=='w' else p['a'][:1]): tap(pg,n);pg.wait_for_timeout(650)
    pg.wait_for_selector('#lmsg.ok',timeout=9000)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);cx=b.new_context(viewport={'width':1280,'height':860});cx.add_init_script(KO);pg=cx.new_page()
    net=[];pg.on('request',lambda r:net.append(r.url) if r.url.startswith('http') and '127.0.0.1' not in r.url else None);pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto(U);pg.wait_for_selector('#hello[open]');pg.click('#hello [data-v=a]');pg.wait_for_selector('#lbtn button');assert scr(pg)=='lesson';print('첫 안내 → 첫 강의 ok');pg.click('#lexit');assert scr(pg)=='home'
    pg.reload();pg.wait_for_selector('#home:not([hidden])');assert not pg.locator('#hello').evaluate('e=>e.open')
    opt(pg,'sound',False)
    # 뒤로 가기
    pg.click('#tabs [data-g=pra]');pg.click('#books [data-b="사삼"]');assert scr(pg)=='lesson';pg.go_back();pg.wait_for_timeout(150);assert scr(pg)=='pra';pg.go_back();pg.wait_for_timeout(150);assert scr(pg)=='home';print('뒤로 가기 ok')
    pg.click('#hplay [data-h=new]');pg.go_back();pg.wait_for_timeout(150);assert not pg.locator('#dlg').evaluate('e=>e.open') and scr(pg)=='home';print('뒤로 가기로 창 닫기 ok')
    # 오늘의 한 수: 답을 보면 푼 것으로 치지 않는다
    pg.click('#hday');pg.click('#lbtn [data-a=answer]');pg.wait_for_timeout(300);pg.click('#lbtn [data-a=next]');t=pg.inner_text('#ltext');assert '아직' in t,t;pg.click('#lbtn [data-a=home]');assert 'done' not in (pg.get_attribute('#hday','class') or '')
    pg.click('#hday');solve(pg);pg.click('#lbtn [data-a=next]');print(pg.inner_text('#ltext'));pg.click('#lbtn [data-a=home]');assert 'done' in (pg.get_attribute('#hday','class') or '');pg.screenshot(path=O/'home.png')
    # 이기면 도장
    G=dict(v=1,mode='ai',level=6,me=0,rule=2,size=15,moves=[112,0,113,2,114,4,111,30],ev=[],top=[]);pg.evaluate("g=>localStorage['omok.game']=JSON.stringify(g)",G);pg.reload();pg.wait_for_selector('#hplay [data-h=play]');print(pg.inner_text('#hplay h2'));pg.click('#hplay [data-h=play]');pg.wait_for_timeout(300);tap(pg,110);pg.wait_for_selector('#end:not([hidden])');pg.wait_for_selector('#news:not([hidden])');pg.wait_for_timeout(700);pg.screenshot(path=O/'won.png');print(pg.inner_text('#end').replace('\n',' '),'|',pg.inner_text('#news').replace('\n',' '))
    with pg.expect_download() as d: pg.click('#endPic')
    (O/'card.png').write_bytes(pathlib.Path(d.value.path()).read_bytes());print('결과 그림',d.value.suggested_filename)
    pg.click('#endClose');go(pg,'me');assert pg.locator('.seals .on').count()>=2;pg.screenshot(path=O/'me2.png',full_page=True);pg.click('#open2');assert pg.locator('#lib').evaluate('e=>e.open');pg.click('#keepCur');pg.click('#libx')
    # 백업 → 지우기 → 불러오기
    go(pg,'set')
    with pg.expect_download() as d: pg.click('#bakSave')
    bak=pathlib.Path(d.value.path()).read_bytes();k=sorted(json.loads(bak)['data']);print('백업',d.value.suggested_filename,k)
    pg.click('#wipeAll');pg.click('#askOk');pg.wait_for_selector('#hello[open]',timeout=9000);pg.click('#hello [data-v=x]');pg.click('#tabs [data-g=me]');assert pg.locator('.seals .on').count()==0;print('모두 지우기 ok')
    pg.click('#tabs [data-g=set]');pg.set_input_files('#bakLoad',{'name':'x.json','mimeType':'application/json','buffer':b'{"a":1}'});pg.wait_for_function("/아닙니다/.test(document.getElementById('setmsg').textContent)")
    pg.set_input_files('#bakLoad',{'name':'b.json','mimeType':'application/json','buffer':bak});pg.click('#askOk');pg.wait_for_function("document.body.dataset.s=='home'&&document.querySelector('#hfoes .seal')",timeout=9000);print('백업 불러오기 ok')
    # 판, 큰 글씨
    pg.click('#tabs [data-g=set]');opt(pg,'skin-granite',True);opt(pg,'big',True);pg.click('#tabs [data-g=home]')
    for w,h in((390,844),(844,390),(360,640),(820,1180),(1280,860)):
        pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(250)
        for s in('home','les','pra','opn','me','set'):
            go(pg,s);x=pg.evaluate('document.documentElement.scrollWidth-innerWidth')
            if x>0: errs.append((w,h,s,'넘침',x))
        go(pg,'home');pg.screenshot(path=O/f'big-{w}.png')
    print('바깥 연결',net);assert not net;b.close()
print('오류',errs)

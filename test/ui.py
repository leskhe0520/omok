"""화면 시험: 실제 브라우저로 대국, 금수, 무르기, 훈수, 복기, 기보함을 돌려 본다. python3 test/ui.py [그림 폴더]"""
import sys, pathlib, json
from playwright.sync_api import sync_playwright
from kit import *; U+='#play'; O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp')
errs=[]
def at(pg,c,z=15):
    b=pg.locator('#board').bounding_box(); x=ord(c[0])-65; y=z-int(c[1:]); w=(1000-168)/(z-1)
    return b['x']+(84+w*x)/1000*b['width'], b['y']+(84+w*y)/1034*b['height']
def tap(pg,c,z=15): pg.mouse.click(*at(pg,c,z))
def moves(pg): return pg.locator('#log button').count()
def mine(pg): pg.wait_for_function("/내 차례|둬도|졌습|이겼|차례입/.test(document.getElementById('say').textContent)",timeout=20000)
def new(pg,**k):
    pg.click('#new'); pg.evaluate("document.getElementById('more').open=true;document.getElementById('auto').checked&&document.getElementById('auto').click()")
    for a,v in k.items():
        pg.locator(f'input[name={a}][value="{v}"]').evaluate('e=>e.click()')
    pg.wait_for_timeout(100); pg.screenshot(path=O/'dlg.png'); pg.click('#start')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1280,'height':860}); pg.add_init_script(SEEN); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None)
    pg.goto(U); mine(pg); pg.screenshot(path=O/'a.png')
    tap(pg,'H8'); pg.wait_for_function("document.querySelectorAll('#log button').length==2"); mine(pg); assert moves(pg)==2
    pg.click('#undo'); assert moves(pg)==0; print('무르기 ok')
    # 둘이서: 렌주 금수
    new(pg,mode='duo',rule='2',size='15')
    for c in 'H8 A1 I8 A3 J7 A5 J6 A7'.split(): tap(pg,c); pg.wait_for_timeout(60)
    assert moves(pg)==8; pg.wait_for_timeout(400); tap(pg,'J8'); s=pg.inner_text('#say'); print(s); assert '금수' in s and moves(pg)==8; pg.mouse.move(5,5); pg.screenshot(path=O/'ban.png')
    # 자유룰: 다섯
    new(pg,mode='duo',rule='0')
    for c in 'H8 H9 I8 I9 J8 J9 K8 K9 L8'.split(): tap(pg,c); pg.wait_for_timeout(60)
    assert '흑 승리' in pg.inner_text('#say'); pg.wait_for_timeout(1900); pg.screenshot(path=O/'win.png'); print('승리 ok')
    pg.click('#endReview'); pg.wait_for_function("/복기|분석/.test(document.getElementById('review').textContent)&&!document.getElementById('review').disabled",timeout=60000); pg.wait_for_timeout(300)
    print(pg.inner_text('#whyText')); pg.screenshot(path=O/'review.png')
    if pg.locator('#seeBad').is_visible(): pg.click('#seeBad'); pg.wait_for_timeout(8000); pg.screenshot(path=O/'line.png'); pg.click('#lineBack')
    # 기보함
    pg.click('#open'); pg.click('#keepCur'); assert '1판' in pg.inner_text('#libn')
    pg.locator('#lib summary').click(); pg.fill('#paste','h8i9h10h9i8g8j7'); pg.click('#pasteGo'); pg.wait_for_timeout(300); assert not pg.locator('#lib').evaluate('e=>e.open'); assert moves(pg)==7; print('기보함 ok')
    pg.click('[data-n=last]'); opt(pg,'arrows',True); pg.wait_for_selector('#ov [data-t]',timeout=15000); pg.hover('#ov [data-t="0"]'); pg.wait_for_selector('#tip .var',timeout=10000); pg.wait_for_timeout(200); pg.screenshot(path=O/'tip.png'); print(pg.inner_text('#tip'))
    pg.locator('#tip [data-x]').click(); assert pg.locator('#back').is_visible()==False
    with pg.expect_download() as d: pg.click('#open'); pg.click('#saveCur')
    t=pathlib.Path(d.value.path()).read_text(encoding='utf-8-sig'); print(t)
    for name,text in {'sgf':'(;GM[4]SZ[15]PB[Kim]PW[Lee]RE[B+R];B[hh];W[ii];B[hi])','psq':'Piskvorky 15x15, 11:11, 0\n8,8,0\n9,9,12\n8,9,5\nA.zip\n','txt':t}.items():
        if not pg.locator('#lib').evaluate('e=>e.open'): pg.click('#open')
        pg.set_input_files('#file',{'name':'x.'+name,'mimeType':'text/plain','buffer':text.encode()}); pg.wait_for_timeout(400); print(name,moves(pg),pg.inner_text('#top'),pg.inner_text('#bot').replace('\n',' ')); 
    opt(pg,'arrows',False)
    # 19줄, 청자, 가장 약한 단계로 끝까지
    go(pg,'set'); opt(pg,'skin-celadon',True); go(pg,'home'); pg.click('#hplay [data-h=start],#hplay [data-h=play]'); new(pg,mode='ai',side='1',size='19',rule='2',level=1); mine(pg); tap(pg,'K11',19); pg.wait_for_function("document.querySelectorAll('#log button').length==3"); mine(pg); pg.wait_for_timeout(300); pg.screenshot(path=O/'cel.png')
    pg.click('#hint'); pg.wait_for_function("/훈수/.test(document.getElementById('say').textContent)",timeout=10000); print(pg.inner_text('#say'))
    pg.reload(); mine(pg); assert moves(pg)==3; print('이어 두기 ok')
    pg.click('#resign'); pg.click('#resign'); pg.wait_for_timeout(500); print(pg.inner_text('#end')); 
    # 휴대폰
    m=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2).new_page(); m.on('pageerror',lambda e:errs.append(str(e))); m.add_init_script(SEEN); m.goto(U); mine(m)
    m.touchscreen.tap(*at(m,'H8')); m.wait_for_timeout(150); assert moves(m)==0; m.touchscreen.tap(*at(m,'H8')); m.wait_for_function("document.querySelectorAll('#log button').length==2"); mine(m); m.wait_for_timeout(300); m.screenshot(path=O/'m.png')
    print('가로 넘침',m.evaluate('document.documentElement.scrollWidth-innerWidth')); b.close()
print('오류',errs)

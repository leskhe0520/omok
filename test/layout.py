"""배치 시험: 열 가지 화면에서 판과 주요 단추가 보이는지, 돌려 들어도 이어지는지 확인한다. python3 test/layout.py [그림 폴더]"""
import sys,pathlib
from playwright.sync_api import sync_playwright
from kit import *;U+='#play';O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp');bad=[]
D={'phone-p':(390,844),'phone-l':(844,390),'small-p':(360,640),'small-l':(667,375),'tab-p':(820,1180),'tab-l':(1180,820),'fold':(720,820),'pc':(1440,900),'wide':(1920,1080),'pane':(700,860),'laptop':(1366,650)}
BOX="i=>{const b=document.querySelector(i).getBoundingClientRect();return[b.left,b.top,b.right,b.bottom]}"
def tap(pg,n):
    b=pg.locator('#board').bounding_box();w=832/14;pg.mouse.click(b['x']+(84+w*(n%15))/1000*b['width'],b['y']+(84+w*(n//15))/1034*b['height'])
def see(pg,k,*ids):
    w,h=pg.viewport_size['width'],pg.viewport_size['height']
    for i in ids:
        x0,y0,x1,y1=pg.evaluate(BOX,i)
        if x1-x0<1 or x0<-1 or y0<-1 or x1>w+1 or y1>h+1: bad.append((k,i,[round(v) for v in(x0,y0,x1,y1)]))
    if pg.evaluate('document.documentElement.scrollWidth-innerWidth')>0: bad.append((k,'가로 넘침'))
    b=pg.evaluate(BOX,'#board')
    for i in ids:
        if i!='#board':
            c=pg.evaluate(BOX,i)
            if min(b[2],c[2])-max(b[0],c[0])>1 and min(b[3],c[3])-max(b[1],c[1])>1: bad.append((k,i,'판과 겹침'))
def lesson(pg): go(pg,'les');pg.click('#parts [data-l=d43]');pg.click('#lbtn [data-a=next]');pg.click('#lbtn [data-a=adv]');pg.click('#lbtn [data-a=adv]');pg.wait_for_timeout(250)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for k,(w,h) in D.items():
        t=k not in('pc','wide','pane','laptop');c=b.new_context(viewport={'width':w,'height':h},has_touch=t,is_mobile=t);pg=c.new_page();pg.add_init_script(SEEN);pg.on('pageerror',lambda e:bad.append(str(e)));pg.goto(U)
        pg.wait_for_function("/내 차례/.test(document.getElementById('say').textContent)");tap(pg,112)
        if t: tap(pg,112)
        pg.wait_for_function("document.querySelectorAll('#log button').length==2");pg.wait_for_timeout(350);see(pg,k,'#board','#say','#acts','#top','#bot','#new');print(k,'판 크기',round(pg.evaluate(BOX,'#board')[2]-pg.evaluate(BOX,'#board')[0]));pg.screenshot(path=O/f'd-{k}.png')
        pg.click('#new');pg.wait_for_timeout(100);x=pg.evaluate(BOX,'#start');bad.append((k,'시작 단추',x)) if x[3]>h or x[1]<0 else None;pg.screenshot(path=O/f'n-{k}.png');pg.click('#cancel')
        pg.evaluate("document.getElementById('o-arrows').click()");pg.wait_for_selector('#ov [data-t]',timeout=15000);n=pg.locator('#ov [data-t="0"]').bounding_box()
        (pg.touchscreen.tap if t else pg.mouse.move)(n['x']+n['width']/2,n['y']+n['height']/2);pg.wait_for_selector('#tip .var',timeout=10000);pg.wait_for_timeout(150);see(pg,k+' 설명','#tip') if w>h*1.1 else None;pg.screenshot(path=O/f't-{k}.png');pg.locator('#tip [data-x]').click();pg.evaluate("document.getElementById('o-arrows').click()")
        lesson(pg);see(pg,k+' 강의','#board','#lbtn','#lmsg');pg.screenshot(path=O/f'l-{k}.png')
        pg.set_viewport_size({'width':h,'height':w});pg.wait_for_timeout(300);see(pg,k+' 돌림','#board','#lbtn') if min(w,h)<=900 and h>w*.45 else None
        assert '4라서' in pg.inner_text('#lmsg');c.close()
    b.close()
print('배치 문제',bad)

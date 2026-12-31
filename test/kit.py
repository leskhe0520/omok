"""시험 도구: 첫 안내를 건너뛰고 원하는 화면에서 시작한다"""
import pathlib,threading,functools,http.server
class _H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
# file:// 주소에서는 크롬이 저장 공간을 가끔 비워, 실제 배포처럼 http로 연다
_s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(_H,directory=str(pathlib.Path(__file__).parent.parent/'docs')));threading.Thread(target=_s.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{_s.server_port}/index.html'
KO="try{localStorage['omok.lang']??='\"ko\"'}catch{}"             # 기존 시험은 한국어 화면으로 한다
SEEN=KO+"try{localStorage['omok.seen']??='1'}catch{}"
def go(pg,s):
    if pg.evaluate("document.body.dataset.s")=='lesson': pg.click('#lexit')
    if pg.evaluate("document.body.dataset.s")=='play': pg.click('#homeBtn')
    pg.wait_for_selector('#home:not([hidden]),#course:not([hidden]),#set:not([hidden])')
    if s=='play': pg.click('#tabs [data-g=home]'); pg.click('#hplay [data-h=play]')
    elif s=='opn': pg.click('#tabs [data-g=les]'); pg.click('#ctabs [data-t=opn]')
    else: pg.click(f'#tabs [data-g={s}]')
def opt(pg,k,v): pg.evaluate("([k,v])=>{const e=document.getElementById('o-'+k);if(e.checked!=v)e.click()}",[k,v])

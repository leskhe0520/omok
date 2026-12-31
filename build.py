#!/usr/bin/env python3
"""web/ + engine/ + art/ -> docs/index.html (엔진까지 한 파일에 담는다)"""
import base64, gzip, pathlib
R = pathlib.Path(__file__).parent
rd = lambda p: (R/p).read_text()
js = rd('engine/omok-engine.js')
assert '</script' not in js
wasm = base64.b64encode(gzip.compress((R/'engine/omok-engine.wasm').read_bytes(), 9, mtime=0)).decode()
page = rd('web/page.html')
page = page.replace('<!--ENGINE-->', f'<script id="i18n" type="application/json">{rd("lang/lang.json")}</script>\n<script id="engine">{js}</script>\n<script id="wasm" type="text/plain">{wasm}</script>\n<script id="art" type="application/json">{rd("art/art.json")}</script>\n<script id="course-data" type="application/json">{rd("course/course.json")}</script>')
b64 = lambda p: base64.b64encode((R/p).read_bytes()).decode()
face = lambda n, f, w: f"@font-face{{font-family:'{n}';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64('fonts/'+f)}) format('woff2')}}"
page = page.replace('/*FONTS*/', face('Omok Sans', 'r.woff2', 400)+face('Omok Sans', 'b.woff2', 600)+face('Omok Serif', 'h.woff2', 800)+face('Omok Mincho', 'ja.woff2', 800)+face('Omok Song', 'zh.woff2', 800))
page = page.replace('/*APP*/', rd('web/app.js').replace('/*I18N*/', rd('web/i18n.js')).replace('/*BRAIN*/', rd('web/brain.js')).replace('/*LIB*/', rd('web/gibo.js')).replace('/*LEARN*/', rd('web/learn.js')).replace('/*FACES*/', rd('web/faces.js')).replace('/*SHELL*/', rd('web/shell.js')))
(R/'docs').mkdir(exist_ok=True)
(R/'docs/index.html').write_text(page)
(R/'docs/.nojekyll').touch()
(R/'docs/sw.js').write_text(rd('web/sw.js'))
import json
for l, n, d, a, c in (('ko', '쪽빛 오목', '광고 없이 배우고 두는 오목', '이어서 두기', '오늘의 한 수'), ('en', 'Indigo Gomoku', 'Learn and play gomoku, with no ads', 'Continue game', 'Move of the day'),
                      ('ja', '藍の五目', '広告なしで学んで打てる五目並べ', '続きを打つ', '今日の一手'), ('zh', '靛蓝五子棋', '无广告，边学边下的五子棋', '继续对局', '今日一手')):
    (R/('docs/manifest.json' if l == 'ko' else f'docs/manifest.{l}.json')).write_text(json.dumps({'name': n, 'short_name': n, 'description': d, 'lang': l, 'start_url': './', 'scope': './', 'id': './', 'categories': ['games', 'education'],
        'shortcuts': [{'name': a, 'url': './#play'}, {'name': c, 'url': './#day'}], 'display': 'standalone', 'background_color': '#27508a', 'theme_color': '#27508a',
        'icons': [{'src': f'icon-{s}.png', 'sizes': f'{s}x{s}', 'type': 'image/png', 'purpose': 'any maskable'} for s in (192, 512)]}, ensure_ascii=False))
print(len(page)//1024, 'KB')

#!/usr/bin/env python3
"""글꼴 줄이기: 한글 2,350자와 기본 라틴만 남긴다. python3 fonts/subset.py <google/fonts 저장소의 ofl 폴더>
IBM Plex는 'Plex'가 예약된 이름이라, 고친 글꼴의 이름을 'Omok Sans'로 바꾼다(OFL 3조)."""
import subprocess, sys, pathlib
from fontTools.ttLib import TTFont
R = pathlib.Path(__file__).parent; D = pathlib.Path(sys.argv[1]); T = pathlib.Path('/tmp')
ks = ''.join(bytes([a, b]).decode('euc-kr') for a in range(0xb0, 0xc9) for b in range(0xa1, 0xff))
(T/'ks.txt').write_text(ks+''.join(map(chr, range(32, 127)))+'·…‘’“”×→←%~「」、。–—✓')
for n, f, name, st in (('r', 'ibmplexsanskr/IBMPlexSansKR-Regular.ttf', 'Omok Sans', 'Regular'), ('b', 'ibmplexsanskr/IBMPlexSansKR-SemiBold.ttf', 'Omok Sans', 'SemiBold'), ('h', 'hahmlet/Hahmlet[wght].ttf', 'Omok Serif', 'ExtraBold')):
    src = D/f
    if n == 'h': subprocess.run(['fonttools', 'varLib.instancer', src, 'wght=800', '-o', T/'h.ttf', '-q'], check=True); src = T/'h.ttf'
    subprocess.run(['pyftsubset', src, f'--text-file={T}/ks.txt', '--layout-features=kern,liga,tnum', '--no-hinting', f'--output-file={T}/{n}s.ttf'], check=True)
    t = TTFont(T/f'{n}s.ttf')
    for i, v in {1: name, 2: st, 3: f'{name} {st}', 4: f'{name} {st}', 6: name.replace(' ', '')+'-'+st, 16: name, 17: st}.items(): t['name'].setName(v, i, 3, 1, 0x409)
    for i in (1, 2, 3, 4, 6, 16, 17): t['name'].removeNames(i, 1)
    for r in list(t['name'].names):
        if r.nameID in (1, 2, 3, 4, 6, 16, 17) and r.langID != 0x409: t['name'].names.remove(r)
    t.flavor = 'woff2'; t.save(R/f'{n}.woff2'); print(n, (R/f'{n}.woff2').stat().st_size)

# 일본어와 중국어는 본문에 기기의 글꼴을 쓰고, 제목에 나오는 글자만 담는다
import json
L = json.loads((R.parent/'lang/lang.json').read_text())
for col, n, f, name in ((1, 'ja', 'shipporiminchob1/ShipporiMinchoB1-ExtraBold.ttf', 'Omok Mincho'), (2, 'zh', 'notoserifsc/NotoSerifSC[wght].ttf', 'Omok Song')):
    (T/'h.txt').write_text(''.join(sorted(set(''.join(v[col] for v in L.values() if len(v[col]) < 34)+''.join(map(chr, range(32, 127)))+'「」（）、。，！？：・“”…一二三四五六七八九十'))))
    src = D/f
    if '[' in f: subprocess.run(['fonttools', 'varLib.instancer', src, 'wght=900', '-o', T/'hh.ttf', '-q'], check=True); src = T/'hh.ttf'
    subprocess.run(['pyftsubset', src, f"--text-file={T/'h.txt'}", '--layout-features=kern', '--no-hinting', f'--output-file={T}/{n}s.ttf'], check=True)
    t = TTFont(T/f'{n}s.ttf')
    for r in list(t['name'].names):
        if r.nameID in (1, 2, 3, 4, 6, 16, 17): t['name'].names.remove(r)
    for i, v in {1: name, 2: 'Regular', 3: name, 4: name, 6: name.replace(' ', '')}.items(): t['name'].setName(v, i, 3, 1, 0x409)
    t.flavor = 'woff2'; t.save(R/f'{n}.woff2'); print(n, (R/f'{n}.woff2').stat().st_size)

#!/usr/bin/env python3
"""앱 아이콘: 쪽빛 모시 위의 조개 백돌과 주홍 '오'. docs/icon-*.png, 안드로이드 아이콘 두 겹, store/icon-512.png"""
import pathlib
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
R = pathlib.Path(__file__).parent; ROOT = R.parent
src = (R/'render_art.py').read_text().split('# ───────── 판')[0]     # 돌 굽는 부분만 가져와 줄이지 않고 쓴다
def big(kind, seed):
    n = {'__file__': str(R/'render_art.py')}; exec(compile(src.replace('(N, N), interpolation', '(M, M), interpolation'), 'art', 'exec'), n); return n['stone'](kind, seed)
N = 1024; shell = big('shell', 14)
# 뒤: 쪽빛 바탕, 가는 모시결, 판의 줄
b = np.zeros((N, N, 3), np.float32)+np.array([39, 80, 138], np.float32); y, x = np.mgrid[0:N, 0:N]
b += 16*np.exp(-(((x-330)/620)**2+((y-260)/560)**2))[..., None]-8; b += np.where(y % 8 < 3, 4, 0)[..., None]; b -= np.where(x % 8 < 3, 3, 0)[..., None]
back = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA'); d = ImageDraw.Draw(back)
for p in (152, 512, 872): d.line((p, 0, p, N), fill=(150, 180, 220, 255), width=9); d.line((0, p, N, p), fill=(150, 180, 220, 255), width=9)
def front(scale):
    f = Image.new('RGBA', (N, N)); r = 300*scale
    def put(s, cx, cy, r): q = int(r/82*208); t = s.resize((q, q), Image.LANCZOS); f.alpha_composite(t, (int(cx-q*100/208), int(cy-q*100/208)))
    put(shell, 512, 512, r)
    t = TTFont(ROOT/'fonts/h.woff2'); t.flavor = None; t.save('/tmp/h.ttf'); ft = ImageFont.truetype('/tmp/h.ttf', int(r*1.12)); g = ImageDraw.Draw(f); g.text((512, 512+r*.02), '오', font=ft, fill=(196, 50, 26, 255), anchor='mm'); return f
full = back.copy(); full.alpha_composite(front(1.18)); full = full.convert('RGB')
(ROOT/'store').mkdir(exist_ok=True)
for n in (192, 512): full.resize((n, n), Image.LANCZOS).save(ROOT/f'docs/icon-{n}.png')
full.resize((512, 512), Image.LANCZOS).save(ROOT/'store/icon-512.png')
m = ROOT/'android/app/src/main/res/mipmap-xxxhdpi'; m.mkdir(parents=True, exist_ok=True)
back.convert('RGB').resize((432, 432), Image.LANCZOS).save(m/'icon_back.png'); front(.93).resize((432, 432), Image.LANCZOS).save(m/'icon_front.png')

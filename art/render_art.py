#!/usr/bin/env python3
"""오목판과 돌 그림을 만든다. 결과: art.json (webp data URI). 줄과 화점은 화면에서 그린다.
  wood    비자나무 판, 오석 흑돌, 조개 백돌
  celadon 청자 상감 판, 흑유와 백자 돌"""
import base64, io, json, pathlib, numpy as np, cv2
from PIL import Image
OUT = pathlib.Path(__file__).parent
f32 = np.float32

def noise(h, w, fy, fx, oct=4, seed=0):
    r = np.random.default_rng(seed); o = np.zeros((h, w), f32); a = 1; t = 0
    for i in range(oct):
        g = r.random((max(2, int(fy*2**i))+3, max(2, int(fx*2**i))+3)).astype(f32)
        o += a*cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); t += a; a *= .5
    return o/t
def mix(a, b, t): t = np.asarray(t, f32); t = t[..., None] if t.ndim == 2 else t; return a*(1-t)+b*t
def col(h): return np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)], f32)**2.2
def srgb(a): return (np.clip(a, 0, 1)**(1/2.2)*255+.5).astype(np.uint8)
def uri(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=92); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def lit(H, light=(-.42, -.6, .68)):
    gy, gx = np.gradient(H); n = np.dstack([-gx, -gy, np.ones_like(H)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array(light, f32); L /= np.linalg.norm(L); hv = L+np.array([0, 0, 1]); hv /= np.linalg.norm(hv)
    return np.clip(n@L, 0, 1)/L[2], np.clip(n@hv, 0, 1)

# ───────── 돌 (208px 안에 반지름 82, 그림자 포함) ─────────
SS, N = 4, 208; M = N*SS; R = 82*SS; c0 = M/2-4*SS
yy, xx = np.mgrid[0:M, 0:M].astype(f32); X, Y = (xx-c0)/R, (yy-c0)/R; r = np.hypot(X, Y)
def stone(kind, seed):
    white = kind in ('shell', 'porcelain')
    # 렌즈꼴 돌: 가운데는 완만하고 가장자리에서 빠르게 꺾인다
    z = np.sqrt(np.clip(1-r**2, 0, 1)); k = .62+.38*np.clip(r, 0, 1)**4
    n = np.dstack([X*k, Y*k, np.maximum(z, .02)*.95+.05]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array([-.46, -.6, .66], f32); L /= np.linalg.norm(L)
    d = np.clip(n@L, 0, 1); hv = L+np.array([0, 0, 1]); hv /= np.linalg.norm(hv); s = np.clip(n@hv, 0, 1)
    rx, ry = 2*n[..., 2]*n[..., 0], 2*n[..., 2]*n[..., 1]      # 반사 방향: 왼쪽 위에 놓인 창
    win = np.clip((.20-abs(rx+.62))*9, 0, 1)*np.clip((.24-abs(ry+.70))*9, 0, 1); win = cv2.GaussianBlur(win, (0, 0), 2.2*SS)
    rim = np.clip(1-n[..., 2], 0, 1)**2.2; under = np.clip(n[..., 1]*.8+n[..., 0]*.5, 0, 1)**2
    rng = np.random.default_rng(seed); th = rng.uniform(-.5, .5); u = X*np.cos(th)+Y*np.sin(th); v = -X*np.sin(th)+Y*np.cos(th)
    if kind == 'shell':                                          # 조개: 한쪽을 중심으로 굽은 가는 결
        q = np.hypot(u*1.0+rng.uniform(-.2, .2), v*.8+rng.uniform(2.2, 3.4)); g = .5+.5*np.sin(q*rng.uniform(52, 66)+3*noise(M, M, 2, 2, 2, seed))
        fade = np.clip(.35+noise(M, M, 2, 2, 2, seed+9)*1.1, 0, 1)
        alb = mix(np.broadcast_to(col('#f7f4ea'), (M, M, 3)), np.broadcast_to(col('#d6d0bf'), (M, M, 3)), g**3*.55*fade)
        rgb = alb*(.50+.52*d)[..., None]+(.38*win+.22*s**40)[..., None]-(.17*rim)[..., None]*np.array([.8, .95, 1.1])+(.07*under)[..., None]*col('#ffe0a8')
    elif kind == 'porcelain':
        alb = np.broadcast_to(col('#eef3ee'), (M, M, 3))*(.985+.03*noise(M, M, 5, 5, 3, seed))[..., None]
        rgb = alb*(.50+.52*d)[..., None]+(.62*win+.35*s**90)[..., None]-(.20*rim)[..., None]*np.array([1.25, .85, .95])+(.08*under)[..., None]*col('#cfe6d8')
    elif kind == 'slate':
        alb = np.broadcast_to(col('#25272b'), (M, M, 3))*(.7+.6*noise(M, M, 90, 90, 2, seed))[..., None]
        rgb = alb*(.35+.9*d)[..., None]+(.17*cv2.GaussianBlur(win, (0, 0), 3*SS)+.16*s**14)[..., None]*np.array([.94, .98, 1.06])+(.07*under+.035*rim)[..., None]*col('#ffd9a0')
    else:                                                        # 흑유: 유리처럼 또렷한 반사, 가장자리는 갈색으로 얇아진다
        alb = mix(np.broadcast_to(col('#17130f'), (M, M, 3)), np.broadcast_to(col('#6b3a16'), (M, M, 3)), np.clip((r-.86)*6, 0, 1)*.8)
        rgb = alb*(.35+.9*d)[..., None]+(.70*win+.20*s**30)[..., None]*np.array([.95, 1, 1])+(.06*under)[..., None]*col('#bfe6d2')
    a = np.clip((1-r)*R/SS+.5, 0, 1)
    sh = lambda dx, dy, b, k: k*cv2.GaussianBlur((np.hypot(X-dx, Y-dy) < 1).astype(f32), (0, 0), b*SS)
    S = np.clip(sh(.07, .12, 6, .50)+sh(.02, .04, 1.8, .36), 0, .85)
    A = a+(1-a)*S; small = lambda t: cv2.resize(t.astype(f32), (N, N), interpolation=cv2.INTER_AREA)
    pre = small(np.clip(rgb, 0, 1)*a[..., None]+col('#1a0e04')*((1-a)*S)[..., None]); A = small(A)
    return Image.fromarray(np.dstack([srgb(pre/np.maximum(A, 1e-3)[..., None]), (A*255).astype(np.uint8)]), 'RGBA')

# ───────── 판 (단위 1000×1034, 아래 34는 옆면) ─────────
K = 1.5; W, Hh = int(1000*K), int(1034*K); T = 1000
y, x = np.mgrid[0:Hh, 0:W].astype(f32)/K
edge = np.minimum.reduce([x, 1000-x, y, T-y])
def finish(rgb, side):
    f = np.clip((y-T)/34, 0, 1); sd = side*(.92-.55*f)[..., None]*(1-.5*np.exp(-(y-T)/2.5))[..., None]; rgb = np.where((y >= T)[..., None], sd, rgb)
    r0 = 9; ax, ay = np.minimum(x, 1000-x), np.minimum(y, 1034-y)
    al = np.where((ax < r0) & (ay < r0), np.clip((r0-np.hypot(r0-ax, r0-ay))*K+.5, 0, 1), 1)
    return Image.fromarray(np.dstack([srgb(rgb), (al*255).astype(np.uint8)]), 'RGBA')
def kaya():
    # 곧은결: 폭이 조금씩 달라지는 나이테가 위아래로 흐른다
    warp = (noise(Hh, W, 1.2, 1.5, 3, 5)-.5)*46+(noise(Hh, W, 5, 3, 2, 6)-.5)*7
    u = (x+warp)/1000; dens = u*46+3.2*np.sin(u*7.1)+1.7*np.sin(u*17.3+1)
    ph = dens-np.floor(dens); ring = np.clip(ph**3.2*1.05, 0, 1)*np.clip((1-ph)*14, 0, 1)     # 천천히 짙어졌다가 뚝 끊긴다
    amp = .55+.75*noise(Hh, W, 1.5, 14, 2, 8)
    base = mix(np.broadcast_to(col('#e3b567'), (Hh, W, 3)), np.broadcast_to(col('#eec681'), (Hh, W, 3)), np.clip(noise(Hh, W, 2, 5, 3, 11)*1.6-.3, 0, 1))
    c = mix(base, np.broadcast_to(col('#b67a34'), (Hh, W, 3)), np.clip(ring*.5*amp, 0, 1))
    fib = noise(Hh, W, 9, W/4, 2, 13); pore = noise(Hh, W, Hh/34, W/2.4, 1, 15)
    c = c*(.93+.14*fib)[..., None]*(1-.16*np.clip((pore-.74)*6, 0, 1))[..., None]
    H = 7*(1-(1-np.clip(edge/7, 0, 1))**2)*K; d, s = lit(cv2.GaussianBlur(H, (0, 0), 1))
    glow = np.exp(-(((x-300)/620)**2+((y-230)/520)**2))
    rgb = c*(.50+.50*d)[..., None]*(.93+.13*glow)[..., None]+(.05*s**26*(edge < 9))[..., None]
    side = c*np.array([.72, .62, .5])
    return finish(rgb, side)
def celadon():
    r = np.random.default_rng(4)
    pool = noise(Hh, W, 2.5, 2.5, 4, 21); c = mix(np.broadcast_to(col('#7f9d86'), (Hh, W, 3)), np.broadcast_to(col('#a0b8a0'), (Hh, W, 3)), np.clip(pool*1.7-.35, 0, 1))
    # 빙렬: 보로노이 경계를 가는 금으로
    P = r.random((900, 2))*[1080, 1080]-40; wx, wy = x+(noise(Hh, W, 24, 24, 2, 3)-.5)*14, y+(noise(Hh, W, 24, 24, 2, 4)-.5)*14
    sub = cv2.Subdiv2D((-60, -60, 1200, 1200)); q = np.zeros((Hh, W), f32); d1 = np.full((Hh, W), 1e9, f32); d2 = d1.copy()
    for px, py in P:
        x0, x1, y0, y1 = [int(np.clip(v*K, 0, m)) for v, m in ((px-95, W), (px+95, W), (py-95, Hh), (py+95, Hh))]
        if x1 <= x0 or y1 <= y0: continue
        D = np.hypot(wx[y0:y1, x0:x1]-px, wy[y0:y1, x0:x1]-py); a, b = d1[y0:y1, x0:x1], d2[y0:y1, x0:x1]
        b[:] = np.where(D < a, a, np.minimum(b, D)); a[:] = np.minimum(a, D)
    crack = np.clip(1-(d2-d1)*.85, 0, 1)*np.clip(noise(Hh, W, 7, 7, 3, 31)*2.4-.65, 0, 1)
    c = mix(c, np.broadcast_to(col('#55705d'), (Hh, W, 3)), crack*.34)
    # 테두리 상감: 흰 흙과 붉은 흙으로 메운 뇌문 띠 (모서리에서 대칭)
    xs, ys = np.minimum(x, 1000-x), np.minimum(y, T-y); u = 6.4*(1000/ (6.4*156))              # 한 칸
    pat = np.array([[1,1,1,1,1,1,1,0],[1,0,0,0,0,0,1,0],[1,0,1,1,1,0,1,0],[1,0,1,0,0,0,1,0],[1,0,1,1,1,1,1,0]], f32)
    big = cv2.resize(np.tile(pat, (1, 30)), None, fx=24, fy=24, interpolation=cv2.INTER_NEAREST)
    def band(along, across):
        s = 2.35; i = (along/s).astype(f32)*24; j = (across/s).astype(f32)*24
        return cv2.remap(big, i, j, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    horiz = ys < xs; along = np.where(horiz, xs, ys); across = np.where(horiz, ys, xs)-13
    fret = cv2.GaussianBlur(band(along-13, across), (0, 0), .7)
    line = lambda at, w: np.clip((w-abs(edge-at))*K+.5, 0, 1)
    inl = np.maximum.reduce([fret, line(9.5, .7), line(28.5, .7)])*(y < T)
    c = mix(c, np.broadcast_to(col('#eef2e6'), (Hh, W, 3)), inl*.82); c = mix(c, np.broadcast_to(col('#3d2f26'), (Hh, W, 3)), line(31.6, .8)*.75)
    H = 9*(1-(1-np.clip(edge/9, 0, 1))**2)*K+pool*5; d, s = lit(cv2.GaussianBlur(H, (0, 0), 1.6))
    glow = np.exp(-(((x-280)/430)**2+((y-200)/330)**2)); thin = np.clip(1-edge/4, 0, 1)
    c = mix(c, np.broadcast_to(col('#b99a6a'), (Hh, W, 3)), thin*.55)                             # 모서리는 유약이 얇아 태토가 비친다
    rgb = c*(.52+.48*d)[..., None]+(.055*glow+.20*s**60*(edge < 12))[..., None]
    side = np.broadcast_to(col('#6f8d77'), (Hh, W, 3))*(.8+.4*noise(Hh, W, 3, 30, 3, 44))[..., None]
    return finish(rgb, side)

def granite():
    # 화강암: 흰 장석, 회색 석영, 검은 운모 알갱이를 다듬은 돌판
    r = np.random.default_rng(12); c = mix(np.broadcast_to(col('#8d9494'), (Hh, W, 3)), np.broadcast_to(col('#a7acaa'), (Hh, W, 3)), noise(Hh, W, 3, 3, 4, 51))
    g = noise(Hh, W, Hh/5, W/5, 3, 52); m = noise(Hh, W, Hh/4, W/4, 2, 53); f = noise(Hh, W, Hh/7, W/7, 2, 54)
    c = mix(c, np.broadcast_to(col('#c9ccc6'), (Hh, W, 3)), np.clip((g-.56)*7, 0, 1)*.55); c = mix(c, np.broadcast_to(col('#4b5153'), (Hh, W, 3)), np.clip((m-.66)*9, 0, 1)*.6)
    c = mix(c, np.broadcast_to(col('#b39f92'), (Hh, W, 3)), np.clip((f-.68)*8, 0, 1)*.35)
    H = 8*(1-(1-np.clip(edge/8, 0, 1))**2)*K; d, s = lit(cv2.GaussianBlur(H, (0, 0), 1.2)); glow = np.exp(-(((x-300)/620)**2+((y-230)/520)**2))
    return finish(c*(.52+.48*d)[..., None]*(.93+.12*glow)[..., None]+(.05*s**30*(edge < 10))[..., None], c*np.array([.66, .68, .70]))

art = {'wood': {'board': uri(kaya(), 82), 'b': [uri(stone('slate', 1), 88), uri(stone('slate', 2), 88)], 'w': [uri(stone('shell', s), 88) for s in (11, 12, 13, 14, 15)]},
       'celadon': {'board': uri(celadon(), 82), 'b': [uri(stone('iron', 1), 88)], 'w': [uri(stone('porcelain', s), 88) for s in (3, 4)]},
       'granite': {'board': uri(granite(), 40), 'b': 'wood', 'w': 'wood'}}                 # 돌은 나무판과 같은 것을 쓴다
(OUT/'art.json').write_text(json.dumps(art))
for k, v in art.items():
    v = {**v, **{q: art[v[q]][q] for q in 'bw' if isinstance(v[q], str)}}
    print(k, len(v['board'])//1024, sum(map(len, v['b']+v['w']))//1024, 'KB')
    dec = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
    b = dec(v['board'])
    for i, s in enumerate(v['b']+v['w']): p = dec(s).resize((96, 96), Image.LANCZOS); b.alpha_composite(p, (200+i*130, 300)); b.alpha_composite(dec(s), (120+i*200, 700))
    b.save(OUT/f'preview-{k}.png')

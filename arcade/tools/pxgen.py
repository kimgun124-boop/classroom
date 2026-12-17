"""🧩 노노그램 · 🎨 픽셀아트 그림 창고 만들기 (한 번만 돌리면 돼요)
   Noto Color Emoji(SIL OFL 1.1 / 그림 Apache 2.0, Google)를 30×30칸 · 64색 도트 그림으로 줄여 arcade/pxdata.js 로 저장해요.
   ⚠️ 그림 순서가 곧 번호예요(아이들이 푼 기록이 번호로 저장돼요). 새 그림은 pxlist.txt 줄 '맨 끝'이 아니라 '새 분류 줄'로 파일 끝에 더해요."""
import re, sys, os, json
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__))
PAL = """#14121f #2f2d3d #54526b #85849c #b3b3c8 #dcdcea #ffffff #5c1022 #a01c30 #e03a3e #ff7a70 #ffb8ad #8a3a10 #d9601a #ff922b #ffbe6b
#a87708 #e6ac13 #ffd93b #fff0a0 #4f7a14 #83b81e #b8e04a #0f4a2c #1f7f3f #37b24d #78d67f #c3f2c0 #0c5460 #12908f #35c9b7 #a5efe2
#1b5e92 #2c94d6 #5cc0f5 #b4e4ff #14215c #2340a8 #3f6be8 #8aa8ff #3a1a6b #6a35b5 #9a62e8 #cbaaff #7a1550 #c4307f #f562a8 #ffadd2
#3a2114 #633b20 #8f5a33 #ba8050 #dba878 #f3cfa5 #ffe6cf #0b1030 #232c56 #3c4a80 #0a3350 #7d9a94 #a35b5b #fff8e4 #6b6a2e""".split()
assert len(PAL) == 63
AB = ".ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#%()*+,-:;"   # 0 = 빈칸
assert len(AB) == 64+0 and len(set(AB)) == 64, len(AB)
rgb = np.array([[int(c[i:i+2], 16) for i in (1, 3, 5)] for c in PAL], np.uint8)
lab = lambda a: cv2.cvtColor((np.asarray(a, np.float32)/255).reshape(1, -1, 3), cv2.COLOR_RGB2LAB).reshape(-1, 3)
PL = lab(rgb); N = 30
font = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
def one(ch):
    im = Image.new("RGBA", (180, 180)); ImageDraw.Draw(im).text((20, 20), ch, font=font, embedded_color=True)
    a = np.array(im); ys, xs = np.where(a[..., 3] > 60)
    if len(xs) < 80: return None
    a = a[ys.min():ys.max()+1, xs.min():xs.max()+1].astype(np.float32); h, w = a.shape[:2]; s = max(h, w)
    if h > w and 0: pass
    c = np.zeros((s, s, 4), np.float32); oy, ox = (s-h), (s-w)//2; c[oy:oy+h, ox:ox+w] = a
    c[..., :3] *= c[..., 3:]/255
    d = cv2.resize(c, (N, N), interpolation=cv2.INTER_AREA); al = d[..., 3]; m = al > 118
    col = d[..., :3]/np.maximum(al[..., None], 1)*255
    L = lab(np.clip(col[m], 0, 255)); k = min(10, len(np.unique(np.round(L/6), axis=0)))
    cv2.setRNGSeed(7); _, lb, ce = cv2.kmeans(L.astype(np.float32), k, None, (3, 40, .2), 4, cv2.KMEANS_PP_CENTERS)
    W = np.array([.8, 1.15, 1.15]); pi = np.argmin((((ce[:, None]-PL[None])*W)**2).sum(-1), 1)
    o = np.zeros((N, N), int); o[m] = pi[lb[:, 0]] + 1; return o
def enc(o):
    s = "".join(AB[v] for v in o.ravel()); return re.sub(r"(.)\1+", lambda m: m.group(1) + str(len(m.group(0))), s)
cats, seen, bad, sheet = [], set(), [], []
for line in open(os.path.join(H, "pxlist.txt"), encoding="utf-8"):
    cn, rest = line.rstrip("\n").split("|"); L = []
    for t in rest.split():
        i = re.search(r"[가-힣]", t).start(); ch, nm = t[:i], t[i:]
        if ch in seen: continue
        seen.add(ch); o = one(ch)
        if o is None: bad.append(t); continue
        L.append([nm, ch, enc(o)]); sheet.append(o)
    cats.append([cn, L])
n = sum(len(c[1]) for c in cats); print(n, "그림", [(c[0], len(c[1])) for c in cats], "없음:", bad)
js = "/* 🖼️ 픽셀 그림 창고 — arcade/tools/pxgen.py 가 만들어요 (직접 고치지 않아요)\n   원본 그림: Noto Color Emoji © Google (SIL OFL 1.1 · Apache 2.0)를 30×30칸 도트로 바꾼 것 · 그림 순서를 바꾸지 않아요 */\nconst PXPAL = " + json.dumps(PAL) + ";\nconst PXAB = " + json.dumps(AB) + ";\nconst PXCAT = [\n" + ",\n".join("[" + json.dumps(c[0], ensure_ascii=False) + ', "' + "|".join(f"{a}~{b}~{d}" for a, b, d in c[1]) + '"]' for c in cats) + "];\n"
open(os.path.join(H, "..", "pxdata.js"), "w", encoding="utf-8").write(js); print(len(js.encode())//1024, "KB")
if len(sys.argv) > 1:
    R = 30; rows = -(-len(sheet)//R); big = np.full((rows*34, R*34, 3), 60, np.uint8); P = np.vstack([[60, 60, 60], rgb])
    for i, o in enumerate(sheet): y, x = divmod(i, R); big[y*34+2:y*34+32, x*34+2:x*34+32] = P[o]
    Image.fromarray(big).resize((R*34*2, rows*34*2), 0).save(sys.argv[1])

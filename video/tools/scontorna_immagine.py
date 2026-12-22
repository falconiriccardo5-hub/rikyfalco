# Scontorno di un'immagine + ombra lunga diagonale. Uso: scontorna_immagine.py birefnet.onnx in.png out.webp [larghezza_max] [bianco]
# 'intero': non rifila i bordi (pose della stessa persona da sovrapporre)
# 'bianco': tiene anche gli oggetti (es. il divano) togliendo solo il fondo bianco collegato ai bordi
import sys, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
m, src, out = sys.argv[1:4]; mw = int(sys.argv[4]) if len(sys.argv) > 4 else 1100
im = Image.open(src).convert('RGB'); W, H = im.size
x = (np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255 - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
o = ort.SessionOptions(); o.intra_op_num_threads = 4
s = ort.InferenceSession(m, o, providers=['CPUExecutionProvider'])
y = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype(np.float32)})[-1][0, 0]
y = 1 / (1 + np.exp(-y)); y = np.clip((y - 0.04) / 0.92, 0, 1)
a = np.asarray(Image.fromarray((y * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS), np.float32) / 255
rgb = np.asarray(im, np.float32) / 255
if 'bianco' in sys.argv:
    import cv2
    g = np.asarray(im).min(2).copy(); mk = np.zeros((H + 2, W + 2), np.uint8); lib = (g > 226).astype(np.uint8)
    n_, lab = cv2.connectedComponents(lib); bordo = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); fuori = np.isin(lab, bordo[bordo > 0]).astype(np.uint8)
    dentro = cv2.erode(cv2.morphologyEx(1 - fuori, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), np.ones((3, 3), np.uint8)).astype(np.float32)
    scuro = np.clip((234 - cv2.GaussianBlur(np.asarray(im).min(2), (5, 5), 0).astype(np.float32)) / 14, 0, 1)  # niente aloni chiari fuori dalla persona
    g3 = np.asarray(im).astype(np.float32); neutro = (g3.max(2) - g3.min(2)) < 26  # ombra a terra: via (la rifacciamo noi)
    ys0 = np.where(dentro.max(1) > 0)[0]; suolo = int(ys0[0] + 0.735 * (ys0[-1] - ys0[0])); scuro[suolo:][neutro[suolo:]] = 0
    a = np.maximum(a, cv2.GaussianBlur(dentro, (5, 5), 0) * scuro)
# toglie l'alone bianco dai bordi (il fondo era bianco)
fg = np.clip((rgb - (1 - a[..., None])) / np.maximum(a[..., None], 0.08), 0, 1); rgb = np.where(a[..., None] < 0.98, fg, rgb)
pad = int(H * 0.16); A = np.zeros((H + pad, W + pad), np.float32); A[:H, :W] = a
sh = np.zeros_like(A); n = 26
for k in range(1, n + 1):
    d = int(pad * 0.75 * k / n); q = np.zeros_like(A); q[d:, d:] = A[:A.shape[0] - d or None, :A.shape[1] - d or None] if d else A
    sh = np.maximum(sh, q * (1 - k / (n + 1)) ** 1.4)
sh = np.asarray(Image.fromarray((sh * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(H * 0.014)), np.float32) / 255 * 0.42
C = np.zeros((*A.shape, 3), np.float32); C[:H, :W] = rgb
al = A + sh * (1 - A); col = (C * A[..., None] + np.array([0.10, 0.06, 0.22]) * (sh * (1 - A))[..., None]) / np.maximum(al[..., None], 1e-4)
r = Image.fromarray((np.dstack([col, al]).clip(0, 1) * 255).astype(np.uint8), 'RGBA')
ys, xs = np.where(al > 0.02); b = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
if 'intero' in sys.argv: b = (0, 0, r.width, r.height)  # quadro intero: pose diverse restano allineate
r = r.crop(b)
ys2, xs2 = np.where(a > 0.5)
if r.width > mw: r = r.resize((mw, round(r.height * mw / r.width)), Image.LANCZOS)
k = r.width / (b[2] - b[0]); r.save(out, quality=92, method=5)
print(out, r.size, 'soggetto', [round((v - o) * k) for v, o in ((xs2.min(), b[0]), (ys2.min(), b[1]), (xs2.max(), b[0]), (ys2.max(), b[1]))])

# Melhora as fotos das sacolas recortadas do Instagram: tira chuvisco, centraliza a
# sacola com respiro em volta (formato 3:4) e aumenta a nitidez.
# Também prepara a foto real da sacola da TF Solutions.
# Uso: python3 preparar-fotos.py   (precisa de numpy e opencv)
import os
import numpy as np, cv2

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "assets", "sacolas")
src = cv2.imread(os.path.join(BASE, "print-instagram.jpeg"))

TILES = {  # x1, y1, x2, y2 no print
    "promo-atacado": (2, 968, 243, 1291),
    "rd-iphone": (249, 968, 490, 1291),
    "landsphone": (496, 968, 737, 1291),
    "ravena-parfum": (2, 1298, 243, 1600),
    "iphonize": (249, 1298, 490, 1600),
    "tk-cell": (496, 1298, 737, 1600),
}
CENTRALIZAR = {"landsphone", "ravena-parfum", "iphonize"}   # fundo claro: dá para dar respiro
ESC = 3
LARG, ALT = 750, 1000


def nitidez(img):
    img = cv2.fastNlMeansDenoisingColored(img, None, 4, 4, 7, 21)          # tira o chuvisco do JPEG
    img = cv2.resize(img, None, fx=ESC, fy=ESC, interpolation=cv2.INTER_LANCZOS4)
    borrada = cv2.GaussianBlur(img, (0, 0), 1.6)
    return cv2.addWeighted(img, 1.7, borrada, -0.7, 0)                       # máscara de nitidez


def fundo_de(img):
    h, w = img.shape[:2]
    cantos = np.concatenate([img[:12, :12].reshape(-1, 3), img[:12, -12:].reshape(-1, 3),
                             img[-12:, :12].reshape(-1, 3), img[-12:, -12:].reshape(-1, 3)])
    return np.median(cantos, axis=0)


def centralizar(img):
    h, w = img.shape[:2]
    fundo = fundo_de(img)
    dist = np.linalg.norm(img.astype(np.float32) - fundo, axis=2)
    m = (dist > 38).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    ys, xs = np.where(m > 0)
    x1, x2 = np.percentile(xs, [1, 99]).astype(int)
    y1, y2 = np.percentile(ys, [1, 99]).astype(int)
    bw, bh = x2 - x1, y2 - y1
    # quadro 3:4 com a sacola ocupando ~80% e centralizada
    alt = int(max(bh / .8, bw / .8 * 4 / 3)); larg = int(alt * 3 / 4)
    cx, cy = (x1 + x2) // 2, (y1 + y2) // 2
    tela = np.empty((alt, larg, 3), np.float32); tela[:] = fundo
    # leve degradê no fundo, como luz de estúdio
    grad = np.linspace(1.03, .97, alt)[:, None, None]
    tela = np.clip(tela * grad, 0, 255)
    ox, oy = larg // 2 - cx, alt // 2 - cy
    # cola a foto com borda suave para não aparecer emenda
    alfa = np.zeros((h, w), np.float32)
    alfa[6:-6, 6:-6] = 1
    alfa = cv2.GaussianBlur(alfa, (0, 0), 6)[..., None]
    for yy in range(h):
        ty = yy + oy
        if 0 <= ty < alt:
            xa, xb = max(0, -ox), min(w, larg - ox)
            if xa < xb:
                tela[ty, xa + ox:xb + ox] = img[yy, xa:xb] * alfa[yy, xa:xb] + tela[ty, xa + ox:xb + ox] * (1 - alfa[yy, xa:xb])
    return tela.astype(np.uint8)


for nome, (x1, y1, x2, y2) in TILES.items():
    img = src[y1:y2, x1:x2].copy()
    if nome == "iphonize":   # tira o ícone de "várias fotos" do Instagram no canto
        mk = np.zeros(img.shape[:2], np.uint8); mk[2:48, 182:242] = 255
        img = cv2.inpaint(img, mk, 6, cv2.INPAINT_TELEA)
    img = nitidez(img)
    if nome in CENTRALIZAR:
        img = centralizar(img)
    img = cv2.resize(img, (LARG, int(LARG * img.shape[0] / img.shape[1])), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT, nome + ".jpg"), img, [cv2.IMWRITE_JPEG_QUALITY, 86])

# Foto real da sacola da TF Solutions (enviada pela Talita)
tf = [f for f in os.listdir(BASE) if f.startswith("WhatsApp Image TF")]
if tf:
    img = cv2.imread(os.path.join(BASE, tf[0]))
    img = cv2.resize(img, (LARG, int(LARG * img.shape[0] / img.shape[1])), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT, "tf-solutions.jpg"), img, [cv2.IMWRITE_JPEG_QUALITY, 86])
print("fotos prontas")

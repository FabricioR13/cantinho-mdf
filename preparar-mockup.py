# Gera a base fotográfica da simulação (mockup) a partir de uma foto real de sacola branca
# Uso: python3 preparar-mockup.py   (precisa de numpy e opencv)
# Saída: assets/mockup/luz.jpg (luz e sombra da foto), corpo.png (onde é sacola), alca.png (alças)
import os, json
import numpy as np, cv2

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "assets", "mockup")
os.makedirs(OUT, exist_ok=True)

ESC = 3
foto = cv2.imread(os.path.join(BASE, "print-instagram.jpeg"))[966:1293, 494:739]
foto = cv2.resize(foto, None, fx=ESC, fy=ESC, interpolation=cv2.INTER_LANCZOS4)
H, W = foto.shape[:2]
cinza = cv2.cvtColor(foto, cv2.COLOR_BGR2GRAY).astype(np.float32)
hsv = cv2.cvtColor(foto, cv2.COLOR_BGR2HSV)

# Geometria da sacola na foto (pixels da imagem ampliada)
FRENTE = [(38, 152), (603, 115), (603, 918), (38, 915)]   # sup-esq, sup-dir, inf-dir, inf-esq
LADO = [(603, 115), (706, 135), (706, 795), (603, 920)]
ALCAS = (95, 100, 470, 215)                               # x1, y1, x2, y2 da área das alças

def mascara(pol):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.array(pol, np.int32)], 255)
    return m

m_frente, m_lado = mascara(FRENTE), mascara(LADO[:3] + [(650, 887), (603, 922)])

# Alças: pixels escuros na área das alças
m_alca = np.zeros((H, W), np.uint8)
x1, y1, x2, y2 = ALCAS
area = cinza[y1:y2, x1:x2]
m_alca[y1:y2, x1:x2] = (area < 150).astype(np.uint8) * 255
m_alca = cv2.morphologyEx(m_alca, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))

# ── Frente: apagar o logo antigo e as alças (inpaint) e suavizar, sobrando só a luz do papel
sujo = ((cinza < 222) | (hsv[..., 1] > 35)).astype(np.uint8) * 255
sujo = cv2.bitwise_and(sujo, m_frente)
sujo = cv2.dilate(sujo, np.ones((9, 9), np.uint8))
sujo = cv2.bitwise_or(sujo, cv2.dilate(m_alca, np.ones((13, 13), np.uint8)))
frente_limpa = cv2.inpaint(foto, sujo, 12, cv2.INPAINT_TELEA)
g_frente = cv2.cvtColor(frente_limpa, cv2.COLOR_BGR2GRAY).astype(np.float32)

def suavizar_dentro(img, m, k):
    mf = (m > 0).astype(np.float32)
    num = cv2.GaussianBlur(img * mf, (0, 0), k)
    den = cv2.GaussianBlur(mf, (0, 0), k) + 1e-6
    return num / den

luz_frente = suavizar_dentro(g_frente, m_frente, 20)
luz_frente = luz_frente / np.percentile(luz_frente[m_frente > 0], 97)   # 1.0 = papel mais claro

# ── Lateral (sanfona): luz desenhada, mais escura que a frente, com o vinco no meio
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
(ax, ay), (bx, by), (cx, cy), (dx, dy) = LADO
u = np.clip((xx - ax) / (bx - ax), 0, 1)                      # 0 = junto da frente, 1 = fundo
topo = ay + (by - ay) * u; base = dy + (cy - dy) * u
v = np.clip((yy - topo) / np.maximum(base - topo, 1), 0, 1)     # 0 = topo, 1 = base
luz_lado = .86 - .1 * u - .06 * v
vinco = np.exp(-((u - .5) / .05) ** 2)
luz_lado = luz_lado + .05 * vinco * (u < .5) - .07 * vinco * (u >= .5)
luz_lado = luz_lado - .08 * np.exp(-((u - 0) / .04) ** 2)       # sombra no canto com a frente

# ── Imagem de luz e sombra (o que a página multiplica pela cor da sacola)
resto = cv2.dilate(cv2.bitwise_or(m_alca, ((hsv[..., 1] > 50) * 255).astype(np.uint8)), np.ones((13, 13), np.uint8))
fundo = cv2.cvtColor(cv2.inpaint(foto, resto, 12, cv2.INPAINT_TELEA), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
luz = fundo.copy()
luz[m_frente > 0] = luz_frente[m_frente > 0]
luz[m_lado > 0] = luz_lado[m_lado > 0]
# borda suave entre as partes
borda = cv2.GaussianBlur(((m_frente > 0) | (m_lado > 0)).astype(np.float32), (0, 0), 1.2)
luz = luz * borda + fundo * (1 - borda)
sombra = np.clip(luz * 255, 0, 255).astype(np.uint8)

# marca de onde é sacola (canal alfa) para pintar só ali
alfa = np.zeros((H, W), np.uint8)
alfa[m_frente > 0] = 255
alfa[m_lado > 0] = 255
alfa = cv2.GaussianBlur(alfa, (0, 0), .8)
cv2.imwrite(os.path.join(OUT, "luz.jpg"), sombra, [cv2.IMWRITE_JPEG_QUALITY, 92])
branco = np.full((H, W), 255, np.uint8)
cv2.imwrite(os.path.join(OUT, "corpo.png"), np.dstack([branco, branco, branco, alfa]))

# ── Alças em escala de cinza com transparência (a página recolore)
alca_a = cv2.GaussianBlur(m_alca, (0, 0), .9)
g = cinza.copy()
g = (g - g[m_alca > 0].min()) / max(1, (np.percentile(g[m_alca > 0], 98) - g[m_alca > 0].min())) * 255
g = np.clip(g, 0, 255).astype(np.uint8)
alca = np.dstack([g, g, g, alca_a])[y1 - 5:y2 + 5, x1 - 5:x2 + 5]
cv2.imwrite(os.path.join(OUT, "alca.png"), alca)

geo = {"largura": W, "altura": H, "frente": FRENTE, "lado": LADO, "alca": [x1 - 5, y1 - 5]}
with open(os.path.join(OUT, "geometria.json"), "w") as f:
    json.dump(geo, f)
print("mockup pronto", W, H)

# ── Tudo embutido num .js (assim funciona até abrindo o arquivo direto no computador)
import base64
def uri(nome, tipo):
    with open(os.path.join(OUT, nome), "rb") as f:
        return f"data:{tipo};base64," + base64.b64encode(f.read()).decode()
dados = {
    "luz": uri("luz.jpg", "image/jpeg"),
    "corpo": uri("corpo.png", "image/png"),
    "alca": uri("alca.png", "image/png"),
    "marca": "data:image/png;base64," + base64.b64encode(open(os.path.join(BASE, "assets", "marca-dagua.png"), "rb").read()).decode(),
}
with open(os.path.join(OUT, "imagens.js"), "w") as f:
    f.write("// Gerado por preparar-mockup.py — não editar à mão\n")
    f.write("const MOCKUP_GEO = " + json.dumps(geo) + ";\n")
    f.write("const MOCKUP_IMG = " + json.dumps(dados) + ";\n")
print("imagens.js pronto")

# Gera as imagens do catálogo a partir do print do Instagram (print-instagram.jpeg)
# Uso: python3 preparar-imagens.py
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

BASE = os.path.dirname(os.path.abspath(__file__))
src = Image.open(os.path.join(BASE, "print-instagram.jpeg")).convert("RGB")
A = os.path.join(BASE, "assets")
os.makedirs(os.path.join(A, "sacolas"), exist_ok=True)

# Fotos das sacolas (grade do Instagram)
tiles = {
    "promo-atacado": (2, 968, 243, 1291),
    "rd-iphone": (249, 968, 490, 1291),
    "landsphone": (496, 968, 737, 1291),
    "ravena-parfum": (2, 1298, 243, 1600),
    "iphonize": (249, 1298, 490, 1600),
    "tk-cell": (496, 1298, 737, 1600),
}
for nome, box in tiles.items():
    im = src.crop(box)
    w, h = im.size
    im = im.resize((w * 2, h * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=60))
    im.save(os.path.join(A, "sacolas", nome + ".jpg"), quality=88)

# Logo redondo (foto de perfil)
cx, cy, r = 112, 293, 79
logo = src.crop((cx - r, cy - r, cx + r, cy + r)).resize((480, 480), Image.LANCZOS)
logo = logo.filter(ImageFilter.UnsharpMask(radius=1.5, percent=70))
mask = Image.new("L", (480 * 4, 480 * 4), 0)
ImageDraw.Draw(mask).ellipse((0, 0, 480 * 4 - 1, 480 * 4 - 1), fill=255)
mask = mask.resize((480, 480), Image.LANCZOS)
logo_rgba = logo.convert("RGBA"); logo_rgba.putalpha(mask)
logo_rgba.save(os.path.join(A, "logo.png"))
logo_rgba.resize((64, 64), Image.LANCZOS).save(os.path.join(A, "favicon.png"))

# Ícones do app do painel (logo em fundo branco)
for tam, nome in [(192, "icone-192.png"), (512, "icone-512.png"), (180, "apple-touch-icon.png")]:
    fundo = Image.new("RGB", (tam, tam), "white")
    l = logo_rgba.resize((int(tam * .84), int(tam * .84)), Image.LANCZOS)
    fundo.paste(l, ((tam - l.width) // 2, (tam - l.height) // 2), l)
    fundo.save(os.path.join(A, nome))

# Prévia do link no WhatsApp (1200x630, logo no centro)
og = Image.new("RGB", (1200, 630), (246, 242, 236))
d = ImageDraw.Draw(og)
d.rectangle((0, 0, 1200, 10), fill=(107, 74, 50))
l = logo_rgba.resize((330, 330), Image.LANCZOS)
og.paste(l, (435, 70), l)
def fonte(t):
    for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "C:/Windows/Fonts/arialbd.ttf"]:
        if os.path.exists(f): return ImageFont.truetype(f, t)
    return ImageFont.load_default()
for txt, y, t, cor in [("Sacolas personalizadas com a sua marca", 440, 44, (43, 38, 34)),
                       ("Simule a sua sacola  •  Pedido mínimo de 10 unidades", 510, 28, (122, 111, 102))]:
    f = fonte(t); w = d.textlength(txt, font=f)
    d.text(((1200 - w) / 2, y), txt, font=f, fill=cor)
og.save(os.path.join(A, "og-cantinho.jpg"), quality=88)
print("imagens prontas")

# Marca d'água em alto relevo (logo em relevo sobre cinza neutro 128)
mw = logo.convert("L").resize((360, 360), Image.LANCZOS)
from PIL import ImageOps, ImageEnhance
mw = ImageEnhance.Contrast(ImageOps.autocontrast(mw)).enhance(1.6)
rel = mw.filter(ImageFilter.EMBOSS).filter(ImageFilter.SMOOTH)
rel = rel.point(lambda v: max(0, min(255, int(128 + (v - 128) * 2.6))))
borda = Image.new("L", (360, 360), 0)
ImageDraw.Draw(borda).ellipse((6, 6, 353, 353), fill=255)
borda = borda.filter(ImageFilter.GaussianBlur(2))
fundo = Image.new("L", (360, 360), 128)
fundo.paste(rel, (0, 0), borda)
anel = Image.new("L", (360, 360), 128)
d2 = ImageDraw.Draw(anel)
d2.ellipse((4, 4, 355, 355), outline=200, width=3)
d2.ellipse((8, 8, 351, 351), outline=60, width=2)
final = Image.composite(anel, fundo, anel.point(lambda v: 255 if v != 128 else 0))
final.save(os.path.join(A, "marca-dagua.png"))
print("marca d'água pronta")

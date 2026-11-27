"""
Genera mockup dai poster del portfolio.
Uso:  python3 genera_mockup.py
Serve:  pip install pillow numpy
Legge i poster da ./assets e scrive i mockup in ./mockup_out
Per cambiare poster o scene modifica la lista LAVORI in fondo.
"""
import os
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance

W, H = 1800, 1100
QUI = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(QUI, "assets")
OUT = os.path.join(QUI, "mockup_out")
os.makedirs(OUT, exist_ok=True)

FONT_DIR = "/usr/share/fonts/truetype/dejavu/"
def font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    try:
        return ImageFont.truetype(FONT_DIR + name, size)
    except OSError:
        return ImageFont.load_default()

# ---------------------------------------------------------------- utilità
def vgrad(w, h, top, bot):
    t = np.linspace(0, 1, h)[:, None, None]
    a = np.array(top, float)[None, None, :] * (1 - t) + np.array(bot, float)[None, None, :] * t
    return Image.fromarray(np.repeat(a, w, axis=1).astype("uint8"), "RGB")

def radiale(w, h, cx, cy, r, forza, potenza=1.6):
    y, x = np.mgrid[0:h, 0:w]
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / r
    m = np.clip(1 - d, 0, 1) ** potenza * forza
    return Image.fromarray((m * 255).astype("uint8"), "L")

def grana(img, quantita=2.5):
    a = np.array(img).astype("float32")
    a += np.random.normal(0, quantita, a.shape[:2])[:, :, None]
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8"))

def vignetta(img, forza=0.28):
    w, h = img.size
    inv = radiale(w, h, w / 2, h / 2, max(w, h) * 0.78, 1.0, 1.2)
    scuro = Image.new("RGB", img.size, (0, 0, 0))
    mask = inv.point(lambda v: int((255 - v) * forza))
    img.paste(scuro, (0, 0), mask)
    return img

def ombra(base, box, sfocatura, off, opacita):
    x0, y0, x1, y1 = box
    m = Image.new("L", base.size, 0)
    ImageDraw.Draw(m).rectangle((x0 + off[0], y0 + off[1], x1 + off[0], y1 + off[1]), fill=int(255 * opacita))
    m = m.filter(ImageFilter.GaussianBlur(sfocatura))
    base.paste(Image.new("RGB", base.size, (0, 0, 0)), (0, 0), m)

def riflesso_vetro(w, h, forza=0.10):
    y, x = np.mgrid[0:h, 0:w]
    t = (x / w * 0.7 + y / h * 0.3)
    banda = np.clip(1 - np.abs(t - 0.38) / 0.22, 0, 1) ** 1.5 * forza
    return Image.fromarray((banda * 255).astype("uint8"), "L")

def a_capo(d, testo, f, larghezza):
    righe, riga = [], ""
    for parola in testo.split():
        prova = (riga + " " + parola).strip()
        if d.textlength(prova, font=f) <= larghezza:
            riga = prova
        else:
            righe.append(riga)
            riga = parola
    righe.append(riga)
    return righe

# ---------------------------------------------------------------- scena 1: galleria
def galleria(poster, titolo, sottotitolo):
    img = vgrad(W, H, (238, 239, 241), (214, 216, 220))
    pavimento = 905
    img.paste(vgrad(W, H - pavimento, (150, 152, 157), (100, 102, 108)), (0, pavimento))
    d = ImageDraw.Draw(img)
    d.rectangle((0, pavimento - 26, W, pavimento), fill=(245, 245, 246))
    d.line((0, pavimento - 26, W, pavimento - 26), fill=(206, 207, 210), width=2)
    d.line((0, pavimento, W, pavimento), fill=(120, 122, 128), width=2)

    cx = int(W * 0.44)
    img.paste(Image.new("RGB", (W, H), (255, 255, 255)), (0, 0), radiale(W, H, cx, 440, 950, 0.22))

    ph = 640
    pw = int(ph * poster.width / poster.height)
    passepartout, cornice = 36, 14
    fw, fh = pw + 2 * (passepartout + cornice), ph + 2 * (passepartout + cornice)
    x0, y0 = cx - fw // 2, 100
    box = (x0, y0, x0 + fw, y0 + fh)

    ombra(img, box, 34, (16, 30), 0.30)
    ombra(img, box, 5, (3, 6), 0.38)

    d = ImageDraw.Draw(img)
    d.rectangle(box, fill=(24, 24, 26))
    m0 = cornice
    d.rectangle((x0 + m0, y0 + m0, x0 + fw - m0, y0 + fh - m0), fill=(246, 246, 244))
    px, py = x0 + cornice + passepartout, y0 + cornice + passepartout
    d.rectangle((px - 2, py - 2, px + pw + 1, py + ph + 1), fill=(196, 196, 194))
    img.paste(poster.resize((pw, ph), Image.LANCZOS), (px, py))
    img.paste(Image.new("RGB", (fw, fh), (255, 255, 255)), (x0, y0), riflesso_vetro(fw, fh))

    # cartellino accanto all'opera
    cw, ch = 210, 92
    cx0, cy0 = x0 + fw + 70, 520
    ombra(img, (cx0, cy0, cx0 + cw, cy0 + ch), 8, (2, 5), 0.20)
    d = ImageDraw.Draw(img)
    d.rectangle((cx0, cy0, cx0 + cw, cy0 + ch), fill=(250, 250, 249))
    d.text((cx0 + 16, cy0 + 16), titolo, font=font(16, True), fill=(30, 30, 33))
    d.text((cx0 + 16, cy0 + 46), sottotitolo, font=font(13), fill=(110, 112, 118))

    return grana(vignetta(img))

# ---------------------------------------------------------------- scena 2: totem urbano
def disegna_totem(poster, tw=430, S=2):
    dw = tw - 60
    dh = int(dw * poster.height / poster.width)
    testa, piede, pad = 46, 150, 24
    th = testa + dh + 24 + 18 + piede
    cw, ch = tw + 2 * pad, th + 44 + 2 * pad
    L = Image.new("RGBA", (cw * S, ch * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)

    d.rounded_rectangle((pad * S, pad * S, (pad + tw) * S, (pad + th) * S), radius=22 * S,
                        fill=(40, 43, 51, 255), outline=(80, 85, 96, 255), width=3 * S)
    d.rounded_rectangle(((pad + tw // 2 - 40) * S, (pad + 18) * S, (pad + tw // 2 + 40) * S, (pad + 24) * S),
                        radius=3 * S, fill=(118, 126, 143, 255))
    d.rounded_rectangle(((pad + 18) * S, (pad + testa) * S, (pad + tw - 18) * S, (pad + testa + dh + 24) * S),
                        radius=8 * S, fill=(8, 8, 10, 255))

    p = poster.resize((dw * S, dh * S), Image.LANCZOS)
    p = ImageEnhance.Brightness(p).enhance(1.10)
    L.paste(p, ((pad + 30) * S, (pad + testa + 12) * S))
    sheen = riflesso_vetro(dw * S, dh * S, 0.14)
    L.paste(Image.new("RGB", p.size, (255, 255, 255)), ((pad + 30) * S, (pad + testa + 12) * S), sheen)

    vy = pad + testa + dh + 24 + 34
    for i in range(6):
        y = vy + i * 14
        d.rounded_rectangle(((pad + 60) * S, y * S, (pad + tw - 60) * S, (y + 4) * S), radius=2 * S, fill=(26, 28, 34, 255))
    d.rectangle(((pad + tw // 2 - 70) * S, (pad + th) * S, (pad + tw // 2 + 70) * S, (pad + th + 30) * S), fill=(30, 32, 38, 255))
    d.rounded_rectangle(((pad + tw // 2 - 120) * S, (pad + th + 28) * S, (pad + tw // 2 + 120) * S, (pad + th + 44) * S),
                        radius=5 * S, fill=(24, 26, 31, 255))
    L = L.resize((cw, ch), Image.LANCZOS)
    display = (pad + 18, pad + testa, pad + tw - 18, pad + testa + dh + 24)
    return L, display

def totem(poster, titolo=None, sottotitolo=None):
    random.seed(7)
    np.random.seed(7)
    img = vgrad(W, 720, (30, 38, 62), (96, 103, 126)).convert("RGB")
    img = img.crop((0, 0, W, 720))
    base = Image.new("RGB", (W, H))
    base.paste(img, (0, 0))
    base.paste(vgrad(W, H - 720, (60, 63, 74), (26, 28, 34)), (0, 720))

    citta = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(citta)
    x = -40
    while x < W:
        bw, bh = random.randint(90, 230), random.randint(220, 520)
        d.rectangle((x, 720 - bh, x + bw, 720), fill=(22, 26, 38, 255))
        for _ in range(random.randint(10, 26)):
            wx, wy = x + random.randint(8, max(9, bw - 16)), 720 - random.randint(20, bh - 10)
            d.rectangle((wx, wy, wx + 8, wy + 12), fill=(255, 214, 140, random.randint(70, 190)))
        x += bw + random.randint(-10, 20)
    citta = citta.filter(ImageFilter.GaussianBlur(6))
    base.paste(citta, (0, 0), citta)

    bokeh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(bokeh)
    for _ in range(46):
        r = random.randint(8, 30)
        cx, cy = random.randint(0, W), random.randint(380, 760)
        col = random.choice([(255, 200, 120), (255, 170, 90), (150, 190, 255), (255, 235, 190)])
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col + (random.randint(28, 70),))
    base.paste(bokeh.filter(ImageFilter.GaussianBlur(3)), (0, 0), bokeh.filter(ImageFilter.GaussianBlur(3)))

    # totem sullo sfondo, sfocato
    t_lontano, _ = disegna_totem(poster)
    s = 0.52
    t_lontano = t_lontano.resize((int(t_lontano.width * s), int(t_lontano.height * s)), Image.LANCZOS)
    t_lontano = ImageEnhance.Brightness(t_lontano).enhance(0.55).filter(ImageFilter.GaussianBlur(4))
    base.paste(t_lontano, (int(W * 0.17), 860 - t_lontano.height), t_lontano)

    # totem principale
    t, disp = disegna_totem(poster)
    base_y = 1010
    cx = int(W * 0.60)
    tx, ty = cx - t.width // 2, base_y - t.height + 24

    alone = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(alone).rectangle((tx + disp[0] - 6, ty + disp[1] - 6, tx + disp[2] + 6, ty + disp[3] + 6), fill=(255, 238, 215, 170))
    alone = alone.filter(ImageFilter.GaussianBlur(70))
    base.paste(alone, (0, 0), alone)

    # ombra e riflesso sul pavimento bagnato
    ombra_p = Image.new("L", (W, H), 0)
    ImageDraw.Draw(ombra_p).ellipse((cx - 190, base_y - 14, cx + 190, base_y + 26), fill=150)
    base.paste(Image.new("RGB", (W, H), (0, 0, 0)), (0, 0), ombra_p.filter(ImageFilter.GaussianBlur(14)))
    rifl = t.transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(2.5))
    mask = vgrad(rifl.width, rifl.height, (95, 95, 95), (0, 0, 0)).convert("L")
    a = np.array(rifl.split()[3]).astype("float32") * np.array(mask).astype("float32") / 255
    rifl.putalpha(Image.fromarray(a.astype("uint8")))
    base.paste(rifl, (tx, base_y + 18), rifl)
    base.paste(t, (tx, ty), t)

    base.paste(Image.new("RGB", (W, H), (255, 220, 170)), (0, 0), radiale(W, H, cx, 520, 700, 0.10))
    return grana(vignetta(base, 0.34))

# ---------------------------------------------------------------- scena 3: telefono (podcast)
def telefono(cover, titolo, sottotitolo):
    S, PW, PH, pad = 3, 400, 820, 40
    media = np.array(cover.resize((1, 1), Image.LANCZOS)).reshape(3).astype(float)
    scuro = tuple(int(c * 0.28) for c in media)
    chiaro = tuple(int(min(255, c * 0.9 + 25)) for c in media)

    L = Image.new("RGBA", ((PW + 2 * pad) * S, (PH + 2 * pad) * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    d.rounded_rectangle((pad * S, pad * S, (pad + PW) * S, (pad + PH) * S), radius=62 * S,
                        fill=(16, 17, 20, 255), outline=(78, 80, 90, 255), width=2 * S)

    m = 12
    sw, sh = (PW - 2 * m) * S, (PH - 2 * m) * S
    scr = vgrad(sw, sh, tuple(int(c * 0.55) for c in chiaro), (10, 10, 14)).convert("RGBA")
    ds = ImageDraw.Draw(scr)

    ds.text((44 * S, 20 * S), "9:41", font=font(17 * S, True), fill=(255, 255, 255))
    ds.rounded_rectangle((sw // 2 - 50 * S, 14 * S, sw // 2 + 50 * S, 42 * S), radius=14 * S, fill=(0, 0, 0))
    ds.rounded_rectangle((sw - 78 * S, 24 * S, sw - 50 * S, 36 * S), radius=3 * S, outline=(255, 255, 255), width=S)
    ds.rounded_rectangle((sw - 76 * S, 26 * S, sw - 60 * S, 34 * S), radius=2 * S, fill=(255, 255, 255))

    f_pic = font(13 * S)
    t = "In riproduzione"
    ds.text(((sw - ds.textlength(t, font=f_pic)) / 2, 84 * S), t, font=f_pic, fill=(210, 212, 220))

    cs = 300
    cx0, cy0 = (sw - cs * S) // 2, 128 * S
    ombra_c = Image.new("L", (sw, sh), 0)
    ImageDraw.Draw(ombra_c).rounded_rectangle((cx0, cy0 + 16 * S, cx0 + cs * S, cy0 + cs * S + 16 * S), radius=22 * S, fill=130)
    scr.paste(Image.new("RGBA", (sw, sh), (0, 0, 0, 255)), (0, 0), ombra_c.filter(ImageFilter.GaussianBlur(18 * S)))
    cimg = cover.resize((cs * S, cs * S), Image.LANCZOS).convert("RGBA")
    cm = Image.new("L", cimg.size, 0)
    ImageDraw.Draw(cm).rounded_rectangle((0, 0, cimg.width, cimg.height), radius=22 * S, fill=255)
    scr.paste(cimg, (cx0, cy0), cm)

    f_t = font(22 * S, True)
    y = 470 * S
    for riga in a_capo(ds, titolo, f_t, (PW - 2 * m - 64) * S)[:3]:
        ds.text((32 * S, y), riga, font=f_t, fill=(255, 255, 255))
        y += 30 * S
    ds.text((32 * S, y + 4 * S), sottotitolo, font=font(16 * S), fill=(204, 206, 214))

    ty0 = 620 * S
    tw0 = (PW - 2 * m - 64) * S
    ds.rounded_rectangle((32 * S, ty0, 32 * S + tw0, ty0 + 5 * S), radius=3 * S, fill=(255, 255, 255, 70))
    ds.rounded_rectangle((32 * S, ty0, 32 * S + int(tw0 * 0.36), ty0 + 5 * S), radius=3 * S, fill=(255, 255, 255, 235))
    kx = 32 * S + int(tw0 * 0.36)
    ds.ellipse((kx - 7 * S, ty0 - 4 * S, kx + 7 * S, ty0 + 9 * S), fill=(255, 255, 255))
    ds.text((32 * S, ty0 + 18 * S), "12:04", font=font(12 * S), fill=(200, 202, 210))
    t2 = "-21:37"
    ds.text((32 * S + tw0 - ds.textlength(t2, font=font(12 * S)), ty0 + 18 * S), t2, font=font(12 * S), fill=(200, 202, 210))

    cyc, ccx = 706 * S, sw // 2
    ds.ellipse((ccx - 33 * S, cyc - 33 * S, ccx + 33 * S, cyc + 33 * S), fill=(255, 255, 255))
    ds.polygon([(ccx - 9 * S, cyc - 16 * S), (ccx - 9 * S, cyc + 16 * S), (ccx + 17 * S, cyc)], fill=(16, 17, 20))
    for sign in (-1, 1):
        bx = ccx + sign * 96 * S
        for off in (0, 14 * S):
            if sign == -1:
                ds.polygon([(bx + off + 12 * S, cyc - 13 * S), (bx + off + 12 * S, cyc + 13 * S), (bx + off - 8 * S, cyc)], fill=(255, 255, 255))
            else:
                ds.polygon([(bx - off - 12 * S, cyc - 13 * S), (bx - off - 12 * S, cyc + 13 * S), (bx - off + 8 * S, cyc)], fill=(255, 255, 255))
    ds.rounded_rectangle((sw // 2 - 62 * S, sh - 18 * S, sw // 2 + 62 * S, sh - 13 * S), radius=3 * S, fill=(255, 255, 255, 220))

    mask = Image.new("L", (sw, sh), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, sw, sh), radius=50 * S, fill=255)
    L.paste(scr, ((pad + m) * S, (pad + m) * S), mask)
    L = L.resize((L.width // S, L.height // S), Image.LANCZOS)

    sfondo = vgrad(W, H, tuple(int(c * 0.95 + 20) for c in chiaro), tuple(int(c * 0.45) for c in chiaro))
    sfondo.paste(Image.new("RGB", (W, H), (255, 255, 255)), (0, 0), radiale(W, H, W * 0.5, H * 0.42, 900, 0.20))
    px, py = (W - L.width) // 2, (H - L.height) // 2
    ombra_t = Image.new("L", (W, H), 0)
    ImageDraw.Draw(ombra_t).rounded_rectangle((px + pad + 10, py + pad + 40, px + pad + PW - 10, py + pad + PH + 36), radius=60, fill=150)
    sfondo.paste(Image.new("RGB", (W, H), (0, 0, 0)), (0, 0), ombra_t.filter(ImageFilter.GaussianBlur(38)))
    sfondo.paste(L, (px, py), L)
    return grana(vignetta(sfondo, 0.22))

# ---------------------------------------------------------------- lavori
def carica(nome):
    return Image.open(os.path.join(ASSETS, nome)).convert("RGB")

LAVORI = [
    ("donna.jpeg", "donna_galleria.jpg", galleria, ("La donna nell'arte", "Vimarte, concept grafico")),
    ("donna.jpeg", "donna_totem.jpg", totem, ()),
    ("arte.jpeg", "arte_galleria.jpg", galleria, ("L'arte non solo con gli occhi", "Vimarte, payoff e identità")),
    ("arte.jpeg", "arte_totem.jpg", totem, ()),
    ("podcast.jpeg", "podcast_telefono.jpg", telefono,
        ("Puff Daddy: storia di una vita senza freni", "Dimmi di +")),
]

if __name__ == "__main__":
    for sorgente, uscita, scena, args in LAVORI:
        im = scena(carica(sorgente), *args)
        im.save(os.path.join(OUT, uscita), quality=90, optimize=True)
        print("ok", uscita)

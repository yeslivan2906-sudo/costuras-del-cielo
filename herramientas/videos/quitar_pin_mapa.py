# Quita el pin con la cara de Lumi PINTADO en los mapas fijos (MAP_BG y MAP_CONT_BG de index.html): lo tapa con el mismo
# trozo del video nuevo de Yesli (Gemini, ya sin el pin), alineado y con borde suave. El pin ahora lo pone el código encima
# (se mueve al capítulo donde va el jugador). También recorta el pin del mapa viejo → assets/menus/mapa_pin.png.
# Uso: python3 quitar_pin_mapa.py <index.html> <cuadro0_video_nuevo.png>
import sys, re, base64, io
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
idx, cuadro = sys.argv[1], sys.argv[2]
s = open(idx).read(); N = Image.open(cuadro).convert('RGB'); NL = np.array(N.convert('L')).astype(float)
def carga(k): return Image.open(io.BytesIO(base64.b64decode(re.search(r'const ' + k + r' = "data:image/jpeg;base64,([^"]+)"', s).group(1)))).convert('RGB')
def alinea(B):
    BL = np.array(B.convert('L')).astype(float); y0, y1, x0, x1 = 560, 800, 120, 350
    m = np.ones((y1 - y0, x1 - x0), bool); m[600 - y0 - 30:740 - y0, 180 - x0:290 - x0] = False; best = None
    for sc in np.arange(0.995, 1.026, 0.005):
        Ni = np.array(Image.fromarray(NL.astype(np.uint8)).resize((round(720 * sc), round(1280 * sc)), Image.BILINEAR)).astype(float)
        for dy in range(0, 25):
            for dx in range(-12, 5):
                P = Ni[y0 + dy:y1 + dy, x0 + dx:x1 + dx]; Bb = BL[y0:y1, x0:x1]
                a = P[m] - P[m].mean(); b = Bb[m] - Bb[m].mean(); c = (a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum())
                if best is None or c > best[0]: best = (c, sc, dx, dy)
    return best
def mascara(cx, cy):   # el pin (círculo + punta) y el disco de luz de abajo, con borde suave
    M = Image.new('L', (720, 1280), 0); d = ImageDraw.Draw(M)
    d.ellipse((cx - 44, cy - 44, cx + 44, cy + 44), 255); d.polygon([(cx - 34, cy + 24), (cx + 34, cy + 24), (cx, cy + 70)], 255)
    d.ellipse((cx - 52, cy + 56, cx + 52, cy + 92), 255)
    return M.filter(ImageFilter.GaussianBlur(5))
for k, (cx, cy) in [('MAP_BG', (235, 650)), ('MAP_CONT_BG', (None, None))]:
    B = carga(k); c, sc, dx, dy = alinea(B); print(k, 'alineado', round(c, 3), sc, dx, dy)
    if cx is None:   # en el mapa de «Continuar» el pin está corrido igual que su mapa: se busca su centro
        c0, sc0, dx0, dy0 = alinea(carga('MAP_BG')); cx, cy = 235 + (dx0 - dx), 650 + (dy0 - dy)
    if k == 'MAP_BG':   # el pin, recortado del mapa viejo (círculo + punta), a 4× para que el borde quede liso
        big = B.crop((cx - 40, cy - 40, cx + 40, cy + 66)).resize((320, 424), Image.LANCZOS); A = Image.new('L', big.size, 0); d = ImageDraw.Draw(A)
        r = 36.3 * 4; ox, oy = 40 * 4 + 1, 40 * 4; d.ellipse((ox - r, oy - r, ox + r, oy + r), 255)
        d.polygon([(ox - 0.72 * r, oy + 0.69 * r), (ox + 0.72 * r, oy + 0.69 * r), (ox, oy + 62 * 4)], 255)
        pin = big.convert('RGBA'); pin.putalpha(A.filter(ImageFilter.GaussianBlur(1.2))); pin = pin.crop(pin.getbbox()).resize((140, round(140 * pin.height / pin.width)), Image.LANCZOS)
        pin.save(sys.argv[3] if len(sys.argv) > 3 else 'mapa_pin.png'); print('pin', pin.size)
    Ns = N.resize((round(720 * sc), round(1280 * sc)), Image.LANCZOS).crop((dx, dy, dx + 720, dy + 1280))
    B.paste(Ns, (0, 0), mascara(cx, cy)); b = io.BytesIO(); B.save(b, 'JPEG', quality=88)
    s = re.sub(r'(const ' + k + r' = "data:image/jpeg;base64,)[^"]+(")', lambda m: m.group(1) + base64.b64encode(b.getvalue()).decode() + m.group(2), s)
    B.crop((120, 520, 380, 800)).save(f'/tmp/claude-0/-home-claude/263f95dd-e91a-53b9-8ef7-35580ffd67d3/scratchpad/vid/sin_{k}.png')
open(idx, 'w').write(s)

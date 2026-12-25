# Íconos y pantalla de arranque de la app Android (24 dic 2026, Yesli: la app salía con el ícono de fábrica de Capacitor).
# Ícono: su icono_512 aprobado (Lumi con cicatriz). Arranque: logo de Estrella Errante Games sobre morado oscuro.
# Uso: python3 -I herramientas/app_icono/hacer_iconos.py <icono_512.png>
import sys, os
from PIL import Image, ImageDraw
R = os.path.join(os.path.dirname(__file__), '..', '..')
RES = os.path.join(R, 'app_android/android/app/src/main/res')
ico = Image.open(sys.argv[1]).convert('RGBA')
FONDO = (18, 10, 28, 255)   # #120a1c, el mismo morado de la pantalla de carga
DENS = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
def redondo(im):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((0, 0, im.size[0] - 1, im.size[1] - 1), fill=255)
    o = Image.new('RGBA', im.size, (0, 0, 0, 0)); o.paste(im, (0, 0), m); return o
for d, k in DENS.items():
    carpeta = os.path.join(RES, 'mipmap-' + d); os.makedirs(carpeta, exist_ok=True)
    n = round(48 * k)
    ico.resize((n, n), Image.LANCZOS).save(os.path.join(carpeta, 'ic_launcher.png'))
    redondo(ico.resize((n, n), Image.LANCZOS)).save(os.path.join(carpeta, 'ic_launcher_round.png'))
    # adaptable (108 dp): el dibujo ocupa 86 dp en el centro, así el círculo y el cuadrado de 72 dp muestran el 84 % del dibujo
    a, f = round(108 * k), round(86 * k)
    fg = Image.new('RGBA', (a, a), (0, 0, 0, 0)); fg.paste(ico.resize((f, f), Image.LANCZOS), ((a - f) // 2, (a - f) // 2))
    fg.save(os.path.join(carpeta, 'ic_launcher_foreground.png'))
# pantalla de arranque (Android 11 o menos): logo centrado sobre morado oscuro, en vertical y horizontal
logo = Image.open(os.path.join(R, 'assets/estudio/logo_estrella_errante.png')).convert('RGBA')
for d, k in DENS.items():
    for ori, (w, h) in (('port', (320, 480)), ('land', (480, 320))):
        W, H = round(w * k), round(h * k); im = Image.new('RGBA', (W, H), FONDO)
        L = round(min(W, H) * 0.62); l = logo.resize((L, round(L * logo.height / logo.width)), Image.LANCZOS)
        im.alpha_composite(l, ((W - l.width) // 2, (H - l.height) // 2))
        carpeta = os.path.join(RES, f'drawable-{ori}-{d}'); os.makedirs(carpeta, exist_ok=True); im.convert('RGB').save(os.path.join(carpeta, 'splash.png'))
im = Image.new('RGBA', (480, 320), FONDO); l = logo.resize((200, 199), Image.LANCZOS); im.alpha_composite(l, (140, 60)); im.convert('RGB').save(os.path.join(RES, 'drawable/splash.png'))
# Android 12 o más: el sistema pone el ícono de arranque en un círculo de 160 dp (dibujo de 288 px en xxxhdpi = 72 dp útiles a 4x…)
# Se usa el logo dentro de un lienzo de 432 px (108 dp a 4x) con el logo en el círculo central de 288 px.
c = Image.new('RGBA', (432, 432), (0, 0, 0, 0)); l = logo.resize((270, 268), Image.LANCZOS); c.alpha_composite(l, ((432 - 270) // 2, (432 - 268) // 2))
os.makedirs(os.path.join(RES, 'drawable-nodpi'), exist_ok=True); c.save(os.path.join(RES, 'drawable-nodpi/arranque_logo.png'))
print('listo')

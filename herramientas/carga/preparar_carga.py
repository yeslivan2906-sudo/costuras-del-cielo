"""Pantalla de carga (23 dic 2026): mete las 4 imágenes livianas en pantalla_carga.html y pone el bloque al principio
del <body> de index.html (entre <!-- PANTALLA-CARGA --> y <!-- /PANTALLA-CARGA -->).
Imágenes de Yesli: fondo = assets/historia/cap1_1.jpg (paisaje de islas del inicio de la historia), Lumi = lumi_asombro,
Nube = nube_feliz, logo = assets/estudio/logo_estrella_errante.png. Pesan ~225 KB juntas.
Uso: python3 -I herramientas/carga/preparar_carga.py [--vista salida.html]   (--vista arma una página suelta para mirarla)"""
import base64, io, os, re, sys
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); A = os.path.join(RAIZ, 'assets')


def uri(im, fmt, **k):
    b = io.BytesIO(); im.save(b, fmt, **k)
    return f'data:image/{fmt.lower()};base64,' + base64.b64encode(b.getvalue()).decode()


def alto(ruta, h):
    im = Image.open(os.path.join(A, ruta)); return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)


fondo = Image.open(os.path.join(A, 'historia/cap1_1.jpg')).convert('RGB').resize((540, 960), Image.LANCZOS)
IMG = {
    'FONDO': uri(fondo, 'JPEG', quality=72, optimize=True, progressive=True),
    'LUMI': uri(alto('historia/lumi_asombro.webp', 330), 'WEBP', quality=82, method=6),
    'NUBE': uri(alto('historia/nube_feliz.webp', 220), 'WEBP', quality=82, method=6),
    'LOGO': uri(Image.open(os.path.join(A, 'estudio/logo_estrella_errante.png')).resize((440, 437), Image.LANCZOS), 'WEBP', quality=85, method=6),
}
bloque = open(os.path.join(AQUI, 'pantalla_carga.html'), encoding='utf-8').read()
for k, v in IMG.items(): bloque = bloque.replace('{{' + k + '}}', v)
bloque = bloque.strip()
print('bloque:', len(bloque) // 1024, 'KB')

if '--vista' in sys.argv:
    sal = sys.argv[sys.argv.index('--vista') + 1]
    b = bloque.replace('const MARCA_ESTUDIO = false;', "const MARCA_ESTUDIO = sessionStorage.getItem('vista_marca') === '1';")
    vista = ('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
             '<title>Pantalla de carga · Costuras del Cielo</title><meta name="claude:search" content="Vista previa de la pantalla de carga de un juego de plataformas con mundo de fieltro y papel. Muestra un paisaje de islas flotantes cosidas, una niña con capucha roja y un zorrito, frases de la historia y consejos que cambian solos, y una barra de carga en forma de hilo dorado."><style>html,body{margin:0;height:100%;background:#1b2440;overflow:hidden}'
             '#otra{position:fixed;inset:0;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;font:16px Georgia,serif;color:#fff6e6}'
             '#otra button{font:16px Georgia,serif;padding:12px 22px;border-radius:14px;border:2px dashed #f2c14e;background:#5b3c8c;color:#fff6e6}</style></head><body>'
             '<div id="otra"><div>Vista previa de la pantalla de carga</div><button onclick="ver(0)">Ver sin logo</button>'
             '<button onclick="ver(1)">Ver con el logo cortico antes</button></div>'
             + b +
             '<script>function ver(m){sessionStorage.setItem("vista_marca",m);location.reload();}'
             '// simulación: la barra se llena como en un celular (unos 9 s) y luego vuelve al menú de la vista previa\n'
             'let q=0.06;const t=setInterval(()=>{q+=0.012+Math.random()*0.02;cargaAvance(q);if(q>=1){clearInterval(t);cargaListo();}},160);'
             '</script></body></html>')
    open(sal, 'w', encoding='utf-8').write(vista); print('vista:', sal)
else:
    ruta = os.path.join(RAIZ, 'index.html'); t = open(ruta, encoding='utf-8').read()
    if '<!-- PANTALLA-CARGA' in t:
        t = re.sub(r'<!-- PANTALLA-CARGA.*?<!-- /PANTALLA-CARGA -->', lambda m: bloque, t, count=1, flags=re.S)
    else:
        t = t.replace('<body>\n', '<body>\n' + bloque + '\n', 1)
    open(ruta, 'w', encoding='utf-8').write(t); print('index.html al día')

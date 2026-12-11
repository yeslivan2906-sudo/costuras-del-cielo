"""HISTORIA: mete herramientas/historia/historia.js en index.html (entre <!-- HISTORIA --> y <!-- /HISTORIA -->, justo después
del bloque de IDIOMAS) con las dos letras del cuento incrustadas (Nunito 700 y Fredoka 600, licencia OFL en letras/).
Se puede volver a correr cuantas veces haga falta. Los dibujos van aparte, en assets/historia (empaquetar_assets.py).
Uso: python3 -I herramientas/historia/aplicar_historia.py"""
import os, re, base64
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..'); HTML = os.path.join(R, 'index.html')
js = open(os.path.join(D, 'historia.js'), encoding='utf8').read()
for marca, f in (('__F_NUNITO__', 'nunito-700.woff2'), ('__F_FREDOKA__', 'fredoka-600.woff2')):
    js = js.replace(marca, 'data:font/woff2;base64,' + base64.b64encode(open(os.path.join(D, 'letras', f), 'rb').read()).decode())
bloque = '<!-- HISTORIA -->\n<script>\n' + js.strip() + '\n</script>\n<!-- /HISTORIA -->'
h = open(HTML, encoding='utf8').read()
if '<!-- HISTORIA -->' in h: h = re.sub(r'<!-- HISTORIA -->.*?<!-- /HISTORIA -->', lambda m: bloque, h, count=1, flags=re.S)
else: h = h.replace('<!-- /IDIOMAS -->', '<!-- /IDIOMAS -->\n' + bloque, 1)
open(HTML, 'w', encoding='utf8').write(h)
print('historia:', len(bloque) // 1024, 'KB en index.html')

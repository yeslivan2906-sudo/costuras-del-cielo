"""Empaqueta assets/ en assets/paquete_assets.js para que index.html funcione con doble clic
(sin servidor). Cada recurso queda disponible en Phaser con la clave 'a/<carpeta>/<nombre>'.
Correr de nuevo cada vez que se agregue o reemplace una imagen en assets/."""
import os, io, base64, json
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets')
out = {}
# assets/no_empaquetar.txt: claves '<carpeta>/<nombre>' que el juego no usa; se quedan en su carpeta pero no se empaquetan
lista = os.path.join(ROOT, 'no_empaquetar.txt')
fuera = set(l.strip() for l in open(lista) if l.strip() and not l.startswith('#')) if os.path.exists(lista) else set()
for carpeta in sorted(os.listdir(ROOT)):
    d = os.path.join(ROOT, carpeta)
    if not os.path.isdir(d): continue
    for f in sorted(os.listdir(d)):
        ext = f.rsplit('.', 1)[-1].lower()
        if ext not in ('png', 'jpg', 'jpeg', 'webp'): continue
        mime = 'image/png' if ext == 'png' else 'image/webp' if ext == 'webp' else 'image/jpeg'
        if f'{carpeta}/{f.rsplit(".", 1)[0]}' in fuera: continue
        raw = open(os.path.join(d, f), 'rb').read()
        # imágenes de más de 6 KB en WebP (calidad 86, con transparencia): con tanto arte el paquete pasaba de 100 MB
        # y el celular no alcanzaba a cargarlo (salía el juego sin dibujos). Los archivos de assets/ no se tocan.
        if len(raw) > 6 * 1024 and ext != 'webp':
            im = Image.open(io.BytesIO(raw)); bb = io.BytesIO(); im.save(bb, 'WEBP', quality=86, method=4)
            if bb.tell() < len(raw): raw, mime = bb.getvalue(), 'image/webp'
        data = base64.b64encode(raw).decode()
        out[f'{carpeta}/{f.rsplit(".", 1)[0]}'] = f'data:{mime};base64,{data}'
# En 3 partes (GitHub no acepta archivos de más de 100 MB): paquete_assets.js, paquete_assets2.js, paquete_assets3.js.
# index.html carga las tres; la 1.ª crea window.ASSETS y las otras le suman lo suyo.
N = 3; tot = sum(len(k) + len(v) for k, v in out.items()); partes = [{} for _ in range(N)]; acc = 0
for k, v in out.items():
    partes[min(N - 1, int(acc / (tot / N)))][k] = v; acc += len(k) + len(v)
total = 0
for i, P in enumerate(partes):
    js = ('// GENERADO por herramientas/empaquetar_assets.py — no editar a mano.\n'
          '// Recursos PROVISIONALES (ver assets/REGISTRO_ASSETS.md).\n' +
          (('window.ASSETS = ' if i == 0 else 'Object.assign(window.ASSETS, ') + json.dumps(P, separators=(',', ':')) + (';\n' if i == 0 else ');\n')))
    open(os.path.join(ROOT, 'paquete_assets.js' if i == 0 else f'paquete_assets{i + 1}.js'), 'w').write(js); total += len(js)
# VERSIÓN EN index.html (15 dic 2026): cada parte se carga como «paquete_assetsN.js?v=<huella>». Así el navegador del
# celular baja las imágenes nuevas apenas cambian, en vez de quedarse con las viejas guardadas (con el murciélago nuevo,
# el juego nuevo usaba el dibujo viejo y la galería salía vacía). Si el paquete no cambia, la huella tampoco.
import hashlib, re
huellas = [hashlib.sha1(open(os.path.join(ROOT, 'paquete_assets.js' if i == 0 else f'paquete_assets{i + 1}.js'), 'rb').read()).hexdigest()[:10] for i in range(N)]
html = os.path.join(ROOT, '..', 'index.html')
if os.path.exists(html):
    th = open(html, encoding='utf-8').read()
    th2 = re.sub(r'src="assets/paquete_assets(\d*)\.js(?:\?v=[0-9a-f]+)?"',
                 lambda m: f'src="assets/paquete_assets{m.group(1)}.js?v={huellas[int(m.group(1) or 1) - 1]}"', th)
    if th2 != th: open(html, 'w', encoding='utf-8').write(th2)
print(len(out), 'recursos (', len(fuera), 'sin usar fuera del paquete ),', round(total / 1024), 'KB en', N, 'partes')

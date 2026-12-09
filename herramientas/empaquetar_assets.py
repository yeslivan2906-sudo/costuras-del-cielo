"""Empaqueta assets/ en assets/paquete_assets.js para que index.html funcione con doble clic
(sin servidor). Cada recurso queda disponible en Phaser con la clave 'a/<carpeta>/<nombre>'.
Correr de nuevo cada vez que se agregue o reemplace una imagen en assets/."""
import os, base64, json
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
        data = base64.b64encode(open(os.path.join(d, f), 'rb').read()).decode()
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
print(len(out), 'recursos (', len(fuera), 'sin usar fuera del paquete ),', round(total / 1024), 'KB en', N, 'partes')

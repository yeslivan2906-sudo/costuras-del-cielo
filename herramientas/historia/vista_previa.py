"""Hace un archivo suelto (p. ej. historia_cap1.html) para ver la historia en el teléfono (con sonido) sin abrir el juego:
la historia, sus dibujos, las piezas de interfaz y las letras, todo dentro de un solo .html.
Uso: python3 -I herramientas/historia/vista_previa.py <salida.html> [es|en|pt] [1|2]
(con 2: la historia del Capítulo II y, al terminar, su final «2fin», el que sale tras el nivel 12)"""
import sys, os, re, json, base64, io
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..')
OUT, LANG = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'es')
CAP = sys.argv[3] if len(sys.argv) > 3 else '1'
ROMANO = {'1': 'I', '2': 'II'}[CAP]
def data(ruta):
    ext = ruta.rsplit('.', 1)[-1].lower(); raw = open(ruta, 'rb').read()
    if ext == 'png' and len(raw) > 6 * 1024:
        b = io.BytesIO(); Image.open(ruta).save(b, 'WEBP', quality=88, method=6); raw, ext = b.getvalue(), 'webp'
    mime = {'png': 'image/png', 'webp': 'image/webp', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg'}[ext]
    return f'data:{mime};base64,' + base64.b64encode(raw).decode()
A = {}
for f in sorted(os.listdir(os.path.join(R, 'assets', 'historia'))):
    A['historia/' + f.rsplit('.', 1)[0]] = data(os.path.join(R, 'assets', 'historia', f))
for k in ['ui/dialogo', 'ui/boton_ancho', 'ui/boton_ancho_apretado', 'ui/icono_sonido_si', 'ui/icono_sonido_no', 'ui/icono_seguir', 'ui/premio_cinta', 'collectibles/carrete_hilo']:
    c = [f for f in os.listdir(os.path.join(R, 'assets', k.split('/')[0])) if f.rsplit('.', 1)[0] == k.split('/')[1]]
    A[k] = data(os.path.join(R, 'assets', k.split('/')[0], c[0]))
for k in sorted(set(re.findall(r"img: '([a-z0-9_]+/[a-z0-9_]+)'", open(os.path.join(D, 'historia.js'), encoding='utf8').read()))):   # fondos del juego
    c = [f for f in os.listdir(os.path.join(R, 'assets', k.split('/')[0])) if f.rsplit('.', 1)[0] == k.split('/')[1]]
    A[k] = data(os.path.join(R, 'assets', k.split('/')[0], c[0]))
h = open(os.path.join(R, 'index.html'), encoding='utf8').read()
idiomas = re.search(r'<!-- IDIOMAS -->.*?<!-- /IDIOMAS -->', h, re.S).group(0)
historia = re.search(r'<!-- HISTORIA -->.*?<!-- /HISTORIA -->', h, re.S).group(0)
pagina = f'''<!DOCTYPE html><html lang="{LANG}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<title>Costuras del Cielo · Historia del Capítulo {ROMANO}</title>
<meta name="claude:search" content="Vista previa de la historia animada del Capítulo {ROMANO} de Costuras del Cielo, un juego de plataformas de papel y fieltro. Se toca la pantalla para avanzar escena por escena, con texto letra a letra, personajes que se mueven y música de cajita. Es una cinemática de cuento, como la introducción de un juego para teléfono.">
<style>html,body{{margin:0;height:100%;background:#1b1430;overflow:hidden}}
#lienzo{{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);aspect-ratio:9/16;height:100%;max-width:100%;background:#1b1430}}
#empezar{{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#fff3cf;font:700 22px sans-serif;text-align:center;gap:14px}}
#empezar b{{font-size:15px;opacity:.75;font-weight:400}}</style></head><body>
<canvas id="lienzo"></canvas>
<div id="empezar">Costuras del Cielo<br>Historia del Capítulo {ROMANO}<b>Toca para empezar (sube el volumen)</b></div>
<script>window.ASSETS = {json.dumps(A)};
// lo poco del juego que la historia necesita
const Save = {{ data: {{ historias: {{}}, idioma: '{LANG}' }}, save() {{}}, aj() {{ return {{ musica: 80, efectos: 100 }}; }} }};
const Sfx = {{ ctx: null, on: true, init() {{ if (!this.ctx) try {{ this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }} catch (e) {{}} if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }} }};
window.__g = {{ canvas: document.getElementById('lienzo') }};
window.Phaser = {{ GameObjects: {{ Text: {{ prototype: {{ setText() {{}} }} }} }} }};   // el bloque de idiomas engancha los textos de Phaser
</script>
{idiomas}
{historia}
<script>
Idioma.actual = '{LANG}';
function empezar() {{ document.getElementById('empezar').style.display = 'none'; Sfx.init();
  const otraVez = () => {{ const e = document.getElementById('empezar'); e.style.display = 'flex'; e.querySelector('b').textContent = 'Toca para verla otra vez'; }};
  verHistoria({CAP}, {'() => verHistoria(\'2fin\', otraVez)' if CAP == '2' else 'otraVez'}); }}
document.getElementById('empezar').addEventListener('click', empezar);
</script></body></html>'''
open(OUT, 'w', encoding='utf8').write(pagina)
print(OUT, os.path.getsize(OUT) // 1024, 'KB')

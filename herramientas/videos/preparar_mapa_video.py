"""MAPA DEL MUNDO EN MOVIMIENTO (video de Yesli, Gemini, 720 × 1280, 10 s):
1) mapa_video.mp4 sin sonido (la música es la del juego), H.264 liviano para el teléfono.
2) Piezas recortadas del mapa fijo de Yesli que el video no trae: el candado (capítulos sin comprar) y el botón
   «Desbloquear todo · US$2,99». Se ponen encima del video solo cuando no tienes el Cielo completo.
Uso: python3 -I herramientas/videos/preparar_mapa_video.py <video.mp4> <mapa_fijo.png>"""
import os, sys, subprocess
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets', 'menus')
v, fijo = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(D, 'fuentes'), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
                '-movflags', '+faststart', os.path.join(A, 'mapa_video.mp4')], check=True)
im = Image.open(fijo).convert('RGBA')
from PIL import ImageDraw, ImageFilter
def mascara(pieza, dibujar):
    m = Image.new('L', pieza.size, 0); dibujar(ImageDraw.Draw(m)); pieza.putalpha(m.filter(ImageFilter.GaussianBlur(0.8))); return pieza
c = mascara(im.crop((410, 146, 452, 192)), lambda d: d.ellipse((1, 3, 41, 43), fill=255))            # candado pintado del capítulo V
c.save(os.path.join(A, 'mapa_candado.png'))
b = mascara(im.crop((88, 1128, 632, 1222)), lambda d: d.rounded_rectangle((4, 6, 540, 88), radius=40, fill=255))   # botón «Desbloquear todo · US$2,99»
b.save(os.path.join(A, 'mapa_desbloquear.png'))
for n in ('mapa_video.mp4', 'mapa_candado.png', 'mapa_desbloquear.png'): print(n, os.path.getsize(os.path.join(A, n)))

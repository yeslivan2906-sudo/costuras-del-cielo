#!/bin/sh
# Video de la portada cosida: el de Gemini (10 s, con sonido) → sin sonido y en bucle sin salto.
# Empieza en 0,6 s y los últimos 0,6 s se funden con el comienzo. Uso: sh herramientas/videos/preparar_titulo_video.sh gemini.mp4
ffmpeg -y -i "$1" -filter_complex "[0:v]trim=start=0.6:end=10,setpts=PTS-STARTPTS[a];[0:v]trim=start=0:end=0.6,setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=0.6:offset=8.8,format=yuv420p[v]" \
  -map "[v]" -an -c:v libx264 -profile:v main -preset slow -crf 27 -r 24 -movflags +faststart assets/menus/titulo_video.mp4

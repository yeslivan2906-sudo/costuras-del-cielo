#!/bin/sh
# Video de la pantalla de carga (23 dic 2026): el de Yesli hecho en Gemini (720 × 1280, 10 s, con sonido, ~10 MB) →
# assets/menus/carga_video.mp4 (9 s, sin sonido, ~1,7 MB). Para que el bucle no salte, el último segundo se funde con el
# primero (Lumi vuelve sola a la pose del comienzo). Uso: sh herramientas/carga/preparar_video.sh video_de_gemini.mp4
ffmpeg -y -i "$1" -filter_complex "[0:v]split=3[a][b][c];[a]trim=9:10,setpts=PTS-STARTPTS[cola];[b]trim=0:1,setpts=PTS-STARTPTS[cabeza];[c]trim=1:9,setpts=PTS-STARTPTS[medio];[cola][cabeza]xfade=transition=fade:duration=1:offset=0[mezcla];[mezcla][medio]concat=n=2:v=1[v]" \
  -map "[v]" -an -c:v libx264 -crf 27 -preset slow -profile:v main -pix_fmt yuv420p -movflags +faststart assets/menus/carga_video.mp4

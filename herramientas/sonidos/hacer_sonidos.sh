#!/bin/bash
# Graba el paquete de sonidos (hacer_sonidos.mjs) y pasa cada uno a MP3 con el volumen parejo (unos -16 LUFS, pico -1,5 dB).
# Uso: bash hacer_sonidos.sh <GeneralUser.sf2> <carpeta> [tanda: 1 o 2] (necesita node con spessasynth_core y ffmpeg)
set -e
SF="$1"; D="$2"; TANDA="${3:-1}"; AQUI="$(cd "$(dirname "$0")" && pwd)"
node "$AQUI/hacer_sonidos.mjs" "$SF" "$D" "$TANDA"
for w in "$D"/*.wav; do
  ffmpeg -loglevel error -y -i "$w" -af "loudnorm=I=-16:TP=-1.5:LRA=11" -ar 44100 -codec:a libmp3lame -b:a 96k "${w%.wav}.mp3"
  rm -f "$w"
done

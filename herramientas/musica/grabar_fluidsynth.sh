#!/bin/bash
# Graba los MIDI de componer_fluidsynth.mjs con FluidSynth (banco FluidR3_GM), suma la cola del eco al principio
# para que el bucle no se corte, normaliza y pasa a MP3. Uso: bash grabar_fluidsynth.sh <carpeta>
set -e
D="$1"; SF=/usr/share/sounds/sf2/FluidR3_GM.sf2; AQUI="$(cd "$(dirname "$0")" && pwd)"
for m in "$D"/*.mid; do
  b="${m%.mid}"
  fluidsynth -ni -g 0.5 -r 44100 -O float -T wav -F "$b.crudo.wav" "$SF" "$m" >/dev/null
  node "$AQUI/bucle_wav.mjs" "$b.crudo.wav" "$D/piezas.json" "$(basename "$b")" "$b.wav"
  # mismo volumen medio que las otras melodías del juego (unos -11 dB), con limitador suave
  media=$(ffmpeg -i "$b.wav" -af volumedetect -f null - 2>&1 | sed -n 's/.*mean_volume: \(-*[0-9.]*\) dB/\1/p')
  gan=$(python3 -c "print(-11-($media))")
  ffmpeg -loglevel error -y -i "$b.wav" -af "volume=${gan}dB,alimiter=limit=0.89:attack=5:release=80:level=false" -codec:a libmp3lame -b:a 112k "$b.mp3"
  rm -f "$b.crudo.wav"
done

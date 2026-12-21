#!/bin/bash
# uso: preparar.sh entrada.mp3 salida.mp3
set -e
in="$1"; out="$2"; tmp=$(mktemp -d)
# quitar silencio al inicio y al final
ffmpeg -v error -y -i "$in" -af "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.3,areverse" -ar 44100 "$tmp/a.wav"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$tmp/a.wav")
st=$(python3 -c "print(max(0,$dur-2.0))")
# medir y normalizar a -16 LUFS (dos pasadas), fundido de entrada corto y de salida de 2 s para el bucle
m=$(ffmpeg -hide_banner -i "$tmp/a.wav" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
gi(){ echo "$m" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$tmp/a.wav" -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$(gi input_i):measured_TP=$(gi input_tp):measured_LRA=$(gi input_lra):measured_thresh=$(gi input_thresh):offset=$(gi target_offset):linear=true,afade=t=in:d=0.03,afade=t=out:st=$st:d=2.0" -ar 44100 -c:a libmp3lame -b:a 112k "$out"
rm -rf "$tmp"

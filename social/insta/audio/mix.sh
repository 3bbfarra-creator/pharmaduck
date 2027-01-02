#!/bin/bash
# audio/mix.sh v1 16.5 : the reel's sound (real-sfx mix, then the master) laid under its silent film -> out/v1/v1.mp4
# REAL_SFX = folder of the real-sfx skill, PY = a python that has its packages
set -e; cd "$(dirname "$0")/.."; O=out/$1
$PY audio/sheet.py $1 $2; $PY $REAL_SFX/scripts/mix.py $O/sheet.json --out $O/mixed.mp4
# the mix is sparse hits, so it is brought up by a light compressor and a limiter that sees between the samples
ffmpeg -v error -y -i $O/mixed_sfx_track.wav -af "acompressor=threshold=-20dB:ratio=2:attack=10:release=120:knee=6,volume=${GAIN:-14}dB,aresample=192000,alimiter=limit=0.8:level=0:attack=2:release=60,aresample=48000" -c:a pcm_s24le $O/master.wav
AAC="-c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart"
ffmpeg -v error -y -i $O/silent.mp4 -i $O/master.wav -map 0:v -map 1:a $AAC -shortest $O/$1-sfx-only.mp4
# the music: its own file and edit in sound.json; every effect pushes it down for a moment
read -r ID AF < <($PY -c "import json;m=json.load(open('$1/sound.json'))['music'];print(m['id'],m['af'])")
ffmpeg -v error -y -i $O/master.wav -i library/music/$ID.mp3 -filter_complex "[0:a]asplit[a][k];[1:a]aresample=48000,$AF,apad[m];[m][k]sidechaincompress=threshold=0.1:ratio=2:attack=8:release=260[d];[d]asplit[d1][d2];[a][d1]amix=inputs=2:normalize=0:duration=first,volume=1.5dB,aresample=192000,alimiter=limit=0.8:level=0:attack=2:release=60:latency=1,aresample=48000[f]" -map "[f]" -c:a pcm_s24le $O/full.wav -map "[d2]" -t $2 -c:a pcm_s24le $O/music.wav
ffmpeg -v error -y -i $O/silent.mp4 -i $O/full.wav -map 0:v -map 1:a $AAC -shortest $O/$1.mp4
for f in $1 $1-sfx-only; do echo $f; ffmpeg -hide_banner -i $O/$f.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):'; done

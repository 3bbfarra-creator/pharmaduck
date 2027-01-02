#!/bin/bash
# audio/mix.sh v1 16.5 : the reel's sound (real-sfx mix, then the master) laid under its silent film -> out/v1/v1.mp4
# REAL_SFX = folder of the real-sfx skill, PY = a python that has its packages
set -e; cd "$(dirname "$0")/.."; O=out/$1
$PY audio/sheet.py $1 $2; $PY $REAL_SFX/scripts/mix.py $O/sheet.json --out $O/mixed.mp4
# the mix is sparse hits, so it is brought up by a light compressor and a limiter that sees between the samples
ffmpeg -v error -y -i $O/mixed_sfx_track.wav -af "acompressor=threshold=-20dB:ratio=2:attack=10:release=120:knee=6,volume=${GAIN:-14}dB,aresample=192000,alimiter=limit=0.8:level=0:attack=2:release=60,aresample=48000" -c:a pcm_s24le $O/master.wav
ffmpeg -v error -y -i $O/silent.mp4 -i $O/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest $O/$1.mp4
ffmpeg -hide_banner -i $O/$1.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):'

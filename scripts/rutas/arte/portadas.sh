#!/bin/bash
# Fondos de los videos con el mismo baño azul. Uso: portadas.sh <carpeta con vN.png>
cd "$(dirname "$0")"; n=1
for r in primeros-pasos deposito operar copia algoritmos senales fondeo; do
  f="$1/v$n.png"; n=$((n+1)); [ -f "$f" ] && [ ! -f "$r.webp" ] || continue
  convert "$f" -modulate 84,62 \( +clone -fill '#0b2f86' -colorize 100 \) -compose softlight -define compose:args=30 -composite \
    \( +clone -fill '#04154a' -colorize 100 \) -compose blend -define compose:args=34 -composite -resize 1600x -quality 82 "$r.webp"
done

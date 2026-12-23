#!/bin/bash
# Portadas: un mismo baño azul para que todas se vean de la misma familia. Uso: portadas.sh <carpeta con bN.png>
cd "$(dirname "$0")"
for f in ../articulos/*.md; do
  n=$(sed -n 's/^img: //p' "$f"); s=$(basename "$f" .md); m=100,92; [ "$n" = b10 ] && m=72,62
  [ -f "$1/$n.png" ] || { echo "falta $n para $s"; continue; }
  convert "$1/$n.png" -modulate $m \( +clone -fill '#0b2f86' -colorize 100 \) -compose softlight -define compose:args=30 -composite \
    \( -size 1216x688 xc:'#04123a' \) -compose blend -define compose:args=14 -composite -resize 1440x -unsharp 0x0.8+0.5 -quality 84 "portada-$s.webp"
done

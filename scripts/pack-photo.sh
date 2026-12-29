#!/bin/sh
# Prépare une photo du site : scripts/pack-photo.sh <image.png> <image-mobile.png|-> <villes/lyon>
# 16:9 -> 480, 960, 1920 et 3840 px ; 9:16 (facultative) -> 720, 1080, 1440 et 2160 px.
# Qualité haute et netteté légère après réduction : la photo garde le détail de l'original.
set -e
out="public/images/4k/$3"
enc() { ffmpeg -v error -y -i "$1" -vf "scale=$2:-2:flags=lanczos,unsharp=3:3:0.3:3:3:0" -c:v libwebp -quality "$3" -compression_level 6 "$4" </dev/null; }
for w in 480 960 1920; do enc "$1" $w 91 "$out-$w.webp"; done
enc "$1" 3840 88 "$out.webp"
[ "$2" = "-" ] || { for w in 720 1080; do enc "$2" $w 90 "$out-tall-$w.webp"; done; enc "$2" 1440 84 "$out-tall-1440.webp"; enc "$2" 2160 87 "$out-tall-2160.webp"; }
# Les emails demandent du JPEG : Outlook n'affiche pas le WebP.
case "$3" in villes/*) mkdir -p public/images/email/villes; ffmpeg -v error -y -i "$1" -vf "scale=1200:-2:flags=lanczos" -q:v 4 "public/images/email/$3.jpg" </dev/null ;; esac
# Téléphone : AVIF de 1080 px. Viser moins de 190 Ko : monter crf (36, 42, 48) pour une photo très détaillée.
[ "$2" = "-" ] || ffmpeg -v error -y -i "$2" -vf "scale=1080:-2:flags=lanczos:out_color_matrix=bt709:out_range=full,format=yuv420p10le" -c:v libsvtav1 -crf 30 -preset 4 -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 -color_range pc -frames:v 1 "$out-tall-1080.avif" </dev/null 2>/dev/null

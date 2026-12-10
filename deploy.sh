#!/bin/sh
# Publie une nouvelle version : met à jour le numéro de build (index.html + version.json), commit et push.
# Les appareils ouverts détectent version.json et se rechargent tout seuls.
set -e
cd "$(dirname "$0")"
V=$(date +%Y-%m-%d.%H%M%S)
sed -i "s/^const BUILD='[^']*';/const BUILD='$V';/" index.html
printf '{"v":"%s"}\n' "$V" > version.json
git add -A
git commit -q -m "${1:-Mise à jour} ($V)" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -q
echo "Version $V publiée"

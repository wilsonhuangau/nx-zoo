#!/bin/sh
# Copies the shared nxzoo module (and the CA bundle it uses) into every NX Zoo app.
# The master copy is nx-zoo/shared; edit it there, then run this.
set -e
here=$(cd "$(dirname "$0")/.." && pwd)
for app in VidFox Comicat NiuTV; do
  dst="$here/../$app"
  [ -d "$dst" ] || continue
  mkdir -p "$dst/src/nxzoo" "$dst/resources/nxzoo"
  cp "$here"/shared/nxzoo/*.hpp "$here"/shared/nxzoo/*.cpp "$dst/src/nxzoo/"
  cp "$here/shared/cacert.pem" "$dst/resources/nxzoo/cacert.pem"
  echo "synced $app"
done

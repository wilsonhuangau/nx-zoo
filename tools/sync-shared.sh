#!/bin/sh
# Copies the shared nxzoo module (and the CA bundle it uses) and the PS Vita packaging into every NX Zoo app.
# The master copy is nx-zoo/shared; edit it there, then run this.
set -e
here=$(cd "$(dirname "$0")/.." && pwd)
for app in VidFox Comicat NiuTV; do
  dst="$here/../$app"
  [ -d "$dst" ] || continue
  mkdir -p "$dst/src/nxzoo" "$dst/resources/nxzoo"
  cp "$here"/shared/nxzoo/*.hpp "$here"/shared/nxzoo/*.cpp "$dst/src/nxzoo/"
  cp "$here/shared/cacert.pem" "$dst/resources/nxzoo/cacert.pem"
  # PS Vita packaging (LiveArea images come from tools/psv_livearea.py).
  mkdir -p "$dst/psv"
  cp "$here/shared/psv.cmake" "$dst/psv/nxzoo_psv.cmake"
  cp "$here/shared/psv-template.xml.in" "$dst/psv/template.xml.in"
  echo "synced $app"
done

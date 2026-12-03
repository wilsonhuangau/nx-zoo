#!/usr/bin/env bash
# Builds an NX Zoo app for the Switch, packages the release assets and (with --publish) creates the
# GitHub release the apps' online update reads.
#
#   tools/release.sh <VidFox|Comicat|NiuTV|SaveSquirrel> [--publish] [--draft]
#
# The version comes from the app's CMakeLists.txt / overlay Makefile; the release notes are that
# version's section of CHANGELOG.md; the tag is v<version>. Assets land in <app>/release/v<version>/.
# GitHub records a SHA-256 digest for every uploaded asset; the in-app updater refuses a download
# whose hash differs. Without --publish nothing leaves this machine.
set -euo pipefail

app=${1:?usage: release.sh <App> [--publish] [--draft]}
shift
publish=0 draft=()
for a in "$@"; do
  case $a in
    --publish) publish=1 ;;
    --draft) draft=(--draft) ;;
    *) echo "unknown option $a" >&2; exit 2 ;;
  esac
done

here=$(cd "$(dirname "$0")/.." && pwd)
src=$(cd "$here/../$app" && pwd)
owner=wilsonhuangau
img=${IMAGE:-nxzoo-build}
tz=$(date +%z | awk '{s=substr($0,1,1)=="+"?"-":"+"; printf "UTC%s%d:%s", s, substr($0,2,2), substr($0,4,2)}')

if [ "$app" = SaveSquirrel ]; then
  version=$(sed -n 's/^APP_VERSION *:= *//p' "$src/switch/overlay/Makefile")
else
  v() { sed -n "s/^set(VERSION_$1 \"\([0-9]*\)\")/\1/p" "$src/CMakeLists.txt"; }
  version="$(v MAJOR).$(v MINOR).$(v ALTER)"
fi
tag="v$version"
out="$src/release/$tag"
echo "== $app $tag"

if [ -n "$(git -C "$src" status --porcelain --ignore-submodules=dirty)" ]; then
  echo "working tree of $app is not clean; commit first" >&2
  exit 1
fi

rm -rf "$out"
mkdir -p "$out"
case $app in
  SaveSquirrel)
    "$src/switch/build.sh"
    (cd "$src/switch/out" && zip -qr "$out/SaveSquirrel-switch.zip" .)
    cp "$src/switch/out/switch/.overlays/SaveSquirrel.ovl" "$out/"
    cp "$src/switch/out/atmosphere/contents/420000000000535A/exefs.nsp" "$out/"
    # Both ELFs are called SaveSquirrel.elf: keep them in their folders.
    (cd "$src/switch" && zip -q "$out/SaveSquirrel-symbols.zip" sysmodule/SaveSquirrel.elf overlay/SaveSquirrel.elf)
    ;;
  *)
    docker run --rm -e TZ="$tz" -v "$src":/src -v nxzoo-cargo:/opt/cargo/registry -w /src "$img" bash -c \
      "cmake -B build-switch -DPLATFORM_SWITCH=ON -DUSE_DEKO3D=OFF -DCMAKE_BUILD_TYPE=Release >/dev/null && make -C build-switch -j8 $app.nro"
    cp "$src/build-switch/$app.nro" "$out/"
    # Symbols for crash reports ("app+0x..." offsets are relative to this .elf).
    (cd "$src/build-switch" && zip -qj "$out/$app-symbols.zip" "$app.elf")
    ;;
esac
cp "$src/LICENSE" "$src/THIRD_PARTY.md" "$out/"
(cd "$out" && shasum -a 256 -- *.nro *.ovl *.nsp *.zip 2>/dev/null > SHA256SUMS.txt || true)

# Release notes: the CHANGELOG section of this version.
awk -v v="$version" '
  $0 ~ "^## \\[" v "\\]" {on=1; next}
  on && /^## \[/ {exit}
  on && /^\[[0-9.]+\]: / {exit}
  on {print}
' "$src/CHANGELOG.md" > "$out/NOTES.md"
[ -s "$out/NOTES.md" ] || { echo "CHANGELOG.md has no section for $version" >&2; exit 1; }

ls -la "$out"
if [ "$publish" = 1 ]; then
  git -C "$src" tag -a "$tag" -m "$app $tag" 2>/dev/null || true
  git -C "$src" push origin "$tag" 2>/dev/null || true  # already pushed by an earlier attempt
  assets=()
  for f in "$out"/*; do case $f in *NOTES.md) ;; *) assets+=("$f") ;; esac; done
  gh release create "$tag" "${assets[@]}" --repo "$owner/$app" --title "$app $tag" --notes-file "$out/NOTES.md" ${draft[@]+"${draft[@]}"}
else
  echo "(dry run: add --publish to tag and create the GitHub release)"
fi

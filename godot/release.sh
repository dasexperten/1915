#!/bin/bash
# Publishes files to a release without a gap:  godot/release.sh [release] [files...]
# Each file first arrives under another name and is compared; only then the old one goes and the new one takes its name (about a second).
set -e; cd "$(dirname "$0")/.."; R=${REPO:-dasexperten/1915}; T=${1:-godot-1}; shift || true; [ $# = 0 ] && set -- godot/dist/win/1915.exe godot/dist/mac/1915-mac.zip
assets() { gh api "repos/$R/releases?per_page=50" -q ".[]|select(.tag_name==\"$T\")|.assets[]|[.id,.name,.state,.digest]|@tsv"; }
id() { assets | awk -F'\t' -v n="$1" '$2==n{print $1}'; }
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
for f in "$@"; do
  n=$(basename "$f"); new="new-$n"; sum="sha256:$(sha256sum "$f" | cut -d' ' -f1)"; ln "$f" "$tmp/$new" 2>/dev/null || cp "$f" "$tmp/$new"; ok=
  if [ "$(assets | awk -F'\t' -v n="$n" '$2==n{print $4}')" = "$sum" ]; then echo "$n is there already"; continue; fi
  for i in 1 2 3; do gh release upload "$T" "$tmp/$new" --clobber --repo "$R" && [ "$(assets | awk -F'\t' -v n="$new" '$2==n{print $4}')" = "$sum" ] && ok=1 && break; echo "$n: try $i failed, the old file is still there"; sleep 20; done
  [ -n "$ok" ] || { echo "$n: not published"; exit 1; }
  a=$(id "$new"); o=$(id "$n"); [ -z "$o" ] || gh api -X DELETE "repos/$R/releases/assets/$o"; gh api -X PATCH "repos/$R/releases/assets/$a" -f name="$n" -q '"published " + .name + " " + (.size|tostring)'
done

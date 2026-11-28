#!/bin/sh
# One command for a bug-fix build of the same version: newest 300-foundation, versionCode +1 (the name stays),
# main brought up to it, then the release (it asks for "yes" itself).   cd ~/300-foundation && git pull -q && sh tools/ship.sh
set -e
cd "$(dirname "$0")/.."
git checkout -q 300-foundation && git pull -q --ff-only
case "$(git log -1 --format=%s)" in
  versionCode*) echo "versionCode already raised: $(grep ^versionCode version.properties)";;
  *) c=$(sed -n 's/^versionCode=//p' version.properties); n=$((c + 1))
     sed -i "s/^versionCode=$c\$/versionCode=$n/" version.properties
     git commit -qam "versionCode $n (bug-fix build; the name stays $(sed -n 's/^versionName=//p' version.properties))"
     echo "versionCode $c -> $n";;
esac
git push -q origin HEAD:300-foundation HEAD:main
git checkout -q main && git pull -q --ff-only
exec sh tools/termux-release-all.sh

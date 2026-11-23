#!/bin/sh
# tools/release-meta.sh: a stable release is v<version>, "Meridian <version>", Latest; a beta is v<version>-beta, a
# pre-release; What's new is the "Version x.y.z" commit's own text, else the subjects since the version before.
# sh tests/releasemetatest.sh
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
. "$ROOT/tools/release-meta.sh"
fails=0
ok() { if [ "$1" = "$2" ]; then echo "ok   $3"; else echo "FAIL $3  | got: $1  want: $2"; fails=$((fails + 1)); fi; }

unset MF_CHANNEL
ok "$(mf_tag 3.0.00)|$(mf_title 3.0.00)|$(mf_release_flags)" "v3.0.00|Meridian 3.0.00|--latest" "stable by default: v3.0.00, Latest"
ok "$(mf_headline 3.0.00)" "Meridian Family 3.0.00. Android 11 or newer." "the stable notes say no beta"
MF_CHANNEL=beta
ok "$(mf_tag 3.0.00)|$(mf_title 3.0.00)|$(mf_release_flags)" "v3.0.00-beta|Meridian 3.0.00 beta|--prerelease --latest=false" "beta: tagged beta, a pre-release that never takes Latest"
MF_CHANNEL=nightly
mf_channel >/dev/null 2>&1; ok "$?" "1" "any other channel is refused"
unset MF_CHANNEL

T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cd "$T" && git init -q && git config user.email t@t && git config user.name t
c() { git commit -q --allow-empty -m "$1" ${2:+-m "$2"}; }
c "Version 2.6.56: old"; c "feat: one"; c "Merge-free two"; c "Version 3.0.00"
ok "$(mf_whatsnew | tr '\n' '|')" "- Merge-free two|- feat: one|" "no text in the version commit: the subjects since the version before"
c "fix: after"; git commit -q --allow-empty -m "Version 3.0.01" -m "- Core opens the apps for their work.
- Any model builds programs through Parallel.

Co-Authored-By: Someone <x@y>"
ok "$(mf_whatsnew | tr '\n' '|')" "- Core opens the apps for their work.|- Any model builds programs through Parallel.|" "the version commit's own text is What's new (trailers left out)"

[ "$fails" -eq 0 ] && echo "all passed" || { echo "$fails failed"; exit 1; }

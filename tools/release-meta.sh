# tools/release-meta.sh: a release's name and notes heading, in one place (sourced by release.sh and update-website.sh).
#   MF_CHANNEL=stable   (the default) tag v<version>, "Meridian <version>", marked Latest: the website's downloads serve it
#   MF_CHANNEL=beta     tag v<version>-beta, "Meridian <version> beta", a pre-release that never becomes Latest
# What's new comes from the newest "Version x.y.z" commit: its body when it has one (written for people), otherwise the
# commit subjects since the "Version" commit before it (merges and version commits left out).

mf_channel() {
  case "${MF_CHANNEL:-stable}" in
    stable) echo stable ;;
    beta) echo beta ;;
    *) echo "MF_CHANNEL is stable or beta (found: $MF_CHANNEL)" >&2; return 1 ;;
  esac
}
mf_tag() { if [ "$(mf_channel)" = beta ]; then echo "v$1-beta"; else echo "v$1"; fi; }
mf_title() { if [ "$(mf_channel)" = beta ]; then echo "Meridian $1 beta"; else echo "Meridian $1"; fi; }
mf_headline() { if [ "$(mf_channel)" = beta ]; then echo "Meridian Family $1, beta. Android 11 or newer."; else echo "Meridian Family $1. Android 11 or newer."; fi; }
# gh release flags: a stable release is Latest; a beta is a pre-release and leaves Latest where it is
mf_release_flags() { if [ "$(mf_channel)" = beta ]; then echo "--prerelease --latest=false"; else echo "--latest"; fi; }

# the "What's new" lines (markdown), from the git history of the current checkout
mf_whatsnew() {
  CUR=$(git log --format=%H --grep='^Version [0-9]' -n 1)
  [ -n "$CUR" ] || return 0
  BODY=$(git log -1 --format=%b "$CUR" | sed '/^Co-Authored-By:/d; /^Claude-Session:/d; /^Signed-off-by:/d' | sed -e :a -e '/^\n*$/{$d;N;ba' -e '}')
  if [ -n "$(printf %s "$BODY" | tr -d '[:space:]')" ]; then printf '%s\n' "$BODY"; return 0; fi
  PREV=$(git log --format=%H --grep='^Version [0-9]' -n 2 | sed -n 2p)
  [ -n "$PREV" ] || return 0
  git log --no-merges --format='- %s' "$PREV"..HEAD | grep -v '^- Version [0-9]' || true
}

#!/bin/sh
# Single-confirmation release orchestrator.
# One typed "yes" authorizes CI -> local signing -> install -> GitHub release -> website update.
# Android installer taps and the signing-key password remain OS/key requirements.
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$ROOT"

fail() { echo "ERROR: $*" >&2; exit 1; }

# Require a real interactive terminal; never accept piped/automated approval.
[ -t 0 ] || fail "Run directly in an interactive Termux session. Piped approvals are refused."
[ "$(git branch --show-current)" = "main" ] || fail "Current branch must be main."
[ -z "$(git status --porcelain)" ] || fail "Working tree is not clean. Commit the intended source first."

ORIGIN=$(git remote get-url origin 2>/dev/null || true)
case "$ORIGIN" in
  https://github.com/kukirin-ui/Clean-Meridian|https://github.com/kukirin-ui/Clean-Meridian/|https://github.com/kukirin-ui/Clean-Meridian.git|git@github.com:kukirin-ui/Clean-Meridian|git@github.com:kukirin-ui/Clean-Meridian.git) : ;;   # the same repo, with or without .git
  *) fail "origin must point to kukirin-ui/Clean-Meridian.git (found: ${ORIGIN:-none})." ;;
esac

for cmd in git gh curl python3 sha256sum; do
  command -v "$cmd" >/dev/null 2>&1 || fail "Missing command: $cmd. Install it before release."
done
python3 -c 'import cryptography' >/dev/null 2>&1 || fail "Missing Python cryptography. Install: pkg install python-cryptography."

VNAME=$(sed -n 's/^versionName=//p' version.properties)
[ -n "$VNAME" ] || fail "version.properties has no versionName."
. "$ROOT/tools/release-meta.sh"   # MF_CHANNEL=stable (default) or beta: the tag, title and Latest mark
CHANNEL=$(mf_channel) || fail "MF_CHANNEL is stable or beta."
TAG=$(mf_tag "$VNAME")
PIN="$ROOT/tools/family-cert.sha256"
[ -s "$PIN" ] || fail "Missing tools/family-cert.sha256. Enroll the family certificate before release."
KEY=${MF_KEY:-$HOME/meridian-keys/meridian-family-243.p12}
[ -s "$KEY" ] || fail "Family signing key not found: $KEY"
[ -x "$ROOT/tools/update.sh" ] || [ -f "$ROOT/tools/update.sh" ] || fail "Missing tools/update.sh."
[ -x "$ROOT/tools/release.sh" ] || [ -f "$ROOT/tools/release.sh" ] || fail "Missing tools/release.sh."
[ -x "$ROOT/tools/update-website.sh" ] || [ -f "$ROOT/tools/update-website.sh" ] || fail "Missing tools/update-website.sh."

# Authenticate before approval and confirm write access to both publication targets.
gh auth status >/dev/null 2>&1 || fail "GitHub CLI is not authenticated. Run gh auth login."
git fetch origin main >/dev/null 2>&1 || fail "Could not fetch origin/main."
RELEASE_REPO=${MF_RELEASE_REPO:-kukirin-ui/meridian-releases}
SITE_REPO=${MF_SITE_REPO:-kukirin-ui/meridian-site}
RELEASE_PUSH=$(gh api "repos/$RELEASE_REPO" --jq '.permissions.push // false' 2>/dev/null || echo false)
[ "$RELEASE_PUSH" = true ] || fail "GitHub account needs push access to $RELEASE_REPO."
SITE_PUSH=$(gh api "repos/$SITE_REPO" --jq '.permissions.push // false' 2>/dev/null || echo false)
[ "$SITE_PUSH" = true ] || fail "GitHub account needs push access to $SITE_REPO."
gh api "repos/$SITE_REPO/contents/whatsnew.html?ref=${MF_SITE_BRANCH:-main}" >/dev/null 2>&1 || fail "Cannot read $SITE_REPO/whatsnew.html. Website preflight failed."

SHA=$(git rev-parse HEAD)
REMOTE_SHA=$(git rev-parse refs/remotes/origin/main 2>/dev/null || true)
[ -n "$REMOTE_SHA" ] && [ "$REMOTE_SHA" = "$SHA" ] || fail "Local HEAD is not exactly fetched origin/main. Push the intended commit first."

cat <<SUMMARY

MERIDIAN RELEASE $VNAME ($CHANNEL, tag $TAG)
Source: kukirin-ui/Clean-Meridian @ $SHA
Apps: Core, Chat, Gaming, Parallel, NullCloud

After your one confirmation, this script will:
  1. Wait for GitHub Actions build for this exact commit.
  2. Download the unsigned CI artifact and sign all five APKs locally.
  3. Verify all five signatures against the pinned family certificate.
  4. Install all five apps (ADB if connected; otherwise Android installer prompts).
  5. Publish/replace the five APKs and checksums in $RELEASE_REPO.
  6. Update $SITE_REPO/whatsnew.html from the generated release notes.
  7. Wait for GitHub Pages and verify the live What's New and Explore pages.

The private signing key never leaves this phone. The key password is requested locally.
Android may require one Install tap per app when ADB is not connected.
SUMMARY

printf '\nType yes to run the complete update + install + release + website process: '
IFS= read -r APPROVAL
[ "$APPROVAL" = "yes" ] || { echo "Cancelled. No build, signing, installation or publication started."; exit 0; }

# This flag is consumed only by release.sh to suppress its second publication prompt.
export MF_RELEASE_APPROVED=yes
export MF_RELEASE_REPO="$RELEASE_REPO"
export MF_SITE_REPO="$SITE_REPO"

printf '\n[1/2] CI build -> local signing -> verification -> installation\n'
sh "$ROOT/tools/update.sh"

printf '\n[2/2] GitHub release -> website source update -> live verification\n'
# release.sh itself invokes update-website.sh after verifying all five uploaded assets.
sh "$ROOT/tools/release.sh"

printf '\nSUCCESS: Meridian %s installed, released and website deployment verified.\n' "$VNAME"

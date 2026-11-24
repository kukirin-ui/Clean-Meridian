#!/bin/sh
# Update the public Meridian site's What's New page from the exact release notes.
# The release itself remains hosted in meridian-releases; this commits the matching
# version entry to meridian-site so GitHub Pages redeploys the website automatically.
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
NOTES=${1:?usage: sh tools/update-website.sh RELEASE_NOTES VERSION}
VERSION=${2:?usage: sh tools/update-website.sh RELEASE_NOTES VERSION [TAG]}
. "$ROOT/tools/release-meta.sh"
TAG=${3:-$(mf_tag "$VERSION")}   # the release's tag (release.sh passes it; else from MF_CHANNEL, stable by default)
SITE_REPO=${MF_SITE_REPO:-kukirin-ui/meridian-site}
SITE_BRANCH=${MF_SITE_BRANCH:-main}
RELEASE_REPO=${MF_RELEASE_REPO:-kukirin-ui/meridian-releases}
PAGE=whatsnew.html
command -v gh >/dev/null 2>&1 || { echo "GitHub CLI required for website update." >&2; exit 1; }
command -v base64 >/dev/null 2>&1 || { echo "base64 required for website update." >&2; exit 1; }
[ -s "$NOTES" ] || { echo "Release notes are missing or empty." >&2; exit 1; }

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
META="$TMP/meta.json"
CONTENT="$TMP/page.b64"
# Fetch current file and blob SHA; fail rather than overwrite an unknown/missing page.
gh api "repos/$SITE_REPO/contents/$PAGE?ref=$SITE_BRANCH" > "$META"
python3 - "$META" "$CONTENT" <<'PYFETCH'
import json, sys
obj=json.load(open(sys.argv[1], encoding="utf-8"))
if obj.get("encoding") != "base64" or not obj.get("sha") or not obj.get("content"):
    raise SystemExit("GitHub did not return a complete whatsnew.html file")
open(sys.argv[2], "w", encoding="ascii").write(obj["content"].replace("\n", ""))
PYFETCH
base64 -d "$CONTENT" > "$TMP/whatsnew.html"
BLOB_SHA=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["sha"])' "$META")

python3 - "$TMP/whatsnew.html" "$NOTES" "$VERSION" "$RELEASE_REPO" "$TAG" <<'PYEDIT'
from pathlib import Path
from html import escape
import re, sys
page_path, notes_path, version, release_repo, tag = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
page=Path(page_path).read_text(encoding="utf-8")
notes=Path(notes_path).read_text(encoding="utf-8")
# Extract only the release's What's new bullets; never publish install instructions or hashes as features.
match=re.search(r"(?ms)^## What's new\s*\n(.*?)(?=^## |\Z)", notes)
items=[]
if match:
    for line in match.group(1).splitlines():
        line=line.strip()
        if line.startswith("- "):
            items.append(line[2:].strip())
if not items:
    items=[f"Meridian Family {version} was published. All five signed APKs are available from the latest release."]
section_id="v"+re.sub(r"[^0-9A-Za-z_-]", "", version.replace(".", ""))
# **bold** in the notes becomes <b> on the page (escaped first, so only the marker turns into markup)
def html(item): return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", escape(item))
li="\n".join("        <li><span>"+html(item)+"</span></li>" for item in items)
section=(f'    <section class="doc rv" id="{section_id}"><h2><span class="n">{escape(version)}</span>Meridian Family release</h2>\n'
         f'      <ul class="dots">\n{li}\n      </ul>\n'
         f'      <p><a href="https://github.com/{escape(release_repo)}/releases/tag/{escape(tag)}" target="_blank" rel="noopener">Release assets and checksums</a></p>\n'
         f'    </section>\n\n')
# Idempotent: rerunning the same release replaces its own section rather than duplicating it.
page=re.sub(r'(?s)    <section class="doc rv" id="'+re.escape(section_id)+r'">.*?    </section>', '', page)
marker='    <section class="doc rv"'
if marker not in page:
    raise SystemExit("Could not find the What's New insertion point; website file left unchanged")
page=page.replace(marker, section+marker, 1)
Path(page_path).write_text(page, encoding="utf-8")
PYEDIT

# Build the JSON request body in a file. Passing the base64-encoded HTML
# through -f content=... can exceed the operating system argument limit on
# Android/Termux (E2BIG: Argument list too long).
RESPONSE="$TMP/update.json"
python3 - "$TMP/whatsnew.html" "$RESPONSE" "$VERSION" "$BLOB_SHA" "$SITE_BRANCH" <<'PYREQUEST'
import base64, json, sys
page_path, output_path, version, sha, branch = sys.argv[1:]
content = base64.b64encode(open(page_path, "rb").read()).decode("ascii")
payload = {
    "message": "Meridian " + version + " release notes",
    "content": content,
    "sha": sha,
    "branch": branch,
}
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(payload, f, separators=(",", ":"))
PYREQUEST
gh api -X PUT "repos/$SITE_REPO/contents/$PAGE" --input "$RESPONSE" > "$TMP/api-response.json"
mv "$TMP/api-response.json" "$RESPONSE"
COMMIT=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["commit"]["sha"])' "$RESPONSE")
[ -n "$COMMIT" ] || { echo "GitHub did not confirm the website commit." >&2; exit 1; }
echo "Website source updated: $SITE_REPO/$PAGE ($COMMIT)"
echo "GitHub Pages will deploy the pushed main-branch change automatically."

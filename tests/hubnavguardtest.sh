#!/bin/sh
# Pure host test of Core's real client + canonical NavGuard; no Android device claims.
set -eu
cd "$(dirname "$0")/.."
W=$(mktemp -d)
trap 'rm -rf "$W"' EXIT
CLIENT=apps/core/android/core/src/main/java/com/meridian/hub/HubNavigation.java
if [ "${1:-}" = baseline ]; then CLIENT=; fi
# 3.0.30: Core's renderer recovery is in HubRecovery (Android screens); tests/hubnav has a stand-in for it, so the real
# HubNavigation (the URL policy) still compiles and runs with the small Android stand-ins only
javac --release 8 -d "$W" $(find tests/hubnav -name '*.java') shared/java/port/com/meridian/port/NavGuard.java $CLIENT
java -cp "$W" com.meridian.hub.HubNavigationTest "${1:-}"
if [ "${1:-}" != baseline ]; then
  python3 - <<'CHECK'
from pathlib import Path
hub = Path('apps/core/android/core/src/main/java/com/meridian/hub/HubActivity.java').read_text()
assert 'setWebViewClient(new HubNavigation())' in hub, 'Hub must install the guarded client'
gradle = Path('apps/core/android/core/build.gradle.kts').read_text()
assert '../../../../shared/java/port' in gradle, 'Core must compile the canonical shared guard'
for html in ['out/assets/hub/index.html', 'apps/core/web/index.html']:
    page = Path(html).read_text()
    assert 'frame-src &quot;' not in page
    assert "frame-src 'none'; child-src 'none'" in page, 'Core must block URL-backed frames'
    assert "script-src 'self';" in page and "'unsafe-inline'" not in page, 'srcdoc inherits the external-only script policy'
    assert '<script>' not in page, 'trusted bootstrap code must be external, not exempt inline code'
print('hubnavguardtest: activity wiring, canonical source and frame CSP included')
CHECK
fi

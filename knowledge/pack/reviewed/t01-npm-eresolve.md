# T01. npm install fails with ERESOLVE (dependency tree)
- **Problem:** `npm install` stops with `npm ERR! code ERESOLVE` / `unable to resolve dependency tree`.
- **Symptoms:** Peer dependency conflict listed; nothing installed.
- **Steps:**
  1. Read the two package versions npm names in the conflict.
  2. Retry once with `npm install --legacy-peer-deps` (old peer-dependency rules, changes nothing else).
  3. If the project pins versions, update the one npm names as "Could not resolve" in package.json, then `npm install` again.
- **Why it works:** npm 7+ treats peer dependencies as hard requirements; the legacy flag restores npm 6 behaviour for this install.
- **Verify:** `npm ls --depth=0` lists the packages without `UNMET` or `invalid`.
- **Sources:** npm docs, npm-install `--legacy-peer-deps`; Parallel auto-fix rule (tested in Meridian 2.3.7).
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.3 Full-stack application engineering

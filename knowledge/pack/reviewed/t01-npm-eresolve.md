# T01. npm install fails with ERESOLVE (dependency tree)
- **Question:** How do I fix npm install failing with ERESOLVE (dependency tree)?
- **Also asked as:** npm install ERESOLVE unable to resolve dependency tree; npm peer dependency conflict fix; npm install --legacy-peer-deps
- **Answer:** npm 7+ treats peer dependencies as hard requirements, so npm install stops with `npm ERR! code ERESOLVE` / `unable to resolve dependency tree` when a peer dependency conflict is listed and nothing installs. Retry once with `npm install --legacy-peer-deps` to restore npm 6 behaviour for this install; if the project pins versions, update the one npm names as "Could not resolve" in package.json, then run `npm install` again.
- **Problem:** npm install stops with `npm ERR! code ERESOLVE` / `unable to resolve dependency tree`.
- **Symptoms:** Peer dependency conflict listed; nothing installed.
- **Steps:**
  1. Read the two package versions npm names in the conflict.
  2. Retry once with `npm install --legacy-peer-deps` (old peer-dependency rules, changes nothing else).
  3. If the project pins versions, update the one npm names as "Could not resolve" in package.json, then `npm install` again.
- **Verify:** `npm ls --depth=0` lists the packages without `UNMET` or `invalid`.
- **Why it works:** npm 7+ treats peer dependencies as hard requirements; the legacy flag restores npm 6 behaviour for this install.
- **How we know:** Tested in Meridian 2.3.7 (Parallel auto-fix rule); Fixed by Meridian Family 2.4.3 (from Parallel's fix rules); Used: UNFILLED
- **Sources:** npm docs, npm-install `--legacy-peer-deps`; Parallel auto-fix rule (tested in Meridian 2.3.7).
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.3 Full-stack application engineering

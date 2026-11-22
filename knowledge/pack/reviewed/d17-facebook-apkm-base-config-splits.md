# D17. Facebook APKM: install only base and matching required config splits
- **Question:** How do I install only the base and matching required config splits of a Facebook APKM?
- **Also asked as:** Facebook APKM install only base and required config splits; Facebook APKM splits install minimal; Facebook APKM feature modules required or optional
- **Answer:** An APKM bundles many optional feature splits, so only the base plus its matching required config split (e.g. the 480-DPI config split) is needed for basic use; do not treat the long list of feature-module names as universally mandatory. Inspect a feature manifest after unzipping with `aapt2 dump xmltree split_executorch.apk --file AndroidManifest.xml`, and use a split-aware installer if unsure.
- **Problem:** An APKM contains many optional feature splits and it is unclear which are required.
- **Symptoms:** Large bundles include ML, AR and language modules not needed for basic use.
- **Steps:**
  1. Match the base and required config splits to the same versionCode/signature and device configuration. The measured Facebook installation used base plus its 480-DPI config split.
  2. Do not treat the long list of feature-module names as universally mandatory. Install the matching bundle through a split-aware installer if unsure.
  3. To inspect a feature manifest after unzipping APKM, use SDK build-tools: `aapt2 dump xmltree split_executorch.apk --file AndroidManifest.xml`
  4. Look at `dist:module` delivery information. Test needed features online; the app may fetch omitted modules later. Offline use may lack those features.
- **Verify:** The app installs and basic functions work; explicitly test each feature you need rather than assuming all omitted modules are dispensable.
- **Why it works:** Configuration splits and optional on-demand modules have different roles; the tested minimal combination supported normal use.
- **How we know:** The author reports installing base plus DPI only and observing several days of normal use; the card records this as an own measured result with Proof from the author's report.
- **Open:** The card notes the names/purposes of obscure internal modules were partly inferred, so those guesses are omitted; verify needed features online since the app may fetch omitted modules later and offline use may lack them.
- **Proof:** The author reports installing base plus DPI only and observing several days of normal use. The names/purposes of obscure internal modules were partly inferred, so those guesses are omitted.
- **Sources:**
  - https://xdaforums.com/posts/90782057/
  - https://xdaforums.com/posts/90782043/
  - https://xdaforums.com/posts/90782017/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90782057/
  - https://xdaforums.com/posts/90782043/
  - https://xdaforums.com/posts/90782017/
- **Branch:** 5.5 Windows configuration and administration

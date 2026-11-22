# D17. Facebook APKM: install only base and matching required config splits
- **Status: own measured result**
- **Problem:** An APKM contains many optional feature splits and it is unclear which are required.
- **Symptoms:** Large bundles include ML, AR and language modules not needed for basic use.
- **Steps:**
  1. Match the base and required config splits to the same versionCode/signature and device configuration. The measured Facebook installation used base plus its 480-DPI config split.
  2. Do not treat the long list of feature-module names as universally mandatory. Install the matching bundle through a split-aware installer if unsure.
  3. To inspect a feature manifest after unzipping APKM, use SDK build-tools:
     ```sh
     aapt2 dump xmltree split_executorch.apk --file AndroidManifest.xml
     ```
  4. Look at `dist:module` delivery information. Test needed features online; the app may fetch omitted modules later. Offline use may lack those features.
- **Why it works:** Configuration splits and optional on-demand modules have different roles; the tested minimal combination supported normal use.
- **Verify:** The app installs and basic functions work; explicitly test each feature you need rather than assuming all omitted modules are dispensable.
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

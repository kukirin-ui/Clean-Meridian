# R9. Phone overheating: finding the real cause
- **Question:** How do I find the real cause of my phone overheating?
- **Also asked as:** phone gets hot while using Termux or local AI; why is my phone overheating during gaming or 5G; check battery usage to find the app using the most power
- **Answer:** Heat comes from sustained CPU/GPU/modem load (gaming, local AI, camera, 5G in weak signal), not from "cache loops". Open Settings > Battery and check battery usage to find the app using the most power, then restrict that app's background use; for local AI on a phone, use fewer threads plus GPU offload (see R2).
- **Problem:** Phone overheating; heat comes from sustained CPU/GPU/modem load (gaming, local AI, camera, 5G in weak signal), not from "cache loops".
- **Steps:**
  1. Open Settings > Battery and check battery usage to find the app using the most power.
  2. Restrict that app's background use.
  3. For local AI on a phone, use fewer threads plus GPU offload (see R2).
  4. XDA diagnostic commands: `adb shell dumpsys thermalservice` and `adb shell top -n 1`; compare idle and loaded states and an app force-stop test; an elevated snapshot alone does not prove hardware failure.
- **Why it works:** Heat comes from sustained CPU/GPU/modem load (gaming, local AI, camera, 5G in weak signal), not from "cache loops"; battery usage identifies the app using the most power, and restricting its background use plus fewer threads with GPU offload for local AI addresses the load.
- **How we know:** Fixed by termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2118053609179083017 ; https://x.com/termuxSolutions/status/2117018072523674016 ; XDA import evidence (2026-11-05): liked/thanked only; cause not resolved.
- **Open:** The card notes that an elevated thermalservice snapshot alone does not prove hardware failure, and that LTE testing still reported heat, so thermal repair is not confirmed.
- **Source:** https://support.google.com/android/answer/7664692
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2118053609179083017 ; https://x.com/termuxSolutions/status/2117018072523674016
- **Branch:** 5.6 Termux and Android Linux

## XDA import evidence (2026-11-05)
- **Proof:** liked/thanked only; cause not resolved. The asker tried LTE and still reported heat. These are diagnostic uses, not confirmed thermal repairs; do not repeat the retracted claim that a package name proves an APK is official.
- **Sources:** https://xdaforums.com/posts/90796544/ ; https://xdaforums.com/posts/90783742/ ; https://xdaforums.com/posts/90782165/ ; https://xdaforums.com/posts/90782160/ ; https://xdaforums.com/posts/90782126/ ; https://xdaforums.com/posts/90782096/ ; https://xdaforums.com/posts/90780709/
- **Used:** https://xdaforums.com/posts/90796544/ ; https://xdaforums.com/posts/90783742/ ; https://xdaforums.com/posts/90782165/ ; https://xdaforums.com/posts/90782160/ ; https://xdaforums.com/posts/90782126/ ; https://xdaforums.com/posts/90782096/ ; https://xdaforums.com/posts/90780709/
- **Fixed by:** termuxSolutions (XDA); existing source-review attribution above is retained.
- **XDA diagnostic commands:**
  ```sh
  adb shell dumpsys thermalservice
  adb shell top -n 1
  ```
  Compare idle and loaded states and an app force-stop test; an elevated snapshot alone does not prove hardware failure.

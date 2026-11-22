# D13. Samsung interrupted flash: reuse the emergency Download screen in Odin
- **Question:** Samsung Odin interrupted flash leaves emergency firmware/error screen, how to reuse the emergency Download screen and reflash?
- **Also asked as:** Odin shows emergency firmware/error screen after interrupted flash, how to reflash; Samsung Odin flash interrupted, phone stuck on error screen but still in Download mode; Odin Added!! not showing after interrupted flash, how to recover
- **Answer:** An interrupted Odin flash leaves an emergency firmware/error screen, but the phone can still expose Download mode to Odin, so you do not need to bypass the screen. Connect a known-good USB data cable directly to the PC and open Odin, checking for `Added!!` before forcing another mode change; if not detected, unplug, hold Volume Down + Power until black, then switch to both volume buttons while reconnecting to the PC, and on the warning screen short-press Volume Up. Use matching official firmware for the exact model/region with the same or newer bootloader binary, load BL, AP, CP and HOME_CSC first if preserving data, leave only Auto Reboot and F. Reset Time enabled, flash and let it finish without disconnecting, and install Samsung's USB driver and close Smart Switch if the port is busy.
- **Problem:** An interrupted Odin flash leaves an emergency firmware/error screen.
- **Symptoms:** The screen looks fatal, but the phone can still expose Download mode to Odin.
- **Steps:**
  1. Connect a known-good USB data cable directly to the PC and open Odin. Check for `Added!!` before forcing another mode change.
  2. If not detected: unplug, hold Volume Down + Power until black, then switch to both volume buttons while reconnecting to the PC. On the warning screen, short-press Volume Up.
  3. Use matching official firmware for the exact model/region with the same or newer bootloader binary. Load BL, AP, CP and HOME_CSC first if preserving data; normal CSC wipes data.
  4. Leave only Auto Reboot and F. Reset Time enabled. Flash and let it finish without disconnecting. Install Samsung's USB driver and close Smart Switch if the port is busy.
  5. If a completed HOME_CSC flash still bootloops, back up what is accessible and understand that a normal CSC retry erases data.
- **Verify:** Odin recognizes the phone and the stock firmware flash completes; verify normal boot afterward.
- **Why it works:** The emergency screen can still be an active Download-mode endpoint; it need not be bypassed to reflash signed firmware.
- **How we know:** Confirmed-by-asker: the asker said reconnecting the cable let Odin recognize the phone and flash firmware. Proof: The asker said reconnecting the cable let Odin recognize the phone and flash firmware. Their short reply did not separately document every optional fallback. Fixed by: termuxSolutions (XDA). Used: https://xdaforums.com/posts/90782983/
- **Open:** The card says the asker's short reply did not separately document every optional fallback, so the full set of fallback steps beyond those listed is not recorded. If a completed HOME_CSC flash still bootloops, the card says to back up what is accessible and understand that a normal CSC retry erases data, but it does not give a separate recovery procedure for that case.
- **Proof:** The asker said reconnecting the cable let Odin recognize the phone and flash firmware. Their short reply did not separately document every optional fallback.
- **Sources:**
  - https://xdaforums.com/posts/90782983/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90782983/
- **Branch:** 5.6 Termux and Android Linux

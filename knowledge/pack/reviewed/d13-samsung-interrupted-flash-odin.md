# D13. Samsung interrupted flash: reuse the emergency Download screen in Odin
- **Status: confirmed-by-asker**
- **Problem:** An interrupted Odin flash leaves an emergency firmware/error screen.
- **Symptoms:** The screen looks fatal, but the phone can still expose Download mode to Odin.
- **Steps:**
  1. Connect a known-good USB data cable directly to the PC and open Odin. Check for `Added!!` before forcing another mode change.
  2. If not detected: unplug, hold Volume Down + Power until black, then switch to both volume buttons while reconnecting to the PC. On the warning screen, short-press Volume Up.
  3. Use matching official firmware for the exact model/region with the same or newer bootloader binary. Load BL, AP, CP and HOME_CSC first if preserving data; normal CSC wipes data.
  4. Leave only Auto Reboot and F. Reset Time enabled. Flash and let it finish without disconnecting. Install Samsung's USB driver and close Smart Switch if the port is busy.
  5. If a completed HOME_CSC flash still bootloops, back up what is accessible and understand that a normal CSC retry erases data.
- **Why it works:** The emergency screen can still be an active Download-mode endpoint; it need not be bypassed to reflash signed firmware.
- **Verify:** Odin recognizes the phone and the stock firmware flash completes; verify normal boot afterward.
- **Proof:** The asker said reconnecting the cable let Odin recognize the phone and flash firmware. Their short reply did not separately document every optional fallback.
- **Sources:**
  - https://xdaforums.com/posts/90782983/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90782983/
- **Branch:** 5.6 Termux and Android Linux

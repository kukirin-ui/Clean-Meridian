# D07. Kindle Fire HD 7 tate: root firmware 7.5.1
- **Status: confirmed-by-asker**
- **Problem:** The rooting instructions were for a different Kindle generation.
- **Symptoms:** The actual device is the 2012 Fire HD 7 (tate) running 7.5.1.
- **Steps:**
  1. Confirm the model is **tate**, not otter, otter2 or the HD 8.9.
  2. Install the Kindle ADB drivers and follow the linked 7.5.1 guide.
  3. Run Bin4ry's `Root_with_Restore`, choosing **standard**.
  4. Stop and verify root before attempting any bootloader, recovery or ROM changes; those are separate procedures.
- **Why it works:** The method is matched to the reported device and firmware rather than the first-generation Kindle Fire Utility.
- **Verify:** Check that the root manager is installed and root access is granted; root does not itself install a custom ROM.
- **Proof:** The asker replied that root had succeeded and supplied screenshots, then asked what to do next. Bootloader/TWRP installation was not confirmed.
- **Sources:**
  - https://xdaforums.com/posts/90802214/
  - https://xdaforums.com/t/q-how-to-root-the-kindle-fire-hd-7-with-firmware-7-5-1.2931436/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90802214/
- **Branch:** 5.6 Termux and Android Linux

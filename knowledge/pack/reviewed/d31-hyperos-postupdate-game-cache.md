# D31. Xiaomi HyperOS post-update game stutter: clear app cache before a downgrade
- **Status: unverified, liked/thanked only**
- **Proposed category:** 06-mobile-everyday; Architect review required before promotion.
- **Problem:** A game stutters after a major HyperOS update.
- **Symptoms:** A firmware downgrade is being considered before simpler checks.
- **Steps:**
  1. Allow a few days of ordinary post-update optimization and charging overnight.
  2. Clear the game and Game Turbo caches, then reboot.
  3. If the same build remains unusable, back up before considering a factory reset; it erases data.
  4. Do not downgrade blindly or use a flash-and-lock option with a mismatched region. This card does not validate an older firmware package.
- **Why it works:** Cache/state left after an update can be tested without immediately changing the bootloader or ROM.
- **Verify:** Compare the same gameplay workload before/after; a successful reset or cache improvement was not reported.
- **Proof:** The asker thanked the advice and requested further instructions, not a confirmed result.
- **Sources:**
  - https://xdaforums.com/posts/90779681/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90779681/
- **Branch:** 6.6 Geography, demography, and urban studies

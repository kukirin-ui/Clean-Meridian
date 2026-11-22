# D44. Dell XCD35 / ZTE Blade (MSM7227) — volume flex torn, no keyless entry

Short id is D44 because D01 is already the proven Termux card `d01-termux-broken-after-android-17-ld-library-path`.
- **Problem:** Volume flex completely torn. No USB, no fastboot, no recovery. Need keyless way in.
- **Symptoms:** Three volume pads open on battery side. No USB_BOOT / FORCE_DOWNLOAD test points visible on battery or component side. Board brittle, user does not want further disassembly.
- **Steps:**
  1. Confirm flex is gone and pads are open (both faces).
  2. No alternate test-point pair exists on the shown faces.
  3. Only remaining hardware path without more opening: microsolder directly to the three exposed volume pads (lands under the yellow-circle area) and restore continuity to the GPIO side.
  4. Once continuity is restored, normal Vol+/Vol– combos reach the bootloader.
  5. Chip-off / ISP only if goal is data, not a working phone.
- **Why it works:** Bootloader only reads the key matrix at power-on. Open traces = no entry. Soldering to the visible pads restores the matrix without further prying.
- **Verify:** After solder, device enters recovery/fastboot with the normal volume combo.
- **Sources:** Thread photos (battery side + component side + yellow-circle markup), ROOKIE_TECH posts, termuxSolutions replies 2026-11-09.
- **Fixed by:** Hardware repair (microsolder). No software path remains.
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux

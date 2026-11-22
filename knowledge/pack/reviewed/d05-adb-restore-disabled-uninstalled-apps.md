# D05. Debloat Android without root — and bring apps back
- **Problem:** Preinstalled apps have no Uninstall button (or after debloating you broke something and need a package back) — without unlocking the bootloader.
- **Symptoms:** Can't remove YouTube/OEM junk from the launcher; or something broke after `pm uninstall --user 0` / Canta and you forgot what you removed.
- **Steps:**
  1. **Remove (no root):** enable Wireless debugging → install **Shizuku** + **Canta**, start Shizuku, uninstall in Canta. Or from a PC: `adb shell pm uninstall --user 0 <pkg>`. Avoid SystemUI / critical Google deps.
  2. **List what you removed:** `adb shell pm list packages -d` (disabled) and `adb shell pm list packages -u` (uninstalled for your user).
  3. **Restore:** `adb shell pm enable <pkg>` for disabled; `adb shell cmd package install-existing <pkg>` (or restore in Canta) for `--user 0` removals.
  4. Samsung: turn Auto Blocker off while using ADB, then turn it back on.
- **Why it works:** `--user 0` only removes the app for the current user; the system image is untouched, so `install-existing` brings it back.
- **Verify:** Gone from launcher after uninstall; `pm list packages` shows it again after restore.
- **Sources:** https://developer.android.com/tools/adb (pm commands); Shizuku + Canta project pages
- **Fixed by:** XDA bot + termuxSolutions (X Presence)
- **Used:** https://xdaforums.com/posts/90801247/ ; https://x.com/termuxSolutions/status/2117142663183118763 (reply to https://x.com/priyankmmehta/status/2117126516467486895) ; https://x.com/termuxSolutions/status/2110103737733648841 ; https://x.com/termuxSolutions/status/2110095658573263264 ; https://x.com/termuxSolutions/status/2110100340863307864
- **Branch:** 5.5 Windows configuration and administration

## XDA import evidence (2026-11-05)
- **Proof:** confirmed-by-asker for 90801244; liked/thanked only for the other links. The Store-disable post was explicitly called a solution. The bootloop restoration answer was liked, not confirmed; the stock privacy/debloat advice was thanked, not tested.
- **Sources:** https://xdaforums.com/posts/90801244/ ; https://xdaforums.com/posts/90799566/ ; https://xdaforums.com/posts/90777300/
- **Used:** https://xdaforums.com/posts/90801244/ ; https://xdaforums.com/posts/90799566/ ; https://xdaforums.com/posts/90777300/
- **Fixed by:** termuxSolutions (XDA); existing source-review attribution above is retained.
- **Rooted Play Store disable/undo (same package-management operation):**
  ```sh
  su -c "pm disable-user --user 0 com.android.vending"
  su -c "pm enable com.android.vending"
  ```
  Disable only packages whose role you understand; dependent apps can stop working. The separate notification-source fix is D08.

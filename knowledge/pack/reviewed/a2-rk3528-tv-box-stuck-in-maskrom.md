# A2. RK3528 Android TV box stuck in maskrom
- **Problem:** the box only shows up as a maskrom device, and there is no loader.
- **Steps:**
  1. Get rkbin, then run `tools/boot_merger RKBOOT/RK3528MINIALL.ini`. That gives `rk3528_loader_v1.13.107.bin` (DDR 1056MHz v1.14 + usbplug v1.04 + SPL v1.07).
  2. `upgrade_tool LD`, then `upgrade_tool DB rk3528_loader_*.bin`, `upgrade_tool RFI` and `upgrade_tool PL`.
  3. Back up before any UL, UF or EF: `upgrade_tool RL <BeginSec> <SectorLen> backup.img`.
  4. Then `upgrade_tool UL <loader>`. If it still doesn't boot, flash the box's own uboot.img or update.img (`UF`).
  5. If DB or RFI fails, try the `_2L_PCB_` or `_4BIT_PCB_` DDR blob variants (there are no D4/LP4 variants; those files are eyescan builds).
- **Verify:** RFI and PL read the flash, and the box boots after UL/UF.
- **Caveat:** whether the generic DDR blob works with a given box's RAM can't be confirmed in advance. After a bad loader you may need the maskrom button or a board short.
- **Sources:** https://github.com/rockchip-linux/rkbin/blob/master/RKBOOT/RK3528MINIALL.ini , https://github.com/rockchip-linux/rkbin/blob/master/doc/release/RK3528_EN.md
- **Fixed by:** Architect (source-verified review)
- **Used:** https://xdaforums.com/t/need-loader-for-rk3528-android-tv-box-mortal-t1s-stuck-in-maskrom.4807112/
- **Branch:** 11.2 Transport, logistics, and maritime systems

## XDA import evidence (2026-11-05)
- **Proof:** negative outcome; correction to existing source-verified recipe. The asker reported DDR/USB errors with the proposed loaders. They recovered instead using their own gdisk partition map, parameter.txt and per-partition rkdeveloptool wlx writes. Exact sector arguments were not supplied, so no write command is invented and this case must not be counted as confirmation of the loader recipe.
- **Sources:** https://xdaforums.com/posts/90801321/
- **Used:** https://xdaforums.com/posts/90801321/
- **Fixed by:** termuxSolutions (XDA); existing source-review attribution above is retained.
